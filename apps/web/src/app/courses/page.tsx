import Link from "next/link";
import { AZ104_COURSE } from "@skillforge/shared";
import { ArrowRight } from "lucide-react";

export default function CoursesPage() {
  const futureTracks = [
    { name: "AWS Solutions Architect", code: "SAA-C03", desc: "VPCs, IAM, EC2, S3, and RDS simulation labs." },
    { name: "Docker & Containers", code: "DCK-101", desc: "Images, layers, bridge networks, and volume lifecycles." },
    { name: "Kubernetes Fundamentals", code: "CKA-101", desc: "Pods, Services, Deployments, Ingress, and failure recovery." },
    { name: "Linux & Networking", code: "NET-101", desc: "CIDR, routing, DNS, firewalls, and packet troubleshooting." }
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-fg">Courses</h1>
      <p className="mt-1.5 text-sm text-fg-muted">
        Simulation-first engineering paths designed around visual understanding and hands-on troubleshooting.
      </p>

      <div className="mt-8">
        <Link
          href={`/courses/${AZ104_COURSE.slug}`}
          className="block rounded-lg border border-border-strong bg-bg-elevated p-6 transition-colors hover:border-accent"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded bg-blue-500/10 px-2 py-0.5 font-mono text-xs font-medium text-accent">
              {AZ104_COURSE.code} · Active Track
            </span>
            <span className="font-mono text-xs text-fg-subtle">
              5 Domains · ~{AZ104_COURSE.estimatedHours} hrs
            </span>
          </div>
          <h2 className="mt-3 text-xl font-semibold text-fg">{AZ104_COURSE.title}</h2>
          <p className="mt-1.5 max-w-3xl text-sm text-fg-muted">{AZ104_COURSE.description}</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
            Open curriculum <ArrowRight className="h-4 w-4" />
          </span>
        </Link>
      </div>

      <h2 className="mt-12 text-lg font-semibold text-fg">Planned future tracks</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {futureTracks.map((t) => (
          <div key={t.code} className="rounded-lg border border-border bg-bg-elevated p-5 opacity-80">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-fg-subtle">{t.code}</span>
              <span className="rounded border border-border bg-bg-subtle px-1.5 py-0.5 font-mono text-[10px] uppercase text-fg-subtle">
                Planned
              </span>
            </div>
            <h3 className="mt-2 text-sm font-semibold text-fg">{t.name}</h3>
            <p className="mt-1 text-xs text-fg-muted">{t.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
