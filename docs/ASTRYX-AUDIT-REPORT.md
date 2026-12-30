# EXILO Full Website Audit & Meta Astryx Integration Report

**Date:** 2026-12-30  
**Reference Repository:** [`meta/astryx`](https://github.com/meta/astryx) (`@astryxdesign/core@0.7.36`, `@astryxdesign/theme-neutral@0.7.36`, `@astryxdesign/cli@0.7.36`)  
**Scope:** Complete audit of all pages, components, styles, simulation interactions, and accessibility across `apps/web` and `packages/simulation-engine`.

---

## 1. Executive Summary

EXILO already runs **React 19** + **Next.js 15** with `moduleResolution: "bundler"`, making it natively compatible with Meta's **Astryx** design system without requiring a Babel or StyleX compiler plugin.

A full audit of all 17 App Router pages and 16 shared components revealed:
- **Critical navigation, interaction, and functional bugs** (zero mobile navigation menu below `768px`, false `"Settings saved locally."` notice when unauthenticated, silent no-op when detaching an NSG from a subnet, hidden CLI output when launching commands from the Playground Guide, and blocking browser-native `window.confirm()`).
- **Accessibility & keyboard gaps** (custom dialogs missing focus traps, `Escape` handling, and scrim click dismissal; custom profile dropdown missing arrow-key navigation; invalid Tailwind v3 utility classes `backdrop-blur-xs` and `shadow-xs` silently dropped; low-contrast dark footer hex colors failing WCAG AA).
- **Incomplete design system coverage** (roughly half of the site — Glossary, Settings, Profile, Auth views, Lesson Player, Lesson Notes, Playground Guide, Share Modal, and Simulator Workspace — had never been aligned with EXILO's `unslop` standards, leaving inconsistent container widths, `font-semibold`, `uppercase tracking-wider`, sub-12px labels, exclamation marks, `"Welcome back"` greetings, `transition-all`, and `hover:scale`).

We integrated **Astryx** where it fits best — shell navigation, dialogs, alerts, menus, command palette, form controls, tabs, banners, badges, and a compiled EXILO Astryx theme (`exiloTheme`) — while deliberately preserving EXILO's bespoke product surfaces (`TopologyCanvas`, `VNetHeroDemo`, `SiteFooter` ASCII field, and existing HttpOnly authentication flows).

---

## 2. Where Astryx Fits vs. What Stays Custom

| Area | Decision | Rationale |
|---|---|---|
| Theme & CSS Layer Foundation | **Adopted Astryx** (`exiloTheme` extending `neutralTheme`, `layers.css` + Tailwind v3 coexistence) | Compiles to first-paint SSR CSS (`exilo.css`) matching EXILO's ink-tinted neutral + cobalt palette and `IBM Plex Sans`/`JetBrains Mono` without breaking Tailwind v3 utilities. |
| Mobile Navigation & Profile Menu | **Adopted Astryx** (`Drawer`, `DrawerHeader`, `DropdownMenu`, `IconButton`) | Fixes missing `<768px` navigation immediately with full focus restoration, `Escape` dismissal, keyboard arrow navigation, and adaptive mobile sheets. |
| Global Search (`Ctrl+K`) | **Adopted Astryx** (`CommandPalette` + `createStaticSource`) | Replaces custom keyboard/scroll logic with Astryx's combobox engine, IME safety, automatic grouping, and built-in keyboard footer hints. |
| Modals & Destructive Confirmations | **Adopted Astryx** (`Dialog`, `DialogHeader`, `AlertDialog`, `Layout`) | Eliminates blocking `window.confirm()` and fixes missing focus traps, `Escape` key handlers, and broken `backdrop-blur-xs` across all dialogs. |
| Forms, Filters, Banners & Badges | **Adopted Astryx** (`TextInput`, `TextArea`, `Button`, `SegmentedControl`, `TabList`, `Banner`, `Badge`) | Standardizes accessible labels, validation states, loading states, contrast ratios, and focus rings across Auth, Verify Email, Settings, Profile, Glossary, Lesson Notes, and Simulator. |
| React Flow Topology & Hero Workbench | **Kept Custom** (`TopologyCanvas`, `VNetHeroDemo`) | Specialized Azure infrastructure canvas and interactive CIDR/NSG preview; polished tokens, radii, `tabular-nums`, and light/dark edge label contrast. |
| Authentication Architecture | **Preserved** (`AuthGateLink`, `/login`, `/register`, `/verify-email`, HttpOnly cookies) | Preserved all backend contracts, session handling, and redirect flows per `AGENTS.md`. |

---

## 3. Complete Issue Audit & Fixes Applied

### A. Critical Functional & Navigation Fixes

| # | Area / File | Problem Found | Fix Applied |
|---|---|---|---|
| 1 | `apps/web/src/components/AppShell.tsx` | Desktop `<nav>` was `hidden md:flex` with **no mobile menu**, stranding `<768px` users. | Added mobile `IconButton` + Astryx `Drawer` (`side="start"`, `280px`) with all primary routes, Glossary, Profile, Settings, and Sign in/Sign out. |
| 2 | `apps/web/src/app/settings/page.tsx` | Submitting settings while signed out displayed `"Settings saved locally."` even though `saveActivity()` silently no-ops when `getActiveUserId()` is `null`. | Added an explicit sign-in Astryx `Banner`, disabled form fields and submit when unauthenticated, passed `updated.id` explicitly on save, and added timer cleanup on unmount. |
| 3 | `packages/simulation-engine/src/networking.ts` & `apps/web/src/components/SimulatorWorkspace.tsx` | Selecting `"None"` in Subnet Inspector's `Associated NSG` dropdown hit `if (!e.target.value) return;`, making it impossible to detach an NSG once associated. | Added `disassociateNsgFromSubnet()` in `@exilo/simulation-engine` with Vitest coverage (`engine.test.ts`) and wired `"None"` to detach cleanly. |
| 4 | `apps/web/src/components/SimulatorWorkspace.tsx` | Clicking `"Run in CLI"` inside `PlaygroundGuideModal` executed the command silently if another bottom tab was active or the terminal was collapsed. | Guarded on `authUser` and forced `setBottomTab("cli")` + `setTerminalCollapsed(false)` so output is immediately visible. |
| 5 | `apps/web/src/components/AuthPageView.tsx` | Mode switcher rendered `<Link href="#">` for the active tab and did not pass `loggedIn.id` explicitly to `loadActivity`/`saveActivity`. | Replaced with Astryx `SegmentedControl` routing cleanly between `/login` and `/register` and passed `loggedIn.id` explicitly. |
| 6 | `apps/web/src/components/VNetLessonPlayer.tsx` | Step numbers rendered as `0{s.id}` (producing `010` for 10+ steps). | Fixed to `String(s.id).padStart(2, "0")` with `tabular-nums`. |
| 7 | `apps/web/src/components/VerifyEmailView.tsx` | Error/info banner leaked internal server env var name (`RESEND_API_KEY`) to end users, and redirect `setTimeout` was not cleaned up on unmount. | Replaced with user-safe server guidance inside Astryx `Banner` and added `useRef` timeout cleanup. |

### B. Accessibility, Keyboard & Standards Fixes

| # | Area / File | Problem Found | Fix Applied |
|---|---|---|---|
| 8 | `apps/web/src/components/LessonNotes.tsx` | Used blocking native `window.confirm()` to clear lesson notes. | Replaced with WAI-ARIA Astryx `AlertDialog` (`actionVariant="destructive"`). |
| 9 | `AuthModal.tsx`, `LinkedInShareModal.tsx`, `PlaygroundGuide.tsx`, `SimulatorWorkspace.tsx` | Custom modal overlays lacked focus trapping, `Escape` closing (3 of 4 modals), scrim closing (2 of 4), and used invalid Tailwind v3 class `backdrop-blur-xs`. | Migrated all 4 dialogs to Astryx `Dialog` + `DialogHeader` + `Layout`. |
| 10 | `apps/web/src/components/AppShell.tsx` | Custom profile menu lacked keyboard arrow navigation and focus return; nav links lacked `aria-current="page"`. | Migrated profile menu to Astryx `DropdownMenu` (`DropdownMenuItem`, `DropdownMenuDivider`) and added `aria-current="page"` on active links. |
| 11 | `apps/web/src/components/CommandPalette.tsx` | Active keyboard selection did not scroll into view and palette omitted top-level routes (`/dashboard`, `/playground`, `/progress`, `/profile`, `/settings`, `/glossary`). | Migrated to Astryx `CommandPalette` + `createStaticSource` with grouped Navigation, Modules, Lessons, Labs, Challenges, and Glossary entries. |
| 12 | `apps/web/src/components/SiteFooter.tsx` | Hardcoded `#555e6b` on `#080a0f` dark background yielded ~3.0:1 contrast (below WCAG AA 4.5:1) and `#f4f5f2` clashed with `--bg` `#f6f7f9`. | Migrated footer shell to EXILO design tokens (`bg-bg-elevated`, `text-fg-muted`, `text-fg-subtle`, `border-border`) and bumped `11px` mono labels to `12px` (`text-xs`). |
| 13 | `apps/web/src/components/TopologyCanvas.tsx` | Used invalid Tailwind v3 `shadow-xs`, `transition-all`, sub-12px text, and hardcoded dark `#0b0e14` NSG edge label backgrounds in light mode. | Fixed to `shadow-sm`, `transition-colors duration-150`, `text-xs tabular-nums`, and CSS token-backed edge labels (`var(--canvas-surface)` / `var(--warning)`). |

### C. Design System Consistency (`unslop` + Astryx)

| # | Area / File | Problem Found | Fix Applied |
|---|---|---|---|
| 14 | `apps/web/src/app/glossary/page.tsx` + `GlossaryDirectory.tsx` | Narrow `max-w-5xl`, `font-semibold`, `text-[10px] uppercase`, `text-accent-cyan`, no search/filter. | Rebuilt at `max-w-[1440px]` with Astryx `TextInput` search + `TabList` category filter, `rounded-xl` cards, `font-medium` headings, and `12px` mono tags. |
| 15 | `apps/web/src/components/ProfileSection.tsx` | `max-w-4xl`, `uppercase tracking-wider`, `font-semibold`, mismatched `rounded-full` avatar, `text-[10px]`/`text-[11px]`. | Rebuilt at `max-w-[1440px]` with Astryx `Banner`, `Badge`, `Button`, aligned `rounded-xl` avatar, `tabular-nums`, and hairline-divided lab list. |
| 16 | `apps/web/src/components/VNetLessonPlayer.tsx` | `max-w-6xl`, `transition-all hover:scale-[1.01]`, `uppercase tracking-wider`, `font-semibold`, `text-[9px]`–`text-[11px]`, `width` bar animation. | Standardized to `max-w-[1440px]`, Astryx `Button`/`IconButton`/`Badge`, `scaleX` bar, `12px+` text, and `cubic-bezier(0.22, 1, 0.36, 1)`. |
| 17 | `apps/web/src/app/dashboard/page.tsx` & `progress/page.tsx` | Dashboard used `style={{ width }}` progress bars; both pages showed raw lesson/lab slug IDs (`azure-virtual-networks`) instead of titles. | Switched Dashboard bars to GPU-composited `scaleX` and resolved lesson/lab titles from `LESSONS`/`LABS`. |
| 18 | `apps/web/src/app/courses/az-104/[module]/page.tsx` | Container capped at `max-w-6xl` instead of `max-w-[1440px]`. | Widened to `max-w-[1440px]`. |
| 19 | `AuthPageView`, `VerifyEmailView`, `LinkedInShareModal`, `SimulatorWorkspace` | Contained `"Welcome back"`, exclamation marks (`"Email verified!"`, `"Lab Completed!"`, `"Challenge Passed!"`), and hardcoded `Inter` in share card canvas. | Rewrote copy to calm sentence case without exclamation marks and switched canvas rendering to `IBM Plex Sans` + `JetBrains Mono`. |

---

## 4. Verification Results

All automated checks passed with **zero failures**:

| Check | Command | Result |
|---|---|---|
| Workspace packages build | `npm run build:packages` | Passed (`@exilo/shared`, `@exilo/database`, `@exilo/simulation-engine`) |
| TypeScript check (all 5 workspaces) | `npm run typecheck` | Passed (0 errors) |
| Unit test suite | `npm test` | Passed (15/15 tests, including new `disassociateNsgFromSubnet` test) |
| Full production build | `npm run build` | Passed (all 59/59 Next.js static & SSG routes built) |
| Astryx theme sync check | `node node_modules/@astryxdesign/cli/clients/cli/bin/astryx.mjs theme build apps/web/src/theme/exiloTheme.ts --out apps/web/src/theme/exilo.css --check` | Passed (`exilo.css` up to date) |
| Astryx Doctor (`--built`) | `node node_modules/@astryxdesign/cli/clients/cli/bin/astryx.mjs doctor --built apps/web` | **14 pass, 0 fail, 1 warn** (`core-props`: 442 props checked, 0 invalid; `built-astryx-usage`: 55 imports across 17 files, 104 component uses; `built-astryx-styles` verified in `.next/static/css/`). The 1 remaining warning is `built-astryx-purity` for intentional Tailwind layout wrappers and bespoke simulator/canvas surfaces. |

---

## 5. Recommended Next Steps (Optional Follow-Ups)

1. **Simulator Inspector Forms:** Incrementally swap the remaining native `<select>` / `<input>` controls inside `SimulatorWorkspace.tsx`'s left `+ Create` panel and right `NSG Rule` form to Astryx `Selector`, `TextInput`, and `NumberInput` if you want full keyboard typeahead inside the simulator sidebars.
2. **Dark-Mode Visual QA:** Start `npm run dev` and visually spot-check `/`, `/dashboard`, `/courses/az-104`, `/learn/azure-virtual-networks`, `/labs/production-vnet`, `/glossary`, `/profile`, `/settings`, and `/login` in both light and dark modes at desktop (`1440px`) and mobile (`375px`) widths.
3. **Table & Toast Adoption:** Consider adopting Astryx `Table` for the `Progress` activity history table and Astryx `Toast` for transient clipboard/save feedback instead of inline notices.
