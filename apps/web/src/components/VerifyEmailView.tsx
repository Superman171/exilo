"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, MailCheck, RefreshCw } from "lucide-react";
import { resendVerificationCode, verifyEmailCode } from "@/lib/api";

export function VerifyEmailView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") ?? "";
  const nextParam = searchParams.get("next");
  const emailSentParam = searchParams.get("sent");

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(
    emailSentParam === "0"
      ? "Email delivery is not configured yet on the server (RESEND_API_KEY). Ask the admin or check server logs for your 6-digit code."
      : initialEmail
        ? `We sent a 6-digit verification code to ${initialEmail}.`
        : "Enter your email and 6-digit verification code."
  );
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => {
      setCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanCode = code.replace(/\D/g, "").slice(0, 6);
    if (cleanCode.length !== 6) {
      setError("Please enter the full 6-digit code.");
      return;
    }

    setSubmitting(true);
    try {
      await verifyEmailCode(email.trim(), cleanCode);
      setVerified(true);
      const qs = new URLSearchParams({ verified: "1", email: email.trim() });
      if (nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")) {
        qs.set("next", nextParam);
      }
      setTimeout(() => {
        router.push(`/login?${qs.toString()}`);
      }, 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim() || cooldown > 0 || resending) return;
    setError(null);
    setResending(true);
    try {
      const res = await resendVerificationCode(email.trim());
      setCooldown(30);
      setInfo(
        res.emailSent
          ? `A new 6-digit verification code was sent to ${res.email}.`
          : "A new verification code was generated (configure RESEND_API_KEY on the API server to deliver emails)."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend code");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-56px)] max-w-lg items-center px-4 py-12 sm:px-6">
      <div className="w-full rounded-xl border border-border bg-bg-elevated p-7 sm:p-10">
        <Link
          href="/register"
          className="inline-flex items-center gap-1.5 text-xs text-fg-muted hover:text-fg"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to registration
        </Link>

        <div className="mt-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-strong bg-bg-subtle">
            <MailCheck className="h-5 w-5 text-accent" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-fg">
              Verify your email
            </h1>
            <p className="text-xs text-fg-muted">
              Confirm your email address to activate your EXILO account
            </p>
          </div>
        </div>

        {verified ? (
          <div className="mt-6 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-success">
            <div className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4" />
              Email verified! Redirecting you to Sign in…
            </div>
          </div>
        ) : (
          <>
            {info && (
              <div className="mt-5 rounded-md border border-border bg-bg-subtle/70 px-3.5 py-2.5 text-xs leading-relaxed text-fg-muted">
                {info}
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-800 dark:border-red-500/40 dark:bg-red-950/50 dark:text-red-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-fg" htmlFor="verify-email">
                  Email address
                </label>
                <input
                  id="verify-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-md border border-border bg-bg px-3.5 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-fg" htmlFor="verify-code">
                  6-digit verification code
                </label>
                <input
                  id="verify-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  maxLength={6}
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="w-full rounded-md border border-border bg-bg px-3.5 py-2.5 text-center font-mono text-2xl font-semibold tracking-[0.35em] text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || code.length !== 6}
                className="w-full rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-50"
              >
                {submitting ? "Verifying…" : "Verify email & continue to Sign in"}
              </button>
            </form>

            <div className="mt-5 flex items-center justify-between text-xs text-fg-muted">
              <span>Didn&apos;t receive the code?</span>
              <button
                type="button"
                onClick={handleResend}
                disabled={resending || cooldown > 0 || !email.trim()}
                className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw className={`h-3 w-3 ${resending ? "animate-spin" : ""}`} />
                {cooldown > 0 ? `Resend in ${cooldown}s` : resending ? "Sending…" : "Resend code"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
