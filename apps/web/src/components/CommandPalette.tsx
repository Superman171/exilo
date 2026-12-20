"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AZ104_COURSE,
  GLOSSARY_TERMS,
  LABS,
  LESSONS
} from "@skillforge/shared";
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
        return <BookOpen className="h-4 w-4 text-accent" />;
      case "Lab":
        return <FlaskConical className="h-4 w-4 text-accent-cyan" />;
      case "Challenge":
        return <Wrench className="h-4 w-4 text-warning" />;
      case "Module":
      case "Course":
        return <Layers className="h-4 w-4 text-fg-muted" />;
      default:
        return <Terminal className="h-4 w-4 text-fg-subtle" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-24 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Search EXILO"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-lg border border-border-strong bg-bg-elevated shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search className="h-4 w-4 text-fg-subtle" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search courses, modules, lessons, labs, glossary..."
            className="w-full bg-transparent text-sm text-fg placeholder:text-fg-subtle focus:outline-none"
          />
          <button
            onClick={onClose}
            className="rounded p-1 text-fg-subtle hover:bg-bg-subtle hover:text-fg"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-fg-muted">
              No results found for <span className="font-mono text-fg">&ldquo;{query}&rdquo;</span>.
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
                className={`flex w-full items-start gap-3 rounded-md px-3 py-2.5 text-left transition-colors ${
                  idx === activeIndex ? "bg-bg-subtle" : "hover:bg-bg-subtle/60"
                }`}
              >
                <div className="mt-0.5 shrink-0">{iconFor(item.category)}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium text-fg">{item.title}</span>
                    <span className="shrink-0 rounded border border-border px-1.5 py-0.5 font-mono text-[10px] uppercase text-fg-subtle">
                      {item.category}
                    </span>
                  </div>
                  <p className="truncate text-xs text-fg-muted">{item.subtitle}</p>
                </div>
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-bg-subtle/50 px-4 py-2 text-[11px] text-fg-subtle">
          <div className="flex items-center gap-3">
            <span>
              <kbd>↑</kbd> <kbd>↓</kbd> navigate
            </span>
            <span>
              <kbd>Enter</kbd> open
            </span>
          </div>
          <span>
            <kbd>Esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  );
}
