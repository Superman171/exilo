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
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link
        href="/courses/az-104"
        className="inline-flex items-center gap-1.5 text-xs text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to AZ-104 overview
      </Link>

      <div className="mt-4 border-b border-border pb-6">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs text-accent">MODULE {mod.number}</span>
          <span className="font-mono text-xs text-fg-subtle">· Exam weight {mod.weight}</span>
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
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-fg">{mod.title}</h1>
            <p className="mt-2 text-sm text-fg-muted">{mod.description}</p>
          </div>
          <LinkedInShareButton
            item={{
              id: `az104-${mod.slug}`,
              badge: `AZ-104 · MODULE ${mod.number}`,
              title: mod.title,
              summary: mod.description,
              highlights: mod.topics.map((t) => t.title)
            }}
          />
        </div>
      </div>

      {mod.status !== "implemented" && (
        <div className="mt-6 rounded-md border border-border bg-bg-subtle/60 p-4 text-xs text-fg-muted">
          This module is structured according to the official AZ-104 study guide and is scheduled for a future vertical slice. Start with{" "}
          <Link href="/courses/az-104/virtual-networking" className="font-medium text-accent hover:underline">
            Module 04 — Virtual Networking
          </Link>{" "}
          for the complete interactive lessons and deterministic simulator.
        </div>
      )}

      <ModuleTopicChecklist mod={mod} />
    </div>
  );
}
