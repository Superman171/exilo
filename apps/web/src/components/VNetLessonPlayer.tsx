"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Terminal,
  X,
  XCircle
} from "lucide-react";
import { AZ104_COURSE, GLOSSARY_TERMS, type LessonDefinition } from "@exilo/shared";
import { LessonNotes } from "./LessonNotes";
import { LinkedInShareButton } from "./LinkedInShareModal";
import { DIAGRAM_NODE_DOCS } from "@/lib/diagram-node-docs";
import { PDF_DIAGRAM_NODE_DOCS } from "@/lib/diagram-node-docs-pdf";

const ALL_NODE_DOCS = { ...DIAGRAM_NODE_DOCS, ...PDF_DIAGRAM_NODE_DOCS };
import { loadActivity, markLessonComplete, recordLessonStep } from "@/lib/storage";
import { saveLessonProgressOnServer } from "@/lib/api";

const SPEEDS = [
  { label: "0.75×", ms: 5200 },
  { label: "1×", ms: 3800 },
  { label: "1.5×", ms: 2500 },
  { label: "2×", ms: 1800 }
];

export function VNetLessonPlayer({ lesson }: { lesson: LessonDefinition }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);
  const [showExplanation, setShowExplanation] = useState(true);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const step = lesson.steps[stepIndex];
  const totalSteps = lesson.steps.length;
  const activeModule = AZ104_COURSE.modules.find((m) => m.slug === lesson.moduleSlug);

  useEffect(() => {
    setSelectedNodeId(null);
  }, [stepIndex, lesson.id]);

  useEffect(() => {
    const act = loadActivity();
    if (act.completedLessons[lesson.id]) {
      setCompleted(true);
    }
    const saved = act.lessonCurrentStep[lesson.id];
    if (typeof saved === "number" && saved >= 0 && saved < totalSteps) {
      setStepIndex(saved);
    }
    setHydrated(true);
  }, [lesson.id, totalSteps]);

  useEffect(() => {
    if (!hydrated) return;
    recordLessonStep(lesson.id, stepIndex);
  }, [lesson.id, stepIndex, hydrated]);

  // Playback timer
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= totalSteps - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, SPEEDS[speedIdx].ms);
    return () => clearInterval(timer);
  }, [playing, speedIdx, totalSteps]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setPlaying(false);
        setStepIndex((p) => Math.min(totalSteps - 1, p + 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setPlaying(false);
        setStepIndex((p) => Math.max(0, p - 1));
      } else if (e.key === " ") {
        e.preventDefault();
        if (stepIndex === totalSteps - 1 && !playing) {
          setStepIndex(0);
          setPlaying(true);
        } else {
          setPlaying((p) => !p);
        }
      } else if (e.key.toLowerCase() === "r" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setPlaying(false);
        setStepIndex(0);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [totalSteps, stepIndex, playing]);

  const relatedGlossary = GLOSSARY_TERMS.filter((g) => lesson.relatedGlossaryIds.includes(g.id));

  const correctCount = lesson.knowledgeCheck.reduce(
    (sum, q) => (selectedAnswers[q.id] === q.correctIndex ? sum + 1 : sum),
    0
  );

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    const pct =
      lesson.knowledgeCheck.length > 0
        ? Math.round((correctCount / lesson.knowledgeCheck.length) * 100)
        : 100;
    markLessonComplete(lesson.id, pct);
    void saveLessonProgressOnServer(lesson.id, {
      currentStep: stepIndex,
      completed: true,
      score: pct
    });
    setCompleted(true);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-3 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-fg-muted">
            <Link href="/courses/az-104" className="hover:text-fg">AZ-104</Link>
            <span>/</span>
            <Link
              href={activeModule ? `/courses/az-104/${activeModule.slug}` : "/courses/az-104"}
              className="hover:text-fg"
            >
              {activeModule
                ? `Module ${activeModule.number} · ${activeModule.title}`
                : "AZ-104"}
            </Link>
            {completed && (
              <span className="ml-2 inline-flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-success">
                <CheckCircle2 className="h-3 w-3" /> Completed
              </span>
            )}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
            {lesson.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-fg-muted">{lesson.subtitle}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <LinkedInShareButton
            item={{
              id: `lesson-${lesson.id}`,
              badge: "AZ-104 · LESSON COMPLETE",
              title: lesson.title,
              summary: lesson.subtitle,
              highlights: lesson.steps.map((s) => s.title)
            }}
          />
          {lesson.labId && (
            <Link
              href={`/labs/${lesson.labId}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-md bg-accent px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
            >
              <FlaskConical className="h-4 w-4" />
              Open practical lab
            </Link>
          )}
        </div>
      </div>

      {/* Interactive animated stage */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Visual Diagram Canvas */}
        <div className="lg:col-span-7">
          <div className="sf-canvas-theme overflow-hidden rounded-lg border border-canvas-border bg-canvas">
            <div className="flex items-center justify-between border-b border-canvas-border bg-canvas-surface px-4 py-2.5">
              <span className="font-mono text-xs text-slate-300">
                {step.highlight}
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                {stepIndex + 1} / {totalSteps}
              </span>
            </div>

            {/* Animated Diagram */}
            <div className="relative flex min-h-[360px] flex-col items-center justify-center p-6">
              {step.visualDiagram && (() => {
                const selectedNode = step.visualDiagram.nodes.find((n) => n.id === selectedNodeId) ?? null;
                const docKey =
                  selectedNode && lesson.moduleSlug === "monitoring-maintenance" && selectedNode.id === "pol"
                    ? "pol_backup"
                    : selectedNode?.id ?? "";
                const selectedDetail = docKey ? ALL_NODE_DOCS[docKey] : undefined;

                return (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="w-full rounded-lg border border-canvas-border bg-canvas-surface p-5"
                  >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-canvas-border pb-3">
                      <span className="font-mono text-xs font-semibold text-blue-300">
                        {step.visualDiagram.layerLabel}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">
                        {step.visualDiagram.flowLabel ?? "Click any block to inspect"}
                      </span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {step.visualDiagram.nodes.map((node, idx) => {
                        const isSelected = selectedNodeId === node.id;
                        const toneClasses =
                          node.tone === "cyan"
                            ? "border-cyan-500/50 bg-cyan-950/20 text-cyan-200"
                            : node.tone === "emerald"
                              ? "border-emerald-500/50 bg-emerald-950/20 text-emerald-200"
                              : node.tone === "amber"
                                ? "border-amber-500/50 bg-amber-950/20 text-amber-200"
                                : node.tone === "red"
                                  ? "border-red-500/50 bg-red-950/20 text-red-200"
                                  : node.tone === "slate"
                                    ? "border-slate-600/60 bg-slate-900/40 text-slate-200"
                                    : "border-blue-500/50 bg-blue-950/20 text-blue-200";
                        return (
                          <motion.button
                            key={node.id}
                            type="button"
                            onClick={() => setSelectedNodeId(isSelected ? null : node.id)}
                            aria-pressed={isSelected}
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: idx * 0.06, duration: 0.2 }}
                            className={`rounded-md border p-3.5 text-left transition-all hover:scale-[1.01] focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${toneClasses} ${
                              isSelected ? "ring-2 ring-blue-500 shadow-sm" : "cursor-pointer"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-semibold text-white">{node.label}</span>
                              {node.badge && (
                                <span className="shrink-0 rounded border border-current/30 bg-black/20 px-1.5 py-0.5 font-mono text-[9px] uppercase">
                                  {node.badge}
                                </span>
                              )}
                            </div>
                            {node.sublabel && (
                              <p className="mt-1.5 font-mono text-[11px] opacity-80">{node.sublabel}</p>
                            )}
                            <span className="mt-2.5 block font-mono text-[10px] opacity-70">
                              {isSelected ? "Selected · Hide details" : "Inspect details →"}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>

                    <AnimatePresence mode="wait">
                      {selectedNode && selectedDetail && (
                        <motion.div
                          key={selectedNode.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.2 }}
                          className="mt-4 rounded-md border border-blue-500/40 bg-canvas p-4 text-left"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="font-mono text-[10px] uppercase tracking-wider text-blue-300">
                                Block deep dive
                              </span>
                              <h4 className="mt-0.5 text-sm font-semibold text-white">
                                {selectedNode.label}
                              </h4>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedNodeId(null)}
                              aria-label="Close block details"
                              className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="mt-3 space-y-2.5 text-xs leading-relaxed">
                            <div>
                              <span className="font-semibold text-slate-200">What it is: </span>
                              <span className="text-slate-400">{selectedDetail.what}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-slate-200">Why it is there: </span>
                              <span className="text-slate-400">{selectedDetail.why}</span>
                            </div>
                            {selectedDetail.example && (
                              <div className="rounded border border-canvas-border bg-canvas-surface px-3 py-2 font-mono text-[11px] text-slate-300">
                                <span className="text-cyan-400">Example: </span>
                                {selectedDetail.example}
                              </div>
                            )}
                          </div>

                          <a
                            href={selectedDetail.docUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-3.5 inline-flex items-center gap-1.5 rounded-md border border-blue-500/40 bg-blue-950/20 px-3 py-1.5 text-xs font-medium text-blue-300 transition-colors hover:border-blue-500"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Microsoft Learn: {selectedDetail.docLabel}
                          </a>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {step.visualDiagram.footerNote && (
                      <p className="mt-4 border-t border-canvas-border pt-3 font-mono text-[11px] text-slate-400">
                        {step.visualDiagram.footerNote}
                      </p>
                    )}
                  </motion.div>
                );
              })()}

              {!step.visualDiagram && !step.diagramState.showVnet && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center"
                >
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-lg border border-dashed border-slate-600 text-slate-500">
                    <Shield className="h-5 w-5" />
                  </div>
                  <p className="font-mono text-xs text-slate-400">
                    Azure Subscription · Empty Region Boundary
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Advance to Step 2 to allocate a Virtual Network address space.
                  </p>
                </motion.div>
              )}

              <AnimatePresence>
                {!step.visualDiagram && step.diagramState.showVnet && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className="w-full rounded-lg border-2 border-dashed border-blue-500/60 bg-blue-950/15 p-5"
                  >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                        <span className="font-mono text-xs font-semibold text-blue-300">
                          production-vnet
                        </span>
                      </div>
                      <span className="rounded border border-blue-500/40 bg-blue-500/10 px-2 py-0.5 font-mono text-xs text-blue-200">
                        {step.diagramState.vnetCidr}
                      </span>
                    </div>

                    {/* NSG bar */}
                    {step.diagramState.showNsg && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 font-mono text-[11px] text-amber-200"
                      >
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <Shield className="h-3.5 w-3.5" /> web-nsg attached
                        </span>
                        <span className="text-amber-300/90">{step.diagramState.nsgRuleLabel}</span>
                      </motion.div>
                    )}

                    {/* Subnets Grid */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {step.diagramState.showWebSubnet ? (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="rounded-md border border-cyan-500/50 bg-canvas-surface p-4"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-semibold text-white">
                              web-subnet
                            </span>
                            <span className="font-mono text-[11px] text-cyan-300">
                              {step.diagramState.webCidr}
                            </span>
                          </div>
                          <p className="mt-1 font-mono text-[11px] text-slate-400">
                            256 total · 251 usable IPs
                          </p>
                          {(step.diagramState.showTrafficAllowed || step.diagramState.showTrafficDenied) && (
                            <div className="mt-3 space-y-1.5 border-t border-canvas-border pt-2.5 font-mono text-[11px]">
                              {step.diagramState.showTrafficAllowed && (
                                <motion.div
                                  initial={{ opacity: 0, x: -6 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  className="flex items-center justify-between rounded bg-emerald-500/10 px-2 py-1 text-emerald-300"
                                >
                                  <span>TCP 443 ← Internet</span>
                                  <span className="inline-flex items-center gap-1">
                                    <CheckCircle2 className="h-3 w-3" /> ALLOW
                                  </span>
                                </motion.div>
                              )}
                              {step.diagramState.showTrafficDenied && (
                                <motion.div
                                  initial={{ opacity: 0, x: -6 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.15 }}
                                  className="flex items-center justify-between rounded bg-red-500/10 px-2 py-1 text-red-300"
                                >
                                  <span>TCP 22 ← Internet</span>
                                  <span className="inline-flex items-center gap-1">
                                    <XCircle className="h-3 w-3" /> DENY
                                  </span>
                                </motion.div>
                              )}
                            </div>
                          )}
                        </motion.div>
                      ) : (
                        <div className="flex min-h-[100px] items-center justify-center rounded-md border border-dashed border-canvas-border p-4 font-mono text-[11px] text-slate-500">
                          No subnets allocated yet
                        </div>
                      )}

                      {step.diagramState.showDbSubnet ? (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="rounded-md border border-slate-500/60 bg-canvas-surface p-4"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-semibold text-white">
                              db-subnet
                            </span>
                            <span className="font-mono text-[11px] text-slate-300">
                              {step.diagramState.dbCidr}
                            </span>
                          </div>
                          <p className="mt-1 font-mono text-[11px] text-slate-400">
                            256 total · 251 usable IPs
                          </p>
                          <div className="mt-3 border-t border-canvas-border pt-2 font-mono text-[10px] text-emerald-400">
                            Non-overlapping · Private tier
                          </div>
                        </motion.div>
                      ) : (
                        step.diagramState.showWebSubnet && (
                          <div className="flex min-h-[100px] items-center justify-center rounded-md border border-dashed border-canvas-border p-4 font-mono text-[11px] text-slate-500">
                            Remaining free space
                          </div>
                        )
                      )}
                    </div>

                    {/* CIDR Breakdown bar */}
                    {step.diagramState.showCidrBreakdown && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 rounded border border-canvas-border bg-canvas-surface p-3"
                      >
                        <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-slate-300">
                          <span>10.0.0.0/16 Address Allocation</span>
                          <span className="text-cyan-400">512 / 65,536 used (0.78%)</span>
                        </div>
                        <div className="flex h-2.5 w-full overflow-hidden rounded bg-slate-800">
                          <div className="h-full bg-cyan-500" style={{ width: "4%" }} title="web-subnet" />
                          <div className="h-full bg-slate-400" style={{ width: "4%" }} title="db-subnet" />
                        </div>
                        <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[10px] text-slate-400">
                          <div>/24 = 256 IPs (251)</div>
                          <div>/25 = 128 IPs (123)</div>
                          <div>/26 = 64 IPs (59)</div>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Playback controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-canvas-border bg-canvas-surface px-4 py-3">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setPlaying(false);
                    setStepIndex((p) => Math.max(0, p - 1));
                  }}
                  disabled={stepIndex === 0}
                  className="inline-flex h-8 w-8 items-center justify-center rounded border border-canvas-border text-slate-300 transition-colors hover:bg-slate-800 disabled:opacity-35"
                  aria-label="Previous step"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => {
                    if (stepIndex === totalSteps - 1 && !playing) {
                      setStepIndex(0);
                      setPlaying(true);
                    } else {
                      setPlaying((p) => !p);
                    }
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded bg-blue-600 px-3 text-xs font-medium text-white transition-colors hover:bg-blue-500"
                  aria-label={playing ? "Pause animation" : "Play animation"}
                >
                  {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {playing ? "Pause" : "Play"}
                </button>
                <button
                  onClick={() => {
                    setPlaying(false);
                    setStepIndex((p) => Math.min(totalSteps - 1, p + 1));
                  }}
                  disabled={stepIndex === totalSteps - 1}
                  className="inline-flex h-8 w-8 items-center justify-center rounded border border-canvas-border text-slate-300 transition-colors hover:bg-slate-800 disabled:opacity-35"
                  aria-label="Next step"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => {
                    setPlaying(false);
                    setStepIndex(0);
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded border border-canvas-border text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
                  aria-label="Restart lesson"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden font-mono text-[10px] text-slate-500 sm:inline">
                  <kbd className="!border-canvas-border !bg-slate-900 !text-slate-400">←</kbd>{" "}
                  <kbd className="!border-canvas-border !bg-slate-900 !text-slate-400">→</kbd>{" "}
                  <kbd className="!border-canvas-border !bg-slate-900 !text-slate-400">Space</kbd>{" "}
                  <kbd className="!border-canvas-border !bg-slate-900 !text-slate-400">R</kbd>
                </span>
                <select
                  aria-label="Playback speed"
                  value={speedIdx}
                  onChange={(e) => setSpeedIdx(Number(e.target.value))}
                  className="rounded border border-canvas-border bg-canvas px-2 py-1 font-mono text-[11px] text-slate-300 focus:outline-none"
                >
                  {SPEEDS.map((s, idx) => (
                    <option key={s.label} value={idx}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Step rail */}
          <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
            {lesson.steps.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => {
                  setPlaying(false);
                  setStepIndex(idx);
                }}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  idx <= stepIndex ? "bg-accent" : "bg-border"
                }`}
                aria-label={`Jump to step ${idx + 1}: ${s.title}`}
              />
            ))}
          </div>
        </div>

        {/* Explanation Sidebar */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="rounded-lg border border-border bg-bg-elevated p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-accent">
                {step.subtitle}
              </span>
              <button
                onClick={() => setShowExplanation((v) => !v)}
                className="text-xs text-fg-subtle hover:text-fg"
              >
                {showExplanation ? "Hide notes" : "Show notes"}
              </button>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-fg">{step.title}</h2>
            {showExplanation && (
              <>
                <p className="mt-2.5 text-sm leading-relaxed text-fg-muted">{step.explanation}</p>
                <div className="mt-4 rounded-md border border-border bg-bg-subtle/60 p-3">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-fg-subtle">
                    Key takeaway
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-fg">{step.keyTakeaway}</p>
                </div>
                {step.cidrNote && (
                  <p className="mt-3 font-mono text-xs text-accent-cyan">{step.cidrNote}</p>
                )}
                {step.cliExample && (
                  <div className="mt-3 overflow-x-auto rounded-md border border-border bg-bg-subtle p-3">
                    <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-wide text-fg-muted">
                      <Terminal className="h-3 w-3 text-accent" /> Azure CLI Equivalent
                    </div>
                    <code className="block whitespace-pre-wrap break-all font-mono text-[11px] font-medium text-fg">
                      {step.cliExample}
                    </code>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="rounded-lg border border-border bg-bg-elevated p-4">
            <div className="mb-2 text-xs font-medium text-fg">All steps</div>
            <ol className="space-y-1">
              {lesson.steps.map((s, idx) => (
                <li key={s.id}>
                  <button
                    onClick={() => {
                      setPlaying(false);
                      setStepIndex(idx);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded px-2 py-1.5 text-left text-xs transition-colors ${
                      idx === stepIndex
                        ? "bg-bg-subtle font-medium text-fg"
                        : "text-fg-muted hover:bg-bg-subtle/60 hover:text-fg"
                    }`}
                  >
                    <span className="font-mono text-[11px] text-fg-subtle">0{s.id}</span>
                    <span className="truncate">{s.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Personal study notes (persisted per lesson) */}
      <LessonNotes
        lessonId={lesson.id}
        lessonTitle={lesson.title}
        currentStepNumber={stepIndex + 1}
        currentStepTitle={step.title}
      />

      {/* Supporting curriculum sections */}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-lg border border-border bg-bg-elevated p-6">
          <h3 className="text-sm font-semibold text-fg">Why it matters</h3>
          <p className="mt-2 text-sm leading-relaxed text-fg-muted">{lesson.whyItMatters}</p>
          <h3 className="mt-5 text-sm font-semibold text-fg">Real-world scenario</h3>
          <p className="mt-2 text-sm leading-relaxed text-fg-muted">{lesson.realWorldScenario}</p>
        </section>

        <section className="rounded-lg border border-border bg-bg-elevated p-6">
          <h3 className="text-sm font-semibold text-fg">Common mistakes</h3>
          <ul className="mt-2.5 space-y-2 text-sm text-fg-muted">
            {lesson.commonMistakes.map((mistake) => (
              <li key={mistake} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-danger" />
                <span>{mistake}</span>
              </li>
            ))}
          </ul>
          <h3 className="mt-5 text-sm font-semibold text-fg">Related glossary terms</h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {relatedGlossary.map((g) => (
              <Link
                key={g.id}
                href={`/glossary#${g.id}`}
                className="rounded border border-border bg-bg-subtle px-2 py-1 font-mono text-[11px] text-fg-muted hover:border-border-strong hover:text-fg"
              >
                {g.acronym ?? g.term}
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Knowledge check */}
      <section className="mt-6 rounded-lg border border-border bg-bg-elevated p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-fg">Knowledge check</h3>
            <p className="text-xs text-fg-muted">Verify your understanding to mark this lesson complete.</p>
          </div>
          {quizSubmitted && (
            <span className="rounded bg-bg-subtle px-2.5 py-1 font-mono text-xs font-medium text-fg">
              Score: {correctCount} / {lesson.knowledgeCheck.length}
            </span>
          )}
        </div>

        <div className="mt-5 space-y-5">
          {lesson.knowledgeCheck.map((q, qi) => (
            <div key={q.id} className="border-t border-border pt-4 first:border-t-0 first:pt-0">
              <p className="text-sm font-medium text-fg">
                {qi + 1}. {q.question}
              </p>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, oi) => {
                  const chosen = selectedAnswers[q.id] === oi;
                  const isCorrect = q.correctIndex === oi;
                  let style = "border-border bg-bg hover:border-border-strong";
                  if (quizSubmitted && isCorrect) style = "border-success bg-emerald-500/10 text-fg";
                  else if (quizSubmitted && chosen && !isCorrect)
                    style = "border-danger bg-red-500/10 text-fg";
                  else if (chosen) style = "border-accent bg-blue-500/10 text-fg";

                  return (
                    <button
                      key={opt}
                      onClick={() =>
                        !quizSubmitted && setSelectedAnswers((prev) => ({ ...prev, [q.id]: oi }))
                      }
                      className={`rounded-md border px-3 py-2 text-left text-xs transition-colors ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {quizSubmitted && (
                <p className="mt-2 text-xs text-fg-muted">{q.explanation}</p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {!quizSubmitted ? (
            <button
              onClick={handleSubmitQuiz}
              disabled={Object.keys(selectedAnswers).length < lesson.knowledgeCheck.length}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-40"
            >
              Check answers & complete lesson
            </button>
          ) : (
            <button
              onClick={() => {
                setQuizSubmitted(false);
                setSelectedAnswers({});
              }}
              className="rounded-md border border-border px-3.5 py-2 text-sm text-fg hover:bg-bg-subtle"
            >
              Retry check
            </button>
          )}
          {lesson.labId && (
            <Link
              href={`/labs/${lesson.labId}`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
            >
              Continue to practical lab <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
