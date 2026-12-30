"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Check, Copy, Download, ExternalLink, Share2 } from "lucide-react";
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

  ctx.fillStyle = "#111317";
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "#1b202b";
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

  ctx.strokeStyle = "#26334d";
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, W - 80, H - 80);

  ctx.fillStyle = "#2563eb";
  ctx.fillRect(40, 40, W - 80, 6);

  ctx.fillStyle = "#60a5fa";
  ctx.font = '500 22px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace';
  ctx.fillText("EXILO  ·  AZURE INFRASTRUCTURE LABS", 82, 108);

  ctx.font = '500 18px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace';
  const badgeWidth = Math.min(420, ctx.measureText(item.badge).width + 44);
  ctx.fillStyle = "#172554";
  ctx.fillRect(82, 142, badgeWidth, 40);
  ctx.strokeStyle = "#3b82f6";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(82, 142, badgeWidth, 40);
  ctx.fillStyle = "#bfdbfe";
  ctx.fillText(item.badge, 104, 168);

  ctx.fillStyle = "#eef0f5";
  ctx.font = '500 44px "IBM Plex Sans", system-ui, sans-serif';
  const titleLines = wrapCanvasText(ctx, item.title, W - 180, 2);
  let y = 242;
  for (const line of titleLines) {
    ctx.fillText(line, 82, y);
    y += 54;
  }

  ctx.fillStyle = "#a3a9b8";
  ctx.font = '400 22px "IBM Plex Sans", system-ui, sans-serif';
  const summaryLines = wrapCanvasText(ctx, item.summary, W - 180, 2);
  y += 12;
  for (const line of summaryLines) {
    ctx.fillText(line, 82, y);
    y += 32;
  }

  y += 26;
  let px = 82;
  ctx.font = '500 17px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace';
  for (const raw of item.highlights.slice(0, 4)) {
    const label = raw.length > 34 ? `${raw.slice(0, 31)}…` : raw;
    const pw = ctx.measureText(label).width + 28;
    if (px + pw > W - 82) {
      px = 82;
      y += 46;
    }
    ctx.fillStyle = "#171a20";
    ctx.fillRect(px, y - 24, pw, 36);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    ctx.strokeRect(px, y - 24, pw, 36);
    ctx.fillStyle = "#93c5fd";
    ctx.fillText(label, px + 14, y);
    px += pw + 12;
  }

  ctx.strokeStyle = "#20242c";
  ctx.beginPath();
  ctx.moveTo(82, H - 122);
  ctx.lineTo(W - 82, H - 122);
  ctx.stroke();

  ctx.fillStyle = "#eef0f5";
  ctx.font = '500 22px "IBM Plex Sans", system-ui, sans-serif';
  ctx.fillText(learnerName, 82, H - 82);

  if (linkedInHandle) {
    ctx.fillStyle = "#60a5fa";
    ctx.font = '400 16px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(linkedInHandle, 82, H - 56);
  }

  ctx.fillStyle = "#7e8699";
  ctx.font = '400 15px "IBM Plex Sans", system-ui, sans-serif';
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
      `Completed ${item.badge}: ${item.title} on EXILO.`,
      "",
      item.summary,
      "",
      "Key concepts practised:",
      bullets,
      "",
      "Interactive browser-based Azure networking simulation with deterministic validation.",
      "",
      "#Azure #AZ104 #CloudEngineering #EXILO"
    ].join("\n");
    setCaption(defaultCaption);

    const frameId = window.requestAnimationFrame(() => {
      if (canvasRef.current) {
        drawShareCard(canvasRef.current, item, learnerName, li.replace(/^https?:\/\/(www\.)?/, ""));
      }
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [open, item]);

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
    <Dialog
      isOpen={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      width={680}
      maxHeight="88dvh"
    >
      <Layout
        header={
          <DialogHeader
            title="Share to LinkedIn"
            subtitle="Download the 1200×627 card and post your module summary"
            onOpenChange={(nextOpen) => {
              if (!nextOpen) onClose();
            }}
            hasDivider
          />
        }
        content={
          <LayoutContent>
            <div className="space-y-4">
              <div className="overflow-hidden rounded-lg border border-border bg-canvas">
                <canvas ref={canvasRef} className="block h-auto w-full" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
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
                    No LinkedIn profile attached.{" "}
                    <Link
                      href="/settings"
                      onClick={onClose}
                      className="font-medium text-accent hover:underline"
                    >
                      Attach in Settings
                    </Link>
                  </span>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  label="Download visual (PNG)"
                  icon={<Download className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />}
                  onClick={handleDownloadPng}
                />
              </div>

              <TextArea
                label="Post summary"
                rows={7}
                value={caption}
                onChange={(val) => setCaption(val)}
                width="100%"
              />
            </div>
          </LayoutContent>
        }
        footer={
          <LayoutFooter hasDivider>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                variant="secondary"
                size="sm"
                label={copied ? "Copied text" : "Copy post text"}
                icon={
                  copied ? (
                    <Check className="h-4 w-4 text-success" strokeWidth={1.5} />
                  ) : (
                    <Copy className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
                  )
                }
                onClick={() => void handleCopy()}
              />
              <Button
                variant="primary"
                size="sm"
                href={linkedInComposeUrl}
                target="_blank"
                rel="noopener noreferrer"
                label="Share on LinkedIn"
                icon={<ExternalLink className="h-4 w-4" strokeWidth={1.5} />}
              />
            </div>
          </LayoutFooter>
        }
      />
    </Dialog>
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
      <Button
        variant="secondary"
        size={compact ? "sm" : "sm"}
        label={label}
        icon={<Share2 className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />}
        onClick={() => setOpen(true)}
      />
      <LinkedInShareModal open={open} onClose={() => setOpen(false)} item={item} />
    </>
  );
}
