"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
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
import { loadActivity, markLessonComplete, recordLessonStep } from "@/lib/storage";
import { saveLessonProgressOnServer } from "@/lib/api";

const ALL_NODE_DOCS = { ...DIAGRAM_NODE_DOCS, ...PDF_DIAGRAM_NODE_DOCS };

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
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-fg-muted">
            <Link href="/courses/az-104" className="transition-colors duration-150 hover:text-fg">
              AZ-104
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={activeModule ? `/courses/az-104/${activeModule.slug}` : "/courses/az-104"}
              className="transition-colors duration-150 hover:text-fg"
            >
              {activeModule
                ? `Module ${activeModule.number} · ${activeModule.title}`
                : "AZ-104"}
            </Link>
            {completed && (
              <Badge
                variant="success"
                label="Completed"
                icon={<CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />}
              />
            )}
          </div>
          <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-fg sm:text-[32px]">
            {lesson.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fg-muted">{lesson.subtitle}</p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <LinkedInShareButton
            item={{
              id: `lesson-${lesson.id}`,
              badge: "AZ-104 · Lesson complete",
              title: lesson.title,
              summary: lesson.subtitle,
              highlights: lesson.steps.map((s) => s.title)
            }}
          />
          {lesson.labId && (
            <Button
              variant="primary"
              size="sm"
              href={`/labs/${lesson.labId}`}
              label="Open practical lab"
              icon={<FlaskConical className="h-4 w-4" strokeWidth={1.5} />}
            />
          )}
        </div>
      </div>

      {/* Interactive animated stage */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Visual Diagram Canvas */}
        <div className="lg:col-span-7">
          <div className="sf-canvas-theme overflow-hidden rounded-xl border border-canvas-border bg-canvas">
            <div className="flex items-center justify-between border-b border-canvas-border bg-canvas-surface px-4 py-3">
              <span className="font-mono text-xs text-slate-300">{step.highlight}</span>
              <span className="font-mono text-xs tabular-nums text-slate-400">
                {stepIndex + 1} / {totalSteps}
              </span>
            </div>

            {/* Animated Diagram */}
            <div className="relative flex min-h-[360px] flex-col items-center justify-center p-6">
              {step.visualDiagram &&
                (() => {
                  const selectedNode =
                    step.visualDiagram.nodes.find((n) => n.id === selectedNodeId) ?? null;
                  const docKey =
                    selectedNode &&
                    lesson.moduleSlug === "monitoring-maintenance" &&
                    selectedNode.id === "pol"
                      ? "pol_backup"
                      : selectedNode?.id ?? "";
                  const selectedDetail = docKey ? ALL_NODE_DOCS[docKey] : undefined;

                  return (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="w-full rounded-xl border border-canvas-border bg-canvas-surface p-5"
                    >
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-canvas-border pb-3">
                        <span className="font-mono text-xs font-medium text-blue-300">
                          {step.visualDiagram.layerLabel}
                        </span>
                        <span className="font-mono text-xs text-slate-400">
                          {step.visualDiagram.flowLabel ?? "Select any block to inspect"}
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
                              initial={{ opacity: 0, y: 4 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: idx * 0.04, duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                              className={`rounded-lg border p-3.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${toneClasses} ${
                                isSelected ? "ring-2 ring-blue-500" : "cursor-pointer hover:border-blue-400"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-medium text-white">{node.label}</span>
                                {node.badge && (
                                  <span className="shrink-0 rounded-md border border-current/30 bg-black/20 px-1.5 py-0.5 font-mono text-xs">
                                    {node.badge}
                                  </span>
                                )}
                              </div>
                              {node.sublabel && (
                                <p className="mt-1.5 font-mono text-xs opacity-85">{node.sublabel}</p>
                              )}
                              <span className="mt-2.5 block font-mono text-xs opacity-75">
                                {isSelected ? "Selected · Hide details" : "Inspect details"}
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>

                      <AnimatePresence mode="wait">
                        {selectedNode && selectedDetail && (
                          <motion.div
                            key={selectedNode.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                            className="mt-4 rounded-lg border border-blue-500/40 bg-canvas p-4 text-left"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <span className="font-mono text-xs text-blue-300">
                                  Block deep dive
                                </span>
                                <h4 className="mt-0.5 text-sm font-medium text-white">
                                  {selectedNode.label}
                                </h4>
                              </div>
                              <button
                                type="button"
                                onClick={() => setSelectedNodeId(null)}
                                aria-label="Close block details"
                                className="rounded-md p-1 text-slate-400 transition-colors duration-150 hover:bg-slate-800 hover:text-white"
                              >
                                <X className="h-4 w-4" strokeWidth={1.5} />
                              </button>
                            </div>

                            <div className="mt-3 space-y-2.5 text-xs leading-relaxed">
                              <div>
                                <span className="font-medium text-slate-200">What it is: </span>
                                <span className="text-slate-400">{selectedDetail.what}</span>
                              </div>
                              <div>
                                <span className="font-medium text-slate-200">Why it is there: </span>
                                <span className="text-slate-400">{selectedDetail.why}</span>
                              </div>
                              {selectedDetail.example && (
                                <div className="rounded-md border border-canvas-border bg-canvas-surface px-3 py-2 font-mono text-xs text-slate-300">
                                  <span className="text-blue-300">Example: </span>
                                  {selectedDetail.example}
                                </div>
                              )}
                            </div>

                            <a
                              href={selectedDetail.docUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-3.5 inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-950/20 px-3 py-1.5 text-xs font-medium text-blue-300 transition-colors duration-150 hover:border-blue-500"
                            >
                              <ExternalLink className="h-4 w-4" strokeWidth={1.5} />
                              Microsoft Learn: {selectedDetail.docLabel}
                            </a>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {step.visualDiagram.footerNote && (
                        <p className="mt-4 border-t border-canvas-border pt-3 font-mono text-xs text-slate-400">
                          {step.visualDiagram.footerNote}
                        </p>
                      )}
                    </motion.div>
                  );
                })()}

              {!step.visualDiagram && !step.diagramState.showVnet && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-dashed border-slate-600 text-slate-400">
                    <Shield className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                  <p className="font-mono text-xs text-slate-300">
                    Azure Subscription · Empty Region Boundary
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Advance to Step 2 to allocate a Virtual Network address space
                  </p>
                </motion.div>
              )}

              <AnimatePresence>
                {!step.visualDiagram && step.diagramState.showVnet && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full rounded-xl border-2 border-dashed border-blue-500/60 bg-blue-950/15 p-5"
                  >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-blue-500" aria-hidden="true" />
                        <span className="font-mono text-xs font-medium text-blue-300">
                          production-vnet
                        </span>
                      </div>
                      <span className="rounded-md border border-blue-500/40 bg-blue-500/10 px-2 py-0.5 font-mono text-xs tabular-nums text-blue-200">
                        {step.diagramState.vnetCidr}
                      </span>
                    </div>

                    {step.diagramState.showNsg && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 font-mono text-xs text-amber-200"
                      >
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <Shield className="h-4 w-4" strokeWidth={1.5} /> web-nsg attached
                        </span>
                        <span className="text-amber-300/90">{step.diagramState.nsgRuleLabel}</span>
                      </motion.div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      {step.diagramState.showWebSubnet ? (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="rounded-lg border border-cyan-500/50 bg-canvas-surface p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-medium text-white">
                              web-subnet
                            </span>
                            <span className="font-mono text-xs tabular-nums text-cyan-300">
                              {step.diagramState.webCidr}
                            </span>
                          </div>
                          <p className="mt-1 font-mono text-xs tabular-nums text-slate-400">
                            256 total · 251 usable IPs
                          </p>
                          {(step.diagramState.showTrafficAllowed ||
                            step.diagramState.showTrafficDenied) && (
                            <div className="mt-3 space-y-1.5 border-t border-canvas-border pt-2.5 font-mono text-xs">
                              {step.diagramState.showTrafficAllowed && (
                                <motion.div
                                  initial={{ opacity: 0, x: -4 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  className="flex items-center justify-between rounded-md bg-emerald-500/10 px-2 py-1 text-emerald-300"
                                >
                                  <span className="tabular-nums">TCP 443 ← Internet</span>
                                  <span className="inline-flex items-center gap-1">
                                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} /> Allow
                                  </span>
                                </motion.div>
                              )}
                              {step.diagramState.showTrafficDenied && (
                                <motion.div
                                  initial={{ opacity: 0, x: -4 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.12 }}
                                  className="flex items-center justify-between rounded-md bg-red-500/10 px-2 py-1 text-red-300"
                                >
                                  <span className="tabular-nums">TCP 22 ← Internet</span>
                                  <span className="inline-flex items-center gap-1">
                                    <XCircle className="h-3.5 w-3.5" strokeWidth={1.5} /> Deny
                                  </span>
                                </motion.div>
                              )}
                            </div>
                          )}
                        </motion.div>
                      ) : (
                        <div className="flex min-h-[100px] items-center justify-center rounded-lg border border-dashed border-canvas-border p-4 font-mono text-xs text-slate-400">
                          No subnets allocated yet
                        </div>
                      )}

                      {step.diagramState.showDbSubnet ? (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="rounded-lg border border-slate-500/60 bg-canvas-surface p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-medium text-white">
                              db-subnet
                            </span>
                            <span className="font-mono text-xs tabular-nums text-slate-300">
                              {step.diagramState.dbCidr}
                            </span>
                          </div>
                          <p className="mt-1 font-mono text-xs tabular-nums text-slate-400">
                            256 total · 251 usable IPs
                          </p>
                          <div className="mt-3 border-t border-canvas-border pt-2 font-mono text-xs text-emerald-400">
                            Non-overlapping · Private tier
                          </div>
                        </motion.div>
                      ) : (
                        step.diagramState.showWebSubnet && (
                          <div className="flex min-h-[100px] items-center justify-center rounded-lg border border-dashed border-canvas-border p-4 font-mono text-xs text-slate-400">
                            Remaining free space
                          </div>
                        )
                      )}
                    </div>

                    {step.diagramState.showCidrBreakdown && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 rounded-lg border border-canvas-border bg-canvas-surface p-3.5"
                      >
                        <div className="mb-2 flex items-center justify-between font-mono text-xs text-slate-300">
                          <span>10.0.0.0/16 Address Allocation</span>
                          <span className="tabular-nums text-blue-300">
                            512 / 65,536 used (0.78%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full w-full origin-left rounded-full bg-blue-500"
                            style={{ transform: "scaleX(0.08)" }}
                          />
                        </div>
                        <div className="mt-2.5 grid grid-cols-3 gap-2 font-mono text-xs tabular-nums text-slate-400">
                          <div>/24 = 256 (251)</div>
                          <div>/25 = 128 (123)</div>
                          <div>/26 = 64 (59)</div>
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
                <IconButton
                  label="Previous step"
                  variant="secondary"
                  size="sm"
                  isDisabled={stepIndex === 0}
                  onClick={() => {
                    setPlaying(false);
                    setStepIndex((p) => Math.max(0, p - 1));
                  }}
                  icon={<ArrowLeft className="h-4 w-4" strokeWidth={1.5} />}
                />
                <Button
                  variant="primary"
                  size="sm"
                  label={playing ? "Pause" : "Play"}
                  icon={
                    playing ? (
                      <Pause className="h-4 w-4" strokeWidth={1.5} />
                    ) : (
                      <Play className="h-4 w-4" strokeWidth={1.5} />
                    )
                  }
                  onClick={() => {
                    if (stepIndex === totalSteps - 1 && !playing) {
                      setStepIndex(0);
                      setPlaying(true);
                    } else {
                      setPlaying((p) => !p);
                    }
                  }}
                />
                <IconButton
                  label="Next step"
                  variant="secondary"
                  size="sm"
                  isDisabled={stepIndex === totalSteps - 1}
                  onClick={() => {
                    setPlaying(false);
                    setStepIndex((p) => Math.min(totalSteps - 1, p + 1));
                  }}
                  icon={<ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
                />
                <IconButton
                  label="Restart lesson"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setPlaying(false);
                    setStepIndex(0);
                  }}
                  icon={<RotateCcw className="h-4 w-4" strokeWidth={1.5} />}
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden font-mono text-xs text-slate-400 sm:inline">
                  <kbd>←</kbd> <kbd>→</kbd> <kbd>Space</kbd> <kbd>R</kbd>
                </span>
                <select
                  aria-label="Playback speed"
                  value={speedIdx}
                  onChange={(e) => setSpeedIdx(Number(e.target.value))}
                  className="h-8 rounded-lg border border-canvas-border bg-canvas px-2 font-mono text-xs tabular-nums text-slate-300 focus:outline-none"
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
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStepIndex(idx);
                }}
                className={`h-1.5 flex-1 rounded-full transition-colors duration-150 ${
                  idx <= stepIndex ? "bg-accent" : "bg-border"
                }`}
                aria-label={`Jump to step ${idx + 1}: ${s.title}`}
              />
            ))}
          </div>
        </div>

        {/* Explanation Sidebar */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="rounded-xl border border-border bg-bg-elevated p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-accent">{step.subtitle}</span>
              <button
                type="button"
                onClick={() => setShowExplanation((v) => !v)}
                className="text-xs text-fg-subtle transition-colors duration-150 hover:text-fg"
              >
                {showExplanation ? "Hide notes" : "Show notes"}
              </button>
            </div>
            <h2 className="mt-2 text-lg font-medium text-fg">{step.title}</h2>
            {showExplanation && (
              <>
                <p className="mt-2.5 text-sm leading-relaxed text-fg-muted">{step.explanation}</p>
                <div className="mt-4 rounded-lg border border-border bg-bg-subtle/60 p-3.5">
                  <div className="font-mono text-xs text-fg-subtle">Key takeaway</div>
                  <p className="mt-1 text-xs leading-relaxed text-fg">{step.keyTakeaway}</p>
                </div>
                {step.cidrNote && (
                  <p className="mt-3 font-mono text-xs text-fg-muted">{step.cidrNote}</p>
                )}
                {step.cliExample && (
                  <div className="mt-3 overflow-x-auto rounded-lg border border-border bg-bg-subtle p-3.5">
                    <div className="mb-1.5 flex items-center gap-1.5 font-mono text-xs text-fg-muted">
                      <Terminal className="h-4 w-4 text-fg-subtle" strokeWidth={1.5} />
                      Azure CLI equivalent
                    </div>
                    <code className="block whitespace-pre-wrap break-all font-mono text-xs text-fg">
                      {step.cliExample}
                    </code>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="rounded-xl border border-border bg-bg-elevated p-4">
            <div className="mb-2 px-2 text-xs font-medium text-fg">All steps</div>
            <ol className="space-y-1">
              {lesson.steps.map((s, idx) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setStepIndex(idx);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors duration-150 ${
                      idx === stepIndex
                        ? "bg-bg-subtle font-medium text-fg"
                        : "text-fg-muted hover:bg-bg-subtle/60 hover:text-fg"
                    }`}
                  >
                    <span className="font-mono text-xs tabular-nums text-fg-subtle">
                      {String(s.id).padStart(2, "0")}
                    </span>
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
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-border bg-bg-elevated p-6">
          <h3 className="text-sm font-medium text-fg">Why it matters</h3>
          <p className="mt-2 text-sm leading-relaxed text-fg-muted">{lesson.whyItMatters}</p>
          <h3 className="mt-5 text-sm font-medium text-fg">Real-world scenario</h3>
          <p className="mt-2 text-sm leading-relaxed text-fg-muted">{lesson.realWorldScenario}</p>
        </section>

        <section className="rounded-xl border border-border bg-bg-elevated p-6">
          <h3 className="text-sm font-medium text-fg">Common mistakes</h3>
          <ul className="mt-2.5 space-y-2 text-sm text-fg-muted">
            {lesson.commonMistakes.map((mistake) => (
              <li key={mistake} className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-danger" aria-hidden="true" />
                <span>{mistake}</span>
              </li>
            ))}
          </ul>
          <h3 className="mt-5 text-sm font-medium text-fg">Related glossary terms</h3>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {relatedGlossary.map((g) => (
              <Link
                key={g.id}
                href={`/glossary#${g.id}`}
                className="rounded-md border border-border bg-bg-subtle px-2.5 py-1 font-mono text-xs text-fg-muted transition-colors duration-150 hover:border-border-strong hover:text-fg"
              >
                {g.acronym ?? g.term}
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Knowledge check */}
      <section className="mt-6 rounded-xl border border-border bg-bg-elevated p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-medium text-fg">Knowledge check</h3>
            <p className="mt-1 text-xs text-fg-muted">
              Verify your understanding to mark this lesson complete
            </p>
          </div>
          {quizSubmitted && (
            <span className="rounded-md border border-border bg-bg-subtle px-2.5 py-1 font-mono text-xs font-medium tabular-nums text-fg">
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
                      type="button"
                      onClick={() =>
                        !quizSubmitted && setSelectedAnswers((prev) => ({ ...prev, [q.id]: oi }))
                      }
                      className={`rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors duration-150 ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {quizSubmitted && (
                <p className="mt-2 text-xs leading-relaxed text-fg-muted">{q.explanation}</p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {!quizSubmitted ? (
            <Button
              variant="primary"
              label="Check answers and complete lesson"
              isDisabled={Object.keys(selectedAnswers).length < lesson.knowledgeCheck.length}
              onClick={handleSubmitQuiz}
            />
          ) : (
            <Button
              variant="secondary"
              label="Retry check"
              onClick={() => {
                setQuizSubmitted(false);
                setSelectedAnswers({});
              }}
            />
          )}
          {lesson.labId && (
            <Link
              href={`/labs/${lesson.labId}`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors duration-150 hover:text-accent-hover"
            >
              Continue to practical lab
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
