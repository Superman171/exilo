"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  addNsgRule,
  associateNsgWithSubnet,
  buildPresetState,
  calculateVNetUtilization,
  createNsg,
  createResourceGroup,
  createSubnet,
  createVm,
  createVNet,
  deleteNsgRule,
  deleteResource,
  evaluateNsgTraffic,
  executeCliCommand,
  getNsgs,
  getSubnets,
  getVms,
  getVNets,
  parseCidr,
  updateNsgRule,
  type LabEvaluationResult,
  type NsgAccess,
  type NsgDirection,
  type NsgProtocol,
  type PresetId,
  type SimulationState,
  type TrafficEvaluationResult
} from "@exilo/simulation-engine";
import type { LabDefinition, LabMode } from "@exilo/shared";
import {
  evaluateLabOnServer,
  fetchCurrentUser,
  fetchWorkspaceSimulation,
  requestMentorHint,
  resetWorkspaceSimulation,
  saveWorkspaceSimulation,
  type AuthUser,
  type MentorHintResponse
} from "@/lib/api";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Clock,
  Cpu,
  Layers,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  Network,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Shield,
  Terminal,
  Trash2,
  Trophy,
  X,
  XCircle
} from "lucide-react";
import { recordLabAttempt } from "@/lib/storage";
import { PlaygroundGuideModal, PlaygroundQuickGuide } from "./PlaygroundGuide";

const TopologyCanvas = dynamic(
  () => import("./TopologyCanvas").then((m) => m.TopologyCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-canvas font-mono text-xs text-slate-400">
        Loading topology canvas…
      </div>
    )
  }
);

interface SimulatorWorkspaceProps {
  storageKey: string;
  title: string;
  presetId: PresetId;
  lab?: LabDefinition;
  exitHref?: string;
}

export function SimulatorWorkspace({
  storageKey,
  title,
  presetId,
  lab,
  exitHref = "/labs"
}: SimulatorWorkspaceProps) {
  const pathname = usePathname();
  const [state, setState] = useState<SimulationState>(() => buildPresetState(presetId));
  const [hydrated, setHydrated] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const skipNextSaveRef = useRef(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<LabMode>(lab?.defaultMode ?? "guided");
  const [leftTab, setLeftTab] = useState<"tasks" | "resources" | "create">(lab ? "tasks" : "create");
  const [guideOpen, setGuideOpen] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [validating, setValidating] = useState(false);
  const [passModalOpen, setPassModalOpen] = useState(false);

  const totalChallengeSeconds = (lab?.estimatedMinutes ?? 15) * 60;
  const [remainingSeconds, setRemainingSeconds] = useState(totalChallengeSeconds);
  const [completedDurationSec, setCompletedDurationSec] = useState<number | null>(null);

  useEffect(() => {
    setRemainingSeconds((lab?.estimatedMinutes ?? 15) * 60);
    setCompletedDurationSec(null);
    setPassModalOpen(false);
  }, [lab?.id, lab?.estimatedMinutes]);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  useEffect(() => {
    setEditingRuleId(null);
  }, [selectedId]);
  const [bottomTab, setBottomTab] = useState<"cli" | "events" | "validation" | "mentor">("cli");
  const [mentorHint, setMentorHint] = useState<MentorHintResponse | null>(null);
  const [mentorQuestion, setMentorQuestion] = useState("");
  const [mentorLoading, setMentorLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<LabEvaluationResult | null>(null);

  useEffect(() => {
    if (!lab || evaluation?.passed || remainingSeconds <= 0) return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [lab, evaluation?.passed, remainingSeconds]);
  const [hintsShown, setHintsShown] = useState<Record<string, boolean>>({});
  const [saveLabel, setSaveLabel] = useState("Saved");
  const [inspectorOpen, setInspectorOpen] = useState(false);

  // Create Resource Form State
  const [createType, setCreateType] = useState<"vnet" | "subnet" | "nsg" | "vm" | "rg">("vnet");
  const [rgName, setRgName] = useState("prod-net-rg");
  const [resName, setResName] = useState("production-vnet");
  const [resCidr, setResCidr] = useState("10.0.0.0/16");
  const [parentVnetId, setParentVnetId] = useState("");
  const [targetSubnetId, setTargetSubnetId] = useState("");

  // NSG Rule Form
  const [ruleName, setRuleName] = useState("allow-https");
  const [rulePriority, setRulePriority] = useState(100);
  const [ruleDirection, setRuleDirection] = useState<NsgDirection>("Inbound");
  const [ruleAccess, setRuleAccess] = useState<NsgAccess>("Allow");
  const [ruleProtocol, setRuleProtocol] = useState<NsgProtocol>("TCP");
  const [rulePort, setRulePort] = useState("443");

  // Traffic tester
  const [testPort, setTestPort] = useState("443");
  const [testSrcIp, setTestSrcIp] = useState("203.0.113.10");
  const [trafficResult, setTrafficResult] = useState<TrafficEvaluationResult | null>(null);

  // CLI & resizable bottom panel
  const [cliInput, setCliInput] = useState("");
  const [cliHistoryIndex, setCliHistoryIndex] = useState<number | null>(null);
  const [terminalHeight, setTerminalHeight] = useState(210);
  const [terminalCollapsed, setTerminalCollapsed] = useState(false);
  const [isResizingTerminal, setIsResizingTerminal] = useState(false);
  const cliEndRef = useRef<HTMLDivElement>(null);
  const cliInputRef = useRef<HTMLInputElement>(null);
  const centerColRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ y: number; height: number } | null>(null);

  const getMaxTerminalHeight = () => {
    const colHeight = centerColRef.current?.clientHeight;
    if (colHeight && colHeight > 220) {
      return Math.max(160, colHeight - 110);
    }
    return typeof window !== "undefined" ? Math.max(220, Math.round(window.innerHeight * 0.62)) : 460;
  };

  useEffect(() => {
    try {
      const savedHeight = Number(window.localStorage.getItem("exilo.terminalHeight.v1"));
      if (Number.isFinite(savedHeight) && savedHeight >= 110 && savedHeight <= 720) {
        setTerminalHeight(savedHeight);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!isResizingTerminal) return;
    const handleMove = (e: PointerEvent) => {
      if (!dragStartRef.current) return;
      const delta = dragStartRef.current.y - e.clientY;
      const maxH = getMaxTerminalHeight();
      const nextH = Math.max(110, Math.min(maxH, dragStartRef.current.height + delta));
      setTerminalCollapsed(false);
      setTerminalHeight(nextH);
    };
    const handleUp = () => {
      setIsResizingTerminal(false);
      dragStartRef.current = null;
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    };
    document.body.style.userSelect = "none";
    document.body.style.cursor = "row-resize";
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    };
  }, [isResizingTerminal]);

  useEffect(() => {
    try {
      window.localStorage.setItem("exilo.terminalHeight.v1", String(Math.round(terminalHeight)));
    } catch {
      // ignore storage errors
    }
  }, [terminalHeight]);

  const startTerminalResize = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    dragStartRef.current = {
      y: e.clientY,
      height: terminalCollapsed ? 110 : terminalHeight
    };
    setIsResizingTerminal(true);
  };

  const handleTerminalResizeKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const maxH = getMaxTerminalHeight();
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setTerminalCollapsed(false);
      setTerminalHeight((h) => Math.min(maxH, h + 24));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setTerminalHeight((h) => Math.max(110, h - 24));
    }
  };

  const toggleTerminalMaximize = () => {
    const maxH = getMaxTerminalHeight();
    setTerminalCollapsed(false);
    setTerminalHeight((h) => (h >= maxH - 20 ? 210 : maxH));
  };

  const handleCliKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const commands = state.cliHistory.map((h) => h.command);
    if (commands.length === 0) return;
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const nextIdx = cliHistoryIndex === null ? commands.length - 1 : Math.max(0, cliHistoryIndex - 1);
      setCliHistoryIndex(nextIdx);
      setCliInput(commands[nextIdx] ?? "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (cliHistoryIndex === null) return;
      const nextIdx = cliHistoryIndex + 1;
      if (nextIdx >= commands.length) {
        setCliHistoryIndex(null);
        setCliInput("");
      } else {
        setCliHistoryIndex(nextIdx);
        setCliInput(commands[nextIdx] ?? "");
      }
    }
  };

  // Hydrate user-specific simulation state strictly from PostgreSQL (no localStorage fallback)
  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      setSaveLabel("Loading…");
      const user = await fetchCurrentUser();
      if (!active) return;
      setAuthUser(user);

      if (!user) {
        skipNextSaveRef.current = true;
        setLoadedKey(null);
        setState(buildPresetState(presetId));
        setSaveLabel("Sign in to save");
        setHydrated(true);
        return;
      }

      try {
        const res = await fetchWorkspaceSimulation({
          workspaceKey: storageKey,
          presetId,
          labSlug: lab?.id
        });
        if (!active) return;
        skipNextSaveRef.current = true;
        setState(res.state);
        setLoadedKey(`${user.id}:${storageKey}`);
        setSaveLabel(`Synced · @${user.username}`);
      } catch {
        if (!active) return;
        setLoadedKey(null);
        setSaveLabel("Server sync unavailable");
      } finally {
        if (active) setHydrated(true);
      }
    };

    void hydrate();
    const onAuthChanged = () => {
      void hydrate();
    };
    window.addEventListener("exilo-auth-changed", onAuthChanged);
    return () => {
      active = false;
      window.removeEventListener("exilo-auth-changed", onAuthChanged);
    };
  }, [storageKey, presetId, lab?.id]);

  // Persist every state change directly to PostgreSQL for the signed-in user
  useEffect(() => {
    if (!hydrated || !authUser || loadedKey !== `${authUser.id}:${storageKey}`) return;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    setSaveLabel("Saving…");
    const timer = window.setTimeout(() => {
      void saveWorkspaceSimulation({
        workspaceKey: storageKey,
        state,
        presetId,
        labSlug: lab?.id
      })
        .then(() => {
          setSaveLabel(`Synced · @${authUser.username}`);
        })
        .catch(() => {
          setSaveLabel("Sync failed");
        });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [state, storageKey, presetId, lab?.id, hydrated, authUser, loadedKey]);

  useEffect(() => {
    cliEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.cliHistory.length]);

  const vnets = getVNets(state);
  const subnets = getSubnets(state);
  const nsgs = getNsgs(state);
  const vms = getVms(state);
  const rgList = Object.values(state.resourceGroups);

  useEffect(() => {
    if (vnets.length === 0) {
      if (parentVnetId) setParentVnetId("");
    } else if (!vnets.some((v) => v.id === parentVnetId)) {
      setParentVnetId(vnets[0].id);
    }
    if (subnets.length === 0) {
      if (targetSubnetId) setTargetSubnetId("");
    } else if (!subnets.some((s) => s.id === targetSubnetId)) {
      setTargetSubnetId(subnets[0].id);
    }
  }, [vnets, subnets, parentVnetId, targetSubnetId]);

  const selectedResource = selectedId ? state.resources[selectedId] : null;

  const handleSelect = useCallback((id: string) => {
    setSelectedId(id || null);
    setTrafficResult(null);
  }, []);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUser) {
      setErrorBanner("Sign in to create or modify simulated resources.");
      return;
    }
    setErrorBanner(null);

    let res;
    if (createType === "rg") {
      res = createResourceGroup(state, { name: resName, location: "centralindia" });
    } else if (createType === "vnet") {
      res = createVNet(state, {
        name: resName,
        resourceGroup: rgName || rgList[0]?.name || "prod-net-rg",
        addressPrefix: resCidr,
        location: "centralindia"
      });
    } else if (createType === "subnet") {
      res = createSubnet(state, {
        vnetId: parentVnetId || vnets[0]?.id,
        name: resName,
        addressPrefix: resCidr
      });
    } else if (createType === "nsg") {
      res = createNsg(state, {
        name: resName,
        resourceGroup: rgName || rgList[0]?.name || "prod-net-rg",
        location: "centralindia"
      });
    } else {
      res = createVm(state, {
        name: resName,
        subnetId: targetSubnetId || subnets[0]?.id
      });
    }

    if (!res.ok) {
      setErrorBanner(res.error ?? "Operation failed.");
      return;
    }

    setState(res.state);
    if (res.resource) {
      setSelectedId(res.resource.id);
    }

    // Smart defaults for next quick action
    if (createType === "vnet") {
      setCreateType("subnet");
      setResName("web-subnet");
      setResCidr("10.0.1.0/24");
    } else if (createType === "subnet" && resName === "web-subnet") {
      setResName("db-subnet");
      setResCidr("10.0.2.0/24");
    } else if (createType === "subnet" && resName === "db-subnet") {
      setCreateType("nsg");
      setResName("web-nsg");
    }
  };

  const handleDeleteSelected = () => {
    if (!authUser) {
      setErrorBanner("Sign in to delete simulated resources.");
      return;
    }
    if (!selectedId) return;
    setErrorBanner(null);
    const res = deleteResource(state, selectedId);
    if (!res.ok) {
      setErrorBanner(res.error ?? "Delete failed.");
      return;
    }
    setState(res.state);
    setSelectedId(null);
  };

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUser) {
      setErrorBanner("Sign in to edit NSG rules.");
      return;
    }
    if (!selectedResource || selectedResource.type !== "Microsoft.Network/networkSecurityGroups") return;
    setErrorBanner(null);

    if (editingRuleId) {
      const res = updateNsgRule(state, {
        nsgId: selectedResource.id,
        ruleId: editingRuleId,
        name: ruleName,
        priority: Number(rulePriority),
        direction: ruleDirection,
        access: ruleAccess,
        protocol: ruleProtocol,
        destinationPortRange: rulePort
      });
      if (!res.ok) {
        setErrorBanner(res.error ?? "Failed to update rule.");
        return;
      }
      setState(res.state);
      setEditingRuleId(null);
      setRuleName("allow-https");
      setRulePriority(100);
      setRulePort("443");
      setRuleDirection("Inbound");
      setRuleAccess("Allow");
      setRuleProtocol("TCP");
      return;
    }

    const res = addNsgRule(state, {
      nsgId: selectedResource.id,
      name: ruleName,
      priority: Number(rulePriority),
      direction: ruleDirection,
      access: ruleAccess,
      protocol: ruleProtocol,
      destinationPortRange: rulePort
    });
    if (!res.ok) {
      setErrorBanner(res.error ?? "Failed to add rule.");
      return;
    }
    setState(res.state);
    setRulePriority((p) => Math.min(4096, p + 10));
    setRuleName(ruleAccess === "Allow" ? "deny-ssh" : "custom-rule");
  };

  const handleRunCli = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cliInput.trim()) return;
    const { state: next } = executeCliCommand(state, cliInput);
    setState(next);
    setCliInput("");
  };

  const handleValidate = async () => {
    if (!lab || validating) return;
    setErrorBanner(null);
    setValidating(true);
    setBottomTab("validation");
    const hintsUsed = Object.values(hintsShown).filter(Boolean).length;
    const elapsedSeconds = Math.max(1, totalChallengeSeconds - remainingSeconds);
    try {
      const result = await evaluateLabOnServer({
        labId: lab.id,
        state,
        mode,
        hintsUsed,
        durationSeconds: elapsedSeconds
      });
      setEvaluation(result);
      recordLabAttempt(lab.id, {
        score: result.score,
        maxScore: result.maxScore,
        passed: result.passed,
        mode,
        hintsUsed
      });
      if (result.passed) {
        setCompletedDurationSec(elapsedSeconds);
        setPassModalOpen(true);
      }
    } catch (err) {
      setErrorBanner(
        err instanceof Error
          ? `Server evaluation failed: ${err.message}`
          : "Server evaluation failed. Ensure the API server is running."
      );
    } finally {
      setValidating(false);
    }
  };

  const handleMentorHint = async (level: 1 | 2 | 3) => {
    setErrorBanner(null);
    setMentorLoading(true);
    try {
      const hint = await requestMentorHint({
        labId: lab?.id,
        state,
        hintLevel: level,
        question: mentorQuestion.trim() || undefined
      });
      setMentorHint(hint);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? `Mentor unavailable: ${err.message}` : "Mentor unavailable."
      );
    } finally {
      setMentorLoading(false);
    }
  };

  const handleReset = async () => {
    setSelectedId(null);
    setEvaluation(null);
    setPassModalOpen(false);
    setCompletedDurationSec(null);
    setRemainingSeconds(totalChallengeSeconds);
    setErrorBanner(null);
    setTrafficResult(null);

    if (authUser) {
      try {
        const res = await resetWorkspaceSimulation({
          workspaceKey: storageKey,
          presetId,
          labSlug: lab?.id
        });
        skipNextSaveRef.current = true;
        setState(res.state);
        setSaveLabel(`Synced · @${authUser.username}`);
        return;
      } catch {
        setErrorBanner("Failed to reset environment on server.");
        return;
      }
    }

    const fresh = buildPresetState(presetId);
    setState(fresh);
    setSaveLabel("Sign in to save");
  };

  const isLocked = hydrated && !authUser;
  const loginHref = `/login?next=${encodeURIComponent(pathname || "/playground")}`;
  const registerHref = `/register?next=${encodeURIComponent(pathname || "/playground")}`;

  return (
    <div className="sf-canvas-theme relative flex h-[calc(100vh-56px)] flex-col overflow-hidden bg-canvas text-slate-200">
      {isLocked && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sign in required"
          className="absolute inset-0 z-40 flex items-center justify-center bg-bg/65 p-4 backdrop-blur-sm dark:bg-canvas/75"
        >
          <div className="w-full max-w-md rounded-xl border border-border bg-bg-elevated p-7 text-center shadow-xl">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-border bg-bg-subtle">
              <Lock className="h-5 w-5 text-accent" />
            </div>
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-fg">
              Sign in to unlock your workspace
            </h2>
            <p className="mt-1.5 text-sm text-fg-muted">
              Create, edit, and run Azure CLI commands inside your private PostgreSQL-synced environment.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Link
                href={loginHref}
                className="inline-flex items-center justify-center rounded-md bg-accent px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
              >
                Sign in
              </Link>
              <Link
                href={registerHref}
                className="inline-flex items-center justify-center rounded-md border border-border-strong bg-bg px-5 py-2 text-sm font-medium text-fg transition-colors hover:bg-bg-subtle"
              >
                Create account
              </Link>
            </div>
          </div>
        </div>
      )}
      {/* Top workspace bar */}
      <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-canvas-border bg-canvas-surface px-2.5 sm:gap-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link
            href={exitHref}
            aria-label="Exit lab"
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded border border-canvas-border px-2 py-1 text-xs text-slate-300 hover:bg-slate-800"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Exit</span>
          </Link>
          <span className="truncate text-sm font-medium text-white">{title}</span>
          <span
            className={`hidden shrink-0 whitespace-nowrap font-mono text-[10px] sm:inline ${
              authUser ? "text-emerald-400" : "text-amber-400"
            }`}
          >
            ● {saveLabel}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {lab && (
            <div
              title={
                evaluation?.passed
                  ? "Challenge completed"
                  : remainingSeconds === 0
                    ? "Recommended challenge time elapsed"
                    : "Challenge countdown timer"
              }
              className={`inline-flex shrink-0 items-center gap-1.5 rounded border px-2 py-1 font-mono text-[11px] font-medium ${
                evaluation?.passed
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : remainingSeconds === 0
                    ? "border-red-500/50 bg-red-500/15 text-red-300"
                    : remainingSeconds <= 120
                      ? "border-amber-500/50 bg-amber-500/15 text-amber-300"
                      : "border-canvas-border bg-canvas text-slate-200"
              }`}
            >
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>
                {evaluation?.passed
                  ? `Done ${formatTimer(completedDurationSec ?? Math.max(1, totalChallengeSeconds - remainingSeconds))}`
                  : remainingSeconds === 0
                    ? "00:00"
                    : formatTimer(remainingSeconds)}
              </span>
            </div>
          )}

          {lab && lab.availableModes.length > 1 && (
            <div className="hidden items-center rounded border border-canvas-border bg-canvas p-0.5 sm:flex">
              {lab.availableModes.map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`whitespace-nowrap rounded px-2 py-0.5 font-mono text-[10px] uppercase transition-colors ${
                    mode === m ? "bg-blue-600 text-white" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {m === "break-fix" ? "Break & Fix" : m}
                </button>
              ))}
            </div>
          )}

          <button
            onClick={() => setInspectorOpen((v) => !v)}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded border px-2 py-1 text-xs sm:px-2.5 lg:hidden ${
              inspectorOpen
                ? "border-blue-500/60 bg-blue-500/20 text-blue-200"
                : "border-canvas-border text-slate-300 hover:bg-slate-800"
            }`}
          >
            <span>Inspector</span>
            {selectedResource && (
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            aria-label="Open playground guide and rules"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded border border-canvas-border px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 sm:px-2.5"
          >
            <BookOpen className="h-3.5 w-3.5 text-blue-400" />
            <span className="hidden sm:inline">Guide &amp; Rules</span>
            <span className="sm:hidden">Guide</span>
          </button>

          <button
            onClick={handleReset}
            aria-label="Reset lab"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded border border-canvas-border px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 sm:px-2.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          {lab && (
            <button
              onClick={handleValidate}
              disabled={validating}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded bg-blue-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-500 disabled:cursor-wait disabled:opacity-75 sm:px-3"
            >
              {validating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                  <span>Validating…</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 shrink-0" />
                  <span className="hidden sm:inline">Run validation</span>
                  <span className="sm:hidden">Validate</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Main 3-column workspace */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Left Sidebar */}
        <aside className="flex w-full shrink-0 flex-col border-b border-canvas-border bg-canvas-surface lg:w-72 lg:border-b-0 lg:border-r">
          <div className="flex border-b border-canvas-border text-[11px] font-medium">
            {lab && (
              <button
                onClick={() => setLeftTab("tasks")}
                className={`flex-1 py-2 ${
                  leftTab === "tasks" ? "border-b-2 border-blue-500 text-white" : "text-slate-400"
                }`}
              >
                Tasks ({lab.tasks.length})
              </button>
            )}
            <button
              onClick={() => setLeftTab("create")}
              className={`flex-1 py-2 ${
                leftTab === "create" ? "border-b-2 border-blue-500 text-white" : "text-slate-400"
              }`}
            >
              + Create
            </button>
            <button
              onClick={() => setLeftTab("resources")}
              className={`flex-1 py-2 ${
                leftTab === "resources" ? "border-b-2 border-blue-500 text-white" : "text-slate-400"
              }`}
            >
              Explorer ({Object.keys(state.resources).length})
            </button>
          </div>

          <div className="max-h-60 flex-1 overflow-y-auto p-3 lg:max-h-none">
            {leftTab === "tasks" && lab && (
              <div className="space-y-3">
                <p className="text-xs leading-relaxed text-slate-400">{lab.scenario}</p>
                {mode === "challenge" && (
                  <div className="rounded border border-amber-500/30 bg-amber-500/10 p-2 text-[11px] text-amber-200">
                    Challenge mode: step-by-step hints are hidden. Use the objectives below and validate your environment.
                  </div>
                )}
                <div className="space-y-2">
                  {lab.tasks.map((task) => {
                    const taskResult = evaluation?.tasks.find((t) => t.taskId === task.id);
                    return (
                      <div
                        key={task.id}
                        className={`rounded border p-2.5 text-xs ${
                          taskResult?.passed
                            ? "border-emerald-500/40 bg-emerald-500/10"
                            : taskResult && !taskResult.passed
                              ? "border-red-500/40 bg-red-500/10"
                              : "border-canvas-border bg-canvas"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-medium text-slate-100">{task.title}</span>
                          <span className="shrink-0 font-mono text-[10px] text-slate-400">
                            {task.points}pt
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400">{task.description}</p>
                        {mode !== "challenge" && (
                          <button
                            onClick={() =>
                              setHintsShown((p) => ({ ...p, [task.id]: !p[task.id] }))
                            }
                            className="mt-1.5 font-mono text-[10px] text-cyan-400 hover:underline"
                          >
                            {hintsShown[task.id] ? "Hide hint" : "Show hint"}
                          </button>
                        )}
                        {hintsShown[task.id] && mode !== "challenge" && (
                          <p className="mt-1 rounded bg-canvas-surface p-2 font-mono text-[10px] text-slate-300">
                            {task.hint}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {leftTab === "create" && (
              <form onSubmit={handleCreate} className="space-y-3 text-xs">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Resource type</label>
                  <select
                    value={createType}
                    onChange={(e) => {
                      const val = e.target.value as typeof createType;
                      setCreateType(val);
                      if (val === "vnet") {
                        setResName("production-vnet");
                        setResCidr("10.0.0.0/16");
                      } else if (val === "subnet") {
                        setResName("web-subnet");
                        setResCidr("10.0.1.0/24");
                      } else if (val === "nsg") {
                        setResName("web-nsg");
                      } else if (val === "vm") {
                        setResName("web-vm-01");
                      } else {
                        setResName("app-rg");
                      }
                    }}
                    className="w-full rounded border border-canvas-border bg-canvas px-2.5 py-1.5 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="vnet">Virtual Network (VNet)</option>
                    <option value="subnet">Subnet</option>
                    <option value="nsg">Network Security Group (NSG)</option>
                    <option value="vm">Virtual Machine (VM)</option>
                    <option value="rg">Resource Group</option>
                  </select>
                </div>

                {(createType === "vnet" || createType === "nsg") && (
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">Resource group</label>
                    <select
                      value={rgName}
                      onChange={(e) => setRgName(e.target.value)}
                      className="w-full rounded border border-canvas-border bg-canvas px-2.5 py-1.5 font-mono text-xs text-slate-100"
                    >
                      {rgList.map((rg) => (
                        <option key={rg.id} value={rg.name}>
                          {rg.name} ({rg.location})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {createType === "subnet" && (
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">Parent VNet</label>
                    <select
                      value={parentVnetId}
                      onChange={(e) => setParentVnetId(e.target.value)}
                      className="w-full rounded border border-canvas-border bg-canvas px-2.5 py-1.5 font-mono text-xs text-slate-100"
                    >
                      {vnets.length === 0 && <option value="">Create a VNet first</option>}
                      {vnets.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name} ({v.properties.addressPrefix})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {createType === "vm" && (
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">Target Subnet</label>
                    <select
                      value={targetSubnetId}
                      onChange={(e) => setTargetSubnetId(e.target.value)}
                      className="w-full rounded border border-canvas-border bg-canvas px-2.5 py-1.5 font-mono text-xs text-slate-100"
                    >
                      {subnets.length === 0 && <option value="">Create a Subnet first</option>}
                      {subnets.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.properties.addressPrefix})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Name</label>
                  <input
                    value={resName}
                    onChange={(e) => setResName(e.target.value)}
                    required
                    className="w-full rounded border border-canvas-border bg-canvas px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                {(createType === "vnet" || createType === "subnet") && (
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">
                      Address space (CIDR)
                    </label>
                    <input
                      value={resCidr}
                      onChange={(e) => setResCidr(e.target.value)}
                      placeholder="10.0.1.0/24"
                      required
                      className="w-full rounded border border-canvas-border bg-canvas px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create {createType.toUpperCase()}
                </button>
              </form>
            )}

            {leftTab === "resources" && (
              <div className="space-y-2 text-xs">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Virtual Networks ({vnets.length})
                </div>
                {vnets.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => handleSelect(v.id)}
                    className={`flex w-full items-center justify-between rounded border px-2.5 py-1.5 text-left font-mono text-[11px] ${
                      selectedId === v.id
                        ? "border-blue-500 bg-blue-500/15 text-white"
                        : "border-canvas-border bg-canvas text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Network className="h-3 w-3 text-blue-400" /> {v.name}
                    </span>
                    <span className="text-[10px] text-slate-500">{v.properties.addressPrefix}</span>
                  </button>
                ))}

                <div className="pt-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Subnets ({subnets.length})
                </div>
                {subnets.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleSelect(s.id)}
                    className={`flex w-full items-center justify-between rounded border px-2.5 py-1.5 text-left font-mono text-[11px] ${
                      selectedId === s.id
                        ? "border-cyan-500 bg-cyan-500/15 text-white"
                        : "border-canvas-border bg-canvas text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Layers className="h-3 w-3 text-cyan-400" /> {s.name}
                    </span>
                    <span className="text-[10px] text-slate-500">{s.properties.addressPrefix}</span>
                  </button>
                ))}

                <div className="pt-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Security Groups ({nsgs.length})
                </div>
                {nsgs.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => handleSelect(n.id)}
                    className={`flex w-full items-center justify-between rounded border px-2.5 py-1.5 text-left font-mono text-[11px] ${
                      selectedId === n.id
                        ? "border-amber-500 bg-amber-500/15 text-white"
                        : "border-canvas-border bg-canvas text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Shield className="h-3 w-3 text-amber-400" /> {n.name}
                    </span>
                    <span className="text-[10px] text-slate-500">{n.properties.rules.length}r</span>
                  </button>
                ))}

                <div className="pt-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Virtual Machines ({vms.length})
                </div>
                {vms.map((vm) => (
                  <button
                    key={vm.id}
                    onClick={() => handleSelect(vm.id)}
                    className={`flex w-full items-center justify-between rounded border px-2.5 py-1.5 text-left font-mono text-[11px] ${
                      selectedId === vm.id
                        ? "border-emerald-500 bg-emerald-500/15 text-white"
                        : "border-canvas-border bg-canvas text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Cpu className="h-3 w-3 text-emerald-400" /> {vm.name}
                    </span>
                    <span className="text-[10px] text-emerald-400">Run</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Center Canvas + Bottom Panel */}
        <div ref={centerColRef} className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {errorBanner && (
            <div className="flex items-center justify-between gap-3 border-b border-red-300 bg-red-50 px-4 py-2 text-xs font-medium text-red-800 dark:border-red-500/40 dark:bg-red-950/60 dark:text-red-200">
              <span className="inline-flex items-center gap-2">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-600 dark:text-red-400" />
                {errorBanner}
              </span>
              <button
                onClick={() => setErrorBanner(null)}
                className="shrink-0 font-mono text-[10px] font-semibold text-red-700 hover:underline dark:text-red-300"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-hidden">
            <TopologyCanvas state={state} selectedId={selectedId} onSelect={handleSelect} />
          </div>

          {/* Bottom Resizable Terminal / Activity / Validation / Mentor Panel */}
          <div
            className="relative flex shrink-0 flex-col border-t border-canvas-border bg-canvas-surface"
            style={{ height: terminalCollapsed ? 35 : terminalHeight }}
          >
            {/* Drag-to-resize handle */}
            <div
              role="separator"
              aria-orientation="horizontal"
              aria-label="Resize terminal panel"
              aria-valuemin={110}
              aria-valuenow={terminalCollapsed ? 0 : Math.round(terminalHeight)}
              tabIndex={0}
              onPointerDown={startTerminalResize}
              onDoubleClick={toggleTerminalMaximize}
              onKeyDown={handleTerminalResizeKey}
              title="Drag to resize · Double-click to expand/restore"
              className={`group absolute inset-x-0 -top-1.5 z-20 flex h-3 cursor-row-resize items-center justify-center focus:outline-none ${
                isResizingTerminal ? "opacity-100" : "opacity-0 hover:opacity-100 focus:opacity-100"
              }`}
            >
              <span className="h-1 w-16 rounded-full bg-blue-500/80 transition-all group-hover:w-24" />
            </div>

            <div className="flex shrink-0 items-center justify-between border-b border-canvas-border px-3">
              <div className="flex items-center gap-1 text-[11px] font-medium">
                <button
                  onClick={() => {
                    setBottomTab("cli");
                    setTerminalCollapsed(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 ${
                    bottomTab === "cli"
                      ? "border-b-2 border-blue-500 text-white"
                      : "text-slate-400"
                  }`}
                >
                  <Terminal className="h-3 w-3" /> Azure CLI
                </button>
                <button
                  onClick={() => {
                    setBottomTab("events");
                    setTerminalCollapsed(false);
                  }}
                  className={`px-2.5 py-1.5 ${
                    bottomTab === "events"
                      ? "border-b-2 border-blue-500 text-white"
                      : "text-slate-400"
                  }`}
                >
                  Activity ({state.events.length})
                </button>
                {lab && (
                  <button
                    onClick={() => {
                      setBottomTab("validation");
                      setTerminalCollapsed(false);
                    }}
                    className={`px-2.5 py-1.5 ${
                      bottomTab === "validation"
                        ? "border-b-2 border-blue-500 text-white"
                        : "text-slate-400"
                    }`}
                  >
                    Validation {evaluation ? `(${evaluation.percentage}%)` : ""}
                  </button>
                )}
                {lab && (
                  <button
                    onClick={() => {
                      setBottomTab("mentor");
                      setTerminalCollapsed(false);
                    }}
                    className={`px-2.5 py-1.5 ${
                      bottomTab === "mentor"
                        ? "border-b-2 border-cyan-400 text-cyan-200"
                        : "text-slate-400"
                    }`}
                  >
                    Mentor
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden font-mono text-[10px] text-slate-500 sm:inline">
                  Simulated · No real cloud calls
                </span>
                <button
                  type="button"
                  onClick={toggleTerminalMaximize}
                  title={terminalHeight >= 360 ? "Restore terminal height" : "Expand terminal"}
                  aria-label={terminalHeight >= 360 ? "Restore terminal height" : "Expand terminal"}
                  className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  {terminalHeight >= 360 && !terminalCollapsed ? (
                    <Minimize2 className="h-3 w-3" />
                  ) : (
                    <Maximize2 className="h-3 w-3" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setTerminalCollapsed((c) => !c)}
                  title={terminalCollapsed ? "Show terminal" : "Collapse terminal"}
                  aria-label={terminalCollapsed ? "Show terminal" : "Collapse terminal"}
                  className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  {terminalCollapsed ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            {!terminalCollapsed && (
            <div
              className="flex-1 overflow-y-auto p-3 font-mono text-[11px]"
              onClick={() => {
                if (bottomTab === "cli") cliInputRef.current?.focus();
              }}
            >
              {bottomTab === "cli" && (
                <div className="flex h-full flex-col">
                  <div className="flex-1 space-y-2 overflow-y-auto pb-2">
                    {state.cliHistory.length === 0 && (
                      <div className="text-slate-500">
                        Try: <span className="text-cyan-400">az group list</span> or{" "}
                        <span className="text-cyan-400">help</span>
                      </div>
                    )}
                    {state.cliHistory.map((entry) => (
                      <div key={entry.id}>
                        <div className="text-cyan-400">$ {entry.command}</div>
                        {entry.output && (
                          <pre
                            className={`mt-0.5 whitespace-pre-wrap break-all ${
                              entry.isError ? "text-red-400" : "text-slate-300"
                            }`}
                          >
                            {entry.output}
                          </pre>
                        )}
                      </div>
                    ))}
                    <div ref={cliEndRef} />
                  </div>
                  <form
                    onSubmit={(e) => {
                      setCliHistoryIndex(null);
                      handleRunCli(e);
                    }}
                    className="flex items-center gap-2 border-t border-canvas-border pt-2"
                  >
                    <span className="text-emerald-400">$</span>
                    <input
                      ref={cliInputRef}
                      value={cliInput}
                      onChange={(e) => setCliInput(e.target.value)}
                      onKeyDown={handleCliKeyDown}
                      placeholder='az network vnet list  (type "help" for commands, ↑/↓ history)'
                      className="w-full bg-transparent text-slate-100 placeholder:text-slate-600 focus:outline-none"
                    />
                  </form>
                </div>
              )}

              {bottomTab === "events" && (
                <div className="space-y-1.5">
                  {state.events.length === 0 ? (
                    <div className="text-slate-500">No simulation events recorded yet.</div>
                  ) : (
                    state.events.map((ev) => (
                      <div key={ev.id} className="flex items-start gap-2 text-[11px]">
                        <span className="shrink-0 text-slate-600">
                          {new Date(ev.timestamp).toLocaleTimeString()}
                        </span>
                        <span
                          className={`shrink-0 ${
                            ev.level === "success"
                              ? "text-emerald-400"
                              : ev.level === "warning"
                                ? "text-amber-400"
                                : ev.level === "error"
                                  ? "text-red-400"
                                  : "text-blue-400"
                          }`}
                        >
                          [{ev.operation}]
                        </span>
                        <span className="text-slate-300">{ev.message}</span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {bottomTab === "validation" && (
                <div className="space-y-2">
                  {validating ? (
                    <div className="flex items-center gap-2.5 rounded border border-blue-500/40 bg-blue-950/30 px-3 py-2.5 text-xs text-blue-200">
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-blue-400" />
                      <span>Validating your live topology against deterministic challenge rules…</span>
                    </div>
                  ) : !evaluation ? (
                    <div className="text-slate-400">
                      Click <span className="text-white">Run validation</span> to evaluate your live environment deterministically.
                    </div>
                  ) : (
                    <>
                      <div
                        className={`flex items-center justify-between rounded border px-3 py-2 ${
                          evaluation.passed
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                            : "border-amber-500/40 bg-amber-500/10 text-amber-200"
                        }`}
                      >
                        <span className="font-semibold">
                          {evaluation.passed ? "LAB PASSED" : "PARTIAL / INCOMPLETE"}
                        </span>
                        <span>
                          Score: {evaluation.score} / {evaluation.maxScore} ({evaluation.percentage}%)
                        </span>
                      </div>
                      {evaluation.tasks.map((t) => (
                        <div key={t.taskId} className="flex items-start gap-2">
                          {t.passed ? (
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          ) : (
                            <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
                          )}
                          <div>
                            <span className="text-slate-200">{t.title}</span>
                            <span className="ml-2 text-slate-500">
                              ({t.earnedPoints}/{t.points} pt)
                            </span>
                            <div className="text-[10px] text-slate-400">{t.explanation}</div>
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}

              {bottomTab === "mentor" && lab && (
                <div className="space-y-2.5 text-[11px]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-slate-400">Progressive hints:</span>
                    {([1, 2, 3] as const).map((lvl) => (
                      <button
                        key={lvl}
                        disabled={mentorLoading}
                        onClick={() => void handleMentorHint(lvl)}
                        className="rounded border border-cyan-500/40 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-50"
                      >
                        L{lvl}: {lvl === 1 ? "Concept" : lvl === 2 ? "Locate" : "Suggest Fix"}
                      </button>
                    ))}
                    <span className="ml-auto font-mono text-[10px] text-slate-500">
                      {mentorHint?.provider ?? "local-rule-based"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      value={mentorQuestion}
                      onChange={(e) => setMentorQuestion(e.target.value)}
                      placeholder="Optional question (e.g. why is my subnet overlapping?)"
                      className="w-full rounded border border-canvas-border bg-canvas px-2.5 py-1 text-slate-200 placeholder:text-slate-600 focus:border-cyan-500/60 focus:outline-none"
                    />
                    <button
                      disabled={mentorLoading}
                      onClick={() => void handleMentorHint(1)}
                      className="shrink-0 rounded bg-cyan-600 px-2.5 py-1 text-[10px] font-medium text-white hover:bg-cyan-500 disabled:opacity-50"
                    >
                      Ask
                    </button>
                  </div>
                  {mentorHint && (
                    <div className="rounded border border-cyan-500/30 bg-cyan-950/20 p-2.5">
                      <div className="flex items-center justify-between gap-2 font-semibold text-cyan-200">
                        <span>{mentorHint.title}</span>
                        {mentorHint.focusResource && (
                          <span className="rounded border border-cyan-500/30 px-1.5 py-0.5 font-mono text-[9px]">
                            {mentorHint.focusResource}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 leading-relaxed text-slate-300">{mentorHint.message}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
            )}
          </div>
        </div>

        {/* Right Inspector */}
        <aside
          className={`${
            inspectorOpen
              ? "fixed inset-y-12 right-0 z-40 flex w-80 max-w-[90vw] shadow-2xl"
              : "hidden"
          } shrink-0 flex-col overflow-y-auto border-l border-canvas-border bg-canvas-surface p-4 lg:static lg:flex lg:w-80 lg:shadow-none`}
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Inspector
            </span>
            <div className="flex items-center gap-1.5">
              {selectedResource && (
                <button
                  onClick={handleDeleteSelected}
                  className="inline-flex items-center gap-1 rounded border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[10px] text-red-300 hover:bg-red-500/20"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              )}
              <button
                onClick={() => setInspectorOpen(false)}
                className="rounded border border-canvas-border px-1.5 py-0.5 text-[10px] text-slate-400 hover:text-white lg:hidden"
              >
                Close
              </button>
            </div>
          </div>

          {!selectedResource ? (
            <PlaygroundQuickGuide onOpenFullGuide={() => setGuideOpen(true)} />
          ) : (
            <div className="space-y-4 text-xs">
              <div className="rounded border border-canvas-border bg-canvas p-3">
                <div className="font-mono text-sm font-semibold text-white">
                  {selectedResource.name}
                </div>
                <div className="mt-1 font-mono text-[10px] text-slate-400">
                  {selectedResource.type}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-canvas-border pt-2 font-mono text-[10px]">
                  <div>
                    <div className="text-slate-500">Group</div>
                    <div className="text-slate-200">{selectedResource.resourceGroup}</div>
                  </div>
                  <div>
                    <div className="text-slate-500">State</div>
                    <div className="text-emerald-400">{selectedResource.state}</div>
                  </div>
                </div>
              </div>

              {selectedResource.type === "Microsoft.Network/virtualNetworks" && (() => {
                const vnetSubs = subnets.filter((s) => s.properties.vnetId === selectedResource.id);
                const util = calculateVNetUtilization(
                  selectedResource.properties.addressPrefix,
                  vnetSubs.map((s) => s.properties.addressPrefix)
                );
                return (
                  <div className="space-y-2 rounded border border-canvas-border bg-canvas p-3 font-mono text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Address space</span>
                      <span className="text-cyan-300">{selectedResource.properties.addressPrefix}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Total IPs</span>
                      <span>{util.totalAddresses.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Allocated</span>
                      <span>{util.allocatedAddresses.toLocaleString()} ({util.utilizationPercent}%)</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded bg-slate-800">
                      <div
                        className="h-full bg-blue-500"
                        style={{ width: `${Math.max(2, Math.min(100, util.utilizationPercent))}%` }}
                      />
                    </div>
                  </div>
                );
              })()}

              {selectedResource.type === "Microsoft.Network/virtualNetworks/subnets" && (() => {
                const parsed = parseCidr(selectedResource.properties.addressPrefix);
                return (
                  <div className="space-y-3 rounded border border-canvas-border bg-canvas p-3 text-[11px]">
                    <div className="space-y-1 font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-400">CIDR</span>
                        <span className="text-cyan-300">{selectedResource.properties.addressPrefix}</span>
                      </div>
                      {parsed.ok && (
                        <>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Usable IPs</span>
                            <span>{parsed.value.usableAzureAddresses}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Range</span>
                            <span className="text-[10px]">
                              {parsed.value.networkAddress}–{parsed.value.broadcastAddress}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                    <div className="border-t border-canvas-border pt-2">
                      <label className="mb-1 block text-[10px] uppercase text-slate-500">
                        Associated NSG
                      </label>
                      <select
                        value={selectedResource.properties.nsgId ?? ""}
                        onChange={(e) => {
                          if (!e.target.value) return;
                          const res = associateNsgWithSubnet(state, {
                            subnetId: selectedResource.id,
                            nsgId: e.target.value
                          });
                          if (res.ok) setState(res.state);
                        }}
                        className="w-full rounded border border-canvas-border bg-canvas-surface px-2 py-1 font-mono text-[11px] text-slate-200"
                      >
                        <option value="">None</option>
                        {nsgs.map((n) => (
                          <option key={n.id} value={n.id}>
                            {n.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })()}

              {selectedResource.type === "Microsoft.Network/networkSecurityGroups" && (
                <>
                  {/* Existing rules */}
                  <div className="space-y-1.5">
                    <div className="font-mono text-[10px] uppercase text-slate-500">
                      Security Rules ({selectedResource.properties.rules.length})
                    </div>
                    {selectedResource.properties.rules.length === 0 ? (
                      <div className="rounded border border-dashed border-canvas-border p-2.5 text-[11px] text-slate-500">
                        No custom rules. Default DenyAllInBound applies to external traffic.
                      </div>
                    ) : (
                      selectedResource.properties.rules.map((r) => {
                        const isEditing = editingRuleId === r.id;
                        return (
                        <div
                          key={r.id}
                          className={`flex items-center justify-between rounded border px-2.5 py-2 font-mono text-[10px] ${
                            isEditing
                              ? "border-amber-500/60 bg-amber-950/20"
                              : "border-canvas-border bg-canvas"
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-slate-400">P{r.priority}</span>
                              <span className="font-medium text-slate-100">{r.name}</span>
                            </div>
                            <div className="text-slate-400">
                              {r.direction} ·{" "}
                              <span className={r.access === "Allow" ? "text-emerald-400" : "text-red-400"}>
                                {r.access}
                              </span>{" "}
                              · {r.protocol}/{r.destinationPortRange}
                            </div>
                          </div>
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingRuleId(r.id);
                                setRuleName(r.name);
                                setRulePriority(r.priority);
                                setRulePort(r.destinationPortRange);
                                setRuleDirection(r.direction);
                                setRuleAccess(r.access);
                                setRuleProtocol(r.protocol);
                                setErrorBanner(null);
                              }}
                              className={`p-1 ${
                                isEditing ? "text-amber-400" : "text-slate-500 hover:text-amber-300"
                              }`}
                              title={`Edit rule ${r.name}`}
                              aria-label={`Edit rule ${r.name}`}
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const res = deleteNsgRule(state, {
                                  nsgId: selectedResource.id,
                                  ruleId: r.id
                                });
                                if (res.ok) {
                                  setState(res.state);
                                  if (editingRuleId === r.id) setEditingRuleId(null);
                                }
                              }}
                              className="p-1 text-slate-500 hover:text-red-400"
                              title={`Delete rule ${r.name}`}
                              aria-label={`Delete rule ${r.name}`}
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                        );
                      })
                    )}
                  </div>

                  {/* Add / Edit rule form */}
                  <form
                    onSubmit={handleAddRule}
                    className={`space-y-2 rounded border p-3 ${
                      editingRuleId
                        ? "border-amber-500/60 bg-amber-950/15"
                        : "border-canvas-border bg-canvas"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-mono text-[10px] uppercase text-slate-400">
                        {editingRuleId ? "Edit Security Rule" : "Add Security Rule"}
                      </div>
                      {editingRuleId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRuleId(null);
                            setRuleName("allow-https");
                            setRulePriority(100);
                            setRulePort("443");
                            setRuleDirection("Inbound");
                            setRuleAccess("Allow");
                            setRuleProtocol("TCP");
                          }}
                          className="font-mono text-[10px] text-slate-400 hover:text-white"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                    <input
                      value={ruleName}
                      onChange={(e) => setRuleName(e.target.value)}
                      placeholder="rule-name"
                      required
                      className="w-full rounded border border-canvas-border bg-canvas-surface px-2 py-1 font-mono text-[11px]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={100}
                        max={4096}
                        value={rulePriority}
                        onChange={(e) => setRulePriority(Number(e.target.value))}
                        placeholder="Priority"
                        className="rounded border border-canvas-border bg-canvas-surface px-2 py-1 font-mono text-[11px]"
                      />
                      <input
                        value={rulePort}
                        onChange={(e) => setRulePort(e.target.value)}
                        placeholder="Port (443)"
                        className="rounded border border-canvas-border bg-canvas-surface px-2 py-1 font-mono text-[11px]"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <select
                        value={ruleDirection}
                        onChange={(e) => setRuleDirection(e.target.value as NsgDirection)}
                        className="rounded border border-canvas-border bg-canvas-surface px-1 py-1 font-mono text-[10px]"
                      >
                        <option value="Inbound">In</option>
                        <option value="Outbound">Out</option>
                      </select>
                      <select
                        value={ruleAccess}
                        onChange={(e) => setRuleAccess(e.target.value as NsgAccess)}
                        className="rounded border border-canvas-border bg-canvas-surface px-1 py-1 font-mono text-[10px]"
                      >
                        <option value="Allow">Allow</option>
                        <option value="Deny">Deny</option>
                      </select>
                      <select
                        value={ruleProtocol}
                        onChange={(e) => setRuleProtocol(e.target.value as NsgProtocol)}
                        className="rounded border border-canvas-border bg-canvas-surface px-1 py-1 font-mono text-[10px]"
                      >
                        <option value="TCP">TCP</option>
                        <option value="UDP">UDP</option>
                        <option value="ICMP">ICMP</option>
                        <option value="*">Any</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded bg-amber-600 px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-amber-500"
                    >
                      {editingRuleId ? "Save rule changes" : "Add rule"}
                    </button>
                  </form>

                  {/* Traffic tester */}
                  <div className="space-y-2 rounded border border-canvas-border bg-canvas p-3">
                    <div className="font-mono text-[10px] uppercase text-slate-400">
                      Test Inbound Traffic
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        value={testSrcIp}
                        onChange={(e) => setTestSrcIp(e.target.value)}
                        className="col-span-2 rounded border border-canvas-border bg-canvas-surface px-2 py-1 font-mono text-[10px]"
                        placeholder="Source IP"
                      />
                      <input
                        value={testPort}
                        onChange={(e) => setTestPort(e.target.value)}
                        className="rounded border border-canvas-border bg-canvas-surface px-2 py-1 font-mono text-[10px]"
                        placeholder="Port"
                      />
                    </div>
                    <button
                      onClick={() =>
                        setTrafficResult(
                          evaluateNsgTraffic(selectedResource.properties.rules, {
                            direction: "Inbound",
                            protocol: "TCP",
                            sourceIp: testSrcIp,
                            destinationIp: "10.0.1.4",
                            destinationPort: Number(testPort) || 443
                          })
                        )
                      }
                      className="w-full rounded border border-canvas-border bg-canvas-surface px-2.5 py-1.5 font-mono text-[11px] text-cyan-300 hover:border-cyan-500/50"
                    >
                      Evaluate packet
                    </button>
                    {trafficResult && (
                      <div
                        className={`rounded border p-2 font-mono text-[10px] ${
                          trafficResult.allowed
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                            : "border-red-500/40 bg-red-500/10 text-red-300"
                        }`}
                      >
                        <div className="font-semibold">
                          {trafficResult.allowed ? "ALLOWED" : "DENIED"} · {trafficResult.matchedRule}
                        </div>
                        <div className="mt-0.5 text-slate-300">{trafficResult.reason}</div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </aside>
      </div>

      <PlaygroundGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        onRunCliCommand={(cmd) => {
          const { state: next } = executeCliCommand(state, cmd);
          setState(next);
        }}
      />

      {passModalOpen && lab && evaluation?.passed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Challenge Passed"
          onClick={() => setPassModalOpen(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-xl border border-emerald-500/40 bg-bg-elevated text-fg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative border-b border-border bg-emerald-500/10 px-6 py-5">
              <button
                type="button"
                onClick={() => setPassModalOpen(false)}
                aria-label="Close modal"
                className="absolute right-4 top-4 rounded-md p-1 text-fg-muted hover:bg-bg-subtle hover:text-fg"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/20 text-success">
                  <Trophy className="h-5 w-5" />
                </div>
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-success">
                    All checks passed
                  </span>
                  <h2 className="text-lg font-semibold text-fg">
                    {exitHref === "/labs" ? "Lab Completed!" : "Challenge Passed!"}
                  </h2>
                </div>
              </div>
              <p className="mt-2.5 text-xs text-fg-muted">{lab.title}</p>
            </div>

            <div className="space-y-4 px-6 py-5">
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-lg border border-border bg-bg p-2.5">
                  <div className="font-mono text-[10px] uppercase text-fg-subtle">Score</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-success">
                    {evaluation.score}/{evaluation.maxScore}
                  </div>
                </div>
                <div className="rounded-lg border border-border bg-bg p-2.5">
                  <div className="font-mono text-[10px] uppercase text-fg-subtle">Time</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-fg">
                    {formatTimer(completedDurationSec ?? 1)}
                  </div>
                </div>
                <div className="rounded-lg border border-border bg-bg p-2.5">
                  <div className="font-mono text-[10px] uppercase text-fg-subtle">Mode</div>
                  <div className="mt-0.5 font-mono text-xs font-semibold uppercase text-fg">
                    {mode === "break-fix" ? "Break & Fix" : mode}
                  </div>
                </div>
              </div>

              {lab.skills.length > 0 && (
                <div>
                  <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-fg-subtle">
                    Skills Unlocked on Your Profile
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {lab.skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] text-success"
                      >
                        <CheckCircle2 className="h-3 w-3" /> {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                <Link
                  href="/profile"
                  className="inline-flex flex-1 items-center justify-center rounded-md bg-accent px-3.5 py-2 text-xs font-medium text-white hover:bg-accent-hover"
                >
                  View Profile &amp; Skills
                </Link>
                <Link
                  href={exitHref}
                  className="inline-flex flex-1 items-center justify-center rounded-md border border-border-strong bg-bg px-3.5 py-2 text-xs font-medium text-fg hover:bg-bg-subtle"
                >
                  {exitHref === "/labs" ? "All Labs" : "All Challenges"}
                </Link>
              </div>

              <button
                type="button"
                onClick={() => setPassModalOpen(false)}
                className="w-full text-center text-xs text-fg-muted hover:text-fg"
              >
                Keep inspecting topology
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
