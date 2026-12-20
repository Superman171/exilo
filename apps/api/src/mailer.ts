import nodemailer from "nodemailer";

export interface SendVerificationEmailResult {
  delivered: boolean;
  provider: "smtp" | "resend" | "console";
  error?: string;
}

export async function sendVerificationEmail(params: {
  to: string;
  displayName: string;
  code: string;
}): Promise<SendVerificationEmailResult> {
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
    <div style="font-family:Inter,system-ui,-apple-system,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;background:#090c12;color:#f1f3f5;border-radius:12px;">
      <p style="margin:0 0 8px;font-family:monospace;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#38bdf8;">
        EXILO · EXPERIENCE THE POSSIBLE
      </p>
      <h1 style="margin:0 0 16px;font-size:22px;font-weight:600;color:#ffffff;">
        Verify your email address
      </h1>
      <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#9ca3af;">
        Hi ${escapeHtml(params.displayName)}, enter the 6-digit verification code below to confirm your email and activate your EXILO account:
      </p>
      <div style="margin:0 0 24px;padding:18px 20px;text-align:center;background:#111620;border:1px solid #232b3b;border-radius:8px;font-family:ui-monospace,SFMono-Regular,monospace;font-size:32px;font-weight:700;letter-spacing:0.28em;color:#ffffff;">
        ${escapeHtml(params.code)}
      </div>
      <p style="margin:0;font-size:12px;line-height:1.5;color:#6b7280;">
        This code expires in 10 minutes. If you didn&apos;t request this, you can safely ignore this email.
      </p>
    </div>
  `.trim();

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
        subject,
        text,
        html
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
      `[EXILO Mailer] No SMTP_USER/SMTP_PASS or RESEND_API_KEY configured. Verification code for ${params.to}: ${params.code}`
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
        subject,
        html,
        text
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

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
