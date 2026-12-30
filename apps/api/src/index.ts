import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { z } from "zod";
import { prisma, type Prisma } from "@exilo/database";
import { AZ104_COURSE, GLOSSARY_TERMS, LABS, LESSONS } from "@exilo/shared";
import {
  buildPresetState,
  evaluateLab,
  executeCliCommand,
  type PresetId,
  type SimulationState
} from "@exilo/simulation-engine";
import {
  attachAuth,
  clearSessionCookie,
  createDbSession,
  generateVerificationCode,
  hashPassword,
  hashSessionToken,
  requireAuth,
  SESSION_COOKIE_NAME,
  setSessionCookie,
  toSafeUser,
  verifyHashedCode,
  verifyPassword
} from "./auth.js";
import { sendPasswordResetEmail, sendVerificationEmail } from "./mailer.js";
import { getMentorProvider, type MentorHintLevel } from "./mentor.js";

const app = express();
const PORT = Number(process.env.PORT ?? 4000);
const WEB_ORIGIN = process.env.WEB_ORIGIN ?? "http://localhost:3000";

app.use(cors({ origin: WEB_ORIGIN, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(attachAuth);

const nsgRuleSchema = z.object({
  id: z.string(),
  name: z.string(),
  priority: z.number().int(),
  direction: z.enum(["Inbound", "Outbound"]),
  access: z.enum(["Allow", "Deny"]),
  protocol: z.enum(["TCP", "UDP", "ICMP", "*"]),
  sourceAddressPrefix: z.string(),
  destinationAddressPrefix: z.string(),
  destinationPortRange: z.string()
});

const resourceSchema = z
  .object({
    id: z.string(),
    type: z.string(),
    name: z.string(),
    resourceGroup: z.string(),
    location: z.string(),
    state: z.enum(["Creating", "Succeeded", "Updating", "Deleting", "Failed"]),
    properties: z.record(z.unknown()),
    dependsOn: z.array(z.string()),
    createdAt: z.string(),
    updatedAt: z.string()
  })
  .superRefine((res, ctx) => {
    if (res.type === "Microsoft.Network/virtualNetworks") {
      if (typeof res.properties.addressPrefix !== "string" || !Array.isArray(res.properties.subnetIds)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Invalid VNet properties" });
      }
    } else if (res.type === "Microsoft.Network/virtualNetworks/subnets") {
      if (
        typeof res.properties.vnetId !== "string" ||
        typeof res.properties.vnetName !== "string" ||
        typeof res.properties.addressPrefix !== "string" ||
        !Array.isArray(res.properties.nicIds)
      ) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Invalid Subnet properties" });
      }
    } else if (res.type === "Microsoft.Network/networkSecurityGroups") {
      const rulesOk =
        Array.isArray(res.properties.rules) &&
        res.properties.rules.every((r) => nsgRuleSchema.safeParse(r).success);
      if (
        !rulesOk ||
        !Array.isArray(res.properties.associatedSubnetIds) ||
        !Array.isArray(res.properties.associatedNicIds)
      ) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Invalid NSG properties" });
      }
    }
  });

const simulationStateSchema = z.object({
  schemaVersion: z.number(),
  subscriptionId: z.string(),
  resourceGroups: z.record(z.unknown()),
  resources: z.record(resourceSchema),
  events: z.array(z.unknown()).optional(),
  cliHistory: z.array(z.unknown()).optional(),
  sequence: z.number().optional()
});

function toJsonValue(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

// ---------------------------------------------------------------------------
// Health & Public Curriculum
// ---------------------------------------------------------------------------

app.get("/api/health", async (_req, res) => {
  let database: "connected" | "disconnected" = "disconnected";
  try {
    await prisma.$queryRaw`SELECT 1`;
    database = "connected";
  } catch {
    database = "disconnected";
  }
  res.json({
    ok: true,
    service: "exilo-api",
    database,
    timestamp: new Date().toISOString()
  });
});

app.get("/api/courses/az-104", (_req, res) => {
  res.json({ course: AZ104_COURSE, lessons: LESSONS, labs: LABS, glossary: GLOSSARY_TERMS });
});

// ---------------------------------------------------------------------------
// Authentication (HttpOnly server-managed sessions)
// ---------------------------------------------------------------------------

const registerSchema = z.object({
  email: z.string().trim().email().max(255),
  username: z
    .string()
    .trim()
    .min(3)
    .max(32)
    .regex(/^[a-zA-Z0-9_-]+$/, "Username may only contain letters, numbers, underscores, and hyphens"),
  password: z.string().min(8).max(128),
  displayName: z.string().trim().min(1).max(80)
});

const loginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(128)
});

const verifyEmailSchema = z.object({
  email: z.string().trim().email().max(255),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Verification code must be 6 digits")
});

const resendVerificationSchema = z.object({
  email: z.string().trim().email().max(255)
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(255)
});

const resetPasswordSchema = z.object({
  email: z.string().trim().email().max(255),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Reset code must be 6 digits"),
  newPassword: z.string().min(8, "Password must be at least 8 characters").max(128)
});

const VERIFICATION_CODE_TTL_MS = 10 * 60 * 1000;
const VERIFICATION_RESEND_COOLDOWN_MS = 30 * 1000;
const MAX_VERIFICATION_ATTEMPTS = 5;

let passwordResetTableReady = false;

async function ensurePasswordResetTable(): Promise<void> {
  if (passwordResetTableReady) return;
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "PasswordResetCode" (
      "id" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "codeHash" TEXT NOT NULL,
      "expiresAt" TIMESTAMP(3) NOT NULL,
      "attempts" INTEGER NOT NULL DEFAULT 0,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "PasswordResetCode_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "PasswordResetCode_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
  `);
  await prisma.$executeRawUnsafe(
    `CREATE INDEX IF NOT EXISTS "PasswordResetCode_userId_idx" ON "PasswordResetCode"("userId");`
  );
  await prisma.$executeRawUnsafe(
    `CREATE INDEX IF NOT EXISTS "PasswordResetCode_expiresAt_idx" ON "PasswordResetCode"("expiresAt");`
  );
  passwordResetTableReady = true;
}

async function issueAndSendPasswordResetCode(user: {
  id: string;
  email: string;
  displayName: string;
}): Promise<{ delivered: boolean; provider: "smtp" | "resend" | "console"; devCode?: string }> {
  await ensurePasswordResetTable();
  const code = generateVerificationCode();
  const expiresAt = new Date(Date.now() + VERIFICATION_CODE_TTL_MS);

  await prisma.$transaction([
    prisma.passwordResetCode.deleteMany({ where: { userId: user.id } }),
    prisma.passwordResetCode.create({
      data: {
        userId: user.id,
        codeHash: hashSessionToken(code),
        expiresAt
      }
    })
  ]);

  const mailResult = await sendPasswordResetEmail({
    to: user.email,
    displayName: user.displayName,
    code
  });

  const allowDevPreview =
    !mailResult.delivered &&
    mailResult.provider === "console" &&
    process.env.NODE_ENV !== "production";

  return {
    delivered: mailResult.delivered,
    provider: mailResult.provider,
    ...(allowDevPreview ? { devCode: code } : {})
  };
}

async function issueAndSendVerificationCode(user: {
  id: string;
  email: string;
  displayName: string;
}): Promise<{ delivered: boolean; provider: "smtp" | "resend" | "console"; devCode?: string }> {
  const code = generateVerificationCode();
  const expiresAt = new Date(Date.now() + VERIFICATION_CODE_TTL_MS);

  await prisma.$transaction([
    prisma.emailVerificationCode.deleteMany({ where: { userId: user.id } }),
    prisma.emailVerificationCode.create({
      data: {
        userId: user.id,
        codeHash: hashSessionToken(code),
        expiresAt
      }
    })
  ]);

  const mailResult = await sendVerificationEmail({
    to: user.email,
    displayName: user.displayName,
    code
  });

  const allowDevPreview =
    !mailResult.delivered &&
    mailResult.provider === "console" &&
    process.env.NODE_ENV !== "production";

  return {
    delivered: mailResult.delivered,
    provider: mailResult.provider,
    ...(allowDevPreview ? { devCode: code } : {})
  };
}

app.post("/api/auth/register", async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid registration input", details: parsed.error.flatten() });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const username = parsed.data.username.toLowerCase();

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
      select: { email: true, username: true }
    });
    if (existing) {
      res.status(409).json({
        error: existing.email === email ? "An account with this email already exists" : "Username is already taken"
      });
      return;
    }

    const user = await prisma.user.create({
      data: {
        email,
        username,
        displayName: parsed.data.displayName,
        passwordHash: hashPassword(parsed.data.password),
        emailVerifiedAt: null,
        portfolioSettings: {
          create: {
            isPublic: true,
            headline: "Cloud Engineering Track · AZ-104"
          }
        }
      }
    });

    const delivery = await issueAndSendVerificationCode(user);

    res.status(201).json({
      requiresVerification: true,
      email: user.email,
      emailSent: delivery.delivered,
      ...(delivery.devCode ? { devCode: delivery.devCode } : {})
    });
  } catch (err) {
    next(err);
  }
});

app.post("/api/auth/verify-email", async (req, res, next) => {
  try {
    const parsed = verifyEmailSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Enter a valid email and 6-digit verification code" });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(400).json({ error: "Invalid or expired verification code" });
      return;
    }

    if (user.emailVerifiedAt) {
      res.json({ ok: true, verified: true, email: user.email });
      return;
    }

    const record = await prisma.emailVerificationCode.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" }
    });

    if (!record || record.expiresAt.getTime() < Date.now()) {
      res.status(400).json({ error: "Verification code has expired. Request a new code." });
      return;
    }

    if (record.attempts >= MAX_VERIFICATION_ATTEMPTS) {
      res.status(429).json({ error: "Too many incorrect attempts. Please request a new code." });
      return;
    }

    if (!verifyHashedCode(parsed.data.code, record.codeHash)) {
      await prisma.emailVerificationCode.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } }
      });
      res.status(400).json({ error: "Incorrect verification code. Please try again." });
      return;
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { emailVerifiedAt: new Date() }
      }),
      prisma.emailVerificationCode.deleteMany({
        where: { userId: user.id }
      })
    ]);

    res.json({ ok: true, verified: true, email: user.email });
  } catch (err) {
    next(err);
  }
});

app.post("/api/auth/resend-verification", async (req, res, next) => {
  try {
    const parsed = resendVerificationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Enter a valid email address" });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.emailVerifiedAt) {
      res.json({ ok: true, email, emailSent: true });
      return;
    }

    const latest = await prisma.emailVerificationCode.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" }
    });
    if (latest && Date.now() - latest.createdAt.getTime() < VERIFICATION_RESEND_COOLDOWN_MS) {
      res.status(429).json({ error: "Please wait 30 seconds before requesting another code." });
      return;
    }

    const delivery = await issueAndSendVerificationCode(user);
    res.json({
      ok: true,
      email: user.email,
      emailSent: delivery.delivered,
      ...(delivery.devCode ? { devCode: delivery.devCode } : {})
    });
  } catch (err) {
    next(err);
  }
});

app.post("/api/auth/login", async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: "Enter a valid email address and password.",
        code: "INVALID_INPUT"
      });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      res.status(401).json({
        error: "Incorrect email or password. Check your credentials or reset your password.",
        code: "INVALID_CREDENTIALS"
      });
      return;
    }

    if (!user.emailVerifiedAt) {
      res.status(403).json({
        error: "Please verify your email address before signing in.",
        requiresVerification: true,
        email: user.email,
        code: "EMAIL_UNVERIFIED"
      });
      return;
    }

    const { token } = await createDbSession(user.id);
    setSessionCookie(res, token);
    res.json({ user: toSafeUser(user) });
  } catch (err) {
    next(err);
  }
});

app.post("/api/auth/forgot-password", async (req, res, next) => {
  try {
    const parsed = forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Enter a valid email address." });
      return;
    }

    await ensurePasswordResetTable();
    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });

    // Return a consistent 200 response when no account matches to prevent email enumeration
    if (!user) {
      res.json({ ok: true, email, emailSent: true });
      return;
    }

    const latest = await prisma.passwordResetCode.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" }
    });
    if (latest && Date.now() - latest.createdAt.getTime() < VERIFICATION_RESEND_COOLDOWN_MS) {
      res.status(429).json({ error: "Please wait 30 seconds before requesting another reset code." });
      return;
    }

    const delivery = await issueAndSendPasswordResetCode(user);
    res.json({
      ok: true,
      email: user.email,
      emailSent: delivery.delivered,
      ...(delivery.devCode ? { devCode: delivery.devCode } : {})
    });
  } catch (err) {
    next(err);
  }
});

app.post("/api/auth/reset-password", async (req, res, next) => {
  try {
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message;
      res.status(400).json({
        error: firstIssue || "Enter a valid email, 6-digit code, and new password (at least 8 characters)."
      });
      return;
    }

    await ensurePasswordResetTable();
    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(400).json({ error: "Invalid or expired reset code." });
      return;
    }

    const record = await prisma.passwordResetCode.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" }
    });

    if (!record || record.expiresAt.getTime() < Date.now()) {
      res.status(400).json({ error: "Reset code has expired. Request a new code." });
      return;
    }

    if (record.attempts >= MAX_VERIFICATION_ATTEMPTS) {
      res.status(429).json({ error: "Too many incorrect attempts. Please request a new reset code." });
      return;
    }

    if (!verifyHashedCode(parsed.data.code, record.codeHash)) {
      const nextAttempts = record.attempts + 1;
      await prisma.passwordResetCode.update({
        where: { id: record.id },
        data: { attempts: nextAttempts }
      });
      const remaining = Math.max(0, MAX_VERIFICATION_ATTEMPTS - nextAttempts);
      res.status(400).json({
        error:
          remaining > 0
            ? `Incorrect reset code. ${remaining} ${remaining === 1 ? "attempt" : "attempts"} remaining.`
            : "Too many incorrect attempts. Please request a new reset code."
      });
      return;
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash: hashPassword(parsed.data.newPassword),
          emailVerifiedAt: user.emailVerifiedAt ?? new Date()
        }
      }),
      prisma.passwordResetCode.deleteMany({
        where: { userId: user.id }
      }),
      prisma.session.deleteMany({
        where: { userId: user.id }
      })
    ]);

    res.json({ ok: true, reset: true, email: user.email });
  } catch (err) {
    next(err);
  }
});

app.post("/api/auth/logout", async (req, res, next) => {
  try {
    const rawToken = req.cookies?.[SESSION_COOKIE_NAME];
    if (typeof rawToken === "string" && rawToken.length >= 16) {
      await prisma.session.deleteMany({
        where: { tokenHash: hashSessionToken(rawToken) }
      });
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

app.get("/api/auth/me", async (req, res, next) => {
  try {
    if (!req.user) {
      res.json({ user: null });
      return;
    }
    const settings = await prisma.portfolioSettings.findUnique({
      where: { userId: req.user.id },
      select: { headline: true }
    });
    res.json({
      user: {
        ...req.user,
        headline: settings?.headline ?? "Cloud Engineering Track · AZ-104"
      }
    });
  } catch (err) {
    next(err);
  }
});

const updateProfileSchema = z.object({
  displayName: z.string().trim().min(1).max(80),
  username: z
    .string()
    .trim()
    .min(3)
    .max(32)
    .regex(/^[a-zA-Z0-9_-]+$/, "Username may only contain letters, numbers, underscores, and hyphens"),
  headline: z.string().trim().max(160).optional()
});

app.put("/api/auth/profile", requireAuth, async (req, res, next) => {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid profile fields", details: parsed.error.flatten() });
      return;
    }

    const userId = req.user!.id;
    const nextUsername = parsed.data.username.toLowerCase();
    const nextDisplayName = parsed.data.displayName;
    const nextHeadline = parsed.data.headline ?? "Cloud Engineering Track · AZ-104";

    if (nextUsername !== req.user!.username) {
      const taken = await prisma.user.findUnique({
        where: { username: nextUsername },
        select: { id: true }
      });
      if (taken && taken.id !== userId) {
        res.status(409).json({ error: "Username is already taken" });
        return;
      }
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        displayName: nextDisplayName,
        username: nextUsername,
        portfolioSettings: {
          upsert: {
            create: { isPublic: true, headline: nextHeadline },
            update: { headline: nextHeadline }
          }
        }
      }
    });

    res.json({
      user: {
        ...toSafeUser(updated),
        headline: nextHeadline
      }
    });
  } catch (err) {
    next(err);
  }
});

// ---------------------------------------------------------------------------
// Authenticated Simulation Sessions (PostgreSQL persisted)
// ---------------------------------------------------------------------------

const createSessionSchema = z.object({
  presetId: z
    .enum(["empty", "production-vnet-start", "broken-web-db", "broken-shadowed-rdp", "broken-exposed-db"])
    .default("production-vnet-start"),
  labSlug: z.string().optional()
});

app.get("/api/simulations", requireAuth, async (req, res, next) => {
  try {
    const sessions = await prisma.simulationSession.findMany({
      where: { userId: req.user!.id },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        workspaceKey: true,
        presetId: true,
        status: true,
        updatedAt: true,
        lab: { select: { slug: true, title: true } }
      }
    });
    res.json({ sessions });
  } catch (err) {
    next(err);
  }
});

const workspaceKeySchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-zA-Z0-9._:-]+$/, "Invalid workspace key");

app.get("/api/simulations/workspace/:workspaceKey", requireAuth, async (req, res, next) => {
  try {
    const keyParsed = workspaceKeySchema.safeParse(req.params.workspaceKey);
    if (!keyParsed.success) {
      res.status(400).json({ error: "Invalid workspace key" });
      return;
    }
    const workspaceKey = keyParsed.data;
    const presetParam = String(req.query.presetId ?? "production-vnet-start");
    const allowedPresets = new Set([
      "empty",
      "production-vnet-start",
      "broken-web-db",
      "broken-shadowed-rdp",
      "broken-exposed-db"
    ]);
    const presetId = (allowedPresets.has(presetParam) ? presetParam : "production-vnet-start") as PresetId;

    const existing = await prisma.simulationSession.findUnique({
      where: {
        userId_workspaceKey: {
          userId: req.user!.id,
          workspaceKey
        }
      }
    });

    if (existing) {
      res.json({ id: existing.id, workspaceKey, state: existing.stateJson, updatedAt: existing.updatedAt });
      return;
    }

    const labSlug = typeof req.query.labSlug === "string" ? req.query.labSlug : undefined;
    const labRow = labSlug ? await prisma.labDefinition.findUnique({ where: { slug: labSlug } }) : null;
    const initialState = buildPresetState(presetId);

    const created = await prisma.simulationSession.create({
      data: {
        userId: req.user!.id,
        labId: labRow?.id ?? null,
        workspaceKey,
        presetId,
        stateJson: toJsonValue(initialState),
        activityLogJson: toJsonValue(initialState.events ?? [])
      }
    });

    res.json({ id: created.id, workspaceKey, state: created.stateJson, updatedAt: created.updatedAt });
  } catch (err) {
    next(err);
  }
});

const workspacePutSchema = z.object({
  state: simulationStateSchema,
  presetId: z
    .enum(["empty", "production-vnet-start", "broken-web-db", "broken-shadowed-rdp", "broken-exposed-db"])
    .optional(),
  labSlug: z.string().optional()
});

app.put("/api/simulations/workspace/:workspaceKey", requireAuth, async (req, res, next) => {
  try {
    const keyParsed = workspaceKeySchema.safeParse(req.params.workspaceKey);
    if (!keyParsed.success) {
      res.status(400).json({ error: "Invalid workspace key" });
      return;
    }
    const parsed = workspacePutSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid simulation state", details: parsed.error.flatten() });
      return;
    }
    const workspaceKey = keyParsed.data;
    const labRow = parsed.data.labSlug
      ? await prisma.labDefinition.findUnique({ where: { slug: parsed.data.labSlug } })
      : null;

    const saved = await prisma.simulationSession.upsert({
      where: {
        userId_workspaceKey: {
          userId: req.user!.id,
          workspaceKey
        }
      },
      update: {
        stateJson: toJsonValue(parsed.data.state),
        activityLogJson: toJsonValue(parsed.data.state.events ?? [])
      },
      create: {
        userId: req.user!.id,
        labId: labRow?.id ?? null,
        workspaceKey,
        presetId: parsed.data.presetId ?? "production-vnet-start",
        stateJson: toJsonValue(parsed.data.state),
        activityLogJson: toJsonValue(parsed.data.state.events ?? [])
      }
    });

    res.json({ id: saved.id, workspaceKey, updatedAt: saved.updatedAt });
  } catch (err) {
    next(err);
  }
});

const workspaceResetSchema = z.object({
  presetId: z
    .enum(["empty", "production-vnet-start", "broken-web-db", "broken-shadowed-rdp", "broken-exposed-db"])
    .default("production-vnet-start"),
  labSlug: z.string().optional()
});

app.post("/api/simulations/workspace/:workspaceKey/reset", requireAuth, async (req, res, next) => {
  try {
    const keyParsed = workspaceKeySchema.safeParse(req.params.workspaceKey);
    if (!keyParsed.success) {
      res.status(400).json({ error: "Invalid workspace key" });
      return;
    }
    const parsed = workspaceResetSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid reset payload" });
      return;
    }
    const workspaceKey = keyParsed.data;
    const fresh = buildPresetState(parsed.data.presetId as PresetId);
    const labRow = parsed.data.labSlug
      ? await prisma.labDefinition.findUnique({ where: { slug: parsed.data.labSlug } })
      : null;

    const saved = await prisma.simulationSession.upsert({
      where: {
        userId_workspaceKey: {
          userId: req.user!.id,
          workspaceKey
        }
      },
      update: {
        presetId: parsed.data.presetId,
        stateJson: toJsonValue(fresh),
        activityLogJson: toJsonValue(fresh.events ?? [])
      },
      create: {
        userId: req.user!.id,
        labId: labRow?.id ?? null,
        workspaceKey,
        presetId: parsed.data.presetId,
        stateJson: toJsonValue(fresh),
        activityLogJson: toJsonValue(fresh.events ?? [])
      }
    });

    res.json({ id: saved.id, workspaceKey, state: fresh, updatedAt: saved.updatedAt });
  } catch (err) {
    next(err);
  }
});

app.post("/api/simulations", requireAuth, async (req, res, next) => {
  try {
    const parsed = createSessionSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid simulation session payload", details: parsed.error.flatten() });
      return;
    }

    let labId: string | null = null;
    if (parsed.data.labSlug) {
      const labRow = await prisma.labDefinition.findUnique({ where: { slug: parsed.data.labSlug } });
      if (labRow) labId = labRow.id;
    }

    const state = buildPresetState(parsed.data.presetId as PresetId);
    const created = await prisma.simulationSession.create({
      data: {
        userId: req.user!.id,
        labId,
        presetId: parsed.data.presetId,
        stateJson: toJsonValue(state),
        activityLogJson: toJsonValue(state.events ?? [])
      }
    });

    res.status(201).json({ id: created.id, state });
  } catch (err) {
    next(err);
  }
});

app.get("/api/simulations/:id", requireAuth, async (req, res, next) => {
  try {
    const session = await prisma.simulationSession.findFirst({
      where: { id: String(req.params.id), userId: req.user!.id }
    });
    if (!session) {
      res.status(404).json({ error: "Simulation session not found" });
      return;
    }
    res.json({ id: session.id, state: session.stateJson });
  } catch (err) {
    next(err);
  }
});

const updateStateSchema = z.object({ state: simulationStateSchema });

app.put("/api/simulations/:id", requireAuth, async (req, res, next) => {
  try {
    const parsed = updateStateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid simulation state", details: parsed.error.flatten() });
      return;
    }

    const existing = await prisma.simulationSession.findFirst({
      where: { id: String(req.params.id), userId: req.user!.id }
    });
    if (!existing) {
      res.status(404).json({ error: "Simulation session not found" });
      return;
    }

    const updated = await prisma.simulationSession.update({
      where: { id: existing.id },
      data: {
        stateJson: toJsonValue(parsed.data.state),
        activityLogJson: toJsonValue(parsed.data.state.events ?? [])
      }
    });
    res.json({ id: updated.id, state: updated.stateJson, updatedAt: updated.updatedAt });
  } catch (err) {
    next(err);
  }
});

const cliSchema = z.object({ command: z.string().max(500) });

app.post("/api/simulations/:id/cli", requireAuth, async (req, res, next) => {
  try {
    const existing = await prisma.simulationSession.findFirst({
      where: { id: String(req.params.id), userId: req.user!.id }
    });
    if (!existing) {
      res.status(404).json({ error: "Simulation session not found" });
      return;
    }
    const parsed = cliSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid CLI command payload" });
      return;
    }

    const currentState = existing.stateJson as unknown as SimulationState;
    const result = executeCliCommand(currentState, parsed.data.command);

    await prisma.simulationSession.update({
      where: { id: existing.id },
      data: {
        stateJson: toJsonValue(result.state),
        activityLogJson: toJsonValue(result.state.events ?? [])
      }
    });
    await prisma.simulationEvent.create({
      data: {
        sessionId: existing.id,
        eventType: "CLI_COMMAND",
        summary: parsed.data.command,
        payloadJson: toJsonValue(result.entry)
      }
    });

    res.json({ state: result.state, entry: result.entry });
  } catch (err) {
    next(err);
  }
});

// ---------------------------------------------------------------------------
// Server-Side Deterministic Lab Evaluation & Attempt Persistence
// ---------------------------------------------------------------------------

const evaluateLabSchema = z.object({
  state: simulationStateSchema,
  mode: z.enum(["guided", "challenge", "break-fix"]).default("guided"),
  hintsUsed: z.number().int().min(0).max(50).default(0),
  durationSeconds: z.number().int().min(0).max(86400).default(0),
  sessionId: z.string().optional()
});

app.post("/api/labs/:labId/evaluate", requireAuth, async (req, res, next) => {
  try {
    const labSlug = String(req.params.labId);
    const lab = LABS.find((l) => l.id === labSlug);
    if (!lab) {
      res.status(404).json({ error: `Lab "${labSlug}" not found` });
      return;
    }

    const parsed = evaluateLabSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid evaluation payload", details: parsed.error.flatten() });
      return;
    }

    const candidateState = parsed.data.state as unknown as SimulationState;
    const result = evaluateLab(candidateState, lab);

    const labDef = await prisma.labDefinition.findUnique({ where: { slug: lab.id } });
    let attemptId: string | undefined;

    if (labDef) {
      let validSessionId: string | null = null;
      if (parsed.data.sessionId) {
        const owned = await prisma.simulationSession.findFirst({
          where: { id: parsed.data.sessionId, userId: req.user!.id },
          select: { id: true }
        });
        if (owned) validSessionId = owned.id;
      }

      const attempt = await prisma.labAttempt.create({
        data: {
          userId: req.user!.id,
          labId: labDef.id,
          sessionId: validSessionId,
          mode: parsed.data.mode,
          score: result.score,
          maxScore: result.maxScore,
          passed: result.passed,
          resultsJson: toJsonValue(result),
          hintsUsed: parsed.data.hintsUsed,
          durationSeconds: parsed.data.durationSeconds
        }
      });
      attemptId = attempt.id;

      if (result.passed) {
        for (const skill of lab.skills) {
          await prisma.skillEvidence.upsert({
            where: {
              userId_sourceType_sourceId_skillSlug: {
                userId: req.user!.id,
                sourceType: "LAB",
                sourceId: lab.id,
                skillSlug: skill
              }
            },
            update: { score: result.score, earnedAt: new Date() },
            create: {
              userId: req.user!.id,
              domain: lab.moduleSlug,
              skillSlug: skill,
              sourceType: "LAB",
              sourceId: lab.id,
              score: result.score
            }
          });
        }
      }
    }

    res.json({
      ...result,
      evaluatedBy: "server",
      attemptId
    });
  } catch (err) {
    next(err);
  }
});

// Stateless validation endpoint (backwards-compatible with direct API probes)
const validateSchema = z.object({
  labId: z.string(),
  state: simulationStateSchema
});

app.post("/api/validate", (req, res) => {
  const parsed = validateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid validation request", details: parsed.error.flatten() });
    return;
  }
  const lab = LABS.find((l) => l.id === parsed.data.labId);
  if (!lab) {
    res.status(404).json({ error: `Lab "${parsed.data.labId}" not found` });
    return;
  }
  const candidateState = parsed.data.state as unknown as SimulationState;
  const result = evaluateLab(candidateState, lab);
  res.json({ ...result, evaluatedBy: "server" });
});

// ---------------------------------------------------------------------------
// Progressive AI Mentor (provider abstraction; local deterministic default)
// ---------------------------------------------------------------------------

const mentorHintSchema = z.object({
  labId: z.string().optional(),
  lessonId: z.string().optional(),
  state: simulationStateSchema.optional(),
  hintLevel: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(1),
  question: z.string().max(400).optional()
});

app.post("/api/mentor/hint", async (req, res, next) => {
  try {
    const parsed = mentorHintSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid mentor hint request", details: parsed.error.flatten() });
      return;
    }

    const provider = getMentorProvider();
    const hint = await provider.getHint({
      labId: parsed.data.labId,
      lessonId: parsed.data.lessonId,
      state: parsed.data.state as unknown as SimulationState | undefined,
      hintLevel: parsed.data.hintLevel as MentorHintLevel,
      question: parsed.data.question
    });
    res.json(hint);
  } catch (err) {
    next(err);
  }
});

// ---------------------------------------------------------------------------
// Progress & Public Portfolio
// ---------------------------------------------------------------------------

app.get("/api/progress", requireAuth, async (req, res, next) => {
  try {
    const [lessonProgress, labAttempts, skillEvidence] = await Promise.all([
      prisma.lessonProgress.findMany({
        where: { userId: req.user!.id },
        include: { lesson: { select: { slug: true, title: true } } }
      }),
      prisma.labAttempt.findMany({
        where: { userId: req.user!.id },
        orderBy: { submittedAt: "desc" },
        include: { lab: { select: { slug: true, title: true, moduleSlug: true } } }
      }),
      prisma.skillEvidence.findMany({
        where: { userId: req.user!.id },
        orderBy: { earnedAt: "desc" }
      })
    ]);

    res.json({ lessonProgress, labAttempts, skillEvidence });
  } catch (err) {
    next(err);
  }
});

const lessonProgressSchema = z.object({
  currentStep: z.number().int().min(0).default(0),
  completed: z.boolean().default(false),
  score: z.number().int().min(0).max(100).optional()
});

app.put("/api/lessons/:lessonId/progress", requireAuth, async (req, res, next) => {
  try {
    const parsed = lessonProgressSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid lesson progress payload" });
      return;
    }

    const lesson = await prisma.lesson.findUnique({ where: { slug: String(req.params.lessonId) } });
    if (!lesson) {
      res.status(404).json({ error: "Lesson not found" });
      return;
    }

    const progress = await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId: req.user!.id,
          lessonId: lesson.id
        }
      },
      update: {
        currentStep: parsed.data.currentStep,
        completed: parsed.data.completed,
        score: parsed.data.score,
        completedAt: parsed.data.completed ? new Date() : undefined
      },
      create: {
        userId: req.user!.id,
        lessonId: lesson.id,
        currentStep: parsed.data.currentStep,
        completed: parsed.data.completed,
        score: parsed.data.score,
        completedAt: parsed.data.completed ? new Date() : null
      }
    });

    res.json({ progress });
  } catch (err) {
    next(err);
  }
});

// ---------------------------------------------------------------------------
// Account-Scoped Lesson Study Notes (PostgreSQL persisted)
// ---------------------------------------------------------------------------

const lessonNoteSchema = z.object({
  content: z.string().max(50000)
});

app.get("/api/notes", requireAuth, async (req, res, next) => {
  try {
    const notes = await prisma.lessonNote.findMany({
      where: { userId: req.user!.id },
      orderBy: { updatedAt: "desc" },
      select: { lessonSlug: true, content: true, updatedAt: true }
    });
    res.json({ notes });
  } catch (err) {
    next(err);
  }
});

app.get("/api/notes/:lessonSlug", requireAuth, async (req, res, next) => {
  try {
    const lessonSlug = String(req.params.lessonSlug);
    const note = await prisma.lessonNote.findUnique({
      where: {
        userId_lessonSlug: {
          userId: req.user!.id,
          lessonSlug
        }
      },
      select: { lessonSlug: true, content: true, updatedAt: true }
    });
    res.json({
      lessonSlug,
      content: note?.content ?? "",
      updatedAt: note?.updatedAt ?? null
    });
  } catch (err) {
    next(err);
  }
});

app.put("/api/notes/:lessonSlug", requireAuth, async (req, res, next) => {
  try {
    const lessonSlug = String(req.params.lessonSlug);
    const parsed = lessonNoteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid note content", details: parsed.error.flatten() });
      return;
    }

    const note = await prisma.lessonNote.upsert({
      where: {
        userId_lessonSlug: {
          userId: req.user!.id,
          lessonSlug
        }
      },
      update: { content: parsed.data.content },
      create: {
        userId: req.user!.id,
        lessonSlug,
        content: parsed.data.content
      },
      select: { lessonSlug: true, content: true, updatedAt: true }
    });

    res.json(note);
  } catch (err) {
    next(err);
  }
});

app.get("/api/portfolio/:username", async (req, res, next) => {
  try {
    const username = String(req.params.username).toLowerCase();
    const user = await prisma.user.findUnique({
      where: { username },
      include: {
        portfolioSettings: true,
        skillEvidence: { orderBy: { earnedAt: "desc" } },
        labAttempts: {
          where: { passed: true },
          orderBy: { submittedAt: "desc" },
          include: { lab: { select: { slug: true, title: true, difficulty: true, moduleSlug: true } } }
        }
      }
    });

    if (!user || !user.portfolioSettings?.isPublic) {
      res.status(404).json({ error: "Public portfolio not found" });
      return;
    }

    res.json({
      profile: {
        username: user.username,
        displayName: user.displayName,
        headline: user.portfolioSettings.headline,
        bio: user.portfolioSettings.bio
      },
      skills: user.skillEvidence,
      completedLabs: user.labAttempts.map((a) => ({
        labSlug: a.lab.slug,
        title: a.lab.title,
        difficulty: a.lab.difficulty,
        mode: a.mode,
        score: a.score,
        maxScore: a.maxScore,
        submittedAt: a.submittedAt
      }))
    });
  } catch (err) {
    next(err);
  }
});

// ---------------------------------------------------------------------------
// Error Handler (JSON only, no stack trace leaks)
// ---------------------------------------------------------------------------

function isDatabaseConnectivityError(err: Error & { code?: string; name?: string }): boolean {
  const code = err.code ?? "";
  const name = err.name ?? "";
  const msg = err.message ?? "";
  if (
    name === "PrismaClientInitializationError" ||
    code === "P1000" ||
    code === "P1001" ||
    code === "P1002" ||
    code === "P1008" ||
    code === "P1017"
  ) {
    return true;
  }
  return /ENOTFOUND|ECONNREFUSED|ETIMEDOUT|tenant\/user.*not found|can't reach database server|connection.*closed/i.test(
    msg
  );
}

app.use(
  (
    err: Error & { status?: number; type?: string; code?: string },
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    if (err.type === "entity.parse.failed" || err instanceof SyntaxError) {
      res.status(400).json({ error: "Malformed JSON request body" });
      return;
    }
    if (isDatabaseConnectivityError(err)) {
      console.error("[EXILO API DB Error]", err.code ?? err.name, err.message);
      res.status(503).json({
        error: "Authentication service cannot reach the database right now. Please try again shortly.",
        code: "DATABASE_UNAVAILABLE"
      });
      return;
    }
    const status = typeof err.status === "number" && err.status >= 400 && err.status < 600 ? err.status : 500;
    if (status === 500) {
      console.error("[EXILO API Error]", err.code ?? err.name, err.message);
    }
    res.status(status).json({ error: status === 500 ? "Internal server error" : err.message });
  }
);

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`EXILO API listening on http://localhost:${PORT}`);
  });
}

export default app;
