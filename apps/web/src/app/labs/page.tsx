import { LABS } from "@exilo/shared";
import { ArrowRight, Clock, FlaskConical } from "lucide-react";
import { AuthGateLink } from "@/components/AuthGateLink";

export default function LabsPage() {
  const guidedLabs = LABS.filter((l) => l.defaultMode !== "break-fix");

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-fg sm:text-[32px]">
            Interactive labs
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fg-muted">
            Build simulated Azure networking infrastructure on the interactive topology canvas or in the Azure CLI, checked against deterministic validation rules
          </p>
        </div>
        <span className="shrink-0 font-mono text-xs tabular-nums text-fg-subtle">
          {guidedLabs.length} {guidedLabs.length === 1 ? "lab" : "labs"}
        </span>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {guidedLabs.map((lab) => (
          <article
            key={lab.id}
            className="flex flex-col rounded-xl border border-border bg-bg-elevated p-6 transition-colors duration-150 hover:border-border-strong"
          >
            <div className="flex items-center justify-between font-mono text-xs text-fg-subtle">
              <span className="inline-flex items-center gap-2 text-fg-muted">
                <FlaskConical className="h-4 w-4 text-fg-subtle" strokeWidth={1.5} />
                {lab.difficulty}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Clock className="h-4 w-4 text-fg-subtle" strokeWidth={1.5} />
                {lab.estimatedMinutes} min
              </span>
            </div>

            <h2 className="mt-4 text-lg font-medium text-fg">{lab.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{lab.subtitle}</p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {lab.skills.map((s) => (
                <span
                  key={s}
                  className="rounded-md border border-border bg-bg-subtle px-2 py-0.5 font-mono text-xs text-fg-muted"
                >
                  {s}
                </span>
              ))}
            </div>

            <div className="mt-auto pt-6">
              <div className="border-t border-border pt-4">
                <AuthGateLink
                  href={`/labs/${lab.id}`}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.98]"
                >
                  Launch simulator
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
