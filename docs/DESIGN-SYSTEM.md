# EXILO — Design System

Aligned with the EXILO `unslop` direction (`.agents/skills/unslop/SKILL.md`, adapted from [heydamir/unslop](https://github.com/heydamir/unslop), CC BY 4.0).

## 1. Aesthetic Direction

- **Character:** Exact, calm, technical.
- **World:** Network control rooms and architectural blueprints — cool ink-tinted neutral surfaces, quiet hairlines, and cobalt telemetry.
- **Signature:** Crisp monospace keycaps, module numbers, and CIDR/skill telemetry tags (`10.0.0.0/16`, `P100`, `Ctrl K`).

## 2. Color Tokens

### Light Theme
- `--bg`: `#f6f7f9`
- `--bg-elevated`: `#ffffff`
- `--bg-subtle`: `#edf0f4`
- `--border`: `rgba(17, 24, 39, 0.09)` (hairline)
- `--border-strong`: `rgba(17, 24, 39, 0.18)`
- `--text`: `#111827`
- `--text-muted`: `#4b5565`
- `--text-subtle`: `#646f82`

### Dark Theme
- `--bg`: `#111317`
- `--bg-elevated`: `#171a20`
- `--bg-subtle`: `#20242c`
- `--border`: `rgba(238, 240, 245, 0.08)` (hairline)
- `--border-strong`: `rgba(238, 240, 245, 0.16)`
- `--text`: `#eef0f5`
- `--text-muted`: `#a3a9b8`
- `--text-subtle`: `#7e8699`

### Accent & Semantic Roles
- `--accent`: `#2563eb` (light) / `#3b82f6` (dark) — primary actions, active progress lead
- `--accent-hover`: `#1d4ed8` (light) / `#2563eb` (dark)
- `--success`: `#16a34a` (light) / `#4cc38a` (dark)
- `--warning`: `#b45309` (light) / `#e5a93c` (dark)
- `--error`: `#dc2626` (light) / `#e5484d` (dark)

### Technical Simulator Canvas
- `--canvas-bg`: `#f4f6f9` (light) / `#0c0e13` (dark)
- `--canvas-grid`: `#d4dae3` (light) / `#1b202b` (dark)
- `--canvas-surface`: `#ffffff` (light) / `#13161d` (dark)
- `--canvas-border`: `rgba(17, 24, 39, 0.12)` (light) / `rgba(238, 240, 245, 0.1)` (dark)

## 3. Typography

- **UI / Prose:** `IBM Plex Sans` (`font-sans`), weights `400` and `500` (`600` reserved for rare emphasis). Sentence case everywhere; no uppercase tracked labels.
- **Figures / Technical / CLI / CIDRs:** `JetBrains Mono` (`font-mono`) with `tabular-nums`. Minimum `12px` (`text-xs`) for metadata.

## 4. Spacing, Radii, Icons & Motion

- **Spacing:** Strict `4px` grid (`p-4`, `p-5`, `p-6`, `gap-4`, `gap-6`, `h-8`, `h-9`). App views use `max-w-[1440px]`.
- **Nested Radii:** Dialogs `16px` (`rounded-2xl`) → Cards `12px` (`rounded-xl`) → Controls & rows `8px` (`rounded-lg`) → Keycaps & tags `6px` (`rounded-md`).
- **Icons:** `lucide-react`, `16px` (`h-4 w-4`), `strokeWidth={1.5}`, colored via secondary/muted text role.
- **Motion:** Single easing `cubic-bezier(0.22, 1, 0.36, 1)`; transition only `color`, `background`, `border`, `opacity`, and `transform` (`scaleX` for progress bars).
