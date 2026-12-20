"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, MotionConfig, useScroll, useSpring } from "framer-motion";
import { AZ104_COURSE, LABS, LESSONS, type UserActivityState } from "@skillforge/shared";
import { ArrowRight, BookOpen, CheckCircle2, FlaskConical, Wrench } from "lucide-react";
import { DEFAULT_ACTIVITY, loadActivity } from "@/lib/storage";

const REVEAL_VIEWPORT = { once: true, amount: "some" } as const;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export default function DashboardPage() {
  const [activity, setActivity] = useState<UserActivityState>(DEFAULT_ACTIVITY);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    setActivity(loadActivity());
    const handler = () => setActivity(loadActivity());
    window.addEventListener("skillforge-activity-updated", handler);
    return () => window.removeEventListener("skillforge-activity-updated", handler);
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

  const hasActivity = completedLessonsCount > 0 || completedLabsEntries.length > 0;

  const metricCards = [
    {
      label: "Lessons completed",
      value: completedLessonsCount,
      total: LESSONS.length
    },
    {
      label: "Labs & challenges passed",
      value: passedLabsCount,
      total: LABS.length
    },
    {
      label: "Average validation score",
      value: avgScore !== null ? `${avgScore}%` : "—",
      total: null
    },
    {
      label: "Interactive modules live",
      value: AZ104_COURSE.modules.filter((m) => m.status === "implemented").length,
      total: AZ104_COURSE.modules.length
    }
  ];

  return (
    <MotionConfig reducedMotion="user">
      {/* Subtle scroll progress indicator */}
      <motion.div
        style={{ scaleX }}
        aria-hidden="true"
        className="fixed inset-x-0 top-14 z-30 h-0.5 origin-left bg-accent/80"
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end"
        >
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-fg-subtle">
              Learning Dashboard
            </span>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-fg">
              Welcome back, {activity.profile.displayName}
            </h1>
            <p className="mt-1 text-sm text-fg-muted">
              Current path: <span className="font-medium text-fg">AZ-104 · Microsoft Azure Administrator</span>
            </p>
          </div>
          <Link
            href={`/portfolio/${encodeURIComponent(activity.profile.username)}`}
            className="text-sm font-medium text-accent hover:underline"
          >
            View public portfolio →
          </Link>
        </motion.div>

        {/* Real metrics derived strictly from user activity */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {metricCards.map((card, idx) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={REVEAL_VIEWPORT}
              transition={{ duration: 0.35, delay: idx * 0.05, ease: EASE_OUT }}
              className="rounded-lg border border-border bg-bg-elevated p-5 transition-colors hover:border-border-strong"
            >
              <div className="text-xs text-fg-muted">{card.label}</div>
              <div className="mt-2 font-mono text-2xl font-semibold text-fg">
                {card.value}{" "}
                {card.total !== null && (
                  <span className="text-sm text-fg-subtle">/ {card.total}</span>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Empty state vs recent activity */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={REVEAL_VIEWPORT}
              transition={{ duration: 0.4, ease: EASE_OUT }}
              className="rounded-lg border border-border bg-bg-elevated p-6"
            >
              <h2 className="text-base font-semibold text-fg">Recommended next step</h2>
              <p className="mt-1 text-sm text-fg-muted">
                {completedLessonsCount === 0
                  ? "Start with the animated Virtual Networks & CIDR Subnetting lesson to build your mental model."
                  : passedLabsCount === 0
                    ? "Put your knowledge into practice inside the Production VNet simulator lab."
                    : "Test your debugging skills with the Break & Fix NSG precedence challenge."}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href={
                    completedLessonsCount === 0
                      ? "/learn/azure-virtual-networks"
                      : passedLabsCount === 0
                        ? "/labs/production-vnet"
                        : "/challenges/fix-broken-network"
                  }
                  className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
                >
                  Continue learning <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/playground"
                  className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm text-fg hover:bg-bg-subtle"
                >
                  Open playground
                </Link>
              </div>
            </motion.section>

            <motion.section
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={REVEAL_VIEWPORT}
              transition={{ duration: 0.4, delay: 0.05, ease: EASE_OUT }}
              className="rounded-lg border border-border bg-bg-elevated p-6"
            >
              <h2 className="text-base font-semibold text-fg">AZ-104 Skill Domains</h2>
              <p className="mt-1 text-xs text-fg-muted">
                Progress updates strictly from validated lesson checks and simulation labs.
              </p>
              <div className="mt-4 space-y-3">
                {AZ104_COURSE.modules.map((mod, idx) => {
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

                  return (
                    <motion.div
                      key={mod.id}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={REVEAL_VIEWPORT}
                      transition={{ duration: 0.3, delay: idx * 0.05, ease: EASE_OUT }}
                    >
                      <Link
                        href={`/courses/az-104/${mod.slug}`}
                        className="block rounded-md border border-border p-3.5 transition-colors hover:border-border-strong"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-fg">
                            <span className="mr-2 font-mono text-fg-subtle">{mod.number}</span>
                            {mod.title}
                          </span>
                          <span className="font-mono text-fg-subtle">
                            {mod.status === "implemented" ? `${pct}%` : "Planned"}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
                          <motion.div
                            className="h-full bg-accent"
                            initial={{ width: 0 }}
                            whileInView={{ width: `${pct}%` }}
                            viewport={REVEAL_VIEWPORT}
                            transition={{ duration: 0.6, delay: 0.1 + idx * 0.05, ease: EASE_OUT }}
                          />
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </motion.section>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={REVEAL_VIEWPORT}
              transition={{ duration: 0.4, delay: 0.08, ease: EASE_OUT }}
              className="rounded-lg border border-border bg-bg-elevated p-6"
            >
              <h2 className="text-base font-semibold text-fg">Recorded activity</h2>
              {!hasActivity ? (
                <div className="mt-4 rounded-md border border-dashed border-border p-6 text-center">
                  <p className="text-sm font-medium text-fg">No recorded activity yet</p>
                  <p className="mt-1 text-xs text-fg-muted">
                    Complete a lesson knowledge check or validate a lab to see real progress here.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {Object.entries(activity.completedLessons).map(([id, info], idx) => (
                    <motion.div
                      key={id}
                      initial={{ opacity: 0, y: 8 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={REVEAL_VIEWPORT}
                      transition={{ duration: 0.25, delay: idx * 0.04, ease: EASE_OUT }}
                      className="flex items-start justify-between rounded border border-border bg-bg-subtle/40 p-3 text-xs"
                    >
                      <div className="flex items-start gap-2">
                        <BookOpen className="mt-0.5 h-3.5 w-3.5 text-accent" />
                        <div>
                          <div className="font-medium text-fg">{id}</div>
                          <div className="text-[11px] text-fg-muted">
                            Lesson completed {info.score !== undefined ? `· Score ${info.score}%` : ""}
                          </div>
                        </div>
                      </div>
                      <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                    </motion.div>
                  ))}
                  {completedLabsEntries.map(([id, info], idx) => (
                    <motion.div
                      key={id}
                      initial={{ opacity: 0, y: 8 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={REVEAL_VIEWPORT}
                      transition={{ duration: 0.25, delay: idx * 0.04, ease: EASE_OUT }}
                      className="flex items-start justify-between rounded border border-border bg-bg-subtle/40 p-3 text-xs"
                    >
                      <div className="flex items-start gap-2">
                        {info.mode === "break-fix" ? (
                          <Wrench className="mt-0.5 h-3.5 w-3.5 text-warning" />
                        ) : (
                          <FlaskConical className="mt-0.5 h-3.5 w-3.5 text-accent-cyan" />
                        )}
                        <div>
                          <div className="font-medium text-fg">{id}</div>
                          <div className="text-[11px] text-fg-muted">
                            {info.passed ? "Passed" : "Attempted"} · {info.score}/{info.maxScore} pt ({info.mode})
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-[10px] text-fg-subtle">
                        {new Date(info.completedAt).toLocaleDateString()}
                      </span>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.section>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
