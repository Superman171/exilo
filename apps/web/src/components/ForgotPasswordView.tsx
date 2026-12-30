"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { ArrowLeft, Eye, EyeOff, KeyRound, RefreshCw } from "lucide-react";
import { requestPasswordReset, resetPasswordWithCode } from "@/lib/api";

export function ForgotPasswordView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") ?? "";
  const nextParam = searchParams.get("next");

  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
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

  const loginBackHref = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
    ? `/login?next=${encodeURIComponent(nextParam)}`
    : "/login";

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanedEmail = email.trim();
    if (!cleanedEmail) {
      setError("Enter your account email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await requestPasswordReset(cleanedEmail);
      setStep("reset");
      setCooldown(30);
      if (res.devCode) {
        setInfo(`Local development reset code for ${res.email}: ${res.devCode}`);
      } else if (res.emailSent) {
        setInfo(
          `If an account exists for ${res.email}, a 6-digit password reset code has been sent.`
        );
      } else {
        setInfo(
          "A password reset code was generated, but email delivery is currently unavailable on this server."
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send password reset code");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim() || cooldown > 0 || resending) return;
    setError(null);
    setResending(true);
    try {
      const res = await requestPasswordReset(email.trim());
      setCooldown(30);
      if (res.devCode) {
        setInfo(`Local development reset code for ${res.email}: ${res.devCode}`);
      } else if (res.emailSent) {
        setInfo(`A new 6-digit reset code was sent to ${res.email}.`);
      } else {
        setInfo("A new reset code was generated on the server.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend reset code");
    } finally {
      setResending(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanCode = code.replace(/\D/g, "").slice(0, 6);
    if (cleanCode.length !== 6) {
      setError("Enter the full 6-digit reset code.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await resetPasswordWithCode({
        email: email.trim(),
        code: cleanCode,
        newPassword
      });
      setCompleted(true);
      const qs = new URLSearchParams({ reset: "1", email: email.trim() });
      if (nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")) {
        qs.set("next", nextParam);
      }
      redirectTimerRef.current = window.setTimeout(() => {
        router.push(`/login?${qs.toString()}`);
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-56px)] max-w-lg items-center px-4 py-12 sm:px-6">
      <div className="w-full rounded-2xl border border-border bg-bg-elevated p-6 sm:p-8">
        <Link
          href={loginBackHref}
          className="inline-flex items-center gap-1.5 text-xs text-fg-muted transition-colors duration-150 hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          Back to sign in
        </Link>

        <div className="mt-5 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-bg-subtle">
            <KeyRound className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="text-xl font-medium tracking-[-0.01em] text-fg">
              Reset your password
            </h1>
            <p className="text-xs text-fg-muted">
              {step === "request"
                ? "Enter your account email to receive a 6-digit reset code"
                : "Enter the 6-digit code from your email and choose a new password"}
            </p>
          </div>
        </div>

        {completed ? (
          <div className="mt-6">
            <Banner
              status="success"
              title="Password updated"
              description="Redirecting you to sign in with your new password."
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

            {step === "request" ? (
              <form onSubmit={handleRequestCode} className="mt-6 space-y-4">
                <TextInput
                  label="Email address"
                  type="email"
                  isRequired
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(val) => {
                    setEmail(val);
                    setError(null);
                  }}
                  width="100%"
                />

                <Button
                  type="submit"
                  variant="primary"
                  width="100%"
                  isLoading={submitting}
                  label={submitting ? "Sending reset code" : "Send reset code"}
                />

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setStep("reset");
                    }}
                    className="text-xs text-fg-muted transition-colors duration-150 hover:text-fg"
                  >
                    Already have a 6-digit reset code? Enter it now
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
                <TextInput
                  label="Email address"
                  type="email"
                  isRequired
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(val) => {
                    setEmail(val);
                    setError(null);
                  }}
                  width="100%"
                />

                <TextInput
                  label="6-digit reset code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  isRequired
                  placeholder="123456"
                  value={code}
                  onChange={(val) => {
                    setCode(val.replace(/\D/g, "").slice(0, 6));
                    setError(null);
                  }}
                  width="100%"
                  controlClassName="font-mono tracking-[0.2em] tabular-nums"
                />

                <div className="space-y-1.5">
                  <span className="block text-sm font-medium text-fg">New password</span>
                  <div className="relative">
                    <TextInput
                      label="New password"
                      isLabelHidden
                      type={showPassword ? "text" : "password"}
                      isRequired
                      autoComplete="new-password"
                      placeholder="At least 8 characters"
                      value={newPassword}
                      onChange={(val) => {
                        setNewPassword(val);
                        setError(null);
                      }}
                      width="100%"
                      controlClassName="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-fg-subtle transition-colors duration-150 hover:bg-bg-subtle hover:text-fg"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" strokeWidth={1.5} />
                      ) : (
                        <Eye className="h-4 w-4" strokeWidth={1.5} />
                      )}
                    </button>
                  </div>
                </div>

                <TextInput
                  label="Confirm new password"
                  type={showPassword ? "text" : "password"}
                  isRequired
                  autoComplete="new-password"
                  placeholder="Re-enter your new password"
                  value={confirmPassword}
                  onChange={(val) => {
                    setConfirmPassword(val);
                    setError(null);
                  }}
                  status={
                    confirmPassword.length > 0 && confirmPassword !== newPassword
                      ? { type: "error", message: "Passwords do not match" }
                      : undefined
                  }
                  width="100%"
                />

                <Button
                  type="submit"
                  variant="primary"
                  width="100%"
                  isLoading={submitting}
                  isDisabled={code.length !== 6 || newPassword.length < 8}
                  label={submitting ? "Updating password" : "Update password"}
                />

                <div className="flex items-center justify-between pt-1 text-xs text-fg-muted">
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
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
