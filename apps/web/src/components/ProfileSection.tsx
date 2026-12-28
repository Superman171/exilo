"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LABS, type UserActivityState } from "@exilo/shared";
import { CheckCircle2, Lock, Settings, ShieldAlert } from "lucide-react";
import { fetchCurrentUser, loadCachedAuthUser, type AuthUser } from "@/lib/api";
import { DEFAULT_ACTIVITY, loadActivity } from "@/lib/storage";

export function ProfileSection() {
  const [activity, setActivity] = useState<UserActivityState>(DEFAULT_ACTIVITY);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const refresh = () => {
      setActivity(loadActivity());
      setAuthUser(loadCachedAuthUser());
    };
    refresh();
    void fetchCurrentUser().then((u) => {
      setAuthUser(u);
      setActivity(loadActivity(u?.id ?? null));
    });

    window.addEventListener("exilo-activity-updated", refresh);
    window.addEventListener("exilo-auth-changed", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("exilo-activity-updated", refresh);
      window.removeEventListener("exilo-auth-changed", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const displayName =
    authUser?.displayName || activity.profile.displayName || "Learner";
  const username =
    authUser?.username || activity.profile.username || "learner";
  const headline =
    authUser?.headline || activity.profile.headline || "Cloud Engineering Track · AZ-104";

  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U";

  const passedLabs = Object.entries(activity.completedLabs)
    .filter(([, v]) => v.passed)
    .map(([id, info]) => ({
      id,
      info,
      lab: LABS.find((l) => l.id === id)
    }));

  const verifiedSkillsSet = new Set(
    passedLabs.flatMap((item) => item.lab?.skills ?? [])
  );
  const verifiedSkills = Array.from(verifiedSkillsSet);

  const allTrackSkills = Array.from(
    new Set(LABS.flatMap((lab) => lab.skills ?? []))
  );
  const upcomingSkills = allTrackSkills.filter((s) => !verifiedSkillsSet.has(s));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {/* Profile header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border-strong bg-accent text-sm font-semibold text-white">
            {initials}
          </div>
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-accent">
              Learner Profile
            </span>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-fg">
              {displayName}
            </h1>
            <p className="mt-1 font-mono text-xs text-fg-subtle">@{username}</p>
            <p className="mt-2 text-sm text-fg-muted">{headline}</p>
          </div>
        </div>

        <Link
          href="/settings"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-bg-elevated px-3 py-1.5 text-xs font-medium text-fg transition-colors hover:border-border-strong hover:bg-bg-subtle"
        >
          <Settings className="h-3.5 w-3.5 text-fg-muted" />
          Edit profile
        </Link>
      </div>

      <div className="mt-6 flex items-start gap-2.5 rounded-md border border-border bg-bg-subtle/60 p-3.5 text-xs text-fg-muted">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle" />
        <span>
          Skills are unlocked automatically when you pass deterministic lab validations inside EXILO. They do <strong>not</strong> represent official Microsoft certification.
        </span>
      </div>

      {/* Skills Section */}
      <section className="mt-8">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-fg">Skills</h2>
          <span className="font-mono text-xs text-fg-subtle">
            {verifiedSkills.length} / {allTrackSkills.length} verified
          </span>
        </div>

        {verifiedSkills.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {verifiedSkills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs text-success"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> {skill}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-fg-muted">
            No verified skills yet. Pass a practical lab to unlock skills below.
          </p>
        )}

        {upcomingSkills.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-fg-subtle">
              Available to unlock in AZ-104 Labs
            </p>
            <div className="flex flex-wrap gap-2">
              {upcomingSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded border border-border bg-bg-subtle/60 px-2.5 py-1 font-mono text-xs text-fg-muted"
                >
                  <Lock className="h-3 w-3 text-fg-subtle" /> {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Validated Practical Work */}
      <section className="mt-8">
        <h2 className="text-base font-semibold text-fg">Validated Practical Work</h2>
        {passedLabs.length === 0 ? (
          <div className="mt-3 rounded-lg border border-dashed border-border p-6 text-center text-sm text-fg-muted">
            No passed labs recorded yet.{" "}
            <Link href="/labs/production-vnet" className="text-accent hover:underline">
              Start Production VNet Lab →
            </Link>
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            {passedLabs.map(({ id, info, lab }) => (
              <div key={id} className="rounded-lg border border-border bg-bg-elevated p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-fg">{lab?.title ?? id}</h3>
                  <span className="font-mono text-xs text-success">
                    {info.score}/{info.maxScore} pt
                  </span>
                </div>
                {lab && <p className="mt-1 text-xs text-fg-muted">{lab.subtitle}</p>}
                <div className="mt-2 font-mono text-[10px] text-fg-subtle">
                  Mode: {info.mode} · Validated {new Date(info.completedAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
