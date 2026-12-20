"use client";

import { useState } from "react";
import { CheckCircle2, Lock, Shield, XCircle } from "lucide-react";

export function VNetHeroDemo() {
  const [allowHttps, setAllowHttps] = useState(true);
  const [blockSsh, setBlockSsh] = useState(true);
  const [showDb, setShowDb] = useState(true);

  return (
    <div className="sf-canvas-theme overflow-hidden rounded-lg border border-canvas-border bg-canvas text-slate-200">
      {/* Top workspace chrome */}
      <div className="flex items-center justify-between border-b border-canvas-border bg-canvas-surface px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span>production-vnet</span>
          <span className="text-slate-600">·</span>
          <span className="text-cyan-400">10.0.0.0/16</span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500">
          <span>centralindia</span>
        </div>
      </div>

      {/* Interactive topology canvas */}
      <div className="p-5">
        <div className="rounded-md border border-dashed border-blue-500/50 bg-blue-950/15 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-blue-400">
              VNet Boundary · 65,536 IPs
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              {showDb ? "0.78% allocated" : "0.39% allocated"}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {/* Web subnet */}
            <div className="rounded-md border border-cyan-500/40 bg-canvas-surface p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-white">web-subnet</span>
                <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                  10.0.1.0/24
                </span>
              </div>
              <p className="mt-1 font-mono text-[11px] text-slate-400">251 usable host IPs</p>

              <div className="mt-3 flex flex-col gap-1.5 border-t border-canvas-border pt-2.5 text-[11px] font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">TCP 443 (HTTPS)</span>
                  <span
                    className={`inline-flex items-center gap-1 ${
                      allowHttps ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {allowHttps ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" /> ALLOW
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3 w-3" /> DENY
                      </>
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">TCP 22 (SSH)</span>
                  <span
                    className={`inline-flex items-center gap-1 ${
                      blockSsh ? "text-red-400" : "text-amber-400"
                    }`}
                  >
                    {blockSsh ? (
                      <>
                        <Lock className="h-3 w-3" /> DENY
                      </>
                    ) : (
                      <>
                        <Shield className="h-3 w-3" /> EXPOSED
                      </>
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* DB subnet */}
            {showDb ? (
              <div className="rounded-md border border-slate-600/60 bg-canvas-surface p-3.5 transition-opacity">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-medium text-white">db-subnet</span>
                  <span className="rounded bg-slate-700/60 px-1.5 py-0.5 font-mono text-[10px] text-slate-200">
                    10.0.2.0/24
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-slate-400">251 usable host IPs</p>
                <div className="mt-3 border-t border-canvas-border pt-2.5 text-[11px] font-mono text-slate-400">
                  Isolated from public ingress
                  <div className="mt-1 text-emerald-400">No subnet overlap</div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center rounded-md border border-dashed border-canvas-border p-3.5 text-center font-mono text-xs text-slate-500">
                Unallocated space
                <br />
                10.0.2.0 – 10.0.255.255
              </div>
            )}
          </div>
        </div>

        {/* Interactive toggles */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-canvas-border pt-3.5">
          <button
            onClick={() => setAllowHttps((v) => !v)}
            className={`rounded border px-2.5 py-1 font-mono text-[11px] transition-colors ${
              allowHttps
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-red-500/40 bg-red-500/10 text-red-300"
            }`}
          >
            P100 HTTPS: {allowHttps ? "Allow" : "Deny"}
          </button>
          <button
            onClick={() => setBlockSsh((v) => !v)}
            className={`rounded border px-2.5 py-1 font-mono text-[11px] transition-colors ${
              blockSsh
                ? "border-slate-300 bg-slate-100 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                : "border-amber-500/40 bg-amber-500/10 text-amber-300"
            }`}
          >
            P200 SSH: {blockSsh ? "Deny" : "Allow"}
          </button>
          <button
            onClick={() => setShowDb((v) => !v)}
            className="rounded border border-canvas-border bg-canvas-surface px-2.5 py-1 font-mono text-[11px] text-slate-300 transition-colors hover:border-slate-600"
          >
            {showDb ? "Hide" : "Add"} db-subnet
          </button>
        </div>
      </div>
    </div>
  );
}
