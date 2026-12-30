"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  CommandPalette as AstryxCommandPalette,
  CommandPaletteInput
} from "@astryxdesign/core/CommandPalette";
import { createStaticSource, type SearchableItem } from "@astryxdesign/core/Typeahead";
import {
  AZ104_COURSE,
  GLOSSARY_TERMS,
  LABS,
  LESSONS
} from "@exilo/shared";
import {
  BookOpen,
  Compass,
  FlaskConical,
  Layers,
  Terminal,
  Wrench
} from "lucide-react";

type SearchCategory =
  | "Navigation"
  | "Modules"
  | "Lessons"
  | "Labs"
  | "Challenges"
  | "Glossary";

interface SearchAux {
  group: SearchCategory;
  subtitle: string;
  href: string;
  keywords: string[];
}

type ExiloSearchItem = SearchableItem<SearchAux>;

function iconFor(cat: SearchCategory) {
  switch (cat) {
    case "Navigation":
      return <Compass className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />;
    case "Lessons":
      return <BookOpen className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />;
    case "Labs":
      return <FlaskConical className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />;
    case "Challenges":
      return <Wrench className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />;
    case "Modules":
      return <Layers className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />;
    default:
      return <Terminal className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />;
  }
}

export function CommandPalette({
  open,
  onClose
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();

  const { itemsById, searchSource } = useMemo(() => {
    const list: ExiloSearchItem[] = [
      {
        id: "nav-dashboard",
        label: "Dashboard",
        auxiliaryData: {
          group: "Navigation",
          subtitle: "Overview, domain coverage, and recorded activity",
          href: "/dashboard",
          keywords: ["home", "overview", "stats"]
        }
      },
      {
        id: "nav-az104",
        label: `${AZ104_COURSE.code} — ${AZ104_COURSE.title}`,
        auxiliaryData: {
          group: "Navigation",
          subtitle: "5 official domains · 12 engineering modules",
          href: "/courses/az-104",
          keywords: ["course", "curriculum", "learn", "syllabus"]
        }
      },
      {
        id: "nav-labs",
        label: "Interactive labs",
        auxiliaryData: {
          group: "Navigation",
          subtitle: "Hands-on topology and Azure CLI simulation labs",
          href: "/labs",
          keywords: ["simulator", "practice"]
        }
      },
      {
        id: "nav-challenges",
        label: "Engineering challenges",
        auxiliaryData: {
          group: "Navigation",
          subtitle: "Break & fix troubleshooting drills",
          href: "/challenges",
          keywords: ["break-fix", "troubleshoot"]
        }
      },
      {
        id: "nav-playground",
        label: "Simulation playground",
        auxiliaryData: {
          group: "Navigation",
          subtitle: "Open VNet, subnet, NSG, and CLI sandbox",
          href: "/playground",
          keywords: ["sandbox", "cli", "vnet"]
        }
      },
      {
        id: "nav-progress",
        label: "Progress",
        auxiliaryData: {
          group: "Navigation",
          subtitle: "Module checklist, mastery ring, and history",
          href: "/progress",
          keywords: ["checklist", "mastery", "history"]
        }
      },
      {
        id: "nav-glossary",
        label: "Technical glossary",
        auxiliaryData: {
          group: "Navigation",
          subtitle: "Core Azure networking, identity, and storage terms",
          href: "/glossary",
          keywords: ["terms", "definitions", "cidr", "nsg"]
        }
      },
      {
        id: "nav-profile",
        label: "Profile & skills",
        auxiliaryData: {
          group: "Navigation",
          subtitle: "Verified lab skills and validated practical work",
          href: "/profile",
          keywords: ["skills", "portfolio", "badges"]
        }
      },
      {
        id: "nav-settings",
        label: "Settings",
        auxiliaryData: {
          group: "Navigation",
          subtitle: "Manage learner profile and LinkedIn URL",
          href: "/settings",
          keywords: ["account", "preferences", "linkedin"]
        }
      }
    ];

    for (const mod of AZ104_COURSE.modules) {
      list.push({
        id: `mod-${mod.id}`,
        label: `${mod.number} · ${mod.title}`,
        auxiliaryData: {
          group: "Modules",
          subtitle: `${mod.domain} (${mod.weight})`,
          href: `/courses/az-104/${mod.slug}`,
          keywords: [mod.domain, mod.slug, mod.number]
        }
      });
    }

    for (const lesson of LESSONS) {
      list.push({
        id: `lesson-${lesson.id}`,
        label: lesson.title,
        auxiliaryData: {
          group: "Lessons",
          subtitle: `${lesson.estimatedMinutes} min · ${lesson.steps.length} steps`,
          href: `/learn/${lesson.id}`,
          keywords: [lesson.moduleSlug, lesson.subtitle]
        }
      });
    }

    for (const lab of LABS) {
      const isBreakFix = lab.defaultMode === "break-fix";
      list.push({
        id: `lab-${lab.id}`,
        label: lab.title,
        auxiliaryData: {
          group: isBreakFix ? "Challenges" : "Labs",
          subtitle: `${lab.difficulty} · ${lab.estimatedMinutes} min`,
          href: isBreakFix ? `/challenges/${lab.id}` : `/labs/${lab.id}`,
          keywords: [...lab.skills, lab.subtitle]
        }
      });
    }

    for (const term of GLOSSARY_TERMS) {
      list.push({
        id: `gloss-${term.id}`,
        label: term.acronym ? `${term.term} (${term.acronym})` : term.term,
        auxiliaryData: {
          group: "Glossary",
          subtitle: term.definition,
          href: `/glossary#${term.id}`,
          keywords: [term.category, term.acronym ?? "", term.definition]
        }
      });
    }

    const map = new Map(list.map((item) => [item.id, item]));
    const source = createStaticSource(list, {
      keywords: (item) => [
        item.auxiliaryData?.group ?? "",
        item.auxiliaryData?.subtitle ?? "",
        ...(item.auxiliaryData?.keywords ?? [])
      ]
    });

    return { itemsById: map, searchSource: source };
  }, []);

  return (
    <AstryxCommandPalette
      isOpen={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      label="Search EXILO"
      searchSource={searchSource}
      input={<CommandPaletteInput placeholder="Search" />}
      emptySearchText="No matching pages, modules, labs, or glossary terms"
      width={600}
      maxHeight={480}
      onValueChange={(id) => {
        const match = itemsById.get(id);
        if (match?.auxiliaryData?.href) {
          router.push(match.auxiliaryData.href);
        }
        onClose();
      }}
      renderItem={(item) => {
        const aux = item.auxiliaryData;
        const group = aux?.group ?? "Navigation";
        return (
          <div className="flex w-full items-start gap-3 py-0.5">
            <span className="mt-0.5 flex w-5 shrink-0 justify-center">{iconFor(group)}</span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-medium text-fg">{item.label}</span>
                <span className="shrink-0 font-mono text-xs text-fg-subtle">{group}</span>
              </div>
              {aux?.subtitle && (
                <p className="mt-0.5 truncate text-xs text-fg-muted">{aux.subtitle}</p>
              )}
            </div>
          </div>
        );
      }}
    />
  );
}
