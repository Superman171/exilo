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

<!-- ASTRYX:START -->
Astryx v0.7.36 · 180 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";
  reset.css makes the page follow the OS light/dark setting. Existing app whose own colors don't follow it (no light-dark() or prefers-color-scheme): add :where(html:not([data-theme])) { color-scheme: light } after the imports, plus .dark { color-scheme: dark } if it puts .dark on <html>. A <Theme> doesn't change the app's own colors.

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.
When asked to share a page as one file, run `astryx experimental export <page.tsx>`: the file opens anywhere and its controls work; `--reverse` gets the source back.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then tokens (var(--color-*|--spacing-*|--radius-*)). No raw hex/px. No StyleX/Tailwind compiler here — don't use xstyle/utility classes directly. Some templates use StyleX and need a compiler plugin; see `astryx docs styling-overview`.
- Palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app, never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page. Run `astryx theme add <slug>` to import; in code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any raw <div>/<span>, imported .css/@apply, or hardcoded #hex/px with the component or a token.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->
