"use client";

import { useEffect } from "react";
import { BookOpen, CheckCircle2, Layers, Shield, Terminal, X } from "lucide-react";

const BUILD_STEPS = [
  {
    step: "1",
    title: "Create a Virtual Network (VNet)",
    detail: "Choose a private CIDR block like 10.0.0.0/16 in the left + Create panel."
  },
  {
    step: "2",
    title: "Carve Subnets inside the VNet",
    detail: "Split the VNet into smaller non-overlapping subnets (e.g. 10.0.1.0/24 for web, 10.0.2.0/24 for db)."
  },
  {
    step: "3",
    title: "Create an NSG (Firewall) & Attach It",
    detail: "Create a Network Security Group and associate it with a subnet from the Inspector."
  },
  {
    step: "4",
    title: "Configure NSG Rules",
    detail: "Click the NSG node on the canvas to add Allow/Deny rules (e.g. Allow HTTPS 443, Deny SSH 22)."
  },
  {
    step: "5",
    title: "Deploy a VM & Test Traffic",
    detail: "Place a VM in a subnet, then use the Inspector Traffic Tester to verify Allow/Deny behavior."
  }
] as const;

const CORE_RULES = [
  {
    title: "CIDR Containment",
    rule: "Every subnet CIDR must fit strictly inside its parent VNet address space.",
    example: "VNet 10.0.0.0/16 → Subnet 10.0.1.0/24 (valid) · 10.1.0.0/24 (rejected)"
  },
  {
    title: "No Overlapping Subnets",
    rule: "Two subnets in the same VNet cannot share any IP addresses.",
    example: "10.0.1.0/24 + 10.0.2.0/24 (valid) · 10.0.1.0/24 + 10.0.1.128/25 (overlap)"
  },
  {
    title: "5 Reserved IPs per Subnet",
    rule: "Azure reserves 5 IPs per subnet (network, gateway, 2 DNS, broadcast). Usable IPs = 2^(32 - prefix) - 5.",
    example: "/24 = 256 total → 251 usable host IPs · /29 = 8 total → 3 usable"
  },
  {
    title: "NSG Priority (100 – 4096)",
    rule: "Rules are evaluated from lowest priority number to highest — the first matching rule wins. Default inbound is Deny.",
    example: "Priority 100 (Allow 443) beats Priority 200 (Deny *)"
  },
  {
    title: "Safe Delete Order",
    rule: "Remove child resources before deleting their parent container.",
    example: "Delete VMs / NICs → Subnets → VNet → Resource Group"
  }
] as const;

const CLI_EXAMPLES = [
  {
    label: "Create VNet",
    cmd: "az network vnet create -g prod-net-rg -n production-vnet --address-prefix 10.0.0.0/16"
  },
  {
    label: "Create Subnet",
    cmd: "az network vnet subnet create -g prod-net-rg --vnet-name production-vnet -n web-subnet --address-prefix 10.0.1.0/24"
  },
  {
    label: "Create NSG",
    cmd: "az network nsg create -g prod-net-rg -n web-nsg"
  },
  {
    label: "Allow HTTPS (443)",
    cmd: "az network nsg rule create -g prod-net-rg --nsg-name web-nsg -n allow-https --priority 100 --access Allow --protocol Tcp --destination-port-ranges 443"
  }
] as const;

export function PlaygroundQuickGuide({
  onOpenFullGuide
}: {
  onOpenFullGuide: () => void;
}) {
  return (
    <div className="space-y-3 text-xs">
      <div className="rounded-md border border-canvas-border bg-canvas p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-300">
            <BookOpen className="h-3.5 w-3.5" />
            Quick Start Guide
          </div>
          <button
            type="button"
            onClick={onOpenFullGuide}
            className="font-mono text-[10px] text-cyan-400 hover:underline"
          >
            Full guide →
          </button>
        </div>

        <ol className="mt-2.5 space-y-2">
          {BUILD_STEPS.map((item) => (
            <li key={item.step} className="flex items-start gap-2">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-blue-500/20 font-mono text-[10px] font-semibold text-blue-300">
                {item.step}
              </span>
              <div className="min-w-0">
                <div className="font-medium text-slate-200">{item.title}</div>
                <p className="text-[11px] leading-snug text-slate-400">{item.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="rounded-md border border-canvas-border bg-canvas p-3">
        <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
          <Shield className="h-3.5 w-3.5" />
          Key Rules
        </div>
        <ul className="mt-2 space-y-1.5 text-[11px] leading-snug text-slate-400">
          <li>
            <strong className="text-slate-200">CIDR Containment:</strong> Subnets must fit inside their parent VNet.
          </li>
          <li>
            <strong className="text-slate-200">No Overlap:</strong> Subnets in the same VNet cannot overlap.
          </li>
          <li>
            <strong className="text-slate-200">5 Reserved IPs:</strong> Usable hosts = <code className="text-slate-300">2^(32-prefix) - 5</code>.
          </li>
          <li>
            <strong className="text-slate-200">NSG Priority (100–4096):</strong> Lower number wins first; default inbound is Deny.
          </li>
        </ul>
      </div>

      <p className="px-1 text-center text-[11px] text-slate-500">
        Tip: Click any node on the canvas to inspect properties, add NSG rules, or test traffic.
      </p>
    </div>
  );
}

export function PlaygroundGuideModal({
  open,
  onClose,
  onRunCliCommand
}: {
  open: boolean;
  onClose: () => void;
  onRunCliCommand?: (cmd: string) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Playground Guide and Networking Rules"
      onClick={onClose}
    >
      <div
        className="flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-border bg-bg-elevated text-fg shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md border border-border-strong bg-bg-subtle">
              <BookOpen className="h-4 w-4 text-accent" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-fg">
                Playground Guide &amp; Simulation Rules
              </h2>
              <p className="text-xs text-fg-muted">
                How to build Azure networking topologies step-by-step using the UI or Azure CLI
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="rounded-md p-1.5 text-fg-muted transition-colors hover:bg-bg-subtle hover:text-fg"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="space-y-6 overflow-y-auto px-6 py-5">
          {/* 1. Step-by-step build order */}
          <section>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
              <Layers className="h-3.5 w-3.5" />
              1. Recommended Build Order
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {BUILD_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="flex items-start gap-3 rounded-lg border border-border bg-bg p-3.5"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-accent/15 font-mono text-xs font-semibold text-accent">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="text-xs font-semibold text-fg">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-fg-muted">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Networking & NSG Rules */}
          <section>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-success">
              <Shield className="h-3.5 w-3.5" />
              2. Networking &amp; Firewall Rules
            </div>
            <div className="space-y-2.5">
              {CORE_RULES.map((item) => (
                <div
                  key={item.title}
                  className="rounded-lg border border-border bg-bg p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />
                    <h3 className="text-xs font-semibold text-fg">{item.title}</h3>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-fg-muted">{item.rule}</p>
                  <p className="mt-1.5 rounded bg-bg-subtle px-2.5 py-1 font-mono text-[11px] text-fg-muted">
                    {item.example}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Quick CLI Examples */}
          <section>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-cyan">
              <Terminal className="h-3.5 w-3.5" />
              3. Quick Azure CLI Commands
            </div>
            <div className="space-y-2">
              {CLI_EXAMPLES.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col justify-between gap-2 rounded-lg border border-border bg-bg p-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-fg">{item.label}</div>
                    <code className="mt-0.5 block break-all font-mono text-[11px] text-fg-muted">
                      {item.cmd}
                    </code>
                  </div>
                  {onRunCliCommand && (
                    <button
                      type="button"
                      onClick={() => {
                        onRunCliCommand(item.cmd);
                        onClose();
                      }}
                      className="shrink-0 rounded-md border border-border-strong bg-bg-elevated px-2.5 py-1 text-[11px] font-medium text-fg transition-colors hover:border-accent hover:text-accent"
                    >
                      Run in CLI
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-border bg-bg-subtle/50 px-6 py-3">
          <span className="text-xs text-fg-muted">
            Press <kbd>Esc</kbd> anytime to close · Type <code className="font-mono text-fg">help</code> in the CLI for all commands
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-accent px-3.5 py-1.5 text-xs font-medium text-white hover:bg-accent-hover"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
