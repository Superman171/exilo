"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { TextInput } from "@astryxdesign/core/TextInput";
import { CheckCircle2, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { loginWithEmail, registerAccount } from "@/lib/api";
import { loadActivity, saveActivity } from "@/lib/storage";

interface AuthPageViewProps {
  mode: "login" | "register";
}

function getSafeNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/dashboard";
  return raw;
}

export function AuthPageView({ mode }: AuthPageViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeNext(searchParams.get("next"));
  const verifiedParam = searchParams.get("verified") === "1";
  const resetParam = searchParams.get("reset") === "1";
  const prefillEmail = searchParams.get("email") ?? "";

  const [email, setEmail] = useState(prefillEmail);
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [invalidCredentials, setInvalidCredentials] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === "register";
  const nextQuery = searchParams.get("next") ? `?next=${encodeURIComponent(nextPath)}` : "";
  const switchHref = isRegister ? `/login${nextQuery}` : `/register${nextQuery}`;

  const forgotPasswordQs = new URLSearchParams();
  if (email.trim()) forgotPasswordQs.set("email", email.trim());
  if (searchParams.get("next")) forgotPasswordQs.set("next", nextPath);
  const forgotPasswordHref = forgotPasswordQs.toString()
    ? `/forgot-password?${forgotPasswordQs.toString()}`
    : "/forgot-password";

  const handleModeChange = (nextMode: string) => {
    if (nextMode === mode) return;
    router.push(nextMode === "register" ? `/register${nextQuery}` : `/login${nextQuery}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInvalidCredentials(false);
    setUnverifiedEmail(null);
    setSubmitting(true);
    try {
      if (isRegister) {
        const res = await registerAccount({ email, username, password, displayName });
        const qs = new URLSearchParams({
          email: res.email,
          sent: res.emailSent ? "1" : "0"
        });
        if (searchParams.get("next")) {
          qs.set("next", nextPath);
        }
        router.push(`/verify-email?${qs.toString()}`);
        return;
      }

      const loggedIn = await loginWithEmail(email, password);
      const act = loadActivity(loggedIn.id);
      saveActivity(
        {
          ...act,
          profile: {
            ...act.profile,
            displayName: loggedIn.displayName,
            username: loggedIn.username,
            headline: loggedIn.headline || act.profile.headline
          }
        },
        loggedIn.id
      );

      window.dispatchEvent(new Event("exilo-auth-changed"));
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      const apiErr = err as Error & {
        status?: number;
        data?: { requiresVerification?: boolean; email?: string; code?: string };
      };
      if (apiErr.data?.requiresVerification) {
        setUnverifiedEmail(apiErr.data.email || email.trim());
      }
      if (apiErr.status === 401 || apiErr.data?.code === "INVALID_CREDENTIALS") {
        setInvalidCredentials(true);
      }
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-56px)] max-w-[1440px] items-center justify-center px-4 py-10 sm:px-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-border bg-bg-elevated lg:grid-cols-12">
        {/* Left context panel */}
        <div className="hidden flex-col justify-between border-r border-border bg-bg-subtle/50 p-10 lg:col-span-5 lg:flex">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-base font-medium tracking-tight text-fg"
            >
              <img
                src="/exilo-logo.png"
                alt="EXILO logo"
                width={28}
                height={28}
                className="h-7 w-7 shrink-0 object-contain"
              />
              <span>EXILO</span>
            </Link>
            <p className="mt-1 font-mono text-xs text-fg-subtle">
              Azure network simulator · AZ-104
            </p>

            <h2 className="mt-8 text-2xl font-medium leading-[1.2] tracking-[-0.02em] text-fg">
              Build real cloud skills without cloud bills
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-fg-muted">
              Sign in to access all 12 Azure modules, persistent PostgreSQL lab environments, private study notes, and server-validated challenges.
            </p>

            <ul className="mt-8 space-y-3 text-xs leading-relaxed text-fg-muted">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle" strokeWidth={1.5} />
                <span>Every VNet, subnet, NSG, and CLI session persists strictly to your account</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle" strokeWidth={1.5} />
                <span>HttpOnly server-managed sessions with salted scrypt password hashing</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle" strokeWidth={1.5} />
                <span>Private study notes synced directly to PostgreSQL per lesson</span>
              </li>
            </ul>
          </div>

          <div className="mt-10 rounded-xl border border-border bg-bg-elevated p-4 font-mono text-xs">
            <div className="flex items-center justify-between text-fg-subtle">
              <span className="tabular-nums">production-vnet · 10.0.0.0/16</span>
              <span className="inline-flex items-center gap-1.5 text-success">
                <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
                Synced
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-border bg-bg-subtle/60 px-3 py-2 text-fg">
                web-subnet /24
              </div>
              <div className="rounded-lg border border-border bg-bg-subtle/60 px-3 py-2 text-fg">
                db-subnet /24
              </div>
            </div>
          </div>
        </div>

        {/* Right form panel */}
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-6">
              <SegmentedControl
                label="Authentication mode"
                layout="fill"
                value={mode}
                onChange={handleModeChange}
              >
                <SegmentedControlItem value="login" label="Sign in" />
                <SegmentedControlItem value="register" label="Create account" />
              </SegmentedControl>
            </div>

            <h1 className="text-2xl font-medium tracking-[-0.02em] text-fg">
              {isRegister ? "Create an EXILO account" : "Sign in to EXILO"}
            </h1>
            <p className="mt-1.5 text-sm text-fg-muted">
              {isRegister
                ? "Start experimenting with simulated Azure infrastructure in seconds"
                : "Resume your labs, challenges, and private study notes"}
            </p>

            {!isRegister && verifiedParam && (
              <div className="mt-4">
                <Banner
                  status="success"
                  title="Email verified"
                  description="Sign in with your verified account credentials."
                />
              </div>
            )}

            {!isRegister && resetParam && (
              <div className="mt-4">
                <Banner
                  status="success"
                  title="Password updated"
                  description="Sign in with your new password."
                />
              </div>
            )}

            {error && (
              <div className="mt-4" role="alert">
                <Banner
                  status="error"
                  title={error}
                  endContent={
                    unverifiedEmail ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        label="Verify email"
                        href={`/verify-email?email=${encodeURIComponent(unverifiedEmail)}`}
                      />
                    ) : invalidCredentials && !isRegister ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        label="Reset password"
                        href={forgotPasswordHref}
                      />
                    ) : undefined
                  }
                />
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <TextInput
                label="Email address"
                type="email"
                isRequired
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(val) => {
                  setEmail(val);
                  if (error) {
                    setError(null);
                    setInvalidCredentials(false);
                  }
                }}
                status={invalidCredentials ? { type: "error" } : undefined}
                width="100%"
              />

              {isRegister && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextInput
                    label="Username"
                    type="text"
                    isRequired
                    placeholder="engineer-handle"
                    value={username}
                    onChange={(val) => {
                      setUsername(val.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32));
                      if (error) setError(null);
                    }}
                    autoCapitalize="none"
                    hasAutoCorrect={false}
                    hasSpellCheck={false}
                    width="100%"
                  />
                  <TextInput
                    label="Full name"
                    type="text"
                    isRequired
                    placeholder="Your name"
                    value={displayName}
                    onChange={(val) => {
                      setDisplayName(val.slice(0, 80));
                      if (error) setError(null);
                    }}
                    width="100%"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-fg">Password</span>
                  {!isRegister && (
                    <Link
                      href={forgotPasswordHref}
                      className="text-xs font-medium text-accent transition-colors duration-150 hover:text-accent-hover hover:underline"
                    >
                      Forgot password?
                    </Link>
                  )}
                </div>

                <div className="relative">
                  <TextInput
                    label="Password"
                    isLabelHidden
                    type={showPassword ? "text" : "password"}
                    isRequired
                    autoComplete={isRegister ? "new-password" : "current-password"}
                    placeholder={isRegister ? "At least 8 characters" : "Enter your password"}
                    value={password}
                    onChange={(val) => {
                      setPassword(val);
                      if (error) {
                        setError(null);
                        setInvalidCredentials(false);
                      }
                    }}
                    status={invalidCredentials ? { type: "error" } : undefined}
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

              <div className="pt-1">
                <Button
                  type="submit"
                  variant="primary"
                  width="100%"
                  isLoading={submitting}
                  label={
                    submitting
                      ? isRegister
                        ? "Creating account"
                        : "Signing in"
                      : isRegister
                        ? "Create account"
                        : "Sign in"
                  }
                />
              </div>
            </form>

            <p className="mt-6 text-center text-xs text-fg-muted">
              {isRegister ? "Already have an account? " : "New to EXILO? "}
              <Link href={switchHref} className="font-medium text-accent hover:underline">
                {isRegister ? "Sign in" : "Create an account"}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
