# EXILO — Design System

Aligned with EXILO's `unslop` direction (`.agents/skills/unslop/SKILL.md`, adapted from [heydamir/unslop](https://github.com/heydamir/unslop), CC BY 4.0) and powered by [Meta Astryx](https://github.com/meta/astryx) (`@astryxdesign/core`, `@astryxdesign/theme-neutral`, `@astryxdesign/cli`).

## 1. Aesthetic Direction

- **Character:** Exact, calm, technical.
- **World:** Network control rooms and architectural blueprints — cool ink-tinted neutral surfaces, quiet hairlines, and cobalt telemetry.
- **Signature:** Crisp monospace keycaps, module numbers, and CIDR/skill telemetry tags (`10.0.0.0/16`, `P100`, `Ctrl K`).

## 2. Astryx Integration & Cascade Layers

EXILO runs `@astryxdesign/core` alongside Tailwind CSS v3 using Astryx's explicit cascade-layer order so Astryx component styles and Tailwind utilities coexist cleanly:

1. `apps/web/src/app/layers.css` (imported first in `layout.tsx`): declares `@layer reset, tw-preflight, astryx-base, astryx-theme;`.
2. `apps/web/src/app/globals.css`: imports `@astryxdesign/core/reset.css`, `@astryxdesign/core/astryx.css`, and the compiled theme `apps/web/src/theme/exilo.css`, wraps `@tailwind base;` in `@layer tw-preflight`, and leaves `@tailwind components;` / `@tailwind utilities;` unlayered so utility overrides always win.
3. `apps/web/src/theme/exiloTheme.ts`: defines `exiloTheme` extending `neutralTheme` (`@astryxdesign/theme-neutral/built`) with EXILO's exact surface, text, border, cobalt accent, radius, and font tokens. Rebuild after editing:
   ```bash
   node node_modules/@astryxdesign/cli/clients/cli/bin/astryx.mjs theme build apps/web/src/theme/exiloTheme.ts --out apps/web/src/theme/exilo.css
   ```
4. `apps/web/src/components/AppShell.tsx`: wraps the application in `<Theme theme={exiloTheme} mode={theme}>` and `<LinkProvider component={Link}>`, syncing both `html.dark` and `html[data-theme]` across SSR bootstrap and user toggles.

### Component Ownership
- **Use Astryx primitives** for interactive chrome and workflows: `Button`, `IconButton`, `Dialog`, `AlertDialog`, `Drawer`, `DropdownMenu`, `CommandPalette`, `Banner`, `Badge`, `TextInput`, `TextArea`, `TabList`/`Tab`, `SegmentedControl`, and `Layout`.
- **Keep bespoke domain components** for EXILO's core product moments: React Flow `TopologyCanvas`, `VNetHeroDemo` workbench, interactive lesson stage diagrams, and the `SiteFooter` ASCII field.

## 3. Color Tokens

### Light Theme
- `--bg` / `--color-background-body`: `#f6f7f9`
- `--bg-elevated` / `--color-background-surface`: `#ffffff`
- `--bg-subtle` / `--color-background-muted`: `#edf0f4`
- `--border` / `--color-border`: `rgba(17, 24, 39, 0.09)` (hairline)
- `--border-strong` / `--color-border-emphasized`: `rgba(17, 24, 39, 0.18)`
- `--text` / `--color-text-primary`: `#111827`
- `--text-muted` / `--color-text-secondary`: `#4b5565`
- `--text-subtle`: `#646f82`

### Dark Theme
- `--bg` / `--color-background-body`: `#111317`
- `--bg-elevated` / `--color-background-surface`: `#171a20`
- `--bg-subtle` / `--color-background-muted`: `#20242c`
- `--border` / `--color-border`: `rgba(238, 240, 245, 0.08)` (hairline)
- `--border-strong` / `--color-border-emphasized`: `rgba(238, 240, 245, 0.16)`
- `--text` / `--color-text-primary`: `#eef0f5`
- `--text-muted` / `--color-text-secondary`: `#a3a9b8`
- `--text-subtle`: `#7e8699`

### Accent & Semantic Roles
- `--accent`: `#2563eb` (light) / `#3b82f6` (dark); Astryx `--color-accent` is `#2563eb` with `#ffffff` (`--color-on-accent`) to maintain ≥ 4.5:1 text contrast in both modes.
- `--success`: `#16a34a` (light) / `#4cc38a` (dark)
- `--warning`: `#b45309` (light) / `#e5a93c` (dark)
- `--error`: `#dc2626` (light) / `#e5484d` (dark)

### Technical Simulator Canvas
- `--canvas-bg`: `#f4f6f9` (light) / `#0c0e13` (dark)
- `--canvas-grid`: `#d4dae3` (light) / `#1b202b` (dark)
- `--canvas-surface`: `#ffffff` (light) / `#13161d` (dark)
- `--canvas-border`: `rgba(17, 24, 39, 0.12)` (light) / `rgba(238, 240, 245, 0.1)` (dark)

## 4. Typography

- **UI / Prose:** `IBM Plex Sans` (`font-sans`), weights `400` and `500` (`600` reserved for rare display emphasis). Sentence case everywhere; no uppercase tracked labels.
- **Figures / Technical / CLI / CIDRs:** `JetBrains Mono` (`font-mono`) with `tabular-nums`. Minimum `12px` (`text-xs`) for metadata.

## 5. Spacing, Radii, Icons & Motion

- **Spacing:** Strict `4px` grid (`p-4`, `p-5`, `p-6`, `gap-4`, `gap-6`, `h-8`, `h-9`). App views use `max-w-[1440px]`.
- **Nested Radii:** Dialogs `16px` (`rounded-2xl`) → Cards `12px` (`rounded-xl`) → Controls & rows `8px` (`rounded-lg`) → Keycaps & tags `6px` (`rounded-md`).
- **Icons:** `lucide-react`, `16px` (`h-4 w-4`), `strokeWidth={1.5}`, colored via secondary/muted text role.
- **Motion:** Single easing `cubic-bezier(0.22, 1, 0.36, 1)`; transition only `color`, `background`, `border`, `opacity`, and `transform` (`scaleX` for progress bars).
