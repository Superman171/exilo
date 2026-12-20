"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const FOOTER_COLUMNS = [
  {
    heading: "Platform",
    links: [
      { href: "/courses/az-104", label: "AZ-104 Path" },
      { href: "/courses", label: "Courses" },
      { href: "/dashboard", label: "Dashboard" },
      { href: "/progress", label: "Progress" }
    ]
  },
  {
    heading: "Practice",
    links: [
      { href: "/labs", label: "Interactive Labs" },
      { href: "/challenges", label: "Break & Fix" },
      { href: "/playground", label: "Playground" }
    ]
  },
  {
    heading: "Resources",
    links: [
      { href: "/glossary", label: "Glossary" },
      { href: "/profile", label: "Profile" },
      { href: "/settings", label: "Settings" }
    ]
  }
] as const;

const GLYPHS = "·:+01/≡";

const EMBLEM_BLOCKS = [
  { opacity: 0.42, enterDelay: "0s", glowDelay: "0.6s" },
  { opacity: 0.68, enterDelay: "0.12s", glowDelay: "0.95s" },
  { opacity: 1, enterDelay: "0.24s", glowDelay: "1.3s" }
] as const;

export function SiteFooter() {
  const finaleRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerXRef = useRef<number>(-1);
  const [started, setStarted] = useState(false);

  // Scroll-triggered entrance + offscreen pause for the ASCII wave canvas
  useEffect(() => {
    const finaleEl = finaleRef.current;
    const canvas = canvasRef.current;
    if (!finaleEl || !canvas) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setStarted(true);
    }

    let inView = false;
    let rafId = 0;
    let lastFrame = 0;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = finaleEl.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (now: number) => {
      const rect = finaleEl.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      if (width <= 0 || height <= 0) return;

      const step = width < 600 ? 17 : 20;
      const cols = Math.ceil(width / step);
      const rows = Math.ceil(height / step);
      const t = prefersReducedMotion ? 0 : now * 0.001;
      const mx = pointerXRef.current;

      ctx.clearRect(0, 0, width, height);
      ctx.font = '10px var(--font-mono), ui-monospace, SFMono-Regular, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let r = 0; r < rows; r++) {
        const y = r * step + step * 0.5;
        const v = r / Math.max(1, rows - 1);
        for (let c = 0; c < cols; c++) {
          const x = c * step + step * 0.5;
          const u = c / Math.max(1, cols - 1);

          // Dual-sine wave crest across the field
          const wave =
            0.5 +
            0.22 * Math.sin(u * 7 + t * 0.45) +
            0.14 * Math.cos(u * 13 - t * 0.28 + v * 3.1);
          const dist = Math.abs(v - wave);
          let alpha = Math.max(0.03, 0.24 - dist * 0.42);

          // Pointer-reactive Gaussian spotlight halo
          if (mx >= 0) {
            const halo = Math.exp(-Math.pow((u - mx) / 0.28, 2));
            alpha += halo * 0.28;
          }

          const glyphIdx =
            Math.abs(Math.floor((u * 19 + v * 11 + t * 0.9) * 2)) % GLYPHS.length;
          const isDark = document.documentElement.classList.contains("dark");
          const maxAlpha = isDark ? 0.62 : 0.42;
          const rgb = isDark ? "96, 165, 250" : "37, 99, 235";
          ctx.fillStyle = `rgba(${rgb}, ${Math.min(maxAlpha, alpha).toFixed(3)})`;
          ctx.fillText(GLYPHS[glyphIdx], x, y);
        }
      }
    };

    const loop = (now: number) => {
      if (!inView || document.hidden) {
        rafId = 0;
        return;
      }
      if (now - lastFrame > 65) {
        lastFrame = now;
        drawFrame(now);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (prefersReducedMotion) {
        drawFrame(0);
        return;
      }
      if (!rafId && inView && !document.hidden) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    resize();

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        inView = entry.isIntersecting;
        if (inView) {
          setStarted(true);
          startLoop();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(finaleEl);

    const onResize = () => {
      resize();
      if (inView) drawFrame(performance.now());
    };
    const onVisibility = () => {
      if (!document.hidden && inView) startLoop();
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = finaleEl.getBoundingClientRect();
      if (rect.width > 0) {
        pointerXRef.current = (e.clientX - rect.left) / rect.width;
      }
    };
    const onPointerLeave = () => {
      pointerXRef.current = -1;
    };

    const themeObserver = new MutationObserver(() => {
      if (inView) drawFrame(performance.now());
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"]
    });

    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    finaleEl.addEventListener("pointermove", onPointerMove, { passive: true });
    finaleEl.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      observer.disconnect();
      themeObserver.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      finaleEl.removeEventListener("pointermove", onPointerMove);
      finaleEl.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <footer className="mt-24 border-t border-border bg-[#f4f5f2] text-fg transition-colors dark:border-white/[0.08] dark:bg-[#080a0f] dark:text-[#eef1f6]">
      {/* Top navigation & summary band */}
      <div className="mx-auto max-w-[1320px] px-[clamp(20px,4vw,56px)] pt-14 sm:pt-16">
        <div className="grid grid-cols-2 gap-8 pb-12 md:grid-cols-[minmax(0,5fr)_repeat(3,minmax(0,2fr))] md:pb-14">
          {/* Brand summary */}
          <div className="col-span-2 md:col-span-1">
            <p className="max-w-[23em] text-[15px] leading-[1.55] text-fg-muted dark:text-[#838c99]">
              EXILO — Experience the possible. Deterministic browser-based cloud
              simulators and interactive labs for practical engineering mastery.
            </p>
            <p className="mt-3 font-mono text-[11px] tracking-[0.06em] text-fg-subtle dark:text-[#555e6b]">
              Simulated infrastructure only · No real cloud resources deployed
            </p>
          </div>

          {/* 3 Navigation columns */}
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading}>
              <h4 className="mb-4 mt-1 font-mono text-[11px] font-normal tracking-[0.08em] text-fg-subtle dark:text-[#555e6b]">
                {col.heading}
              </h4>
              <ul className="space-y-2.5">
                {col.links.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-block py-0.5 text-[15px] text-fg/80 transition-colors duration-200 hover:text-fg hover:underline hover:decoration-border-strong hover:underline-offset-[3px] dark:text-[#b9c2cf] dark:hover:text-[#eef1f6] dark:hover:decoration-white/40"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom monumental brand finale band */}
      <div
        ref={finaleRef}
        aria-label="EXILO — Experience the possible"
        className={`relative isolate mt-2 min-h-[220px] overflow-hidden px-[3vw] pb-6 pt-3 sm:min-h-[300px] md:min-h-[340px] ${
          started ? "exilo-finale-started" : ""
        }`}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="exilo-finale-field pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-85"
        />

        <div
          aria-hidden="true"
          className="mx-auto my-3 flex max-w-[1440px] items-center justify-center gap-[3vw] select-none sm:my-5"
        >
          {/* Three stepped animated emblem squares */}
          <div className="flex w-[17vw] max-w-[240px] shrink-0 items-center gap-[0.8vw] overflow-hidden py-2">
            {EMBLEM_BLOCKS.map((block, idx) => (
              <i
                key={idx}
                className="exilo-emblem-block block h-[5vw] w-[5vw] max-h-[72px] max-w-[72px] shrink-0 rounded-[12%]"
                style={
                  {
                    "--block-opacity": block.opacity,
                    "--enter-delay": block.enterDelay,
                    "--glow-delay": block.glowDelay
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          {/* Oversized shimmering EXILO wordmark */}
          <span className="exilo-brand-word pr-[1vw] pb-[0.06em] font-sans text-[clamp(76px,22vw,390px)] font-semibold leading-[0.84] tracking-[-0.06em]">
            EXILO
          </span>
        </div>
      </div>
    </footer>
  );
}
