# SkillForge

**`LEARN → VISUALIZE → EXPERIMENT → BUILD → BREAK → FIX → PROVE`**

SkillForge is a visual, interactive, simulation-based technical engineering learning platform. Learners understand cloud infrastructure visually, experiment with deterministic simulated resources, troubleshoot broken topologies, and build an evidence-backed portfolio—all in the browser without needing a real cloud account or incurring cloud costs.

> **Simulation Boundary:** SkillForge runs entirely on deterministic simulated infrastructure. It never deploys real Azure resources and never issues official certifications.

## Key Features

- **AZ-104 Curriculum:** Structured around the 5 official Microsoft Azure Administrator (AZ-104) domains with interactive, step-by-step lessons, notes, and a searchable technical glossary.
- **Deterministic Simulation Engine (`@skillforge/simulation-engine`):** Pure TypeScript engine with zero UI dependencies supporting Virtual Networks (VNets), Subnets, CIDR validation & overlap detection, Network Security Groups (NSGs) with rule precedence, NICs, VMs, traffic evaluation, and preset topologies.
- **Interactive Visual Topology & CLI Workspace:** Live React Flow topology canvas paired with a resource inspector and a simulated Azure CLI sharing the exact same state store.
- **Guided Labs, Challenges & Break-and-Fix Scenarios:** Deterministic rule-based lab evaluation (`evaluateLab`) and an open sandbox playground.
- **Accounts, Progress & Public Portfolio:** Session-authenticated learner accounts, PostgreSQL/Prisma persistence, activity-derived progress analytics, and shareable public portfolios.
- **Command Palette & Accessibility:** Global `Ctrl+K` / `Cmd+K` navigation, keyboard-accessible lesson controls, light/dark themes, and `prefers-reduced-motion` support.

## Monorepo Architecture

SkillForge is organized as an npm workspaces modular monolith:

```text
SkillForge/
├── apps/
│   ├── web/                    # Next.js 15 (App Router), React 19, Tailwind CSS, React Flow, Framer Motion
│   └── api/                    # Express 5, TypeScript, Zod, cookie-based auth, mentor & simulation APIs
├── packages/
│   ├── shared/                 # Domain types, AZ-104 curriculum, lessons, labs, and glossary
│   ├── database/               # Prisma schema, PostgreSQL client, and seed script
│   └── simulation-engine/      # Pure deterministic networking, CIDR, NSG, CLI, and lab evaluator
├── docs/                       # Product, architecture, database, simulator, design system & roadmap docs
├── package.json                # npm workspaces root scripts
├── tsconfig.base.json          # Shared TypeScript configuration
└── vitest.config.ts            # Vitest test configuration
```

## Getting Started

### Prerequisites

- **Node.js** 20+ and **npm**
- **PostgreSQL** database (required for the API server and Prisma persistence)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and update `DATABASE_URL` and any other settings for your local environment:

```bash
cp .env.example .env
```

Default environment variables in `.env.example`:

| Variable | Default | Description |
| --- | --- | --- |
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/skillforge?schema=public` | PostgreSQL connection string for Prisma |
| `PORT` | `4000` | Port for `@skillforge/api` |
| `WEB_ORIGIN` | `http://localhost:3000` | Allowed CORS origin for `@skillforge/web` |
| `SESSION_COOKIE_NAME` | `sf_session` | Auth session cookie name |
| `SESSION_TTL_DAYS` | `7` | Session lifetime in days |

### 3. Set up the database & build shared packages

```bash
npm run db:generate
npm run db:push
npm run db:seed
npm run build:packages
```

### 4. Run the development servers

Start the API server and the web app in separate terminals:

```bash
# Terminal 1 — API server (http://localhost:4000)
npm run dev:api

# Terminal 2 — Next.js web app (http://localhost:3000)
npm run dev
```

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js frontend (`@skillforge/web`) |
| `npm run dev:api` | Start the Express API server (`@skillforge/api`) with `tsx watch` |
| `npm run build` | Build all packages and apps in dependency order |
| `npm run build:packages` | Build `@skillforge/shared`, `@skillforge/database`, and `@skillforge/simulation-engine` |
| `npm run typecheck` | Run TypeScript typechecking across all workspaces |
| `npm run test` | Run the Vitest test suite once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run db:generate` | Generate the Prisma client |
| `npm run db:push` | Push the Prisma schema to PostgreSQL |
| `npm run db:migrate` | Run Prisma migrations in development |
| `npm run db:seed` | Seed the database with initial data |

## Documentation

Detailed design and engineering documentation lives in [`docs/`](docs/):

- [PRD](docs/PRD.md) — Product vision, routes, and functional requirements
- [Architecture](docs/ARCHITECTURE.md) — Monorepo boundaries, state management, and security principles
- [Database](docs/DATABASE.md) — Data model and PostgreSQL/Prisma design
- [Simulator](docs/SIMULATOR.md) — Simulation engine design, networking rules, and CLI behavior
- [Design System](docs/DESIGN-SYSTEM.md) — Visual tokens, typography, and motion guidelines
- [Roadmap](docs/ROADMAP.md) — Planned milestones and future infrastructure tracks
