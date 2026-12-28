# EXILO Workspace Rules

These rules apply automatically to every task in this repository.

## 1. Keep `CHANGELOG.md` Updated on Every Change

Every time you add a new feature, modify UI, change an API/database behavior, or fix a bug, you **must** update `CHANGELOG.md` at the repository root before finishing:

- Add a concise bullet under today's date (`YYYY-MM-DD`) inside the appropriate category (`Added`, `Changed`, `Fixed`, or `Removed`).
- Mention what changed for the user and the key file paths affected.
- Never overwrite or delete previous history entries — always prepend new dates at the top.

## 2. UI & Design Quality (`unslop` Direction)

This repository includes the `unslop` skill at `.agents/skills/unslop/SKILL.md` (by Damir Sokolovsky / `@heydamir`, CC BY 4.0). Follow this direction whenever building or updating any UI screen or component:

- **Product:** Interactive browser-based Azure infrastructure simulator and AZ-104 engineering labs with deterministic validation.
- **Character:** Exact, calm, technical.
- **World:** Network control rooms and architectural blueprints — cool ink-tinted neutral surfaces (`--bg`, `--bg-elevated`, `--bg-subtle`), 8–9% hairline borders (`--border`), and cobalt telemetry (`--accent`).
- **Typography:** `IBM Plex Sans` (`font-sans`, weights `400` and `500`, avoid `font-semibold`/`font-bold` on headings) paired with `JetBrains Mono` (`font-mono`) for figures, CIDR ranges, module numbers, and metadata. Always apply `tabular-nums` to numbers, percentages, timers, and dates. Use sentence case (no `uppercase tracking-wider` labels) and keep meta text at `12px` (`text-xs`) or larger.
- **Spacing & Radii:** Stick to the `4px` grid (`p-4`, `p-5`, `p-6`, `gap-4`, `gap-6`, `h-8`, `h-9`). Use `max-w-[1440px]` on app pages. Maintain nested radii (`rounded-2xl` modal → `rounded-xl` cards → `rounded-lg` inner controls/rows → `rounded-md` keycap tags).
- **Icons:** Use `lucide-react` at `16px` (`h-4 w-4`) with `strokeWidth={1.5}` in the muted text role (`text-fg-muted` / `text-fg-subtle`) inside fixed-width icon columns. Do not color icons decoratively per card, and do not use emojis as UI icons.
- **Copy:** Context-driven page titles (no `"Welcome back"` greetings), no exclamation marks, no trailing periods on short headings/labels/buttons, concise placeholders (`"Search"`).
- **Motion:** Use `cubic-bezier(0.22, 1, 0.36, 1)` (`duration-150` for interactive color/surface feedback, `active:scale-[0.98]` on primary buttons). Never use `transition-all`, `hover:scale`, looping decorative glows, or layout-property animations (`width`/`height` — use `scaleX` transforms instead).

## 3. Verification Before Finishing

- Run `npm run typecheck` and `npm test` after code changes; run `npm run build` for UI or routing changes.
- Preserve existing authentication (`AuthGateLink`, `/login`, `/register`, `/verify-email`, HttpOnly sessions) unless explicitly asked to change auth behavior.
