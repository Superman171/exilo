import { LABS } from "@skillforge/shared";
import { ArrowRight, Clock, Wrench } from "lucide-react";
import { AuthGateLink } from "@/components/AuthGateLink";

export default function ChallengesPage() {
  const challenges = LABS.filter((l) => l.availableModes.includes("break-fix") || l.availableModes.includes("challenge"));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="border-b border-border pb-6">
        <span className="font-mono text-xs uppercase tracking-wider text-warning">
          Practical Assessment
        </span>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-fg">
          Engineering Challenges
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-fg-muted">
          Prove your troubleshooting skills inside Break &amp; Fix environments or complete objective-only builds without step-by-step hints.
        </p>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {challenges.map((ch) => (
          <div key={ch.id} className="flex flex-col rounded-lg border border-border bg-bg-elevated p-6">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-mono text-warning">
                <Wrench className="h-3.5 w-3.5" />{" "}
                {ch.defaultMode === "break-fix" ? "Break & Fix" : "Challenge"} · {ch.difficulty}
              </span>
              <span className="inline-flex items-center gap-1 text-fg-subtle">
                <Clock className="h-3.5 w-3.5" /> {ch.estimatedMinutes} min
              </span>
            </div>
            <h2 className="mt-3 text-lg font-semibold text-fg">{ch.title}</h2>
            <p className="mt-1.5 text-sm text-fg-muted">{ch.subtitle}</p>
            <div className="mt-6 border-t border-border pt-4">
              <AuthGateLink
                href={`/challenges/${ch.id}`}
                className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
              >
                Start challenge <ArrowRight className="h-4 w-4" />
              </AuthGateLink>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
