# SkillForge — Product Requirements Document (PRD)

## 1. Product Vision

**Core philosophy:** `LEARN → VISUALIZE → EXPERIMENT → BUILD → BREAK → FIX → PROVE`

SkillForge is a browser-based, simulation-first technical engineering learning platform. Learners understand complex infrastructure visually, experiment with deterministic simulated cloud resources, troubleshoot broken topologies, and prove practical competence without needing a real cloud account or incurring cloud bills.

## 2. Target Audience

- Students and self-taught developers entering cloud engineering.
- IT professionals transitioning to cloud administration.
- Certification candidates preparing for Microsoft **AZ-104**.
- Engineers expanding into adjacent infrastructure domains (future paths: AWS, Docker, Kubernetes, Linux, Networking, Databases, System Design).

## 3. Initial Scope & Truthfulness Boundary

- **First complete learning path:** Microsoft Azure Administrator (**AZ-104**).
- **First complete simulator:** Azure Virtual Networking (VNets, Subnets, NSGs, NICs, VMs, Route Tables, VNet Peering, DNS config).
- **Environment:** Simulated infrastructure only. SkillForge never deploys real Azure resources and never issues fake official certifications.
- **No fabricated data:** Dashboard metrics and portfolios are derived exclusively from real recorded learner activity.

## 4. Reference Pattern Extraction

| Reference | Patterns Extracted for SkillForge |
|---|---|
| `andrentfs.github.io/kubernetes-visual` | Step-by-step visual explanations, animated architecture diagrams, playback/pause controls, simulated CLI terminal, failure/troubleshooting scenarios, low-distraction layout. |
| `learnsystem.design` | Structured curriculum navigation, browser-based live simulators, system builder canvas, interactive parameter tweaking, clear progress organization. |
| `designed-to-scale.vercel.app` | Progressive visual storytelling, step-by-step traffic flow animation, tight coupling between narrative copy and diagram state. |

All branding, code, copy, and layouts in SkillForge are original.

## 5. Primary Routes

- `/` — Landing page with live interactive VNet demo
- `/dashboard` — Personal learning dashboard (activity-derived)
- `/courses` — Course catalog
- `/courses/az-104` — AZ-104 overview (5 official domains)
- `/courses/az-104/[module]` — Module detail and topic list
- `/learn/[lessonId]` — Interactive lesson engine with step-by-step playback
- `/labs` — Practical lab discovery
- `/labs/[labId]` — Full simulation workspace (React Flow + inspector + CLI)
- `/challenges` — Practical and Break & Fix challenges
- `/challenges/[challengeId]` — Challenge environment
- `/playground` — Open simulation playground
- `/progress` — Learning analytics
- `/portfolio/[username]` — Public evidence-backed learner portfolio
- `/glossary` — Technical glossary
- `/settings` — Theme, motion, and workspace preferences

## 6. Functional Requirements (Vertical Slice 1)

1. Global navigation shell with `Ctrl+K` / `Cmd+K` command palette.
2. Complete AZ-104 curriculum structure aligned to the official 5 domains.
3. Fully implemented interactive **Azure Virtual Networks** lesson (7 steps, play/pause/step/restart/speed, keyboard shortcuts, reduced-motion support).
4. Deterministic **Simulation Engine** (`@skillforge/simulation-engine`) completely independent of React.
5. Networking capabilities: VNet create/delete, Subnet create/delete with strict CIDR validation, parent containment checks, overlap detection, address utilization math, NSG creation & rule precedence evaluation, NIC/VM attachment, and simulated traffic evaluation.
6. Interactive topology canvas rendered dynamically from live simulation state via React Flow.
7. Simulated Azure CLI sharing the exact same state store as the visual UI.
8. Reusable practical lab engine supporting Guided, Challenge, and Break & Fix modes with deterministic rule-based validation.
9. Automated Vitest unit tests covering CIDR math, overlap detection, NSG rule evaluation, resource lifecycle, CLI execution, and lab validation.

## 7. Non-Functional Requirements

- Strict TypeScript across packages and apps.
- Light and dark editorial themes with a high-contrast dark technical canvas option for the simulator workspace.
- Keyboard-accessible controls and `prefers-reduced-motion` compliance.
- Deterministic, repeatable evaluation — never trust UI state alone for pass/fail scoring.
