"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck
} from "lucide-react";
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
  const prefillEmail = searchParams.get("email") ?? "";

  const [email, setEmail] = useState(prefillEmail);
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === "register";
  const switchHref = isRegister
    ? `/login${searchParams.get("next") ? `?next=${encodeURIComponent(nextPath)}` : ""}`
    : `/register${searchParams.get("next") ? `?next=${encodeURIComponent(nextPath)}` : ""}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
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
      } else {
        const loggedIn = await loginWithEmail(email, password);
        const act = loadActivity();
        saveActivity({
          ...act,
          profile: {
            ...act.profile,
            displayName: loggedIn.displayName,
            username: loggedIn.username,
            headline: loggedIn.headline || act.profile.headline
          }
        });
      }
      window.dispatchEvent(new Event("exilo-auth-changed"));
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      const apiErr = err as Error & { data?: { requiresVerification?: boolean; email?: string } };
      if (apiErr.data?.requiresVerification) {
        setUnverifiedEmail(apiErr.data.email || email.trim());
      }
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-56px)] max-w-6xl items-center px-4 py-10 sm:px-6">
      <div className="grid w-full overflow-hidden rounded-xl border border-border bg-bg-elevated lg:grid-cols-12">
        {/* Left editorial panel */}
        <div className="hidden flex-col justify-between border-r border-border bg-bg-subtle/60 p-10 lg:col-span-5 lg:flex">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-wider text-fg"
            >
              <img
                src="/exilo-logo.png"
                alt="EXILO logo"
                width={32}
                height={32}
                className="h-8 w-8 shrink-0 object-contain"
              />
              EXILO
            </Link>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-fg-subtle">
              Experience the possible.
            </p>

            <h2 className="mt-8 text-2xl font-semibold tracking-tight text-fg">
              Build real cloud skills without cloud bills.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-fg-muted">
              Sign in to access all 12 interactive Azure modules, persistent PostgreSQL lab environments, private study notes, and server-validated challenges.
            </p>

            <ul className="mt-7 space-y-3 text-xs text-fg-muted">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span>Every VNet, subnet, NSG &amp; CLI session persists strictly to your account.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>HttpOnly server-managed sessions with salted scrypt password hashing.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" />
                <span>Private study notes synced directly to PostgreSQL per lesson.</span>
              </li>
            </ul>
          </div>

          <div className="mt-10 rounded-lg border border-border bg-bg-elevated p-4 font-mono text-[11px]">
            <div className="flex items-center justify-between text-fg-subtle">
              <span>production-vnet · 10.0.0.0/16</span>
              <span className="text-success">● synced</span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <div className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1.5 text-cyan-700 dark:text-cyan-300">
                web-subnet /24
              </div>
              <div className="rounded border border-blue-500/30 bg-blue-500/10 px-2.5 py-1.5 text-blue-700 dark:text-blue-300">
                db-subnet /24
              </div>
            </div>
          </div>
        </div>

        {/* Right form panel */}
        <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-6 flex items-center gap-1 rounded-lg border border-border bg-bg-subtle p-1 text-xs font-medium">
              <Link
                href={isRegister ? switchHref : "#"}
                className={`flex-1 rounded-md px-3 py-1.5 text-center transition-colors ${
                  !isRegister
                    ? "bg-bg-elevated text-fg shadow-xs"
                    : "text-fg-muted hover:text-fg"
                }`}
              >
                Sign in
              </Link>
              <Link
                href={!isRegister ? switchHref : "#"}
                className={`flex-1 rounded-md px-3 py-1.5 text-center transition-colors ${
                  isRegister
                    ? "bg-bg-elevated text-fg shadow-xs"
                    : "text-fg-muted hover:text-fg"
                }`}
              >
                Create account
              </Link>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-fg">
              {isRegister ? "Create your EXILO account" : "Welcome back"}
            </h1>
            <p className="mt-1.5 text-sm text-fg-muted">
              {isRegister
                ? "Start experimenting with simulated Azure infrastructure in seconds."
                : "Sign in to resume your labs, challenges, and private study notes."}
            </p>

            {!isRegister && verifiedParam && (
              <div className="mt-4 flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-success">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Email verified! Sign in with your new account.</span>
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-800 dark:border-red-500/40 dark:bg-red-950/50 dark:text-red-200">
                <div>{error}</div>
                {unverifiedEmail && (
                  <Link
                    href={`/verify-email?email=${encodeURIComponent(unverifiedEmail)}`}
                    className="mt-1.5 inline-block font-semibold underline"
                  >
                    Enter verification code →
                  </Link>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-fg" htmlFor="exilo-email">
                  Email address
                </label>
                <input
                  id="exilo-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-md border border-border bg-bg px-3.5 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
                />
              </div>

              {isRegister && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-fg" htmlFor="exilo-username">
                      Username
                    </label>
                    <input
                      id="exilo-username"
                      type="text"
                      required
                      minLength={3}
                      maxLength={32}
                      pattern="[a-zA-Z0-9_-]+"
                      placeholder="shambhu"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full rounded-md border border-border bg-bg px-3.5 py-2 font-mono text-sm text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-fg" htmlFor="exilo-display">
                      Full name
                    </label>
                    <input
                      id="exilo-display"
                      type="text"
                      required
                      maxLength={80}
                      placeholder="Shambhuraj"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full rounded-md border border-border bg-bg px-3.5 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-fg" htmlFor="exilo-password">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="exilo-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={isRegister ? 8 : 1}
                    autoComplete={isRegister ? "new-password" : "current-password"}
                    placeholder={isRegister ? "At least 8 characters" : "Enter your password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-md border border-border bg-bg py-2 pl-3.5 pr-10 text-sm text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-fg-subtle hover:text-fg"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-50"
              >
                {submitting
                  ? isRegister
                    ? "Creating account…"
                    : "Signing in…"
                  : isRegister
                    ? "Create account"
                    : "Sign in"}
              </button>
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
