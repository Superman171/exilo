import Link from "next/link";
import { AZ104_COURSE } from "@exilo/shared";
import { ArrowRight } from "lucide-react";

export default function CoursesPage() {
  const futureTracks = [
    { name: "AWS Solutions Architect", code: "SAA-C03", desc: "VPCs, IAM, EC2, S3, and RDS simulation labs" },
    { name: "Docker & Containers", code: "DCK-101", desc: "Images, layers, bridge networks, and volume lifecycles" },
    { name: "Kubernetes Fundamentals", code: "CKA-101", desc: "Pods, Services, Deployments, Ingress, and failure recovery" },
    { name: "Linux & Networking", code: "NET-101", desc: "CIDR, routing, DNS, firewalls, and packet troubleshooting" }
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
      <div className="border-b border-border pb-6">
        <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-fg sm:text-[32px]">
          Courses
        </h1>
        <p className="mt-2 text-sm text-fg-muted">
          Simulation-first engineering paths built around visual systems and hands-on troubleshooting
        </p>
      </div>

      {/* Active track */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-medium text-fg">Active track</h2>
          <span className="font-mono text-xs tabular-nums text-fg-subtle">1 available</span>
        </div>

        <Link
          href={`/courses/${AZ104_COURSE.slug}`}
          className="group block rounded-xl border border-border-strong bg-bg-elevated p-6 transition-colors duration-150 hover:border-accent"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-mono text-xs text-fg-muted">
              <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
              <span className="font-medium text-fg">{AZ104_COURSE.code}</span>
              <span className="text-border-strong">·</span>
              <span>Active</span>
            </span>
            <span className="font-mono text-xs tabular-nums text-fg-subtle">
              5 domains · ~{AZ104_COURSE.estimatedHours} hrs
            </span>
          </div>

          <h3 className="mt-3 text-xl font-medium tracking-[-0.01em] text-fg">
            {AZ104_COURSE.title}
          </h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-fg-muted">
            {AZ104_COURSE.description}
          </p>

          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors duration-150 group-hover:text-accent-hover">
            Open curriculum
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </span>
        </Link>
      </section>

      {/* Planned tracks */}
      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-medium text-fg">Planned tracks</h2>
          <span className="font-mono text-xs tabular-nums text-fg-subtle">
            {futureTracks.length} upcoming
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {futureTracks.map((t) => (
            <div
              key={t.code}
              className="flex flex-col justify-between rounded-xl border border-border bg-bg-elevated p-5"
            >
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-fg-muted">{t.code}</span>
                <span className="text-fg-subtle">Planned</span>
              </div>
              <h3 className="mt-3 text-base font-medium text-fg">{t.name}</h3>
              <p className="mt-1 text-sm text-fg-muted">{t.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
