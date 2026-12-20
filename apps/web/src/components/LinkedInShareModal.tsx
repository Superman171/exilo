"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy, Download, ExternalLink, Share2, X } from "lucide-react";
import { loadActivity } from "@/lib/storage";

export interface LinkedInShareItem {
  id: string;
  badge: string;
  title: string;
  summary: string;
  highlights: string[];
  courseCode?: string;
}

interface LinkedInShareModalProps {
  open: boolean;
  onClose: () => void;
  item: LinkedInShareItem;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawShareCard(
  canvas: HTMLCanvasElement,
  item: LinkedInShareItem,
  learnerName: string,
  linkedInHandle: string
) {
  const W = 1200;
  const H = 627;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Deep crisp engineering background
  ctx.fillStyle = "#0b0f17";
  ctx.fillRect(0, 0, W, H);

  // Subtle grid lines
  ctx.strokeStyle = "#172033";
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Outer frame
  ctx.strokeStyle = "#26334d";
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, W - 80, H - 80);

  // Accent bar
  ctx.fillStyle = "#2563eb";
  ctx.fillRect(40, 40, W - 80, 6);

  // Brand top-left
  ctx.fillStyle = "#60a5fa";
  ctx.font = "600 22px ui-monospace, SFMono-Regular, monospace";
  ctx.fillText("EXILO  ·  EXPERIENCE THE POSSIBLE.", 82, 108);

  // Course / Module badge
  ctx.fillStyle = "#172554";
  ctx.fillRect(82, 142, Math.min(340, ctx.measureText(item.badge).width + 44), 40);
  ctx.strokeStyle = "#3b82f6";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(82, 142, Math.min(340, ctx.measureText(item.badge).width + 44), 40);
  ctx.fillStyle = "#bfdbfe";
  ctx.font = "600 18px ui-monospace, SFMono-Regular, monospace";
  ctx.fillText(item.badge, 104, 168);

  // Title
  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 44px Inter, system-ui, sans-serif";
  const titleLines = wrapCanvasText(ctx, item.title, W - 180, 2);
  let y = 242;
  for (const line of titleLines) {
    ctx.fillText(line, 82, y);
    y += 54;
  }

  // Summary
  ctx.fillStyle = "#94a3b8";
  ctx.font = "400 22px Inter, system-ui, sans-serif";
  const summaryLines = wrapCanvasText(ctx, item.summary, W - 180, 2);
  y += 12;
  for (const line of summaryLines) {
    ctx.fillText(line, 82, y);
    y += 32;
  }

  // Highlights pills
  y += 26;
  let px = 82;
  ctx.font = "500 17px ui-monospace, SFMono-Regular, monospace";
  for (const raw of item.highlights.slice(0, 4)) {
    const label = raw.length > 34 ? `${raw.slice(0, 31)}…` : raw;
    const pw = ctx.measureText(label).width + 28;
    if (px + pw > W - 82) {
      px = 82;
      y += 46;
    }
    ctx.fillStyle = "#111827";
    ctx.fillRect(px, y - 24, pw, 36);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    ctx.strokeRect(px, y - 24, pw, 36);
    ctx.fillStyle = "#22d3ee";
    ctx.fillText(label, px + 14, y);
    px += pw + 12;
  }

  // Footer divider
  ctx.strokeStyle = "#1e293b";
  ctx.beginPath();
  ctx.moveTo(82, H - 122);
  ctx.lineTo(W - 82, H - 122);
  ctx.stroke();

  // Learner attribution
  ctx.fillStyle = "#f1f5f9";
  ctx.font = "600 22px Inter, system-ui, sans-serif";
  ctx.fillText(learnerName, 82, H - 82);

  if (linkedInHandle) {
    ctx.fillStyle = "#60a5fa";
    ctx.font = "400 16px ui-monospace, SFMono-Regular, monospace";
    ctx.fillText(linkedInHandle, 82, H - 56);
  }

  // Honest simulation note
  ctx.fillStyle = "#64748b";
  ctx.font = "400 15px Inter, system-ui, sans-serif";
  const disclaimer = "Simulated practical lab milestone (not official Microsoft certification)";
  const dw = ctx.measureText(disclaimer).width;
  ctx.fillText(disclaimer, W - 82 - dw, H - 72);
}

export function LinkedInShareModal({ open, onClose, item }: LinkedInShareModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [caption, setCaption] = useState("");
  const [linkedInUrl, setLinkedInUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const act = loadActivity();
    const learnerName = act.profile.displayName || "Learner";
    const li = act.profile.linkedInUrl?.trim() ?? "";
    setLinkedInUrl(li);

    const bullets = item.highlights.slice(0, 4).map((h) => `• ${h}`).join("\n");
    const defaultCaption = [
      `Just completed ${item.badge}: ${item.title} on EXILO!`,
      "",
      item.summary,
      "",
      "Key concepts practised:",
      bullets,
      "",
      "Experience the possible. (Interactive browser-based simulation — building hands-on cloud engineering skills.)",
      "",
      "#Azure #AZ104 #CloudEngineering #EXILO"
    ].join("\n");
    setCaption(defaultCaption);

    if (canvasRef.current) {
      drawShareCard(canvasRef.current, item, learnerName, li.replace(/^https?:\/\/(www\.)?/, ""));
    }
  }, [open, item]);

  if (!open) return null;

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `exilo-${item.id}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(caption);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be blocked in restricted contexts
    }
  };

  const linkedInComposeUrl = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(caption)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Share to LinkedIn"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-border bg-bg-elevated p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div>
            <h2 className="text-base font-semibold text-fg">Share to LinkedIn</h2>
            <p className="text-xs text-fg-muted">
              Download your 1200×627 visual card and post your module summary directly on LinkedIn.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="rounded p-1 text-fg-muted hover:bg-bg-subtle hover:text-fg"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 overflow-hidden rounded-md border border-border bg-slate-950">
          <canvas ref={canvasRef} className="block h-auto w-full" />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          {linkedInUrl ? (
            <span className="text-fg-muted">
              Linked profile:{" "}
              <a
                href={linkedInUrl}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-accent hover:underline"
              >
                {linkedInUrl.replace(/^https?:\/\/(www\.)?/, "")}
              </a>
            </span>
          ) : (
            <span className="text-fg-muted">
              No LinkedIn profile attached yet.{" "}
              <Link href="/settings" onClick={onClose} className="font-medium text-accent hover:underline">
                Attach in Settings
              </Link>
            </span>
          )}
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-bg px-3 py-1.5 font-medium text-fg hover:border-border-strong hover:bg-bg-subtle"
          >
            <Download className="h-3.5 w-3.5" />
            Download visual (PNG)
          </button>
        </div>

        <div className="mt-4">
          <label className="mb-1.5 block text-xs font-medium text-fg" htmlFor="li-caption">
            Post summary (editable)
          </label>
          <textarea
            id="li-caption"
            rows={7}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="w-full resize-y rounded-md border border-border bg-bg px-3 py-2 text-xs leading-relaxed text-fg focus:border-accent focus:outline-none"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-bg px-3 py-1.5 text-xs font-medium text-fg hover:border-border-strong hover:bg-bg-subtle"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied text" : "Copy post text"}
          </button>
          <a
            href={linkedInComposeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0a66c2] px-3.5 py-1.5 text-xs font-medium text-white hover:opacity-90"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Share on LinkedIn
          </a>
        </div>
      </div>
    </div>
  );
}

export function LinkedInShareButton({
  item,
  label = "Share to LinkedIn",
  compact = false
}: {
  item: LinkedInShareItem;
  label?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#0a66c2]/35 bg-[#0a66c2]/10 font-medium text-[#0a66c2] transition-colors hover:bg-[#0a66c2]/20 dark:border-[#3b82f6]/40 dark:bg-[#0a66c2]/20 dark:text-blue-300 ${
          compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs"
        }`}
      >
        <Share2 className="h-3.5 w-3.5" />
        {label}
      </button>
      <LinkedInShareModal open={open} onClose={() => setOpen(false)} item={item} />
    </>
  );
}
