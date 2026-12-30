"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { ArrowLeft, MailCheck, RefreshCw } from "lucide-react";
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
      ? "Email delivery is currently unavailable on this server. Check with your workspace administrator for the 6-digit code."
      : initialEmail
        ? `A 6-digit verification code was sent to ${initialEmail}.`
        : "Enter your email address and 6-digit verification code."
  );
  const [verified, setVerified] = useState(false);
  const redirectTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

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
      setError("Enter the full 6-digit verification code");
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
      redirectTimerRef.current = window.setTimeout(() => {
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
          : "A new verification code was generated on the server."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend code");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-56px)] max-w-lg items-center px-4 py-12 sm:px-6">
      <div className="w-full rounded-2xl border border-border bg-bg-elevated p-6 sm:p-8">
        <Link
          href="/register"
          className="inline-flex items-center gap-1.5 text-xs text-fg-muted transition-colors duration-150 hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          Back to registration
        </Link>

        <div className="mt-5 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-bg-subtle">
            <MailCheck className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="text-xl font-medium tracking-[-0.01em] text-fg">
              Verify your email
            </h1>
            <p className="text-xs text-fg-muted">
              Confirm your email address to activate your EXILO account
            </p>
          </div>
        </div>

        {verified ? (
          <div className="mt-6">
            <Banner
              status="success"
              title="Email verified"
              description="Redirecting to sign in."
            />
          </div>
        ) : (
          <>
            {info && (
              <div className="mt-5">
                <Banner status="info" title={info} />
              </div>
            )}

            {error && (
              <div className="mt-4">
                <Banner status="error" title={error} />
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <TextInput
                label="Email address"
                type="email"
                isRequired
                value={email}
                onChange={(val) => setEmail(val)}
                placeholder="you@example.com"
                width="100%"
              />

              <TextInput
                label="6-digit verification code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                isRequired
                placeholder="123456"
                value={code}
                onChange={(val) => setCode(val.replace(/\D/g, "").slice(0, 6))}
                width="100%"
                controlClassName="font-mono tracking-[0.2em] tabular-nums"
              />

              <Button
                type="submit"
                variant="primary"
                width="100%"
                isLoading={submitting}
                isDisabled={code.length !== 6}
                label={submitting ? "Verifying" : "Verify email and continue"}
              />
            </form>

            <div className="mt-5 flex items-center justify-between text-xs text-fg-muted">
              <span>Did not receive the code?</span>
              <button
                type="button"
                onClick={() => void handleResend()}
                disabled={resending || cooldown > 0 || !email.trim()}
                className="inline-flex items-center gap-1.5 font-mono font-medium tabular-nums text-accent transition-colors duration-150 hover:text-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`}
                  strokeWidth={1.5}
                />
                {cooldown > 0 ? `Resend in ${cooldown}s` : resending ? "Sending" : "Resend code"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
