"use client";

import { useState } from "react";
import { CheckCircle2, Lock, ShieldAlert, XCircle } from "lucide-react";

export function VNetHeroDemo() {
  const [allowHttps, setAllowHttps] = useState(true);
  const [blockSsh, setBlockSsh] = useState(true);
  const [showDb, setShowDb] = useState(true);

  const allocatedPct = showDb ? 0.78 : 0.39;
  const allocatedIps = showDb ? 512 : 256;

  return (
    <div className="sf-canvas-theme overflow-hidden rounded-2xl border border-canvas-border bg-canvas text-slate-200 shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:shadow-none">
      {/* Workbench title bar */}
      <div className="flex h-11 items-center justify-between border-b border-canvas-border bg-canvas-surface px-4">
        <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
          <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
          <span className="font-medium text-white">production-vnet</span>
          <span className="text-slate-600">·</span>
          <span className="tabular-nums text-blue-400">10.0.0.0/16</span>
        </div>
        <span className="font-mono text-xs text-slate-400">centralindia</span>
      </div>

      {/* Interactive topology canvas */}
      <div className="p-5">
        <div className="rounded-xl border border-dashed border-blue-500/45 bg-blue-950/15 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <span className="text-blue-400">VNet boundary · 65,536 IPs</span>
            <span className="tabular-nums text-slate-400">
              {allocatedIps} used ({allocatedPct.toFixed(2)}%)
            </span>
          </div>

          {/* Allocation bar */}
          <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-800/80 dark:bg-slate-800">
            <div
              className="h-full w-full origin-left rounded-full bg-blue-500 transition-transform duration-200"
              style={{ transform: `scaleX(${showDb ? 0.16 : 0.08})` }}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {/* Web subnet */}
            <div className="rounded-lg border border-canvas-border bg-canvas-surface p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-white">web-subnet</span>
                <span className="rounded-md border border-canvas-border bg-canvas px-2 py-0.5 font-mono text-xs tabular-nums text-slate-300">
                  10.0.1.0/24
                </span>
              </div>
              <p className="mt-1.5 font-mono text-xs tabular-nums text-slate-400">
                251 usable host IPs
              </p>

              <div className="mt-4 space-y-2 border-t border-canvas-border pt-3 font-mono text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="tabular-nums text-slate-400">TCP 443</span>
                  <span
                    className={`inline-flex items-center gap-1.5 font-medium ${
                      allowHttps ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {allowHttps ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} /> Allow
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" strokeWidth={1.5} /> Deny
                      </>
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="tabular-nums text-slate-400">TCP 22</span>
                  <span
                    className={`inline-flex items-center gap-1.5 font-medium ${
                      blockSsh ? "text-red-400" : "text-amber-400"
                    }`}
                  >
                    {blockSsh ? (
                      <>
                        <Lock className="h-4 w-4" strokeWidth={1.5} /> Deny
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="h-4 w-4" strokeWidth={1.5} /> Exposed
                      </>
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* DB subnet */}
            {showDb ? (
              <div className="flex flex-col justify-between rounded-lg border border-canvas-border bg-canvas-surface p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-white">db-subnet</span>
                    <span className="rounded-md border border-canvas-border bg-canvas px-2 py-0.5 font-mono text-xs tabular-nums text-slate-300">
                      10.0.2.0/24
                    </span>
                  </div>
                  <p className="mt-1.5 font-mono text-xs tabular-nums text-slate-400">
                    251 usable host IPs
                  </p>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-canvas-border pt-3 font-mono text-xs">
                  <div className="text-slate-400">Private tier · no public ingress</div>
                  <div className="text-emerald-400">No CIDR overlap</div>
                </div>
              </div>
            ) : (
              <div className="flex min-h-[144px] flex-col items-center justify-center rounded-lg border border-dashed border-canvas-border p-4 text-center font-mono text-xs text-slate-400">
                <span>Unallocated address space</span>
                <span className="mt-1 tabular-nums text-slate-500">
                  10.0.2.0 – 10.0.255.255
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Live NSG rule controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-canvas-border pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAllowHttps((v) => !v)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 font-mono text-xs transition-colors duration-150 active:scale-[0.98] ${
                allowHttps
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "border-red-500/40 bg-red-500/10 text-red-300"
              }`}
            >
              <span className="opacity-75">P100</span>
              <span>HTTPS {allowHttps ? "Allow" : "Deny"}</span>
            </button>
            <button
              type="button"
              onClick={() => setBlockSsh((v) => !v)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 font-mono text-xs transition-colors duration-150 active:scale-[0.98] ${
                blockSsh
                  ? "border-canvas-border bg-canvas-surface text-slate-200 hover:border-slate-500"
                  : "border-amber-500/40 bg-amber-500/10 text-amber-300"
              }`}
            >
              <span className="opacity-75">P200</span>
              <span>SSH {blockSsh ? "Deny" : "Allow"}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowDb((v) => !v)}
              className="inline-flex h-8 items-center rounded-lg border border-canvas-border bg-canvas-surface px-3 font-mono text-xs text-slate-300 transition-colors duration-150 hover:border-slate-500 active:scale-[0.98]"
            >
              {showDb ? "Remove db-subnet" : "Add db-subnet"}
            </button>
          </div>
          <span className="font-mono text-xs text-slate-500">Live NSG evaluation</span>
        </div>
      </div>
    </div>
  );
}
