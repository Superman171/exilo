# SkillForge — Database Design

## 1. Target Persistence Layer

PostgreSQL with Prisma ORM. Every record is scoped to a `User` to enforce ownership checks and user isolation.

## 2. Core Entities

### Identity & Progress
- `User`: `id`, `email`, `username`, `passwordHash`, `displayName`, `role`, `createdAt`, `updatedAt`
- `Session`: `id`, `userId`, `tokenHash`, `expiresAt`, `createdAt` (HttpOnly cookie managed server-side)
- `Course`: `id`, `slug`, `title`, `description`, `provider`, `status`
- `Module`: `id`, `courseId`, `slug`, `orderIndex`, `title`, `domain`, `status`
- `Lesson`: `id`, `moduleId`, `slug`, `orderIndex`, `title`, `estimatedMinutes`, `status`
- `LessonProgress`: `id`, `userId`, `lessonId`, `currentStep`, `completed`, `completedAt`, `updatedAt`

### Simulation & Labs
- `LabDefinition`: `id`, `slug`, `courseId`, `moduleSlug`, `title`, `difficulty`, `mode`, `estimatedMinutes`, `initialStateJson`, `rulesJson`
- `SimulationSession`: `id`, `userId`, `labId` (nullable for playground), `stateJson`, `activityLogJson`, `status`, `createdAt`, `updatedAt`
- `SimulationEvent`: `id`, `sessionId`, `resourceId`, `eventType`, `summary`, `payloadJson`, `createdAt`
- `LabAttempt`: `id`, `userId`, `labId`, `sessionId`, `mode`, `score`, `maxScore`, `passed`, `resultsJson`, `hintsUsed`, `durationSeconds`, `submittedAt`

### Evidence & Portfolio
- `SkillEvidence`: `id`, `userId`, `domain`, `skillSlug`, `sourceType` (`LAB` | `CHALLENGE`), `sourceId`, `score`, `earnedAt`
- `PortfolioSettings`: `userId`, `isPublic`, `headline`, `bio`, `showActivity`

## 3. State JSON Contract

`SimulationSession.stateJson` stores a versioned `SimulationState`:
- `schemaVersion`: number
- `subscriptionId`: string
- `resourceGroups`: Record<string, ResourceGroup>
- `resources`: Record<string, SimulatedResource>
- `events`: ActivityEvent[]
- `cliHistory`: CliHistoryEntry[]

## 4. Integrity Guarantees

- Unique constraint on `(userId, lessonId)` for `LessonProgress`.
- All `SimulationSession` mutations verify `session.userId === auth.userId`.
- `LabAttempt` rows are append-only audit records generated strictly by server-side evaluation.
