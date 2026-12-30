"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { TextInput } from "@astryxdesign/core/TextInput";
import { loginWithEmail, registerAccount, type AuthUser } from "@/lib/api";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (user: AuthUser) => void;
}

export function AuthModal({ open, onClose, onSuccess }: AuthModalProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [invalidCredentials, setInvalidCredentials] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const forgotPasswordHref = email.trim()
    ? `/forgot-password?email=${encodeURIComponent(email.trim())}`
    : "/forgot-password";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInvalidCredentials(false);
    setSubmitting(true);
    try {
      if (tab === "login") {
        const user = await loginWithEmail(email, password);
        onSuccess(user);
        onClose();
      } else {
        const res = await registerAccount({ email, username, password, displayName });
        onClose();
        router.push(
          `/verify-email?email=${encodeURIComponent(res.email)}&sent=${res.emailSent ? "1" : "0"}`
        );
      }
    } catch (err) {
      const apiErr = err as Error & { status?: number; data?: { code?: string } };
      if (apiErr.status === 401 || apiErr.data?.code === "INVALID_CREDENTIALS") {
        setInvalidCredentials(true);
      }
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      isOpen={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      purpose="form"
      width={440}
    >
      <Layout
        header={
          <DialogHeader
            title={tab === "login" ? "Sign in to EXILO" : "Create an account"}
            subtitle="Persist lab attempts and verified skill evidence in PostgreSQL"
            onOpenChange={(nextOpen) => {
              if (!nextOpen) onClose();
            }}
            hasDivider
          />
        }
        content={
          <LayoutContent>
            <div className="space-y-4">
              <SegmentedControl
                label="Account mode"
                layout="fill"
                value={tab}
                onChange={(val) => {
                  setTab(val === "register" ? "register" : "login");
                  setError(null);
                  setInvalidCredentials(false);
                }}
              >
                <SegmentedControlItem value="login" label="Sign in" />
                <SegmentedControlItem value="register" label="Create account" />
              </SegmentedControl>

              {error && (
                <Banner
                  status="error"
                  title={error}
                  endContent={
                    invalidCredentials && tab === "login" ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        label="Reset password"
                        href={forgotPasswordHref}
                        onClick={onClose}
                      />
                    ) : undefined
                  }
                />
              )}

              <form onSubmit={handleSubmit} className="space-y-3">
                <TextInput
                  label="Email"
                  type="email"
                  isRequired
                  autoComplete="email"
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

                {tab === "register" && (
                  <>
                    <TextInput
                      label="Username"
                      type="text"
                      isRequired
                      value={username}
                      onChange={(val) => setUsername(val.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32))}
                      width="100%"
                    />
                    <TextInput
                      label="Display name"
                      type="text"
                      isRequired
                      value={displayName}
                      onChange={(val) => setDisplayName(val.slice(0, 80))}
                      width="100%"
                    />
                  </>
                )}

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-fg">Password</span>
                    {tab === "login" && (
                      <Link
                        href={forgotPasswordHref}
                        onClick={onClose}
                        className="text-xs font-medium text-accent transition-colors duration-150 hover:text-accent-hover hover:underline"
                      >
                        Forgot password?
                      </Link>
                    )}
                  </div>
                  <TextInput
                    label="Password"
                    isLabelHidden
                    type="password"
                    isRequired
                    autoComplete={tab === "login" ? "current-password" : "new-password"}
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
                  />
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    width="100%"
                    isLoading={submitting}
                    label={
                      submitting
                        ? tab === "login"
                          ? "Signing in"
                          : "Creating account"
                        : tab === "login"
                          ? "Sign in"
                          : "Create account"
                    }
                  />
                </div>
              </form>
            </div>
          </LayoutContent>
        }
      />
    </Dialog>
  );
}
