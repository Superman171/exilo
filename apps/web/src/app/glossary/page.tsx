import { GLOSSARY_TERMS } from "@skillforge/shared";
import Link from "next/link";

export default function GlossaryPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="border-b border-border pb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-fg">Technical Glossary</h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          Core cloud, networking, identity, and storage terminology referenced across AZ-104 lessons and labs.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {GLOSSARY_TERMS.map((item) => (
          <div
            key={item.id}
            id={item.id}
            className="scroll-mt-20 rounded-lg border border-border bg-bg-elevated p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-fg">
                {item.term}{" "}
                {item.acronym && (
                  <span className="font-mono text-xs font-normal text-accent">({item.acronym})</span>
                )}
              </h2>
              <span className="rounded border border-border bg-bg-subtle px-1.5 py-0.5 font-mono text-[10px] uppercase text-fg-subtle">
                {item.category}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">{item.definition}</p>
            {item.example && (
              <p className="mt-2 font-mono text-xs text-accent-cyan">Example: {item.example}</p>
            )}
            <Link
              href={`/courses/az-104/${item.relatedModuleSlug}`}
              className="mt-3 inline-block text-xs text-accent hover:underline"
            >
              Related module →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
