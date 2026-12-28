import { AZ104_COURSE } from "@exilo/shared";
import { ArrowRight, BookOpen, ExternalLink, FlaskConical } from "lucide-react";
import { LinkedInShareButton } from "@/components/LinkedInShareModal";
import { AuthGateLink } from "@/components/AuthGateLink";

export default function Az104CoursePage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
      <div className="border-b border-border pb-6">
        <div className="font-mono text-xs text-fg-subtle">
          {AZ104_COURSE.code} · Learning path
        </div>
        <h1 className="mt-2 text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-fg sm:text-[32px]">
          {AZ104_COURSE.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-fg-muted">
          {AZ104_COURSE.description}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-fg-subtle">
          <a
            href={AZ104_COURSE.officialReferenceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-accent transition-colors duration-150 hover:text-accent-hover"
          >
            Official Microsoft AZ-104 study guide
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>
          <span>Simulated infrastructure only — no real Azure account needed</span>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        {AZ104_COURSE.modules.map((mod) => (
          <section
            key={mod.id}
            className="rounded-xl border border-border bg-bg-elevated p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <div className="flex items-center gap-2.5">
                <span className="tabular-nums text-fg-muted">Module {mod.number}</span>
                <span className="text-border-strong">·</span>
                <span className="inline-flex items-center gap-1.5 text-fg-subtle">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      mod.status === "implemented" ? "bg-success" : "bg-fg-subtle/50"
                    }`}
                    aria-hidden="true"
                  />
                  {mod.status === "implemented" ? "Interactive" : "Planned"}
                </span>
              </div>
              <span className="tabular-nums text-fg-subtle">Exam weight {mod.weight}</span>
            </div>

            <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-lg font-medium text-fg">{mod.title}</h2>
                <p className="mt-1 max-w-3xl text-sm leading-relaxed text-fg-muted">
                  {mod.description}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <LinkedInShareButton
                  compact
                  item={{
                    id: `az104-${mod.slug}`,
                    badge: `AZ-104 · Module ${mod.number}`,
                    title: mod.title,
                    summary: mod.description,
                    highlights: mod.topics.map((t) => t.title)
                  }}
                />
                <AuthGateLink
                  href={`/courses/az-104/${mod.slug}`}
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-bg px-3 text-sm font-medium text-fg transition-colors duration-150 hover:border-border-strong hover:bg-bg-subtle"
                >
                  Open module
                  <ArrowRight className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
                </AuthGateLink>
              </div>
            </div>

            <div className="mt-5 grid gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-3">
              {mod.topics.map((topic) => (
                <div
                  key={topic.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-border bg-bg-subtle/40 p-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-fg">{topic.title}</div>
                    <p className="mt-1 text-xs leading-relaxed text-fg-muted">{topic.summary}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {topic.lessonId && (
                      <AuthGateLink
                        href={`/learn/${topic.lessonId}`}
                        className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-bg-elevated text-fg-muted transition-colors duration-150 hover:border-border-strong hover:text-fg"
                        title="Open interactive lesson"
                      >
                        <BookOpen className="h-4 w-4" strokeWidth={1.5} />
                      </AuthGateLink>
                    )}
                    {topic.labId && (
                      <AuthGateLink
                        href={
                          topic.labId.startsWith("fix-")
                            ? `/challenges/${topic.labId}`
                            : `/labs/${topic.labId}`
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-bg-elevated text-fg-muted transition-colors duration-150 hover:border-border-strong hover:text-fg"
                        title="Open practical lab"
                      >
                        <FlaskConical className="h-4 w-4" strokeWidth={1.5} />
                      </AuthGateLink>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
