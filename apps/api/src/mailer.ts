import nodemailer from "nodemailer";

export interface SendEmailResult {
  delivered: boolean;
  provider: "smtp" | "resend" | "console";
  error?: string;
}

export type SendVerificationEmailResult = SendEmailResult;

async function deliverEmail(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
  consoleFallbackLabel: string;
}): Promise<SendEmailResult> {
  // 1. Prefer SMTP (e.g. Gmail App Password — works to any email without a custom domain)
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpUser && smtpPass) {
    const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
    const port = Number(process.env.SMTP_PORT || 465);
    const from = process.env.SMTP_FROM?.trim() || `EXILO <${smtpUser}>`;

    try {
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user: smtpUser, pass: smtpPass }
      });

      await transporter.sendMail({
        from,
        to: params.to,
        subject: params.subject,
        text: params.text,
        html: params.html
      });

      return { delivered: true, provider: "smtp" };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "SMTP error";
      console.error(`[EXILO Mailer] SMTP error: ${msg}`);
      return { delivered: false, provider: "smtp", error: msg };
    }
  }

  // 2. Fallback to Resend API if configured
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.MAIL_FROM?.trim() || "EXILO <onboarding@resend.dev>";

  if (!apiKey) {
    console.log(
      `[EXILO Mailer] No SMTP_USER/SMTP_PASS or RESEND_API_KEY configured. ${params.consoleFallbackLabel}`
    );
    return { delivered: false, provider: "console" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text
      })
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      console.error(`[EXILO Mailer] Resend error (${res.status}): ${errBody}`);
      return { delivered: false, provider: "resend", error: `Email delivery failed (${res.status})` };
    }

    return { delivered: true, provider: "resend" };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Network error";
    console.error(`[EXILO Mailer] Failed to send email: ${msg}`);
    return { delivered: false, provider: "resend", error: msg };
  }
}

export async function sendVerificationEmail(params: {
  to: string;
  displayName: string;
  code: string;
}): Promise<SendEmailResult> {
  const subject = `${params.code} is your EXILO verification code`;
  const text = [
    `Hi ${params.displayName},`,
    "",
    `Your EXILO email verification code is: ${params.code}`,
    "",
    "This code expires in 10 minutes. Enter it on the verification page to activate your account and sign in.",
    "",
    "If you did not create an EXILO account, you can safely ignore this email."
  ].join("\n");

  const html = `
    <div style="font-family:'IBM Plex Sans',system-ui,-apple-system,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;background:#111317;color:#eef0f5;border-radius:12px;">
      <p style="margin:0 0 8px;font-family:ui-monospace,SFMono-Regular,monospace;font-size:12px;color:#60a5fa;">
        EXILO · Azure infrastructure labs
      </p>
      <h1 style="margin:0 0 16px;font-size:22px;font-weight:500;color:#ffffff;">
        Verify your email address
      </h1>
      <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#a3a9b8;">
        Hi ${escapeHtml(params.displayName)}, enter the 6-digit verification code below to confirm your email and activate your EXILO account:
      </p>
      <div style="margin:0 0 24px;padding:18px 20px;text-align:center;background:#171a20;border:1px solid #2b3240;border-radius:8px;font-family:ui-monospace,SFMono-Regular,monospace;font-size:32px;font-weight:600;letter-spacing:0.28em;color:#ffffff;">
        ${escapeHtml(params.code)}
      </div>
      <p style="margin:0;font-size:12px;line-height:1.5;color:#7e8699;">
        This code expires in 10 minutes. If you did not request this, you can safely ignore this email.
      </p>
    </div>
  `.trim();

  return await deliverEmail({
    to: params.to,
    subject,
    text,
    html,
    consoleFallbackLabel: `Verification code for ${params.to}: ${params.code}`
  });
}

export async function sendPasswordResetEmail(params: {
  to: string;
  displayName: string;
  code: string;
}): Promise<SendEmailResult> {
  const subject = `${params.code} is your EXILO password reset code`;
  const text = [
    `Hi ${params.displayName},`,
    "",
    `Your EXILO password reset code is: ${params.code}`,
    "",
    "This code expires in 10 minutes. Enter it on the password reset page to choose a new password.",
    "",
    "If you did not request a password reset, you can safely ignore this email — your password will remain unchanged."
  ].join("\n");

  const html = `
    <div style="font-family:'IBM Plex Sans',system-ui,-apple-system,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;background:#111317;color:#eef0f5;border-radius:12px;">
      <p style="margin:0 0 8px;font-family:ui-monospace,SFMono-Regular,monospace;font-size:12px;color:#60a5fa;">
        EXILO · Password reset
      </p>
      <h1 style="margin:0 0 16px;font-size:22px;font-weight:500;color:#ffffff;">
        Reset your password
      </h1>
      <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#a3a9b8;">
        Hi ${escapeHtml(params.displayName)}, enter the 6-digit code below to set a new password for your EXILO account:
      </p>
      <div style="margin:0 0 24px;padding:18px 20px;text-align:center;background:#171a20;border:1px solid #2b3240;border-radius:8px;font-family:ui-monospace,SFMono-Regular,monospace;font-size:32px;font-weight:600;letter-spacing:0.28em;color:#ffffff;">
        ${escapeHtml(params.code)}
      </div>
      <p style="margin:0;font-size:12px;line-height:1.5;color:#7e8699;">
        This code expires in 10 minutes. If you did not request a password reset, ignore this message and your password will not change.
      </p>
    </div>
  `.trim();

  return await deliverEmail({
    to: params.to,
    subject,
    text,
    html,
    consoleFallbackLabel: `Password reset code for ${params.to}: ${params.code}`
  });
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
