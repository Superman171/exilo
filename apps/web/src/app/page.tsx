import Link from "next/link";
import { AZ104_COURSE, LABS } from "@exilo/shared";
import {
  ArrowRight,
  BookOpen,
  FlaskConical,
  Layers,
  Shield,
  Terminal,
  Wrench
} from "lucide-react";
import { VNetHeroDemo } from "@/components/VNetHeroDemo";

const WORKFLOW = [
  { label: "Learn", desc: "Read concise architecture notes aligned to the AZ-104 syllabus" },
  { label: "Visualize", desc: "Step through interactive topology diagrams with keyboard controls" },
  { label: "Experiment", desc: "Provision VNets, subnets, NSGs, and VMs in a deterministic simulator" },
  { label: "Break & fix", desc: "Diagnose shadowed firewall rules, overlapping CIDRs, and blocked traffic" },
  { label: "Prove", desc: "Validate your live topology against deterministic rules and record progress" }
];

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
      {/* Asymmetric Hero: Calm text block on the left, live VNet workbench carrying the visual weight on the right */}
      <section className="grid items-center gap-10 py-16 lg:grid-cols-12 lg:gap-12 lg:py-24">
        <div className="lg:col-span-5">
          <h1 className="text-[36px] font-medium leading-[1.06] tracking-[-0.03em] text-fg sm:text-[48px] xl:text-[54px]">
            Build and debug Azure networks in the browser
          </h1>

          <p className="mt-5 max-w-[34rem] text-lg leading-7 text-fg-muted">
            Learn cloud infrastructure, step through live architecture diagrams, and practice real AZ-104 engineering scenarios with deterministic validation.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/courses/az-104"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.98]"
            >
              Start learning
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
            <Link
              href="/labs"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-border-strong bg-bg-elevated px-5 text-sm font-medium text-fg transition-colors duration-150 hover:bg-bg-subtle active:scale-[0.98]"
            >
              Explore labs
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <VNetHeroDemo />
        </div>
      </section>

      {/* Workflow — single structured hairline-divided sequence */}
      <section className="border-t border-border py-16">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-fg">How EXILO works</h2>
            <p className="mt-1.5 text-sm text-fg-muted">
              From mental model to live troubleshooting and deterministic verification
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-fg-subtle">
            5 stages · browser-native
          </span>
        </div>

        <div className="mt-8 grid divide-y divide-border overflow-hidden rounded-xl border border-border bg-bg-elevated md:grid-cols-5 md:divide-x md:divide-y-0">
          {WORKFLOW.map((step, idx) => (
            <div key={step.label} className="p-5">
              <span className="font-mono text-xs tabular-nums text-fg-subtle">
                0{idx + 1}
              </span>
              <h3 className="mt-3 text-sm font-medium text-fg">{step.label}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Practical environments — asymmetric hierarchy (Simulator leads on left, Lessons + Break & Fix on right) */}
      <section className="border-t border-border py-16">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-fg">
              Practical environments
            </h2>
            <p className="mt-1.5 text-sm text-fg-muted">
              Every concept connects directly to a live demonstration or hands-on simulation
            </p>
          </div>
          <Link
            href="/playground"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors duration-150 hover:text-accent-hover"
          >
            Open playground
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-12">
          {/* Primary environment card */}
          <Link
            href="/labs/production-vnet"
            className="group flex flex-col justify-between rounded-xl border border-border-strong bg-bg-elevated p-6 transition-colors duration-150 hover:border-accent lg:col-span-6"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-mono text-xs text-fg-muted">
                  <FlaskConical className="h-4 w-4 text-fg-subtle" strokeWidth={1.5} />
                  Core workspace
                </span>
                <span className="font-mono text-xs tabular-nums text-fg-subtle">
                  Canvas + Azure CLI
                </span>
              </div>
              <h3 className="mt-4 text-xl font-medium tracking-[-0.01em] text-fg">
                Live network simulator
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                Build VNets, carve non-overlapping CIDR subnets, configure NSG rule priorities, and inspect live React Flow topology updates alongside a simulated Azure CLI.
              </p>

              <div className="mt-5 rounded-lg border border-border bg-bg-subtle/60 px-3.5 py-2.5 font-mono text-xs text-fg-muted">
                az network vnet subnet create --name web-subnet --address-prefixes 10.0.1.0/24
              </div>
            </div>

            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors duration-150 group-hover:text-accent-hover">
              Launch production VNet lab
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </span>
          </Link>

          {/* Secondary pair */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1">
            <Link
              href="/learn/azure-virtual-networks"
              className="group flex flex-col justify-between rounded-xl border border-border bg-bg-elevated p-6 transition-colors duration-150 hover:border-border-strong"
            >
              <div>
                <div className="flex items-center gap-2 font-mono text-xs text-fg-muted">
                  <BookOpen className="h-4 w-4 text-fg-subtle" strokeWidth={1.5} />
                  Guided walkthroughs
                </div>
                <h3 className="mt-3 text-base font-medium text-fg">Interactive lessons</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
                  Step-by-step architecture diagrams with playback controls, keyboard navigation, and knowledge checks.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-fg transition-colors duration-150 group-hover:text-accent">
                Open Virtual Networks lesson
                <ArrowRight className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
              </span>
            </Link>

            <Link
              href="/challenges/fix-broken-network"
              className="group flex flex-col justify-between rounded-xl border border-border bg-bg-elevated p-6 transition-colors duration-150 hover:border-border-strong"
            >
              <div>
                <div className="flex items-center gap-2 font-mono text-xs text-fg-muted">
                  <Wrench className="h-4 w-4 text-fg-subtle" strokeWidth={1.5} />
                  Troubleshooting drills
                </div>
                <h3 className="mt-3 text-base font-medium text-fg">Break &amp; fix challenges</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
                  Start inside a broken cloud environment with blocked HTTPS and exposed SSH. Inspect rules, fix precedence, and prove recovery.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-fg transition-colors duration-150 group-hover:text-accent">
                Attempt Break &amp; fix
                <ArrowRight className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* AZ-104 Learning Path — unified structured table-style list */}
      <section className="border-t border-border py-16">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-fg">
              AZ-104 learning path
            </h2>
            <p className="mt-1.5 text-sm text-fg-muted">
              Structured around Microsoft&apos;s official AZ-104 study guide across 12 engineering modules
            </p>
          </div>
          <Link
            href="/courses/az-104"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors duration-150 hover:text-accent-hover"
          >
            View full curriculum
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        </div>

        <div className="mt-8 overflow-hidden rounded-xl border border-border bg-bg-elevated">
          <div className="divide-y divide-border">
            {AZ104_COURSE.modules.map((mod) => (
              <Link
                key={mod.id}
                href={`/courses/az-104/${mod.slug}`}
                className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 transition-colors duration-150 hover:bg-bg-subtle/60"
              >
                <span className="font-mono text-xs tabular-nums text-fg-subtle">
                  {mod.number}
                </span>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-sm font-medium text-fg">{mod.title}</h3>
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-fg-subtle">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          mod.status === "implemented" ? "bg-success" : "bg-fg-subtle/50"
                        }`}
                        aria-hidden="true"
                      />
                      {mod.status === "implemented" ? "Interactive" : "Planned"}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-fg-muted">{mod.description}</p>
                </div>

                <span className="shrink-0 font-mono text-xs tabular-nums text-fg-subtle">
                  {mod.weight}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="my-12 rounded-xl border border-border bg-bg-elevated p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-medium tracking-[-0.02em] text-fg">
              Ready to build inside the browser
            </h2>
            <p className="mt-2 text-sm text-fg-muted">
              Start with the Virtual Networks visual lesson or open the simulation playground directly
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/playground"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-bg px-4 text-sm font-medium text-fg transition-colors duration-150 hover:bg-bg-subtle active:scale-[0.98]"
            >
              <Terminal className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
              Open playground
            </Link>
            <Link
              href={`/labs/${LABS[0].id}`}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.98]"
            >
              <Layers className="h-4 w-4" strokeWidth={1.5} />
              Start Lab 01
            </Link>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-xs text-fg-subtle">
          <Shield className="h-4 w-4 shrink-0 text-fg-subtle" strokeWidth={1.5} />
          <span>
            No real cloud account required — achievements are backed by deterministic topology validation
          </span>
        </div>
      </section>
    </div>
  );
}
