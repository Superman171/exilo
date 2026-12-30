"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { TextInput } from "@astryxdesign/core/TextInput";
import type { GlossaryTerm } from "@exilo/shared";
import { ArrowRight } from "lucide-react";

function formatCategory(raw: string): string {
  return raw
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

export function GlossaryDirectory({ terms }: { terms: GlossaryTerm[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of terms) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([id, count]) => ({
      id,
      label: formatCategory(id),
      count
    }));
  }, [terms]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return terms.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        (item.acronym?.toLowerCase().includes(q) ?? false) ||
        item.definition.toLowerCase().includes(q) ||
        (item.example?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [terms, query, category]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-fg sm:text-[32px]">
            Technical glossary
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fg-muted">
            Core cloud, networking, identity, and storage terminology referenced across AZ-104 lessons and labs
          </p>
        </div>
        <span className="shrink-0 font-mono text-xs tabular-nums text-fg-subtle">
          {filtered.length} of {terms.length} {terms.length === 1 ? "term" : "terms"}
        </span>
      </div>

      {/* Filter bar */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="w-full lg:max-w-sm">
          <TextInput
            label="Filter glossary terms"
            isLabelHidden
            type="search"
            startIcon="search"
            hasClear
            placeholder="Search"
            value={query}
            onChange={(val) => setQuery(val)}
            width="100%"
          />
        </div>

        <TabList value={category} onChange={setCategory} size="sm" edge="bleed">
          <Tab
            value="all"
            label="All"
            endContent={
              <span className="font-mono text-xs tabular-nums text-fg-subtle">{terms.length}</span>
            }
          />
          {categories.map((cat) => (
            <Tab
              key={cat.id}
              value={cat.id}
              label={cat.label}
              endContent={
                <span className="font-mono text-xs tabular-nums text-fg-subtle">{cat.count}</span>
              }
            />
          ))}
        </TabList>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-border bg-bg-elevated p-8 text-center text-sm text-fg-muted">
          No glossary terms match <span className="font-mono text-fg">&ldquo;{query}&rdquo;</span>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              id={item.id}
              className="flex scroll-mt-20 flex-col rounded-xl border border-border bg-bg-elevated p-5 transition-colors duration-150 hover:border-border-strong"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base font-medium text-fg">
                  {item.term}{" "}
                  {item.acronym && (
                    <span className="font-mono text-xs font-normal text-accent">
                      ({item.acronym})
                    </span>
                  )}
                </h2>
                <span className="shrink-0 rounded-md border border-border bg-bg-subtle px-2 py-0.5 font-mono text-xs text-fg-muted">
                  {formatCategory(item.category)}
                </span>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-fg-muted">{item.definition}</p>

              {item.example && (
                <p className="mt-3 rounded-lg border border-border bg-bg-subtle/50 px-3 py-2 font-mono text-xs text-fg-muted">
                  {item.example}
                </p>
              )}

              <div className="mt-auto pt-4">
                <Link
                  href={`/courses/az-104/${item.relatedModuleSlug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-accent transition-colors duration-150 hover:text-accent-hover"
                >
                  Related module
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
