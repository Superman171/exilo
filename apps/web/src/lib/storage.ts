"use client";

import type { LabMode, UserActivityState } from "@exilo/shared";
import type { SimulationState } from "@exilo/simulation-engine";

const LEGACY_ACTIVITY_KEY = "exilo.activity.v1";
const ACTIVITY_KEY_PREFIX = "exilo.activity.v2.";
const AUTH_CACHE_KEY = "exilo.auth.user.v1";
const SIM_PREFIX = "exilo.sim.v1.";
const THEME_KEY = "exilo.theme.v1";

export const DEFAULT_ACTIVITY: UserActivityState = {
  completedLessons: {},
  completedTopics: {},
  lessonCurrentStep: {},
  completedLabs: {},
  profile: {
    displayName: "Learner",
    username: "learner",
    headline: "Cloud Engineering Track · AZ-104"
  }
};

export function getActiveUserId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { id?: unknown };
    return typeof parsed?.id === "string" && parsed.id.length > 0 ? parsed.id : null;
  } catch {
    return null;
  }
}

export function clearLegacyActivity(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LEGACY_ACTIVITY_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadActivity(explicitUserId?: string | null): UserActivityState {
  if (typeof window === "undefined") return DEFAULT_ACTIVITY;
  const userId = explicitUserId !== undefined ? explicitUserId : getActiveUserId();
  if (!userId) return DEFAULT_ACTIVITY;

  try {
    const raw = window.localStorage.getItem(ACTIVITY_KEY_PREFIX + userId);
    if (!raw) return DEFAULT_ACTIVITY;
    const parsed = JSON.parse(raw) as Partial<UserActivityState>;
    return {
      completedLessons: parsed.completedLessons ?? {},
      completedTopics: parsed.completedTopics ?? {},
      lessonCurrentStep: parsed.lessonCurrentStep ?? {},
      completedLabs: parsed.completedLabs ?? {},
      profile: {
        ...DEFAULT_ACTIVITY.profile,
        ...(parsed.profile ?? {})
      }
    };
  } catch {
    return DEFAULT_ACTIVITY;
  }
}

export function saveActivity(next: UserActivityState, explicitUserId?: string | null): void {
  if (typeof window === "undefined") return;
  const userId = explicitUserId !== undefined ? explicitUserId : getActiveUserId();
  if (!userId) return;

  try {
    window.localStorage.setItem(ACTIVITY_KEY_PREFIX + userId, JSON.stringify(next));
    window.dispatchEvent(new Event("exilo-activity-updated"));
  } catch {
    // Ignore storage quota errors
  }
}

export function mergeServerProgress(
  userId: string,
  server: {
    lessonProgress: Array<{
      currentStep: number;
      completed: boolean;
      score: number | null;
      completedAt: string | null;
      updatedAt: string;
      lesson: { slug: string; title: string };
    }>;
    labAttempts: Array<{
      mode: string;
      score: number;
      maxScore: number;
      passed: boolean;
      hintsUsed: number;
      submittedAt: string;
      lab: { slug: string; title: string; moduleSlug: string };
    }>;
  }
): void {
  if (typeof window === "undefined" || !userId) return;
  const current = loadActivity(userId);
  const nextLessons = { ...current.completedLessons };
  const nextSteps = { ...current.lessonCurrentStep };
  const nextLabs = { ...current.completedLabs };

  for (const lp of server.lessonProgress) {
    const slug = lp.lesson.slug;
    if (typeof lp.currentStep === "number") {
      nextSteps[slug] = Math.max(nextSteps[slug] ?? 0, lp.currentStep);
    }
    if (lp.completed) {
      nextLessons[slug] = {
        completedAt: lp.completedAt ?? lp.updatedAt,
        score: lp.score ?? nextLessons[slug]?.score
      };
    }
  }

  for (const attempt of server.labAttempts) {
    const slug = attempt.lab.slug;
    const prev = nextLabs[slug];
    const mode: LabMode =
      attempt.mode === "break-fix" || attempt.mode === "challenge" ? attempt.mode : "guided";
    if (!prev || attempt.score >= prev.score || (attempt.passed && !prev.passed)) {
      nextLabs[slug] = {
        score: attempt.score,
        maxScore: attempt.maxScore,
        passed: attempt.passed,
        mode,
        hintsUsed: attempt.hintsUsed,
        completedAt: attempt.submittedAt
      };
    }
  }

  saveActivity(
    {
      ...current,
      completedLessons: nextLessons,
      lessonCurrentStep: nextSteps,
      completedLabs: nextLabs
    },
    userId
  );
}

export function recordLessonStep(lessonId: string, stepIndex: number): void {
  if (!getActiveUserId()) return;
  const current = loadActivity();
  saveActivity({
    ...current,
    lessonCurrentStep: {
      ...current.lessonCurrentStep,
      [lessonId]: stepIndex
    }
  });
}

export function toggleTopicComplete(topicId: string): boolean {
  if (!getActiveUserId()) return false;
  const current = loadActivity();
  const nextTopics = { ...(current.completedTopics ?? {}) };
  let isNowDone = false;
  if (nextTopics[topicId]) {
    delete nextTopics[topicId];
  } else {
    nextTopics[topicId] = { completedAt: new Date().toISOString() };
    isNowDone = true;
  }
  saveActivity({
    ...current,
    completedTopics: nextTopics
  });
  return isNowDone;
}

export function setModuleTopicsComplete(
  topicIds: string[],
  lessonIds: string[],
  done: boolean
): void {
  if (!getActiveUserId()) return;
  const current = loadActivity();
  const nextTopics = { ...(current.completedTopics ?? {}) };
  const nextLessons = { ...current.completedLessons };
  const now = new Date().toISOString();

  for (const id of topicIds) {
    if (done) {
      nextTopics[id] = { completedAt: now };
    } else {
      delete nextTopics[id];
    }
  }
  for (const lid of lessonIds) {
    if (done) {
      if (!nextLessons[lid]) {
        nextLessons[lid] = { completedAt: now };
      }
    } else {
      delete nextLessons[lid];
    }
  }

  saveActivity({
    ...current,
    completedTopics: nextTopics,
    completedLessons: nextLessons
  });
}

export function markLessonComplete(lessonId: string, score?: number): void {
  if (!getActiveUserId()) return;
  const current = loadActivity();
  saveActivity({
    ...current,
    completedLessons: {
      ...current.completedLessons,
      [lessonId]: {
        completedAt: new Date().toISOString(),
        score
      }
    }
  });
}

export function recordLabAttempt(
  labId: string,
  payload: {
    score: number;
    maxScore: number;
    passed: boolean;
    mode: LabMode;
    hintsUsed: number;
  }
): void {
  if (!getActiveUserId()) return;
  const current = loadActivity();
  const prev = current.completedLabs[labId];
  // Keep best attempt or update when newly passed
  if (!prev || payload.score >= prev.score || (payload.passed && !prev.passed)) {
    saveActivity({
      ...current,
      completedLabs: {
        ...current.completedLabs,
        [labId]: {
          ...payload,
          completedAt: new Date().toISOString()
        }
      }
    });
  }
}

export function loadSimulationState(key: string): SimulationState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SIM_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SimulationState;
    if (!parsed || typeof parsed !== "object" || !parsed.resources || !parsed.resourceGroups) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveSimulationState(key: string, state: SimulationState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SIM_PREFIX + key, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSimulationState(key: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SIM_PREFIX + key);
}

export function loadTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  const saved = window.localStorage.getItem(THEME_KEY);
  return saved === "dark" ? "dark" : "light";
}

export function saveTheme(theme: "light" | "dark"): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(THEME_KEY, theme);
}
