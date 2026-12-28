"use client";

import type { LabMode, UserActivityState } from "@exilo/shared";
import type { SimulationState } from "@exilo/simulation-engine";

const ACTIVITY_KEY = "exilo.activity.v1";
const SIM_PREFIX = "exilo.sim.v1.";
const NOTES_PREFIX = "exilo.notes.v1.";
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

export function loadActivity(): UserActivityState {
  if (typeof window === "undefined") return DEFAULT_ACTIVITY;
  try {
    const raw = window.localStorage.getItem(ACTIVITY_KEY);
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

export function saveActivity(next: UserActivityState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACTIVITY_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("exilo-activity-updated"));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordLessonStep(lessonId: string, stepIndex: number): void {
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

export interface LocalLessonNote {
  content: string;
  updatedAt: string | null;
}

export function loadLessonNoteLocal(lessonId: string): LocalLessonNote {
  if (typeof window === "undefined") return { content: "", updatedAt: null };
  try {
    const raw = window.localStorage.getItem(NOTES_PREFIX + lessonId);
    if (!raw) return { content: "", updatedAt: null };
    const parsed = JSON.parse(raw) as Partial<LocalLessonNote>;
    return {
      content: typeof parsed.content === "string" ? parsed.content : "",
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : null
    };
  } catch {
    return { content: "", updatedAt: null };
  }
}

export function saveLessonNoteLocal(lessonId: string, content: string): LocalLessonNote {
  const updatedAt = new Date().toISOString();
  const payload: LocalLessonNote = { content, updatedAt };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(NOTES_PREFIX + lessonId, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }
  return payload;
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
