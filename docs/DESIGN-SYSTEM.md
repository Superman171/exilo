# SkillForge — Design System

## 1. Aesthetic Direction

Editorial, technical, restrained, engineering-workspace focused. No flashy gradients, no floating blobs, no excessive shadows, no gamified cartoon visuals.

## 2. Color Tokens

### Light Theme (Editorial Learning Surface)
- `--bg`: `#FAFAF8` (warm off-white)
- `--bg-elevated`: `#FFFFFF`
- `--bg-subtle`: `#F2F2EE`
- `--border`: `#E4E4DE`
- `--border-strong`: `#D0D0C8`
- `--text`: `#16181D` (deep charcoal)
- `--text-muted`: `#5B606A`
- `--text-subtle`: `#7C828E`

### Dark Theme
- `--bg`: `#0F1115`
- `--bg-elevated`: `#161920`
- `--bg-subtle`: `#1E222B`
- `--border`: `#262B36`
- `--border-strong`: `#343B4A`
- `--text`: `#F1F3F5`
- `--text-muted`: `#9CA3AF`
- `--text-subtle`: `#6B7280`

### Semantic Accents
- `--accent`: `#2563EB` (sophisticated blue)
- `--accent-hover`: `#1D4ED8`
- `--accent-cyan`: `#0891B2` (subtle cyan)
- `--success`: `#15803D` (restrained green)
- `--warning`: `#B45309` (restrained amber)
- `--error`: `#DC2626` (restrained red)

### Technical Simulator Canvas (Always Dark High-Contrast)
- `--canvas-bg`: `#0B0E14`
- `--canvas-grid`: `#1C2230`
- `--canvas-surface`: `#131822`
- `--canvas-border`: `#242C3D`

## 3. Typography

- **UI / Prose:** `Inter` (`font-sans`), crisp weights `400`, `500`, `600`, tight display tracking `-0.025em`.
- **Technical / Code / CLI / IPs / CIDRs:** `JetBrains Mono` (`font-mono`).

## 4. Layout & Hierarchy

1. Product navigation (`56px` height, subtle bottom border).
2. Learning context (breadcrumbs, module badge, progress indicator).
3. Main interactive workspace (generous whitespace in reading views; dense structured panels in simulator).
4. Supporting instructions and validation output.
5. Keyboard shortcuts clearly hinted with `<kbd>` badges.
