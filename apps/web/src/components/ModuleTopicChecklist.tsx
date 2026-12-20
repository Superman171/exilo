"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { CurriculumModule, UserActivityState } from "@skillforge/shared";
import { BookOpen, Check, CheckCircle2, Circle, FlaskConical, RotateCcw } from "lucide-react";
import {
  DEFAULT_ACTIVITY,
  loadActivity,
  setModuleTopicsComplete,
  toggleTopicComplete
} from "@/lib/storage";

export function ModuleTopicChecklist({ mod }: { mod: CurriculumModule }) {
  const [activity, setActivity] = useState<UserActivityState>(DEFAULT_ACTIVITY);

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

  const completedCount = mod.topics.filter(isTopicDone).length;
  const totalCount = mod.topics.length;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const allDone = totalCount > 0 && completedCount === totalCount;

  const moduleTopicIds = mod.topics.map((t) => t.id);
  const moduleLessonIds = Array.from(
    new Set(mod.topics.map((t) => t.lessonId).filter((id): id is string => Boolean(id)))
  );

  return (
    <div className="mt-6">
      {/* Module completion progress bar & bulk toggle */}
      <div className="mb-5 rounded-lg border border-border bg-bg-elevated p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {allDone ? (
              <CheckCircle2 className="h-5 w-5 text-success" />
            ) : (
              <span className="font-mono text-xs font-semibold text-accent">{pct}%</span>
            )}
            <div>
              <div className="text-xs font-semibold text-fg">
                {allDone ? "Module completed" : "Module progress"}
              </div>
              <div className="font-mono text-[11px] text-fg-muted">
                {completedCount} of {totalCount} section{totalCount === 1 ? "" : "s"} ticked complete
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setModuleTopicsComplete(moduleTopicIds, moduleLessonIds, !allDone)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              allDone
                ? "border-border bg-bg text-fg-muted hover:border-border-strong hover:text-fg"
                : "border-emerald-500/40 bg-emerald-500/10 text-success hover:bg-emerald-500/20"
            }`}
          >
            {allDone ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" /> Reset module
              </>
            ) : (
              <>
                <Check className="h-3.5 w-3.5" /> Mark module complete
              </>
            )}
          </button>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
          <motion.div
            className={allDone ? "h-full bg-success" : "h-full bg-accent"}
            initial={false}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      {/* Interactive tickable topic cards */}
      <div className="space-y-3">
        {mod.topics.map((topic) => {
          const done = isTopicDone(topic);
          return (
            <div
              key={topic.id}
              className={`flex flex-col justify-between gap-4 rounded-lg border p-5 transition-colors sm:flex-row sm:items-center ${
                done
                  ? "border-emerald-500/35 bg-emerald-500/[0.04]"
                  : "border-border bg-bg-elevated hover:border-border-strong"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => toggleTopicComplete(topic.id)}
                  aria-label={done ? `Unmark ${topic.title}` : `Mark ${topic.title} complete`}
                  aria-pressed={done}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all ${
                    done
                      ? "border-success bg-success text-white"
                      : "border-border-strong bg-bg text-transparent hover:border-accent"
                  }`}
                >
                  {done ? <Check className="h-3 w-3 stroke-[3]" /> : <Circle className="h-3 w-3" />}
                </button>
                <div>
                  <h2 className={`text-base font-semibold ${done ? "text-fg-muted line-through decoration-emerald-500/50" : "text-fg"}`}>
                    {topic.title}
                  </h2>
                  <p className="mt-1 text-sm text-fg-muted">{topic.summary}</p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2 pl-8 sm:pl-0">
                {topic.lessonId && (
                  <Link
                    href={`/learn/${topic.lessonId}`}
                    className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover"
                  >
                    <BookOpen className="h-3.5 w-3.5" /> Interactive lesson
                  </Link>
                )}
                {topic.labId && (
                  <Link
                    href={
                      topic.labId.startsWith("fix-")
                        ? `/challenges/${topic.labId}`
                        : `/labs/${topic.labId}`
                    }
                    className="inline-flex items-center gap-1.5 rounded-md border border-border-strong px-3 py-1.5 text-xs font-medium text-fg hover:bg-bg-subtle"
                  >
                    <FlaskConical className="h-3.5 w-3.5" /> Launch lab
                  </Link>
                )}
                {!topic.lessonId && !topic.labId && (
                  <span className="rounded border border-border bg-bg-subtle px-2.5 py-1 font-mono text-[10px] uppercase text-fg-subtle">
                    Planned
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
