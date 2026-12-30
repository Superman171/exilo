import Link from "next/link";
import { notFound } from "next/navigation";
import { AZ104_COURSE } from "@exilo/shared";
import { ArrowLeft } from "lucide-react";
import { LinkedInShareButton } from "@/components/LinkedInShareModal";
import { ModuleTopicChecklist } from "@/components/ModuleTopicChecklist";

export function generateStaticParams() {
  return AZ104_COURSE.modules.map((m) => ({ module: m.slug }));
}

export default async function ModulePage({
  params
}: {
  params: Promise<{ module: string }>;
}) {
  const { module: slug } = await params;
  const mod = AZ104_COURSE.modules.find((m) => m.slug === slug);
  if (!mod) notFound();

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
      <Link
        href="/courses/az-104"
        className="inline-flex items-center gap-1.5 text-sm text-fg-muted transition-colors duration-150 hover:text-fg"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        AZ-104 overview
      </Link>

      <div className="mt-6 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
          <span className="tabular-nums text-fg-muted">Module {mod.number}</span>
          <span className="text-border-strong">·</span>
          <span className="tabular-nums text-fg-subtle">Exam weight {mod.weight}</span>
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

        <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-fg sm:text-[32px]">
              {mod.title}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-fg-muted">
              {mod.description}
            </p>
          </div>
          <LinkedInShareButton
            item={{
              id: `az104-${mod.slug}`,
              badge: `AZ-104 · Module ${mod.number}`,
              title: mod.title,
              summary: mod.description,
              highlights: mod.topics.map((t) => t.title)
            }}
          />
        </div>
      </div>

      {mod.status !== "implemented" && (
        <div className="mt-6 rounded-xl border border-border bg-bg-elevated p-4 text-sm text-fg-muted">
          This module follows the official AZ-104 study guide and is scheduled for a future slice. Start with{" "}
          <Link
            href="/courses/az-104/virtual-networking"
            className="font-medium text-accent hover:underline"
          >
            Module 04 — Virtual Networking
          </Link>{" "}
          for the complete interactive lessons and simulator.
        </div>
      )}

      <ModuleTopicChecklist mod={mod} />
    </div>
  );
}
