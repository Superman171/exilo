"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Banner } from "@astryxdesign/core/Banner";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { ArrowRight } from "lucide-react";
import { fetchCurrentUser, loadCachedAuthUser, updateUserProfile, type AuthUser } from "@/lib/api";
import { DEFAULT_ACTIVITY, loadActivity, saveActivity } from "@/lib/storage";

export default function SettingsPage() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [displayName, setDisplayName] = useState(DEFAULT_ACTIVITY.profile.displayName);
  const [username, setUsername] = useState(DEFAULT_ACTIVITY.profile.username);
  const [headline, setHeadline] = useState(DEFAULT_ACTIVITY.profile.headline);
  const [linkedInUrl, setLinkedInUrl] = useState("");
  const [linkedInError, setLinkedInError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [savedNotice, setSavedNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    const cached = loadCachedAuthUser();
    if (cached) {
      setAuthUser(cached);
      const act = loadActivity(cached.id);
      setDisplayName(cached.displayName || act.profile.displayName);
      setUsername(cached.username || act.profile.username);
      setHeadline(cached.headline || act.profile.headline);
      setLinkedInUrl(act.profile.linkedInUrl ?? "");
    }

    void fetchCurrentUser().then((u) => {
      if (!active) return;
      setAuthUser(u);
      setAuthChecked(true);
      if (!u) return;
      const act = loadActivity(u.id);
      setDisplayName(u.displayName);
      setUsername(u.username);
      setHeadline(u.headline || act.profile.headline);
      setLinkedInUrl(act.profile.linkedInUrl ?? "");
    });

    return () => {
      active = false;
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError("");
    setSavedNotice("");

    if (!authUser) {
      setSaveError("Sign in to save profile settings to your account");
      return;
    }

    const cleanedLi = linkedInUrl.trim();
    if (cleanedLi && !/^https:\/\/(www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+\/?$/i.test(cleanedLi)) {
      setLinkedInError("Enter a valid LinkedIn URL (https://www.linkedin.com/in/your-name)");
      return;
    }
    setLinkedInError("");

    const nextDisplayName = displayName.trim() || "Learner";
    const nextUsername = username.trim().toLowerCase().replace(/[^a-z0-9-_]/g, "") || "learner";
    const nextHeadline = headline.trim() || "Cloud Engineering Track · AZ-104";

    setSaving(true);
    try {
      const updated = await updateUserProfile({
        displayName: nextDisplayName,
        username: nextUsername,
        headline: nextHeadline
      });
      setAuthUser(updated);

      const act = loadActivity(updated.id);
      saveActivity(
        {
          ...act,
          profile: {
            displayName: updated.displayName,
            username: updated.username,
            headline: updated.headline || nextHeadline,
            linkedInUrl: cleanedLi || undefined
          }
        },
        updated.id
      );

      window.dispatchEvent(new Event("exilo-auth-changed"));
      setSavedNotice("Profile synced to your account");
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      noticeTimerRef.current = window.setTimeout(() => setSavedNotice(""), 3000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Could not save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-fg sm:text-[32px]">
            Settings
          </h1>
          <p className="mt-2 text-sm text-fg-muted">
            Manage your learner profile displayed across EXILO
          </p>
        </div>
        <Link
          href="/profile"
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-accent transition-colors duration-150 hover:text-accent-hover"
        >
          Profile &amp; skills
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </Link>
      </div>

      <div className="mt-8 max-w-2xl space-y-6">
        {authChecked && !authUser && (
          <Banner
            status="info"
            title="Sign in to sync profile settings"
            description="Profile details are stored per account in PostgreSQL. Sign in to edit your display name, username, headline, and LinkedIn profile link."
            endContent={
              <Button
                variant="primary"
                size="sm"
                label="Sign in"
                href="/login?next=%2Fsettings"
              />
            }
          />
        )}

        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-xl border border-border bg-bg-elevated p-6"
        >
          <TextInput
            label="Display name"
            isRequired
            isDisabled={!authUser}
            value={displayName}
            onChange={(val) => setDisplayName(val.slice(0, 80))}
            width="100%"
          />

          <TextInput
            label="Username"
            isRequired
            isDisabled={!authUser}
            value={username}
            onChange={(val) => setUsername(val.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32))}
            autoCapitalize="none"
            hasAutoCorrect={false}
            hasSpellCheck={false}
            width="100%"
            controlClassName="font-mono"
          />

          <TextInput
            label="Headline"
            isDisabled={!authUser}
            value={headline}
            onChange={(val) => setHeadline(val.slice(0, 160))}
            width="100%"
          />

          <div className="border-t border-border pt-5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-fg-muted">Shareable credentials</span>
              {linkedInUrl.trim() && !linkedInError && (
                <Badge variant="success" label="Attached" />
              )}
            </div>
            <TextInput
              label="LinkedIn profile URL"
              type="url"
              isOptional
              isDisabled={!authUser}
              value={linkedInUrl}
              onChange={(val) => {
                setLinkedInUrl(val);
                setLinkedInError("");
              }}
              placeholder="https://www.linkedin.com/in/your-name"
              description="Included when generating shareable milestone cards for AZ-104 modules"
              status={linkedInError ? { type: "error", message: linkedInError } : undefined}
              width="100%"
              controlClassName="font-mono"
            />
          </div>

          {saveError && <Banner status="error" title={saveError} />}
          {savedNotice && <Banner status="success" title={savedNotice} />}

          <div className="flex items-center gap-3 pt-1">
            <Button
              type="submit"
              variant="primary"
              isLoading={saving}
              isDisabled={!authUser}
              label={saving ? "Saving" : "Save preferences"}
            />
          </div>
        </form>
      </div>
    </div>
  );
}
