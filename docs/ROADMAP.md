# SkillForge — Implementation Roadmap

## Stage 1 — Research & Product Foundation (Complete)
- Design reference synthesis.
- `PRD.md`, `ARCHITECTURE.md`, `DATABASE.md`, `SIMULATOR.md`, `ROADMAP.md`, `DESIGN-SYSTEM.md`.

## Stage 2 — Frontend Foundation (Vertical Slice 1)
- Monorepo setup (`apps/web`, `apps/api`, `packages/shared`, `packages/simulation-engine`).
- Design tokens, light/dark theme toggle, editorial typography (Inter + JetBrains Mono).
- Global navigation + `Ctrl+K` / `Cmd+K` command palette.
- Landing page with live interactive VNet hero demo.
- Activity-derived dashboard, course catalog, AZ-104 curriculum (5 official domains).

## Stage 3 — Interactive Learning Engine (Vertical Slice 1)
- Complete **Azure Virtual Networks** interactive lesson (7 animated steps).
- Step-by-step playback controls, speed selector, keyboard shortcuts (`←`, `→`, `Space`, `R`), reduced-motion support.
- Real lesson progress tracking and knowledge checks.

## Stage 4 — Azure Networking Simulator (Vertical Slice 1)
- Pure deterministic simulation engine (`@skillforge/simulation-engine`).
- CIDR parsing, validation, parent containment, overlap detection, address utilization.
- VNet, Subnet, NSG, NIC, and VM management.
- NSG rule precedence evaluation & live traffic path tester.
- Dynamic React Flow topology canvas built strictly from simulation state.
- Simulated Azure CLI sharing the exact same state.
- Automated Vitest suite verifying critical simulator behavior.

## Stage 5 — Practical Labs & Challenges (Vertical Slice 1)
- Lab 1: *Build a Production-Ready Virtual Network* (Guided & Challenge modes).
- Challenge 1: *Fix the Misconfigured Web/DB Network* (Break & Fix mode).
- Deterministic evaluator with partial credit and clear failure explanations.

## Stage 6 — Persistence, Auth & Additional AZ-104 Domains (Next)
- Connect PostgreSQL + Prisma ORM migrations and HttpOnly session authentication.
- Implement remaining AZ-104 simulators: Identity & Governance (Entra ID, RBAC, Policy), Storage (Blob, SAS, Lifecycle), Compute (VMs, Scale Sets, App Service), and Monitoring (Metrics, Alerts, Logs).
- Add optional AI mentor provider abstraction for progressive Level 1–3 hints.
- Playwright end-to-end tests and production deployment.
