"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { AZ104_COURSE, LABS, LESSONS, type UserActivityState } from "@exilo/shared";
import { ArrowRight, BookOpen, CheckCircle2, FlaskConical, Wrench } from "lucide-react";
import { DEFAULT_ACTIVITY, loadActivity } from "@/lib/storage";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export default function DashboardPage() {
  const [activity, setActivity] = useState<UserActivityState>(DEFAULT_ACTIVITY);

  useEffect(() => {
    const refresh = () => setActivity(loadActivity());
    refresh();
    window.addEventListener("exilo-activity-updated", refresh);
    window.addEventListener("exilo-auth-changed", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("exilo-activity-updated", refresh);
      window.removeEventListener("exilo-auth-changed", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const completedLessonsCount = Object.keys(activity.completedLessons).length;
  const completedLabsEntries = Object.entries(activity.completedLabs);
  const passedLabsCount = completedLabsEntries.filter(([, v]) => v.passed).length;
  const avgScore =
    completedLabsEntries.length > 0
      ? Math.round(
          completedLabsEntries.reduce((s, [, v]) => s + (v.score / Math.max(1, v.maxScore)) * 100, 0) /
            completedLabsEntries.length
        )
      : null;

  const liveModulesCount = AZ104_COURSE.modules.filter((m) => m.status === "implemented").length;
  const hasActivity = completedLessonsCount > 0 || completedLabsEntries.length > 0;

  const moduleRows = AZ104_COURSE.modules.map((mod) => {
    const moduleLessonIds = Array.from(
      new Set(mod.topics.map((t) => t.lessonId).filter((id): id is string => Boolean(id)))
    );
    const moduleLabIds = Array.from(
      new Set(mod.topics.map((t) => t.labId).filter((id): id is string => Boolean(id)))
    );
    const doneUnits =
      moduleLessonIds.filter((id) => Boolean(activity.completedLessons[id])).length +
      moduleLabIds.filter((id) => Boolean(activity.completedLabs[id]?.passed)).length;
    const totalUnits = moduleLessonIds.length + moduleLabIds.length;
    const pct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;
    return { mod, doneUnits, totalUnits, pct };
  });

  // Identify the single leading domain to carry the cobalt accent
  const activeFocusSlug =
    moduleRows.find((r) => r.mod.status === "implemented" && r.pct > 0 && r.pct < 100)?.mod.slug ??
    moduleRows.find((r) => r.mod.status === "implemented")?.mod.slug;

  const nextAction =
    completedLessonsCount === 0
      ? {
          title: "Virtual Networks & CIDR Subnetting",
          detail: "Build the address-space mental model with step-by-step diagrams",
          href: "/learn/azure-virtual-networks",
          cta: "Start lesson"
        }
      : passedLabsCount === 0
        ? {
            title: "Production VNet Architecture",
            detail: "Provision subnets, attach an NSG, and pass deterministic checks",
            href: "/labs/production-vnet",
            cta: "Launch lab"
          }
        : {
            title: "Fix Broken Network",
            detail: "Diagnose shadowed NSG rules and restore HTTPS ingress",
            href: "/challenges/fix-broken-network",
            cta: "Open challenge"
          };

  const statCards = [
    {
      label: "Lessons completed",
      value: String(completedLessonsCount),
      meta: `of ${LESSONS.length} lessons`
    },
    {
      label: "Labs passed",
      value: String(passedLabsCount),
      meta: `of ${LABS.length} labs & challenges`
    },
    {
      label: "Average validation score",
      value: avgScore !== null ? `${avgScore}%` : "—",
      meta:
        completedLabsEntries.length > 0
          ? `across ${completedLabsEntries.length} ${completedLabsEntries.length === 1 ? "attempt" : "attempts"}`
          : "no validated attempts yet"
    },
    {
      label: "Interactive modules",
      value: String(liveModulesCount),
      meta: `of ${AZ104_COURSE.modules.length} in AZ-104 track`
    }
  ];

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: EASE_OUT }}
        className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6"
      >
        {/* Context header */}
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-fg sm:text-[32px]">
              Dashboard
            </h1>
            <p className="mt-2 text-sm text-fg-muted">
              AZ-104 · Microsoft Azure Administrator
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/progress"
              className="text-sm text-fg-muted transition-colors duration-150 hover:text-fg"
            >
              Progress details
            </Link>
            <Link
              href="/profile"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors duration-150 hover:text-accent-hover"
            >
              Profile &amp; skills
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>
        </div>

        {/* Stat cards — numbers, label, and reference only */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => (
            <div
              key={card.label}
              className="flex flex-col justify-between rounded-xl border border-border bg-bg-elevated p-5"
            >
              <div className="text-sm text-fg-muted">{card.label}</div>
              <div className="mt-4 font-mono text-[28px] font-medium leading-none tabular-nums text-fg">
                {card.value}
              </div>
              <div className="mt-2 font-mono text-xs tabular-nums text-fg-subtle">
                {card.meta}
              </div>
            </div>
          ))}
        </div>

        {/* Asymmetric main grid: Domain breakdown (8 cols) + Action & Activity rail (4 cols) */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Primary data moment: AZ-104 domain breakdown */}
          <section className="rounded-xl border border-border bg-bg-elevated p-6 lg:col-span-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-4">
              <div>
                <h2 className="text-base font-medium text-fg">AZ-104 domain coverage</h2>
                <p className="mt-1 text-sm text-fg-muted">
                  Updated from completed lesson checks and validated simulation labs
                </p>
              </div>
              <span className="font-mono text-xs tabular-nums text-fg-subtle">
                {AZ104_COURSE.modules.length} modules
              </span>
            </div>

            <div className="mt-3 divide-y divide-border">
              {moduleRows.map(({ mod, doneUnits, totalUnits, pct }) => {
                const isLead = mod.slug === activeFocusSlug;
                const isDone = totalUnits > 0 && pct === 100;
                return (
                  <Link
                    key={mod.id}
                    href={`/courses/az-104/${mod.slug}`}
                    className="group grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-4 rounded-lg px-2 py-3 transition-colors duration-150 hover:bg-bg-subtle/70"
                  >
                    <span className="font-mono text-xs tabular-nums text-fg-subtle">
                      {mod.number}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-fg">
                          {mod.title}
                        </span>
                        {mod.status !== "implemented" && (
                          <span className="shrink-0 font-mono text-xs text-fg-subtle">
                            Planned
                          </span>
                        )}
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
                        <div
                          className={
                            isDone
                              ? "h-full w-full origin-left rounded-full bg-success transition-transform duration-300"
                              : isLead
                                ? "h-full w-full origin-left rounded-full bg-accent transition-transform duration-300"
                                : "h-full w-full origin-left rounded-full bg-fg-muted/60 transition-transform duration-300"
                          }
                          style={{ transform: `scaleX(${pct / 100})` }}
                        />
                      </div>
                    </div>

                    <div className="w-24 text-right font-mono text-xs tabular-nums">
                      {mod.status === "implemented" ? (
                        <>
                          <div className={isLead ? "font-medium text-accent" : "text-fg"}>
                            {pct}%
                          </div>
                          <div className="mt-0.5 text-fg-subtle">
                            {doneUnits}/{totalUnits}
                          </div>
                        </>
                      ) : (
                        <span className="text-fg-subtle">{mod.weight}</span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Right rail: Recommended next step + Recorded activity */}
          <div className="flex flex-col gap-6 lg:col-span-4">
            <section className="rounded-xl border border-border bg-bg-elevated p-6">
              <div className="font-mono text-xs text-fg-subtle">Next step</div>
              <h2 className="mt-2 text-base font-medium text-fg">{nextAction.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-fg-muted">{nextAction.detail}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  href={nextAction.href}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.98]"
                >
                  {nextAction.cta}
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </Link>
                <Link
                  href="/playground"
                  className="inline-flex h-9 items-center rounded-lg border border-border bg-bg px-4 text-sm text-fg transition-colors duration-150 hover:border-border-strong hover:bg-bg-subtle"
                >
                  Playground
                </Link>
              </div>
            </section>

            <section className="flex-1 rounded-xl border border-border bg-bg-elevated p-6">
              <div className="flex items-baseline justify-between border-b border-border pb-4">
                <h2 className="text-base font-medium text-fg">Recorded activity</h2>
                {hasActivity && (
                  <span className="font-mono text-xs tabular-nums text-fg-subtle">
                    {completedLessonsCount + completedLabsEntries.length}{" "}
                    {completedLessonsCount + completedLabsEntries.length === 1 ? "item" : "items"}
                  </span>
                )}
              </div>

              {!hasActivity ? (
                <div className="mt-4 rounded-lg border border-dashed border-border p-6 text-center">
                  <p className="text-sm font-medium text-fg">No recorded activity yet</p>
                  <p className="mt-1 text-xs leading-relaxed text-fg-muted">
                    Complete a lesson check or validate a lab to record progress here
                  </p>
                </div>
              ) : (
                <div className="mt-3 divide-y divide-border">
                  {Object.entries(activity.completedLessons).map(([id, info]) => {
                    const lessonTitle = LESSONS.find((l) => l.id === id)?.title ?? id;
                    return (
                      <div key={id} className="flex items-start justify-between gap-3 py-3">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <span className="mt-0.5 flex w-5 shrink-0 justify-center">
                            <BookOpen className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-xs font-medium text-fg">{lessonTitle}</div>
                            <div className="mt-0.5 text-xs tabular-nums text-fg-muted">
                              Lesson completed{info.score !== undefined ? ` · ${info.score}%` : ""}
                            </div>
                          </div>
                        </div>
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" strokeWidth={1.5} />
                      </div>
                    );
                  })}
                  {completedLabsEntries.map(([id, info]) => {
                    const labTitle = LABS.find((l) => l.id === id)?.title ?? id;
                    return (
                      <div key={id} className="flex items-start justify-between gap-3 py-3">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <span className="mt-0.5 flex w-5 shrink-0 justify-center">
                            {info.mode === "break-fix" ? (
                              <Wrench className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
                            ) : (
                              <FlaskConical className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-xs font-medium text-fg">{labTitle}</div>
                            <div className="mt-0.5 text-xs tabular-nums text-fg-muted">
                              {info.passed ? "Passed" : "Attempted"} · {info.score}/{info.maxScore} pt
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-xs tabular-nums text-fg-subtle">
                          {new Date(info.completedAt).toLocaleDateString()}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </motion.div>
    </MotionConfig>
  );
}
