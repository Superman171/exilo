# EXILO

**`LEARN → VISUALIZE → EXPERIMENT → BUILD → BREAK → FIX → PROVE`**

EXILO is a visual, interactive, simulation-based technical engineering learning platform. Learners understand cloud infrastructure visually, experiment with deterministic simulated resources, troubleshoot broken topologies, and unlock verified practical skills—all in the browser without needing a real cloud account or incurring cloud costs.

- **Live Frontend:** https://exilo-eight.vercel.app
- **Live Backend API:** https://exilo-api.vercel.app

> **Simulation Boundary:** EXILO runs entirely on deterministic simulated infrastructure. It never deploys real Azure resources and never issues official certifications.

## Key Features

- **AZ-104 Curriculum:** 12 interactive modules and 16 lessons structured around the 5 official Microsoft Azure Administrator (AZ-104) domains, complete with private study notes and a searchable technical glossary.
- **Deterministic Simulation Engine (`@exilo/simulation-engine`):** Pure TypeScript engine with zero UI dependencies supporting Virtual Networks (VNets), Subnets, CIDR validation & overlap detection, Network Security Groups (NSGs) with rule precedence and inline rule editing (`addNsgRule`, `updateNsgRule`, `deleteNsgRule`), NICs, VMs, traffic evaluation, and preset topologies.
- **Interactive Visual Topology, CLI & Playground Guide:** Live React Flow topology canvas paired with a resource inspector, inline NSG rule editor, simulated Azure CLI sharing the exact same state store, and a built-in **Guide & Rules** panel/modal with one-click CLI examples.
- **Timed Challenges, Break & Fix Labs & Validation:** Deterministic server-side validation (`evaluateLab`) with live challenge countdown timers, processing feedback, celebratory pass modals, and an open sandbox playground.
- **Verified Accounts, Profile & Skills:** Session-authenticated learner accounts with 6-digit email OTP verification (via Gmail SMTP / Nodemailer or Resend), first-party `/api/*` cookie proxying, cross-tab session sync, Supabase PostgreSQL + Prisma persistence, and a unified **Profile & Skills** section (`/profile`).
- **Performance, Themes & Accessibility:** Turbopack dev server, static pre-rendering (`generateStaticParams`), lazy-loaded heavy panels, adaptive light/dark themes with an interactive ASCII-wave brand footer, global `Ctrl+K` / `Cmd+K` command palette, and `prefers-reduced-motion` support.

## Monorepo Architecture

EXILO is organized as an npm workspaces modular monolith:

```text
Exilo/
├── apps/
│   ├── web/                    # Next.js 15 (App Router + Turbopack), React 19, Tailwind CSS, React Flow, Framer Motion
│   └── api/                    # Express 5, TypeScript, Zod, cookie auth, OTP email mailer, mentor & simulation APIs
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
- **PostgreSQL** database (e.g. local PostgreSQL or Supabase)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and update `DATABASE_URL` and optional mail settings for your environment:

```bash
cp .env.example .env
```

Environment variables in `.env.example`:

| Variable | Default | Description |
| --- | --- | --- |
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/exilo?schema=public` | PostgreSQL connection string for Prisma (use Session Pooler port `5432` on Supabase for `db:push`) |
| `PORT` | `4000` | Port for `@exilo/api` |
| `WEB_ORIGIN` | `http://localhost:3000` | Allowed CORS origin for `@exilo/web` |
| `SESSION_COOKIE_NAME` | `exilo_session` | Auth session cookie name |
| `SESSION_TTL_DAYS` | `7` | Session lifetime in days |
| `SMTP_HOST` / `SMTP_PORT` | `smtp.gmail.com` / `465` | SMTP server for 6-digit email verification (no custom domain required) |
| `SMTP_USER` / `SMTP_PASS` | *(optional)* | Gmail address and 16-character Gmail App Password |
| `RESEND_API_KEY` / `MAIL_FROM` | *(optional)* | Alternative Resend API key and sender address |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | Backend API base URL proxied by Next.js `/api/*` rewrites |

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

# Terminal 2 — Next.js web app with Turbopack (http://localhost:3000)
npm run dev
```

## Deployment (Vercel + Supabase)

Both apps include ready-to-deploy `vercel.json` configs (`apps/web/vercel.json` and `apps/api/vercel.json`):

1. **Database (Supabase):** Create a PostgreSQL project and run `npm run db:push` and `npm run db:seed` against the Session Pooler URL (`port 5432`).
2. **Backend (`apps/api`):** Deploy as a Vercel project with Root Directory `apps/api` and env vars `DATABASE_URL`, `WEB_ORIGIN`, `SESSION_COOKIE_NAME`, `SESSION_TTL_DAYS`, and `SMTP_USER` + `SMTP_PASS` (or `RESEND_API_KEY`).
3. **Frontend (`apps/web`):** Deploy as a Vercel project with Root Directory `apps/web` and env var `NEXT_PUBLIC_API_URL` pointing to your deployed API URL. Next.js proxies `/api/*` as first-party requests so auth cookies work reliably across all browsers and tabs.

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js frontend (`@exilo/web`) with Turbopack |
| `npm run dev:api` | Start the Express API server (`@exilo/api`) with `tsx watch` |
| `npm run build` | Build all packages and apps in dependency order |
| `npm run build:packages` | Build `@exilo/shared`, `@exilo/database`, and `@exilo/simulation-engine` |
| `npm run typecheck` | Run TypeScript typechecking across all workspaces |
| `npm run test` | Run the Vitest test suite once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run db:generate` | Generate the Prisma client |
| `npm run db:push` | Push the Prisma schema to PostgreSQL |
| `npm run db:migrate` | Run Prisma migrations in development |
| `npm run db:seed` | Seed the database with initial AZ-104 curriculum data |

## Documentation

Detailed design and engineering documentation lives in [`docs/`](docs/):

- [PRD](docs/PRD.md) — Product vision, routes, and functional requirements
- [Architecture](docs/ARCHITECTURE.md) — Monorepo boundaries, state management, and security principles
- [Database](docs/DATABASE.md) — Data model and PostgreSQL/Prisma design
- [Simulator](docs/SIMULATOR.md) — Simulation engine design, networking rules, and CLI behavior
- [Design System](docs/DESIGN-SYSTEM.md) — Visual tokens, typography, and motion guidelines
- [Roadmap](docs/ROADMAP.md) — Planned milestones and future infrastructure tracks
