"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { LABS, type UserActivityState } from "@skillforge/shared";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { DEFAULT_ACTIVITY, loadActivity } from "@/lib/storage";

export default function PortfolioPage() {
  const params = useParams<{ username: string }>();
  const [activity, setActivity] = useState<UserActivityState>(DEFAULT_ACTIVITY);

  useEffect(() => {
    setActivity(loadActivity());
  }, []);

  const passedLabs = Object.entries(activity.completedLabs)
    .filter(([, v]) => v.passed)
    .map(([id, info]) => ({
      id,
      info,
      lab: LABS.find((l) => l.id === id)
    }));

  const demonstratedSkills = Array.from(
    new Set(passedLabs.flatMap((item) => item.lab?.skills ?? []))
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="border-b border-border pb-6">
        <span className="font-mono text-xs uppercase tracking-wider text-accent">
          Practical Engineering Portfolio
        </span>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-fg">
          {activity.profile.displayName}
        </h1>
        <p className="mt-1 font-mono text-xs text-fg-subtle">@{params.username}</p>
        <p className="mt-2 text-sm text-fg-muted">{activity.profile.headline}</p>
      </div>

      <div className="mt-6 flex items-start gap-2.5 rounded-md border border-border bg-bg-subtle/60 p-3.5 text-xs text-fg-muted">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle" />
        <span>
          Simulated practical achievements reflect deterministic lab validations inside EXILO. They do <strong>not</strong> represent official Microsoft certification.
        </span>
      </div>

      <section className="mt-8">
        <h2 className="text-base font-semibold text-fg">Demonstrated Skills</h2>
        {demonstratedSkills.length === 0 ? (
          <p className="mt-2 text-sm text-fg-muted">
            No verified skills yet. Pass a practical lab to add evidence here.
          </p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {demonstratedSkills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs text-success"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> {skill}
              </span>
            ))}
          </div>
        )}
      </section>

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
