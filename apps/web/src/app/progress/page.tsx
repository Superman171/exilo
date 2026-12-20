"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { AZ104_COURSE, LABS, LESSONS, type CurriculumModule, type UserActivityState } from "@skillforge/shared";
import { ArrowRight, BookOpen, Check, CheckCircle2, FlaskConical, Wrench } from "lucide-react";
import {
  DEFAULT_ACTIVITY,
  loadActivity,
  setModuleTopicsComplete
} from "@/lib/storage";

type FilterMode = "all" | "completed" | "in-progress" | "not-started";

export default function ProgressPage() {
  const [activity, setActivity] = useState<UserActivityState>(DEFAULT_ACTIVITY);
  const [filter, setFilter] = useState<FilterMode>("all");

  useEffect(() => {
    setActivity(loadActivity());
    const handler = () => setActivity(loadActivity());
    window.addEventListener("skillforge-activity-updated", handler);
    return () => window.removeEventListener("skillforge-activity-updated", handler);
  }, []);

  const isTopicDone = (topic: CurriculumModule["topics"][number]) => {
    if (activity.completedTopics?.[topic.id]) return true;
    if (topic.lessonId && activity.completedLessons[topic.lessonId]) return true;
    if (topic.labId && activity.completedLabs[topic.labId]?.passed) return true;
    return false;
  };

  const moduleStats = AZ104_COURSE.modules.map((mod) => {
    const total = mod.topics.length;
    const done = mod.topics.filter(isTopicDone).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const status: FilterMode =
      done === 0 ? "not-started" : done >= total ? "completed" : "in-progress";
    return { mod, total, done, pct, status };
  });

  const filteredModules = moduleStats.filter((item) =>
    filter === "all" ? true : item.status === filter
  );

  const lessonsDone = Object.keys(activity.completedLessons).length;
  const totalTopics = moduleStats.reduce((s, m) => s + m.total, 0);
  const topicsDone = moduleStats.reduce((s, m) => s + m.done, 0);
  const labEntries = Object.entries(activity.completedLabs);
  const labsPassed = labEntries.filter(([, v]) => v.passed).length;
  const avgScore =
    labEntries.length > 0
      ? Math.round(
          labEntries.reduce((s, [, v]) => s + (v.score / Math.max(1, v.maxScore)) * 100, 0) /
            labEntries.length
        )
      : null;

  const overallUnits = totalTopics + LESSONS.length + LABS.length;
  const overallDone = topicsDone + lessonsDone + labsPassed;
  const overallPct = overallUnits > 0 ? Math.round((overallDone / overallUnits) * 100) : 0;
  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - overallPct / 100);

  const counts = {
    all: moduleStats.length,
    completed: moduleStats.filter((m) => m.status === "completed").length,
    "in-progress": moduleStats.filter((m) => m.status === "in-progress").length,
    "not-started": moduleStats.filter((m) => m.status === "not-started").length
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* Header + Mastery Ring */}
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-6 md:flex-row md:items-center">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-accent">
              EXILO · Learning Analytics
            </span>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-fg">
              Track your mastery
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-fg-muted">
              Updated live from your ticked module sections, completed interactive lessons, and deterministic lab validations.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
              <Link
                href={`/portfolio/${encodeURIComponent(activity.profile.username)}`}
                className="font-medium text-accent hover:underline"
              >
                View public portfolio →
              </Link>
              <Link href="/courses/az-104" className="text-fg-muted hover:text-fg">
                Explore all 12 modules
              </Link>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-4 rounded-lg border border-border bg-bg-elevated px-5 py-4">
            <div className="relative flex h-24 w-24 items-center justify-center">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  fill="none"
                  stroke="var(--bg-subtle)"
                  strokeWidth="8"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  fill="none"
                  stroke={overallPct === 100 ? "var(--success)" : "var(--accent)"}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  initial={{ strokeDashoffset: ringCircumference }}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
              <span className="absolute font-mono text-lg font-semibold text-fg">
                {overallPct}%
              </span>
            </div>
            <div>
              <div className="text-xs font-semibold text-fg">Overall Progress</div>
              <div className="mt-0.5 font-mono text-[11px] text-fg-muted">
                {overallDone} / {overallUnits} units
              </div>
              <div className="mt-1 text-[11px] text-fg-subtle">
                {counts.completed} of {counts.all} modules done
              </div>
            </div>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-border bg-bg-elevated p-5">
            <div className="text-xs text-fg-muted">Sections ticked</div>
            <div className="mt-2 font-mono text-2xl font-semibold text-fg">
              {topicsDone} <span className="text-sm text-fg-subtle">/ {totalTopics}</span>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-bg-elevated p-5">
            <div className="text-xs text-fg-muted">Lessons completed</div>
            <div className="mt-2 font-mono text-2xl font-semibold text-fg">
              {lessonsDone} <span className="text-sm text-fg-subtle">/ {LESSONS.length}</span>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-bg-elevated p-5">
            <div className="text-xs text-fg-muted">Labs &amp; challenges passed</div>
            <div className="mt-2 font-mono text-2xl font-semibold text-fg">
              {labsPassed} <span className="text-sm text-fg-subtle">/ {LABS.length}</span>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-bg-elevated p-5">
            <div className="text-xs text-fg-muted">Average lab score</div>
            <div className="mt-2 font-mono text-2xl font-semibold text-fg">
              {avgScore !== null ? `${avgScore}%` : "—"}
            </div>
          </div>
        </div>

        {/* Interactive Module Progress Tracker */}
        <section className="mt-9">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="text-base font-semibold text-fg">Module Progress Checklist</h2>
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter modules">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "in-progress", label: "In Progress" },
                  { id: "completed", label: "Completed" },
                  { id: "not-started", label: "Not Started" }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    filter === tab.id
                      ? "border-accent bg-accent text-white"
                      : "border-border bg-bg-elevated text-fg-muted hover:border-border-strong hover:text-fg"
                  }`}
                >
                  {tab.label} <span className="ml-1 font-mono opacity-80">{counts[tab.id]}</span>
                </button>
              ))}
            </div>
          </div>

          {filteredModules.length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed border-border bg-bg-elevated p-8 text-center text-sm text-fg-muted">
              No modules in this filter yet. Try switching to <strong className="text-fg">All</strong>.
            </div>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {filteredModules.map(({ mod, total, done, pct, status }) => {
                const isDone = status === "completed";
                const moduleTopicIds = mod.topics.map((t) => t.id);
                const moduleLessonIds = Array.from(
                  new Set(mod.topics.map((t) => t.lessonId).filter((id): id is string => Boolean(id)))
                );

                return (
                  <motion.div
                    layout
                    key={mod.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`rounded-lg border p-4 transition-colors ${
                      isDone
                        ? "border-emerald-500/35 bg-emerald-500/[0.04]"
                        : "border-border bg-bg-elevated hover:border-border-strong"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-accent">
                            MODULE {mod.number}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                              isDone
                                ? "bg-emerald-500/15 text-success"
                                : status === "in-progress"
                                  ? "bg-blue-500/15 text-accent"
                                  : "bg-bg-subtle text-fg-subtle"
                            }`}
                          >
                            {isDone ? "Done" : status === "in-progress" ? "In progress" : "Not started"}
                          </span>
                        </div>
                        <h3 className="mt-1 text-sm font-semibold text-fg">{mod.title}</h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => setModuleTopicsComplete(moduleTopicIds, moduleLessonIds, !isDone)}
                        title={isDone ? "Unmark module" : "Tick module complete"}
                        aria-label={isDone ? `Unmark ${mod.title}` : `Mark ${mod.title} complete`}
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isDone
                            ? "border-success bg-success text-white"
                            : "border-border-strong bg-bg text-fg-subtle hover:border-accent hover:text-accent"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
                      <motion.div
                        className={isDone ? "h-full bg-success" : "h-full bg-accent"}
                        initial={false}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.35 }}
                      />
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-[11px]">
                      <span className="font-mono text-fg-muted">
                        {done}/{total} sections · {pct}%
                      </span>
                      <Link
                        href={`/courses/az-104/${mod.slug}`}
                        className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                      >
                        {isDone ? "Review" : "Open"} <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>

        {/* Combined Activity History */}
        <section className="mt-9 rounded-lg border border-border bg-bg-elevated p-6">
          <h2 className="text-base font-semibold text-fg">Recent Activity History</h2>
          {labEntries.length === 0 && lessonsDone === 0 ? (
            <p className="mt-3 text-sm text-fg-muted">
              No completed lessons or lab attempts yet. Start any lesson in{" "}
              <Link href="/courses/az-104" className="text-accent hover:underline">Learn</Link>, or validate a lab in{" "}
              <Link href="/labs" className="text-accent hover:underline">Labs</Link> /{" "}
              <Link href="/challenges" className="text-accent hover:underline">Challenges</Link>.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-border">
              {Object.entries(activity.completedLessons).map(([id, entry]) => (
                <div key={id} className="flex items-center justify-between py-3 text-sm">
                  <div className="flex items-center gap-2.5">
                    <BookOpen className="h-4 w-4 text-accent" />
                    <div>
                      <div className="font-mono text-xs font-medium text-fg">{id}</div>
                      <div className="text-[11px] text-fg-muted">
                        Lesson completed {entry.score !== undefined ? `· Quiz ${entry.score}%` : ""}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px] text-fg-subtle">
                    <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                    <span>{new Date(entry.completedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
              {labEntries.map(([id, entry]) => (
                <div key={id} className="flex items-center justify-between py-3 text-sm">
                  <div className="flex items-center gap-2.5">
                    {entry.mode === "break-fix" ? (
                      <Wrench className="h-4 w-4 text-warning" />
                    ) : (
                      <FlaskConical className="h-4 w-4 text-accent-cyan" />
                    )}
                    <div>
                      <div className="font-mono text-xs font-medium text-fg">{id}</div>
                      <div className="text-[11px] text-fg-muted">
                        Mode: {entry.mode} · Hints used: {entry.hintsUsed}
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono text-[11px]">
                    <div className={entry.passed ? "text-success" : "text-warning"}>
                      {entry.passed ? "PASSED" : "INCOMPLETE"} · {entry.score}/{entry.maxScore}
                    </div>
                    <div className="text-fg-subtle">
                      {new Date(entry.completedAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </MotionConfig>
  );
}
