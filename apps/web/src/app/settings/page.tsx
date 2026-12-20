"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchCurrentUser, updateUserProfile, type AuthUser } from "@/lib/api";
import { DEFAULT_ACTIVITY, loadActivity, saveActivity } from "@/lib/storage";

export default function SettingsPage() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [displayName, setDisplayName] = useState(DEFAULT_ACTIVITY.profile.displayName);
  const [username, setUsername] = useState(DEFAULT_ACTIVITY.profile.username);
  const [headline, setHeadline] = useState(DEFAULT_ACTIVITY.profile.headline);
  const [linkedInUrl, setLinkedInUrl] = useState("");
  const [linkedInError, setLinkedInError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [savedNotice, setSavedNotice] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const act = loadActivity();
    setDisplayName(act.profile.displayName);
    setUsername(act.profile.username);
    setHeadline(act.profile.headline);
    setLinkedInUrl(act.profile.linkedInUrl ?? "");

    void fetchCurrentUser().then((u) => {
      if (!u) return;
      setAuthUser(u);
      setDisplayName(u.displayName);
      setUsername(u.username);
      if (u.headline) setHeadline(u.headline);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError("");
    setSavedNotice("");

    const cleanedLi = linkedInUrl.trim();
    if (cleanedLi && !/^https:\/\/(www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+\/?$/i.test(cleanedLi)) {
      setLinkedInError("Enter a valid LinkedIn profile URL (e.g. https://www.linkedin.com/in/your-name)");
      return;
    }
    setLinkedInError("");

    const nextDisplayName = displayName.trim() || "Learner";
    const nextUsername = username.trim().toLowerCase().replace(/[^a-z0-9-_]/g, "") || "learner";
    const nextHeadline = headline.trim() || "Cloud Engineering Track · AZ-104";

    setSaving(true);
    try {
      if (authUser) {
        const updated = await updateUserProfile({
          displayName: nextDisplayName,
          username: nextUsername,
          headline: nextHeadline
        });
        setAuthUser(updated);
      }

      const act = loadActivity();
      saveActivity({
        ...act,
        profile: {
          displayName: nextDisplayName,
          username: nextUsername,
          headline: nextHeadline,
          linkedInUrl: cleanedLi || undefined
        }
      });

      window.dispatchEvent(new Event("exilo-auth-changed"));
      setSavedNotice(authUser ? "Profile synced to your account." : "Settings saved locally.");
      setTimeout(() => setSavedNotice(""), 2500);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Could not save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-3 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-fg">Settings</h1>
          <p className="mt-1.5 text-sm text-fg-muted">
            Manage your learner profile displayed on your dashboard and public portfolio.
          </p>
        </div>
        <Link
          href="/profile"
          className="inline-flex shrink-0 items-center text-xs font-medium text-accent hover:underline"
        >
          View Profile &amp; Portfolio →
        </Link>
      </div>

      <form onSubmit={handleSave} className="mt-8 space-y-5 rounded-lg border border-border bg-bg-elevated p-6">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-fg">Display name</label>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
            maxLength={80}
            className="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-fg focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-fg">Portfolio username</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            minLength={3}
            maxLength={32}
            className="w-full rounded-md border border-border bg-bg px-3 py-2 font-mono text-sm text-fg focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-fg">Headline</label>
          <input
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            maxLength={160}
            className="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-fg focus:border-accent focus:outline-none"
          />
        </div>
        <div className="border-t border-border pt-4">
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-medium text-fg" htmlFor="sf-linkedin-url">
              LinkedIn profile URL
            </label>
            {linkedInUrl.trim() && !linkedInError && (
              <span className="font-mono text-[10px] text-success">Attached</span>
            )}
          </div>
          <input
            id="sf-linkedin-url"
            type="url"
            value={linkedInUrl}
            onChange={(e) => {
              setLinkedInUrl(e.target.value);
              setLinkedInError("");
            }}
            placeholder="https://www.linkedin.com/in/your-name"
            className="w-full rounded-md border border-border bg-bg px-3 py-2 font-mono text-sm text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-fg-subtle">
            Used when generating your shareable visual card and LinkedIn module milestone posts.
          </p>
          {linkedInError && <p className="mt-1 text-xs text-danger">{linkedInError}</p>}
        </div>

        {saveError && (
          <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-800 dark:border-red-500/40 dark:bg-red-950/50 dark:text-red-200">
            {saveError}
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save preferences"}
          </button>
          {savedNotice && <span className="text-xs text-success">{savedNotice}</span>}
        </div>
      </form>
    </div>
  );
}
