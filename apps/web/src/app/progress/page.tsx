"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { AZ104_COURSE, LABS, LESSONS, type CurriculumModule, type UserActivityState } from "@exilo/shared";
import { ArrowRight, BookOpen, Check, FlaskConical, Wrench } from "lucide-react";
import {
  DEFAULT_ACTIVITY,
  getActiveUserId,
  loadActivity,
  setModuleTopicsComplete
} from "@/lib/storage";

type FilterMode = "all" | "completed" | "in-progress" | "not-started";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export default function ProgressPage() {
  const [activity, setActivity] = useState<UserActivityState>(DEFAULT_ACTIVITY);
  const [filter, setFilter] = useState<FilterMode>("all");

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
  const ringRadius = 40;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - overallPct / 100);

  const counts = {
    all: moduleStats.length,
    completed: moduleStats.filter((m) => m.status === "completed").length,
    "in-progress": moduleStats.filter((m) => m.status === "in-progress").length,
    "not-started": moduleStats.filter((m) => m.status === "not-started").length
  };

  const statCards = [
    { label: "Sections completed", value: String(topicsDone), meta: `of ${totalTopics} sections` },
    { label: "Lessons completed", value: String(lessonsDone), meta: `of ${LESSONS.length} lessons` },
    { label: "Labs passed", value: String(labsPassed), meta: `of ${LABS.length} labs & challenges` },
    {
      label: "Average lab score",
      value: avgScore !== null ? `${avgScore}%` : "—",
      meta:
        labEntries.length > 0
          ? `across ${labEntries.length} ${labEntries.length === 1 ? "attempt" : "attempts"}`
          : "no validated attempts yet"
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
        {/* Header + Mastery ring moment */}
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-6 md:flex-row md:items-center">
          <div>
            <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-fg sm:text-[32px]">
              Progress
            </h1>
            <p className="mt-2 max-w-xl text-sm text-fg-muted">
              AZ-104 mastery across ticked module sections, interactive lessons, and validated labs
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
              <Link
                href="/profile"
                className="inline-flex items-center gap-1.5 font-medium text-accent transition-colors duration-150 hover:text-accent-hover"
              >
                Profile &amp; skills
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
              <Link
                href="/courses/az-104"
                className="text-fg-muted transition-colors duration-150 hover:text-fg"
              >
                All 12 modules
              </Link>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-5 rounded-xl border border-border bg-bg-elevated px-6 py-4">
            <div className="relative flex h-24 w-24 items-center justify-center">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                <circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  fill="none"
                  stroke="var(--bg-subtle)"
                  strokeWidth="7"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  fill="none"
                  stroke={overallPct === 100 ? "var(--success)" : "var(--accent)"}
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  initial={{ strokeDashoffset: ringCircumference }}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 0.5, ease: EASE_OUT }}
                />
              </svg>
              <span className="absolute font-mono text-lg font-medium tabular-nums text-fg">
                {overallPct}%
              </span>
            </div>
            <div>
              <div className="text-sm font-medium text-fg">Overall mastery</div>
              <div className="mt-1 font-mono text-xs tabular-nums text-fg-muted">
                {overallDone} of {overallUnits} units
              </div>
              <div className="mt-1 font-mono text-xs tabular-nums text-fg-subtle">
                {counts.completed} of {counts.all} modules complete
              </div>
            </div>
          </div>
        </div>

        {/* Stat cards */}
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

        {/* Module checklist */}
        <section className="mt-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <h2 className="text-base font-medium text-fg">Module checklist</h2>
            <div
              className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-border bg-bg-elevated p-1"
              role="tablist"
              aria-label="Filter modules"
            >
              {(
                [
                  { id: "all", label: "All" },
                  { id: "in-progress", label: "In progress" },
                  { id: "completed", label: "Completed" },
                  { id: "not-started", label: "Not started" }
                ] as const
              ).map((tab) => {
                const selected = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setFilter(tab.id)}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors duration-150 ${
                      selected
                        ? "bg-bg-subtle text-fg"
                        : "text-fg-muted hover:text-fg"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="font-mono tabular-nums text-fg-subtle">
                      {counts[tab.id]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {filteredModules.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-border bg-bg-elevated p-8 text-center text-sm text-fg-muted">
              No modules match this filter — switch to <span className="font-medium text-fg">All</span> to view the full track
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredModules.map(({ mod, total, done, pct, status }) => {
                const isDone = status === "completed";
                const moduleTopicIds = mod.topics.map((t) => t.id);
                const moduleLessonIds = Array.from(
                  new Set(mod.topics.map((t) => t.lessonId).filter((id): id is string => Boolean(id)))
                );

                return (
                  <div
                    key={mod.id}
                    className="flex flex-col justify-between rounded-xl border border-border bg-bg-elevated p-5 transition-colors duration-150 hover:border-border-strong"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                          <span className="text-fg-subtle">Module {mod.number}</span>
                          <span className="text-border-strong">·</span>
                          <span
                            className={
                              isDone
                                ? "text-success"
                                : status === "in-progress"
                                  ? "text-accent"
                                  : "text-fg-subtle"
                            }
                          >
                            {isDone ? "Completed" : status === "in-progress" ? "In progress" : "Not started"}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-sm font-medium text-fg">{mod.title}</h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (!getActiveUserId()) {
                            window.dispatchEvent(
                              new CustomEvent("exilo-require-auth", {
                                detail: { redirectTo: "/progress" }
                              })
                            );
                            return;
                          }
                          setModuleTopicsComplete(moduleTopicIds, moduleLessonIds, !isDone);
                        }}
                        title={isDone ? "Unmark module" : "Mark module complete"}
                        aria-label={isDone ? `Unmark ${mod.title}` : `Mark ${mod.title} complete`}
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors duration-150 active:scale-[0.97] ${
                          isDone
                            ? "border-success bg-success text-white"
                            : "border-border-strong bg-bg text-transparent hover:border-accent hover:text-accent"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2} />
                      </button>
                    </div>

                    <div className="mt-4">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
                        <div
                          className={
                            isDone
                              ? "h-full w-full origin-left rounded-full bg-success transition-transform duration-300"
                              : "h-full w-full origin-left rounded-full bg-accent transition-transform duration-300"
                          }
                          style={{ transform: `scaleX(${pct / 100})` }}
                        />
                      </div>

                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span className="font-mono tabular-nums text-fg-muted">
                          {done}/{total} sections · {pct}%
                        </span>
                        <Link
                          href={`/courses/az-104/${mod.slug}`}
                          className="inline-flex items-center gap-1 font-medium text-fg-muted transition-colors duration-150 hover:text-fg"
                        >
                          {isDone ? "Review" : "Open"}
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Activity history table */}
        <section className="mt-8 rounded-xl border border-border bg-bg-elevated p-6">
          <div className="flex items-baseline justify-between border-b border-border pb-4">
            <h2 className="text-base font-medium text-fg">Activity history</h2>
            <span className="font-mono text-xs tabular-nums text-fg-subtle">
              {lessonsDone + labEntries.length} recorded
            </span>
          </div>

          {labEntries.length === 0 && lessonsDone === 0 ? (
            <p className="mt-4 text-sm text-fg-muted">
              No completed lessons or lab attempts yet. Start in{" "}
              <Link href="/courses/az-104" className="font-medium text-accent hover:underline">
                Learn
              </Link>
              ,{" "}
              <Link href="/labs" className="font-medium text-accent hover:underline">
                Labs
              </Link>
              , or{" "}
              <Link href="/challenges" className="font-medium text-accent hover:underline">
                Challenges
              </Link>
            </p>
          ) : (
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-fg-subtle">
                    <th className="py-3 pr-4 font-normal">Item</th>
                    <th className="py-3 pr-4 font-normal">Detail</th>
                    <th className="py-3 pr-4 text-right font-normal">Result</th>
                    <th className="py-3 text-right font-normal">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {Object.entries(activity.completedLessons).map(([id, entry]) => {
                    const lessonTitle = LESSONS.find((l) => l.id === id)?.title ?? id;
                    return (
                      <tr
                        key={id}
                        className="transition-colors duration-150 hover:bg-bg-subtle/50"
                      >
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-2.5">
                            <span className="flex w-5 shrink-0 justify-center">
                              <BookOpen className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
                            </span>
                            <span className="text-xs font-medium text-fg">{lessonTitle}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-xs text-fg-muted">
                          Lesson{entry.score !== undefined ? ` · Quiz ${entry.score}%` : ""}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono text-xs tabular-nums text-success">
                          Completed
                        </td>
                        <td className="py-3 text-right font-mono text-xs tabular-nums text-fg-subtle">
                          {new Date(entry.completedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    );
                  })}
                  {labEntries.map(([id, entry]) => {
                    const labTitle = LABS.find((l) => l.id === id)?.title ?? id;
                    return (
                      <tr
                        key={id}
                        className="transition-colors duration-150 hover:bg-bg-subtle/50"
                      >
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-2.5">
                            <span className="flex w-5 shrink-0 justify-center">
                              {entry.mode === "break-fix" ? (
                                <Wrench className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
                              ) : (
                                <FlaskConical className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
                              )}
                            </span>
                            <span className="text-xs font-medium text-fg">{labTitle}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-xs tabular-nums text-fg-muted">
                          {entry.mode === "break-fix" ? "Break & fix" : entry.mode} · {entry.hintsUsed}{" "}
                          {entry.hintsUsed === 1 ? "hint" : "hints"}
                        </td>
                        <td
                          className={`py-3 pr-4 text-right font-mono text-xs tabular-nums ${
                            entry.passed ? "text-success" : "text-warning"
                          }`}
                        >
                          {entry.passed ? "Passed" : "Incomplete"} · {entry.score}/{entry.maxScore}
                        </td>
                        <td className="py-3 text-right font-mono text-xs tabular-nums text-fg-subtle">
                          {new Date(entry.completedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </motion.div>
    </MotionConfig>
  );
}
