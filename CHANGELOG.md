# EXILO — Changelog & Living Feature Log

> Single source of truth tracking every new feature, UI improvement, architectural update, and fix made to EXILO.
> Maintained automatically per `AGENTS.md` on every change.

---

## 2026-12-28

### Added
- Installed the `unslop` design skill locally in `.agents/skills/unslop/` (from [heydamir/unslop](https://github.com/heydamir/unslop), CC BY 4.0).
- Added workspace-wide always-on agent rules in `AGENTS.md` to enforce the EXILO `unslop` design direction and keep `CHANGELOG.md` updated automatically on every change.
- Created this living `CHANGELOG.md` feature and change log.

### Changed
- **Typography & Design Tokens** (`apps/web/src/app/layout.tsx`, `apps/web/tailwind.config.ts`, `apps/web/src/app/globals.css`, `docs/DESIGN-SYSTEM.md`): Swapped `Inter` to `IBM Plex Sans` (`400`/`500`/`600`) paired with `JetBrains Mono`, refined light/dark ink-tinted neutral ramps with 8–9% hairline borders, and added visible `:focus-visible` outlines.
- **App Chrome & Search** (`apps/web/src/components/AppShell.tsx`, `apps/web/src/components/CommandPalette.tsx`): Quiet navigation bar (`max-w-[1440px]`), uniform `16px` / `strokeWidth={1.5}` muted Lucide icons, quiet `Sign in` link, concise `"Search"` placeholder, sentence-case category tags, and nested radii (`rounded-2xl` → `rounded-lg`).
- **Dashboard** (`apps/web/src/app/dashboard/page.tsx`): Replaced greeting headline with context title `"Dashboard"`, rebuilt layout into 4 compact tabular stat cards above an asymmetric 8/4 split (AZ-104 domain coverage bars leading on the left; Next step and Recorded activity on the right), and removed the decorative scroll bar and per-card multi-direction scroll animations.
- **Progress** (`apps/web/src/app/progress/page.tsx`): Refined mastery ring, filter tabs, module checklist cards, GPU-composited `scaleX` progress bars, and structured activity history table with `tabular-nums`.
- **Courses, Labs & Challenges** (`apps/web/src/app/courses/page.tsx`, `apps/web/src/app/courses/az-104/page.tsx`, `apps/web/src/app/courses/az-104/[module]/page.tsx`, `apps/web/src/components/ModuleTopicChecklist.tsx`, `apps/web/src/app/labs/page.tsx`, `apps/web/src/app/challenges/page.tsx`): Removed uppercase tracked eyebrows and decorative cyan/amber card icon colors, aligned card grids and footers (`mt-auto`), unified skill tags as monospace keycaps, and replaced `transition-all` / width animations with `transition-colors` and `scaleX`.

---

## 2026-12-20

### Added
- Challenge countdown timer, validation processing state, and lab pass modal (`634b40e`).
- Consolidated Profile & Skills view, Playground Guide & Rules modal, and inline NSG rule editing (`8b68a62`).
- First-party `/api` proxy rewrites and cross-tab auth cache so the profile menu stays synced across tabs (`ddbace8`).
- Authenticated user profile synchronization across Dashboard, Settings, Profile, and PostgreSQL (`acbad47`).
- Gmail SMTP (Nodemailer) email delivery and 6-digit email verification flow after registration (`e01c35a`, `9daf2b1`).
