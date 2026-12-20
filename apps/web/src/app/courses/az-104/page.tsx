import Link from "next/link";
import { AZ104_COURSE } from "@skillforge/shared";
import { ArrowRight, BookOpen, ExternalLink, FlaskConical } from "lucide-react";
import { LinkedInShareButton } from "@/components/LinkedInShareModal";
import { AuthGateLink } from "@/components/AuthGateLink";

export default function Az104CoursePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="border-b border-border pb-6">
        <span className="font-mono text-xs uppercase tracking-wider text-accent">
          Learning Path · {AZ104_COURSE.code}
        </span>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-fg">
          {AZ104_COURSE.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-fg-muted">{AZ104_COURSE.description}</p>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-fg-subtle">
          <a
            href={AZ104_COURSE.officialReferenceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-accent hover:underline"
          >
            Official Microsoft AZ-104 study guide <ExternalLink className="h-3 w-3" />
          </a>
          <span>Simulated infrastructure only — no real Azure account needed.</span>
        </div>
      </div>

      <div className="mt-8 space-y-5">
        {AZ104_COURSE.modules.map((mod) => (
          <div
            key={mod.id}
            className="rounded-lg border border-border bg-bg-elevated p-6"
          >
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-semibold text-accent">
                  MODULE {mod.number}
                </span>
                <span
                  className={`rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                    mod.status === "implemented"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-success"
                      : "border-border bg-bg-subtle text-fg-subtle"
                  }`}
                >
                  {mod.status === "implemented" ? "Interactive" : "Planned"}
                </span>
              </div>
              <span className="font-mono text-xs text-fg-subtle">Exam weight: {mod.weight}</span>
            </div>

            <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-lg font-semibold text-fg">{mod.title}</h2>
                <p className="mt-1 max-w-3xl text-sm text-fg-muted">{mod.description}</p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <LinkedInShareButton
                  compact
                  item={{
                    id: `az104-${mod.slug}`,
                    badge: `AZ-104 · MODULE ${mod.number}`,
                    title: mod.title,
                    summary: mod.description,
                    highlights: mod.topics.map((t) => t.title)
                  }}
                />
                <AuthGateLink
                  href={`/courses/az-104/${mod.slug}`}
                  className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                >
                  Open module <ArrowRight className="h-3.5 w-3.5" />
                </AuthGateLink>
              </div>
            </div>

            <div className="mt-4 grid gap-2 border-t border-border pt-4 sm:grid-cols-2">
              {mod.topics.map((topic) => (
                <div
                  key={topic.id}
                  className="flex items-start justify-between gap-2 rounded border border-border bg-bg-subtle/40 px-3 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-medium text-fg">{topic.title}</div>
                    <p className="mt-0.5 text-[11px] text-fg-muted">{topic.summary}</p>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    {topic.lessonId && (
                      <AuthGateLink
                        href={`/learn/${topic.lessonId}`}
                        className="rounded border border-border bg-bg-elevated p-1 text-accent hover:border-accent"
                        title="Open interactive lesson"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                      </AuthGateLink>
                    )}
                    {topic.labId && (
                      <AuthGateLink
                        href={
                          topic.labId.startsWith("fix-")
                            ? `/challenges/${topic.labId}`
                            : `/labs/${topic.labId}`
                        }
                        className="rounded border border-border bg-bg-elevated p-1 text-accent-cyan hover:border-accent-cyan"
                        title="Open practical lab"
                      >
                        <FlaskConical className="h-3.5 w-3.5" />
                      </AuthGateLink>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
