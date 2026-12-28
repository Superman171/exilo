"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AZ104_COURSE,
  GLOSSARY_TERMS,
  LABS,
  LESSONS
} from "@exilo/shared";
import {
  BookOpen,
  FlaskConical,
  Layers,
  Search,
  Terminal,
  Wrench,
  X
} from "lucide-react";

interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  category: "Course" | "Module" | "Lesson" | "Lab" | "Challenge" | "Glossary";
  href: string;
}

export function CommandPalette({
  open,
  onClose
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const items = useMemo<SearchItem[]>(() => {
    const list: SearchItem[] = [
      {
        id: "course-az104",
        title: `${AZ104_COURSE.code} — ${AZ104_COURSE.title}`,
        subtitle: "5 official domains · Simulated Azure labs",
        category: "Course",
        href: "/courses/az-104"
      }
    ];

    for (const mod of AZ104_COURSE.modules) {
      list.push({
        id: `mod-${mod.id}`,
        title: `${mod.number} · ${mod.title}`,
        subtitle: `${mod.domain} (${mod.weight})`,
        category: "Module",
        href: `/courses/az-104/${mod.slug}`
      });
    }

    for (const lesson of LESSONS) {
      list.push({
        id: `lesson-${lesson.id}`,
        title: lesson.title,
        subtitle: `${lesson.estimatedMinutes} min · ${lesson.steps.length} animated steps`,
        category: "Lesson",
        href: `/learn/${lesson.id}`
      });
    }

    for (const lab of LABS) {
      const isBreakFix = lab.defaultMode === "break-fix";
      list.push({
        id: `lab-${lab.id}`,
        title: lab.title,
        subtitle: `${lab.difficulty} · ${lab.estimatedMinutes} min`,
        category: isBreakFix ? "Challenge" : "Lab",
        href: isBreakFix ? `/challenges/${lab.id}` : `/labs/${lab.id}`
      });
    }

    for (const term of GLOSSARY_TERMS) {
      list.push({
        id: `gloss-${term.id}`,
        title: term.acronym ? `${term.term} (${term.acronym})` : term.term,
        subtitle: term.definition,
        category: "Glossary",
        href: `/glossary#${term.id}`
      });
    }

    return list;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 10);
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => Math.min(prev + 1, Math.max(0, filtered.length - 1)));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "Enter" && filtered[activeIndex]) {
        e.preventDefault();
        router.push(filtered[activeIndex].href);
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, filtered, activeIndex, router, onClose]);

  if (!open) return null;

  const iconFor = (cat: SearchItem["category"]) => {
    switch (cat) {
      case "Lesson":
        return <BookOpen className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />;
      case "Lab":
        return <FlaskConical className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />;
      case "Challenge":
        return <Wrench className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />;
      case "Module":
      case "Course":
        return <Layers className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />;
      default:
        return <Terminal className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-24 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Search EXILO"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-border-strong bg-bg-elevated shadow-[0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex h-12 items-center gap-3 border-b border-border px-4">
          <Search className="h-4 w-4 shrink-0 text-fg-subtle" strokeWidth={1.5} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search"
            className="w-full bg-transparent text-sm text-fg placeholder:text-fg-subtle focus:outline-none"
          />
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-md text-fg-subtle transition-colors duration-150 hover:bg-bg-subtle hover:text-fg"
            aria-label="Close search"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-fg-muted">
              No results for <span className="font-mono text-fg">&ldquo;{query}&rdquo;</span>
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  router.push(item.href);
                  onClose();
                }}
                className={`flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left transition-colors duration-150 ${
                  idx === activeIndex ? "bg-bg-subtle" : "hover:bg-bg-subtle/60"
                }`}
              >
                <div className="mt-0.5 flex w-5 shrink-0 justify-center">{iconFor(item.category)}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium text-fg">{item.title}</span>
                    <span className="shrink-0 font-mono text-xs text-fg-subtle">
                      {item.category}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-fg-muted">{item.subtitle}</p>
                </div>
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-bg-subtle/50 px-4 py-2 text-xs text-fg-subtle">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <kbd>↑</kbd> <kbd>↓</kbd> Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd>Enter</kbd> Open
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <kbd>Esc</kbd> Close
          </span>
        </div>
      </div>
    </div>
  );
}
