# SkillForge — Architecture

## 1. Modular Monolith & Monorepo Layout

SkillForge uses npm workspaces to separate domain logic, learning content, simulation engine, UI, and API transport without microservice overhead.

```text
SkillForge/
├── apps/
│   ├── web/                    # Next.js App Router, TypeScript, Tailwind, React Flow
│   └── api/                    # Node.js + Express + TypeScript + Zod REST API
├── packages/
│   ├── shared/                 # Domain types, AZ-104 curriculum, glossary, lab specs
│   └── simulation-engine/      # Pure deterministic simulation, CIDR math, NSG, CLI, evaluator
├── docs/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   ├── SIMULATOR.md
│   ├── ROADMAP.md
│   └── DESIGN-SYSTEM.md
└── package.json                # npm workspaces root
```

## 2. Dependency Boundaries

```text
apps/web  ──▶  @skillforge/simulation-engine  ──▶  @skillforge/shared
apps/api  ──▶  @skillforge/simulation-engine  ──▶  @skillforge/shared
```

- `@skillforge/simulation-engine` has **zero** browser, DOM, React, or Express dependencies.
- All resource mutations flow through pure engine functions (`createVNet`, `createSubnet`, `createNsg`, `addNsgRule`, `createNic`, `createVm`, `deleteResource`, `executeCliCommand`, `evaluateTraffic`).
- Lab and challenge validation runs deterministically on the simulation state snapshot (`evaluateLab`).

## 3. State Management & Persistence

- **Vertical Slice 1:** Simulation state snapshots serialize cleanly to JSON. The web workspace persists snapshots to `localStorage` automatically so refreshes preserve environments, and the Express API exposes `/api/health`, `/api/simulations`, `/api/simulations/:id/actions`, `/api/simulations/:id/cli`, and `/api/simulations/:id/validate` backed by server-side state validation.
- **Target Production Storage:** PostgreSQL + Prisma ORM (see `docs/DATABASE.md`), reusing the exact same JSON state schema and validation engine.

## 4. Extensibility to Future Tracks

Adding AWS, Docker, Kubernetes, or Linux requires only:
1. New curriculum metadata in `packages/shared`.
2. A new domain simulator module inside `packages/simulation-engine` implementing the shared `SimulatedResource` contract and lifecycle states.
3. A track-specific topology node renderer in `apps/web`.

The global shell, command palette, lesson playback engine, lab runner, CLI parser shell, progress tracker, and portfolio remain unchanged.

## 5. Security Principles

- No arbitrary shell execution — CLI commands are parsed by a strict token parser and dispatched to typed simulation actions.
- All API inputs are validated with Zod.
- Deterministic validation engine determines pass/fail outcomes; optional AI mentors can only explain or hint.
- No hardcoded secrets or fake deployment claims.
