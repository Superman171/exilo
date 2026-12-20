import Link from "next/link";
import { AZ104_COURSE, LABS } from "@skillforge/shared";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  Layers,
  Shield,
  Terminal,
  Wrench
} from "lucide-react";
import { VNetHeroDemo } from "@/components/VNetHeroDemo";

const WORKFLOW = [
  { label: "Learn", desc: "Read concise, technically accurate architecture notes aligned to AZ-104." },
  { label: "Visualize", desc: "Step through animated diagrams with playback controls and keyboard shortcuts." },
  { label: "Experiment", desc: "Create VNets, subnets, NSGs, and VMs in a deterministic browser simulator." },
  { label: "Break & Fix", desc: "Diagnose misconfigured firewalls, overlapping CIDRs, and blocked traffic." },
  { label: "Prove", desc: "Validate your live topology against deterministic rules and record evidence." }
];

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      {/* Hero */}
      <section className="grid items-center gap-10 py-14 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-6">
          <div className="mb-4 inline-flex items-center gap-2 rounded-md border border-border bg-bg-elevated px-2.5 py-1 font-mono text-[11px] text-fg-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            AZ-104 Virtual Networking Simulator · Live
          </div>

          <h1 className="text-4xl font-semibold tracking-tight text-fg sm:text-5xl sm:leading-[1.1]">
            Don&apos;t just learn technology. Experiment with it.
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-fg-muted">
            Learn cloud infrastructure, understand how systems work, and practise real engineering scenarios in interactive browser-based environments.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/courses/az-104"
              className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
            >
              Start learning
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/labs"
              className="inline-flex items-center gap-2 rounded-md border border-border-strong bg-bg-elevated px-5 py-2.5 text-sm font-medium text-fg transition-colors hover:bg-bg-subtle"
            >
              Explore interactive labs
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-fg-subtle">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-success" /> No cloud account required
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-success" /> Deterministic validation engine
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-success" /> Simulated Azure CLI
            </span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <VNetHeroDemo />
          <p className="mt-2.5 text-center font-mono text-[11px] text-fg-subtle">
            Interactive preview — toggle the rules above to evaluate traffic live
          </p>
        </div>
      </section>

      {/* How EXILO works */}
      <section className="border-t border-border py-14">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-fg">How EXILO works</h2>
            <p className="mt-1 text-sm text-fg-muted">
              LEARN → VISUALIZE → EXPERIMENT → BUILD → BREAK → FIX → PROVE
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-5">
          {WORKFLOW.map((step, idx) => (
            <div
              key={step.label}
              className="rounded-lg border border-border bg-bg-elevated p-4"
            >
              <span className="font-mono text-xs text-accent">0{idx + 1}</span>
              <h3 className="mt-2 text-sm font-semibold text-fg">{step.label}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive environments */}
      <section className="border-t border-border py-14">
        <h2 className="text-2xl font-semibold tracking-tight text-fg">
          Practical environments
        </h2>
        <p className="mt-1 text-sm text-fg-muted">
          Every concept connects directly to an interactive demonstration or hands-on lab.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <Link
            href="/learn/azure-virtual-networks"
            className="group rounded-lg border border-border bg-bg-elevated p-6 transition-colors hover:border-border-strong"
          >
            <BookOpen className="h-5 w-5 text-accent" />
            <h3 className="mt-4 text-base font-semibold text-fg">Interactive Lessons</h3>
            <p className="mt-2 text-sm text-fg-muted">
              Step-by-step animated architecture diagrams with speed controls, keyboard shortcuts, and knowledge checks.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-accent group-hover:underline">
              Open Virtual Networks lesson <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href="/labs/production-vnet"
            className="group rounded-lg border border-border bg-bg-elevated p-6 transition-colors hover:border-border-strong"
          >
            <FlaskConical className="h-5 w-5 text-accent-cyan" />
            <h3 className="mt-4 text-base font-semibold text-fg">Live Network Simulator</h3>
            <p className="mt-2 text-sm text-fg-muted">
              Build VNets, carve non-overlapping CIDR subnets, configure NSG priorities, and watch React Flow update from live state.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-accent group-hover:underline">
              Launch production VNet lab <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href="/challenges/fix-broken-network"
            className="group rounded-lg border border-border bg-bg-elevated p-6 transition-colors hover:border-border-strong"
          >
            <Wrench className="h-5 w-5 text-warning" />
            <h3 className="mt-4 text-base font-semibold text-fg">Break &amp; Fix Challenges</h3>
            <p className="mt-2 text-sm text-fg-muted">
              Start inside a broken cloud environment with blocked HTTPS and exposed SSH. Inspect rules, fix precedence, and prove recovery.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-accent group-hover:underline">
              Attempt Break &amp; Fix <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>
      </section>

      {/* AZ-104 Learning Path */}
      <section className="border-t border-border py-14">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-fg">
              AZ-104 Learning Path
            </h2>
            <p className="mt-1 text-sm text-fg-muted">
              Structured around Microsoft&apos;s official AZ-104 study guide and 12 interactive engineering modules.
            </p>
          </div>
          <Link href="/courses/az-104" className="text-sm font-medium text-accent hover:underline">
            View full curriculum →
          </Link>
        </div>

        <div className="mt-8 grid gap-3">
          {AZ104_COURSE.modules.map((mod) => (
            <Link
              key={mod.id}
              href="/courses/az-104"
              className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-bg-elevated px-5 py-4 transition-colors hover:border-border-strong sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                <span className="font-mono text-sm font-medium text-fg-subtle">{mod.number}</span>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-sm font-semibold text-fg">{mod.title}</h3>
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
                  <p className="mt-0.5 text-xs text-fg-muted">{mod.description}</p>
                </div>
              </div>
              <span className="shrink-0 font-mono text-xs text-fg-subtle">{mod.weight}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="my-10 rounded-lg border border-border bg-bg-elevated p-8 sm:p-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-fg">
              Ready to build inside the browser?
            </h2>
            <p className="mt-1.5 text-sm text-fg-muted">
              Start with the Virtual Networks visual lesson or jump straight into the open simulation playground.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/playground"
              className="inline-flex items-center gap-2 rounded-md border border-border-strong px-4 py-2 text-sm font-medium text-fg hover:bg-bg-subtle"
            >
              <Terminal className="h-4 w-4" />
              Open playground
            </Link>
            <Link
              href={`/labs/${LABS[0].id}`}
              className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
            >
              <Layers className="h-4 w-4" />
              Start Lab 01
            </Link>
          </div>
        </div>
        <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-xs text-fg-subtle">
          <Shield className="h-3.5 w-3.5" />
          Simulated achievements are backed by real deterministic evaluation records — never fake certifications.
        </div>
      </section>
    </div>
  );
}
