import { LABS } from "@skillforge/shared";
import { ArrowRight, Clock, FlaskConical } from "lucide-react";
import { AuthGateLink } from "@/components/AuthGateLink";

export default function LabsPage() {
  const guidedLabs = LABS.filter((l) => l.defaultMode !== "break-fix");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="border-b border-border pb-6">
        <span className="font-mono text-xs uppercase tracking-wider text-accent-cyan">
          Practical Lab Engine
        </span>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-fg">Interactive Labs</h1>
        <p className="mt-1.5 max-w-2xl text-sm text-fg-muted">
          Build simulated Azure networking infrastructure using the interactive React Flow canvas or the simulated Azure CLI. Every lab is evaluated deterministically.
        </p>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {guidedLabs.map((lab) => (
          <div key={lab.id} className="flex flex-col rounded-lg border border-border bg-bg-elevated p-6">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-mono text-accent-cyan">
                <FlaskConical className="h-3.5 w-3.5" /> {lab.difficulty}
              </span>
              <span className="inline-flex items-center gap-1 text-fg-subtle">
                <Clock className="h-3.5 w-3.5" /> {lab.estimatedMinutes} min
              </span>
            </div>
            <h2 className="mt-3 text-lg font-semibold text-fg">{lab.title}</h2>
            <p className="mt-1.5 text-sm text-fg-muted">{lab.subtitle}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {lab.skills.map((s) => (
                <span
                  key={s}
                  className="rounded border border-border bg-bg-subtle px-2 py-0.5 font-mono text-[10px] text-fg-muted"
                >
                  {s}
                </span>
              ))}
            </div>
            <div className="mt-6 pt-4 border-t border-border">
              <AuthGateLink
                href={`/labs/${lab.id}`}
                className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
              >
                Launch simulator <ArrowRight className="h-4 w-4" />
              </AuthGateLink>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
