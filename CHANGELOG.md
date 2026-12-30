# EXILO — Changelog & Living Feature Log

> Complete chronological record of every commit, feature, UI improvement, architectural update, and fix in EXILO from the initial commit onward.
> Maintained automatically per `AGENTS.md` on every change.

---

## 2026-12-30

### Added
- **Meta Astryx Design System Integration (`@astryxdesign/core@0.7.36`, `@astryxdesign/theme-neutral@0.7.36`, `@astryxdesign/cli@0.7.36`)**: Installed Astryx into `@exilo/web`, created and compiled EXILO's custom Astryx theme (`apps/web/src/theme/exiloTheme.ts` → `exilo.css`/`exilo.js`/`exilo.d.ts`) matching EXILO's ink-tinted neutral surfaces, cobalt accent, and `IBM Plex Sans`/`JetBrains Mono` typography, added `"astryx"` root script (`package.json`), configured official Tailwind v3 cascade layer coexistence (`apps/web/src/app/layers.css`, `apps/web/src/app/globals.css`, `apps/web/src/app/layout.tsx`), and appended Astryx agent guidance to `AGENTS.md`.
- **Mobile Navigation Drawer (`apps/web/src/components/AppShell.tsx`)**: Added an accessible mobile navigation menu button and slide-out Astryx `Drawer` (`side="start"`) so viewports below `768px` can reach all routes (`Dashboard`, `Learn`, `Labs`, `Challenges`, `Playground`, `Progress`, `Glossary`, `Profile`, `Settings`, `Sign in`/`Sign out`).
- **Interactive Glossary Search & Category Tabs (`apps/web/src/components/GlossaryDirectory.tsx`, `apps/web/src/app/glossary/page.tsx`)**: Added live search (`TextInput`) and category filtering (`TabList`/`Tab` with `tabular-nums` counts) on the technical glossary page.
- **NSG Subnet Disassociation (`packages/simulation-engine/src/networking.ts`, `packages/simulation-engine/src/engine.test.ts`)**: Added `disassociateNsgFromSubnet` to detach an NSG cleanly from a subnet and added Vitest coverage.
- **Website Audit & Remediation Report (`docs/ASTRYX-AUDIT-REPORT.md`)**: Documented the full site-wide audit, Astryx fit analysis, all fixes applied, and remaining future-adoption opportunities.

### Changed
- **AppShell, Profile Menu & Command Palette (`apps/web/src/components/AppShell.tsx`, `apps/web/src/components/CommandPalette.tsx`)**: Wrapped the application in Astryx `<Theme theme={exiloTheme} mode={theme}>` and `<LinkProvider component={Link}>` synchronized with `data-theme` on first paint; upgraded the theme toggle to `IconButton`, profile menu to WAI-ARIA `DropdownMenu`, and global search (`Ctrl+K`) to Astryx `CommandPalette` (`createStaticSource`) with grouped navigation, modules, lessons, labs, challenges, and glossary results.
- **Auth, Verification, Settings & Profile Views (`apps/web/src/components/AuthPageView.tsx`, `apps/web/src/components/VerifyEmailView.tsx`, `apps/web/src/components/AuthModal.tsx`, `apps/web/src/app/settings/page.tsx`, `apps/web/src/components/ProfileSection.tsx`)**: Migrated forms, segmented switches, alerts, and dialogs to Astryx `Button`, `TextInput`, `SegmentedControl`, `Banner`, `Badge`, and `Dialog`; aligned page widths to `max-w-[1440px]`, typography to `font-medium` sentence case, and removed greeting/exclamation copy (`"Welcome back"`, `"Email verified!"`) and internal `RESEND_API_KEY` error leaks.
- **Lesson Player, Study Notes, Simulator Modals & Topology (`apps/web/src/components/VNetLessonPlayer.tsx`, `apps/web/src/components/LessonNotes.tsx`, `apps/web/src/components/LinkedInShareModal.tsx`, `apps/web/src/components/PlaygroundGuide.tsx`, `apps/web/src/components/SimulatorWorkspace.tsx`, `apps/web/src/components/TopologyCanvas.tsx`, `apps/web/src/app/courses/az-104/[module]/page.tsx`)**: Replaced blocking `window.confirm()` in `LessonNotes` with Astryx `AlertDialog`, migrated `LinkedInShareModal`, `PlaygroundGuideModal`, and the simulator completion modal to Astryx `Dialog` (focus trap + `Escape` + scrim dismissal), upgraded simulator errors to dismissable Astryx `Banner`, removed `transition-all`, `hover:scale`, `uppercase tracking-wider`, and sub-12px labels, and aligned `docs/DESIGN-SYSTEM.md`.
- **Dashboard, Progress & Footer Polish (`apps/web/src/app/dashboard/page.tsx`, `apps/web/src/app/progress/page.tsx`, `apps/web/src/components/SiteFooter.tsx`)**: Resolved raw lesson/lab slugs to human-readable titles in activity lists, converted Dashboard coverage bars to GPU-composited `scaleX`, and migrated `SiteFooter` surface/text colors to EXILO design tokens for WCAG AA contrast in light and dark modes.

### Fixed
- **False Settings Save Notice When Signed Out (`apps/web/src/app/settings/page.tsx`)**: Disabled profile form submission while unauthenticated with a clear sign-in `Banner` instead of displaying a false `"Settings saved locally."` message when account-scoped storage ignored writes; cleaned up notice timers on unmount.
- **Silent No-Op When Detaching NSG From Subnet (`apps/web/src/components/SimulatorWorkspace.tsx`)**: Wired selecting `"None"` in the Subnet Inspector's `Associated NSG` dropdown to `disassociateNsgFromSubnet`.
- **Hidden Output When Running Guide CLI Commands (`apps/web/src/components/SimulatorWorkspace.tsx`)**: Automatically switches to and expands the Azure CLI tab when running an example command from `PlaygroundGuideModal`.
- **Broken Tailwind v3 Utility Classes & Step Padding (`AuthModal.tsx`, `AuthPageView.tsx`, `LinkedInShareModal.tsx`, `PlaygroundGuide.tsx`, `SimulatorWorkspace.tsx`, `TopologyCanvas.tsx`, `VNetLessonPlayer.tsx`)**: Replaced invalid Tailwind v4-only classes (`backdrop-blur-xs`, `shadow-xs`), fixed dark-only NSG edge label fills in `TopologyCanvas`, and fixed `0{s.id}` two-digit step formatting (`padStart(2, "0")`) in `VNetLessonPlayer`.

---

## 2026-12-28

### Fixed
- **Activity Showing Before Sign-In**: Scoped local activity storage strictly per authenticated account (`exilo.activity.v2.<userId>`) in `apps/web/src/lib/storage.ts`, cleared legacy unscoped `exilo.activity.v1` data on sign-out and unauthenticated loads in `apps/web/src/components/AppShell.tsx`, synced real PostgreSQL progress (`GET /api/progress` and `PUT /api/lessons/:lessonId/progress`) via `apps/web/src/lib/api.ts` and `VNetLessonPlayer.tsx`, and required sign-in before ticking module/topic checkboxes in `apps/web/src/app/progress/page.tsx` and `apps/web/src/components/ModuleTopicChecklist.tsx`. Fixed singular/plural `"1 item"` count on Dashboard (`apps/web/src/app/dashboard/page.tsx`).

### Added
- **Workspace Rules & Living Changelog (`8bf5cfa`)**: Installed the `unslop` design skill locally in `.agents/skills/unslop/` (from [heydamir/unslop](https://github.com/heydamir/unslop), CC BY 4.0), added always-on workspace rules in `AGENTS.md`, and initialized `CHANGELOG.md`.

### Changed
- **Unslop Design Pass on Main Landing Page (`apps/web/src/app/page.tsx`, `apps/web/src/components/VNetHeroDemo.tsx`)**: Kept header and footer unchanged; removed the hero pill badge, generic headline periods, stacked trust chips, shouty all-caps workflow subhead, and decorative rainbow card icons; refined the asymmetric hero with the interactive `VNetHeroDemo` workbench (live CIDR usage bar, `tabular-nums`, nested radii, 12px+ mono tags), rebuilt Practical Environments with a 6/6 asymmetric split, and consolidated the AZ-104 path into a single structured hairline-divided list linking directly to each module.
- **Unslop Design Pass Across App Screens (`8bf5cfa`)**:
  - **Typography & Tokens** (`apps/web/src/app/layout.tsx`, `apps/web/tailwind.config.ts`, `apps/web/src/app/globals.css`, `docs/DESIGN-SYSTEM.md`): Swapped `Inter` to `IBM Plex Sans` (`400`/`500`/`600`) paired with `JetBrains Mono`, introduced a cohesive ink-tinted light/dark neutral ramp with 8–9% hairline borders, and added visible `:focus-visible` outlines.
  - **App Shell & Search Palette** (`apps/web/src/components/AppShell.tsx`, `apps/web/src/components/CommandPalette.tsx`): Widened app container to `max-w-[1440px]`, standardized Lucide icons to `16px` (`strokeWidth={1.5}`) in the muted text role, quieted the header `Sign in` link, shortened the search placeholder to `"Search"`, switched category labels to sentence case, and aligned nested radii (`rounded-2xl` → `rounded-lg`).
  - **Dashboard** (`apps/web/src/app/dashboard/page.tsx`): Replaced greeting headline with context title `"Dashboard"`, rebuilt layout into 4 compact `tabular-nums` stat cards above an asymmetric 8/4 split (AZ-104 domain coverage bars leading on the left; Next step and Recorded activity on the right), and removed the decorative scroll bar and multi-direction `whileInView` fly-ins.
  - **Progress** (`apps/web/src/app/progress/page.tsx`): Refined mastery ring, filter tabs, module checklist cards, GPU-composited `scaleX` progress bars, and structured activity history table with `tabular-nums`.
  - **Courses, Labs & Challenges** (`apps/web/src/app/courses/page.tsx`, `apps/web/src/app/courses/az-104/page.tsx`, `apps/web/src/app/courses/az-104/[module]/page.tsx`, `apps/web/src/components/ModuleTopicChecklist.tsx`, `apps/web/src/app/labs/page.tsx`, `apps/web/src/app/challenges/page.tsx`): Removed uppercase tracked eyebrows and decorative cyan/amber card icon colors, aligned card footers (`mt-auto`), standardized skill tags as monospace keycaps, and replaced `transition-all` / width animations with `transition-colors` and `scaleX`.
- **Auth Gate Removal & Reversal (`a52e1d8`, `fa3f539`)**: Temporarily removed sign-in/login gates across web and API (`a52e1d8`), then reverted cleanly (`fa3f539`) to restore the full HttpOnly session authentication flow, `AuthGateLink`, `AuthModal`, `AuthPageView`, and `VerifyEmailView`.

---

## 2026-12-20

### Added
- **Challenge Countdown Timer, Validation State & Pass Modal (`634b40e`)**: Added live countdown timers, in-flight validation spinner state, and a completion pass modal inside `apps/web/src/components/SimulatorWorkspace.tsx`, and updated `README.md`.
- **Playground Guide, Inline NSG Rule Editing & Consolidated Profile (`8b68a62`)**:
  - Added `apps/web/src/components/PlaygroundGuide.tsx` (`PlaygroundGuideModal` and `PlaygroundQuickGuide`) and wired Guide & Rules controls into `SimulatorWorkspace.tsx`.
  - Added `updateNsgRule` in `packages/simulation-engine/src/networking.ts` and inline NSG rule editing in `SimulatorWorkspace.tsx`.
  - Consolidated `PortfolioSection.tsx` into `apps/web/src/components/ProfileSection.tsx` and removed `apps/web/src/app/portfolio/[username]/page.tsx`.
- **Authenticated Profile Sync (`acbad47`)**: Added `PUT /api/auth/profile` in `apps/api/src/index.ts` and `updateUserProfile` in `apps/web/src/lib/api.ts` to sync display name, username, and headline across Dashboard, Settings, Profile, and PostgreSQL (`apps/web/src/app/settings/page.tsx`, `apps/web/src/components/AppShell.tsx`, `apps/web/src/components/AuthPageView.tsx`).
- **Gmail SMTP Mailer Support (`e01c35a`)**: Added Nodemailer SMTP support in `apps/api/src/mailer.ts` (`apps/api/package.json`, `.env.example`) for sending verification emails without requiring a custom sending domain.
- **6-Digit Email Verification Flow (`9daf2b1`)**: Added `EmailVerificationCode` Prisma model (`packages/database/prisma/schema.prisma`), `apps/api/src/mailer.ts`, verification endpoints (`/api/auth/verify-email`, `/api/auth/resend-verification`) in `apps/api/src/index.ts`, hashed code helpers in `apps/api/src/auth.ts`, and `/verify-email` UI (`apps/web/src/app/verify-email/page.tsx`, `apps/web/src/components/VerifyEmailView.tsx`).
- **Vercel Monorepo Deployment Configs (`c93a99f`, `7d91d51`, `4eccde0`, `1fbaca0`)**: Added `apps/web/vercel.json` and `apps/api/vercel.json`, configured root workspace install and web-only build commands, enabled cross-origin cookie attributes (`sameSite: "none"`, `secure: true` in production) in `apps/api/src/auth.ts`, and updated `packages/database/package.json` to run `prisma generate` on CI/Vercel and fresh clones.
- **EXILO Branding & Icons (`6ce82be`)**: Added EXILO logo and site icons (`apps/web/public/exilo-logo.png`, `apps/web/src/app/icon.png`, `apps/web/src/app/apple-icon.png`) across `AppShell.tsx` and `AuthPageView.tsx`.
- **Profile Section & Practical Portfolio View (`aa821b8`)**: Added `/profile` (`apps/web/src/app/profile/page.tsx`, `apps/web/src/components/PortfolioSection.tsx`) and linked it from `AppShell.tsx`, `settings/page.tsx`, and `SiteFooter.tsx`.
- **Animated Brand Finale Footer (`3a329f1`, `f1088b5`)**: Built `apps/web/src/components/SiteFooter.tsx` with adaptive light/dark styling and brand finale animations in `apps/web/src/app/globals.css`.
- **Initial Platform Foundation (`6394530`)**: Created the full monorepo (`apps/web`, `apps/api`, `packages/shared`, `packages/database`, `packages/simulation-engine`, `docs/`):
  - **Simulation Engine** (`packages/simulation-engine/`): Deterministic Azure networking engine (`networking.ts`, `cidr.ts`, `nsg.ts`, `cli.ts`, `evaluator.ts`, `presets.ts`, `types.ts`) with Vitest test suite (`engine.test.ts`).
  - **Curriculum & Shared Types** (`packages/shared/`): Full AZ-104 course modules, interactive lessons, labs, challenges, and glossary (`az104.ts`, `az104-extra-lessons.ts`, `pdf-lessons.ts`, `pdf-modules-labs.ts`, `types.ts`).
  - **Database & API** (`packages/database/`, `apps/api/`): Prisma schema & seed (`schema.prisma`, `seed.ts`), Express API (`index.ts`), HttpOnly session auth (`auth.ts`), and progressive AI mentor provider (`mentor.ts`).
  - **Web App** (`apps/web/`): Next.js 15 App Router frontend with Landing (`VNetHeroDemo`), Dashboard, Courses & AZ-104 curriculum (`ModuleTopicChecklist`), Interactive Lesson Player (`VNetLessonPlayer`, `LessonNotes`, `diagram-node-docs`), Labs/Challenges/Playground (`SimulatorWorkspace`, `TopologyCanvas`), Progress, Glossary, Settings, Command Palette, LinkedIn share card modal (`LinkedInShareModal`), and Auth views.
  - **Documentation** (`docs/`): `PRD.md`, `ARCHITECTURE.md`, `DATABASE.md`, `DESIGN-SYSTEM.md`, `ROADMAP.md`, and `SIMULATOR.md`.

### Changed
- **First-Party `/api` Proxy & Cross-Tab Auth Cache (`ddbace8`)**: Added Next.js `/api/:path*` rewrites in `apps/web/next.config.mjs` and cached auth state in `apps/web/src/lib/api.ts` + `AppShell.tsx` so cookies remain first-party and the profile menu persists across tabs.
- **Performance & Build Optimizations (`52e2701`)**: Added `generateStaticParams` for dynamic lesson, module, lab, and challenge routes, enabled `optimizePackageImports` in `next.config.mjs`, lazy-loaded `CommandPalette` and `TopologyCanvas`, and added fetch timeout protection in `api.ts`.
- **Rebrand from SkillForge to EXILO (`7058092`)**: Renamed workspace packages (`@exilo/*`), routes, storage keys, documentation, and UI strings across 49 files from SkillForge to EXILO.

### Fixed
- **Console 401/404 Errors & Footer Heading Order (`0fef227`)**: Fixed unauthenticated `/api/auth/me` handling to avoid noisy 401 console errors, fixed footer heading hierarchy in `SiteFooter.tsx`, and added initial favicon (`icon.svg`, later replaced by PNG icons in `6ce82be`).
- **WCAG AA Contrast Ratios (`95994a9`)**: Improved subtle text and light-mode VNet demo badge contrast in `apps/web/src/app/globals.css`.
- **SSR Chunk Loading Stability (`a6d5c42`)**: Switched `SiteFooter` to a static import in `apps/web/src/components/AppShell.tsx` to prevent Next.js SSR chunk `ENOENT` errors.
