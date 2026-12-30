"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@astryxdesign/core/Badge";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { LABS, type UserActivityState } from "@exilo/shared";
import { ArrowRight, CheckCircle2, Lock, Settings } from "lucide-react";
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
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
      {/* Profile header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border-strong bg-bg-subtle font-mono text-sm font-medium text-fg">
            {initials}
          </div>
          <div>
            <div className="font-mono text-xs text-fg-subtle">Learner profile</div>
            <h1 className="mt-1 text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-fg sm:text-[32px]">
              {displayName}
            </h1>
            <p className="mt-1 font-mono text-xs text-fg-subtle">@{username}</p>
            <p className="mt-2 text-sm text-fg-muted">{headline}</p>
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          href="/settings"
          label="Edit profile"
          icon={<Settings className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />}
        />
      </div>

      <div className="mt-6">
        <Banner
          status="info"
          title="Simulated skill verification"
          description="Skills unlock automatically when you pass deterministic lab validations inside EXILO. They do not represent official Microsoft certification."
        />
      </div>

      {/* Skills Section */}
      <section className="mt-8 rounded-xl border border-border bg-bg-elevated p-6">
        <div className="flex items-baseline justify-between gap-2 border-b border-border pb-4">
          <h2 className="text-base font-medium text-fg">Skills</h2>
          <span className="font-mono text-xs tabular-nums text-fg-subtle">
            {verifiedSkills.length} of {allTrackSkills.length} verified
          </span>
        </div>

        {verifiedSkills.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {verifiedSkills.map((skill) => (
              <Badge
                key={skill}
                variant="success"
                label={skill}
                icon={<CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />}
              />
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-fg-muted">
            No verified skills yet — pass a practical lab to unlock skills below
          </p>
        )}

        {upcomingSkills.length > 0 && (
          <div className="mt-6 border-t border-border pt-4">
            <p className="mb-3 font-mono text-xs text-fg-subtle">
              Available to unlock in AZ-104 labs
            </p>
            <div className="flex flex-wrap gap-2">
              {upcomingSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-bg-subtle px-2.5 py-1 font-mono text-xs text-fg-muted"
                >
                  <Lock className="h-3.5 w-3.5 text-fg-subtle" strokeWidth={1.5} />
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Validated Practical Work */}
      <section className="mt-6 rounded-xl border border-border bg-bg-elevated p-6">
        <div className="flex items-baseline justify-between border-b border-border pb-4">
          <h2 className="text-base font-medium text-fg">Validated practical work</h2>
          <span className="font-mono text-xs tabular-nums text-fg-subtle">
            {passedLabs.length} {passedLabs.length === 1 ? "lab" : "labs"} passed
          </span>
        </div>

        {passedLabs.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-border p-6 text-center text-sm text-fg-muted">
            <p>No passed labs recorded yet</p>
            <Link
              href="/labs/production-vnet"
              className="mt-2 inline-flex items-center gap-1.5 font-medium text-accent transition-colors duration-150 hover:text-accent-hover"
            >
              Start Production VNet lab
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>
        ) : (
          <div className="mt-3 divide-y divide-border">
            {passedLabs.map(({ id, info, lab }) => (
              <div key={id} className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <h3 className="text-sm font-medium text-fg">{lab?.title ?? id}</h3>
                  {lab && <p className="mt-1 text-xs text-fg-muted">{lab.subtitle}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-4 font-mono text-xs tabular-nums">
                  <span className="text-success">
                    {info.score}/{info.maxScore} pt
                  </span>
                  <span className="text-fg-subtle">
                    {info.mode === "break-fix" ? "Break & fix" : info.mode} ·{" "}
                    {new Date(info.completedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
