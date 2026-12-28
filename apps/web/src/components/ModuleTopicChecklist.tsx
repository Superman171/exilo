"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { CurriculumModule, UserActivityState } from "@exilo/shared";
import { BookOpen, Check, CheckCircle2, FlaskConical, RotateCcw } from "lucide-react";
import {
  DEFAULT_ACTIVITY,
  getActiveUserId,
  loadActivity,
  setModuleTopicsComplete,
  toggleTopicComplete
} from "@/lib/storage";

export function ModuleTopicChecklist({ mod }: { mod: CurriculumModule }) {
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
      {/* Module completion summary & bulk toggle */}
      <div className="rounded-xl border border-border bg-bg-elevated p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {allDone ? (
              <CheckCircle2 className="h-5 w-5 text-success" strokeWidth={1.5} />
            ) : (
              <span className="font-mono text-sm font-medium tabular-nums text-accent">
                {pct}%
              </span>
            )}
            <div>
              <div className="text-sm font-medium text-fg">
                {allDone ? "Module completed" : "Module progress"}
              </div>
              <div className="mt-0.5 font-mono text-xs tabular-nums text-fg-muted">
                {completedCount} of {totalCount} {totalCount === 1 ? "section" : "sections"} completed
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!getActiveUserId()) {
                window.dispatchEvent(
                  new CustomEvent("exilo-require-auth", {
                    detail: { redirectTo: `/courses/az-104/${mod.slug}` }
                  })
                );
                return;
              }
              setModuleTopicsComplete(moduleTopicIds, moduleLessonIds, !allDone);
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-bg px-3 text-xs font-medium text-fg transition-colors duration-150 hover:border-border-strong hover:bg-bg-subtle active:scale-[0.98]"
          >
            {allDone ? (
              <>
                <RotateCcw className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
                Reset module
              </>
            ) : (
              <>
                <Check className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
                Mark module complete
              </>
            )}
          </button>
        </div>

        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
          <div
            className={`h-full w-full origin-left rounded-full transition-transform duration-300 ${
              allDone ? "bg-success" : "bg-accent"
            }`}
            style={{ transform: `scaleX(${pct / 100})` }}
          />
        </div>
      </div>

      {/* Topic checklist */}
      <div className="mt-4 space-y-3">
        {mod.topics.map((topic) => {
          const done = isTopicDone(topic);
          return (
            <div
              key={topic.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-bg-elevated p-5 transition-colors duration-150 hover:border-border-strong sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (!getActiveUserId()) {
                      window.dispatchEvent(
                        new CustomEvent("exilo-require-auth", {
                          detail: { redirectTo: `/courses/az-104/${mod.slug}` }
                        })
                      );
                      return;
                    }
                    toggleTopicComplete(topic.id);
                  }}
                  aria-label={done ? `Unmark ${topic.title}` : `Mark ${topic.title} complete`}
                  aria-pressed={done}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors duration-150 active:scale-[0.96] ${
                    done
                      ? "border-success bg-success text-white"
                      : "border-border-strong bg-bg text-transparent hover:border-accent"
                  }`}
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
                <div>
                  <h2
                    className={`text-base font-medium ${
                      done ? "text-fg-muted line-through decoration-border-strong" : "text-fg"
                    }`}
                  >
                    {topic.title}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-fg-muted">{topic.summary}</p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2 pl-8 sm:pl-0">
                {topic.lessonId && (
                  <Link
                    href={`/learn/${topic.lessonId}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-accent px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.98]"
                  >
                    <BookOpen className="h-4 w-4" strokeWidth={1.5} />
                    Interactive lesson
                  </Link>
                )}
                {topic.labId && (
                  <Link
                    href={
                      topic.labId.startsWith("fix-")
                        ? `/challenges/${topic.labId}`
                        : `/labs/${topic.labId}`
                    }
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-bg px-3 text-xs font-medium text-fg transition-colors duration-150 hover:border-border-strong hover:bg-bg-subtle"
                  >
                    <FlaskConical className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
                    Launch lab
                  </Link>
                )}
                {!topic.lessonId && !topic.labId && (
                  <span className="font-mono text-xs text-fg-subtle">Planned</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
