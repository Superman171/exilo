import { LABS } from "@exilo/shared";
import { ArrowRight, Clock, Wrench } from "lucide-react";
import { AuthGateLink } from "@/components/AuthGateLink";

export default function ChallengesPage() {
  const challenges = LABS.filter(
    (l) => l.availableModes.includes("break-fix") || l.availableModes.includes("challenge")
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-fg sm:text-[32px]">
            Engineering challenges
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fg-muted">
            Troubleshoot misconfigured cloud environments in Break &amp; fix scenarios or complete objective-only builds without step-by-step hints
          </p>
        </div>
        <span className="shrink-0 font-mono text-xs tabular-nums text-fg-subtle">
          {challenges.length} {challenges.length === 1 ? "challenge" : "challenges"}
        </span>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {challenges.map((ch) => (
          <article
            key={ch.id}
            className="flex flex-col rounded-xl border border-border bg-bg-elevated p-6 transition-colors duration-150 hover:border-border-strong"
          >
            <div className="flex items-center justify-between font-mono text-xs text-fg-subtle">
              <span className="inline-flex items-center gap-2 text-fg-muted">
                <Wrench className="h-4 w-4 text-fg-subtle" strokeWidth={1.5} />
                {ch.defaultMode === "break-fix" ? "Break & fix" : "Challenge"} · {ch.difficulty}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Clock className="h-4 w-4 text-fg-subtle" strokeWidth={1.5} />
                {ch.estimatedMinutes} min
              </span>
            </div>

            <h2 className="mt-4 text-lg font-medium text-fg">{ch.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{ch.subtitle}</p>

            {ch.skills.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {ch.skills.map((s) => (
                  <span
                    key={s}
                    className="rounded-md border border-border bg-bg-subtle px-2 py-0.5 font-mono text-xs text-fg-muted"
                  >
                    {s}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-auto pt-6">
              <div className="border-t border-border pt-4">
                <AuthGateLink
                  href={`/challenges/${ch.id}`}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.98]"
                >
                  Start challenge
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </AuthGateLink>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
