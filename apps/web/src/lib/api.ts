"use client";

import type { LabMode } from "@exilo/shared";
import type { LabEvaluationResult, SimulationState } from "@exilo/simulation-engine";

// Always call same-origin /api/* (proxied by Next.js rewrites to exilo-api)
// so auth cookies are 100% first-party across all browsers and tabs.
export const API_BASE = "";

export const AUTH_CACHE_KEY = "exilo.auth.user.v1";

export function loadCachedAuthUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (parsed && typeof parsed.id === "string" && typeof parsed.username === "string") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveCachedAuthUser(user: AuthUser | null): void {
  if (typeof window === "undefined") return;
  try {
    if (user) {
      window.localStorage.setItem(AUTH_CACHE_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(AUTH_CACHE_KEY);
    }
  } catch {
    // ignore storage quota errors
  }
}

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  role: string;
  headline?: string;
  createdAt: string;
}

export interface ServerLabEvaluation extends LabEvaluationResult {
  evaluatedBy?: "server";
  attemptId?: string;
}

export interface MentorHintResponse {
  provider: string;
  level: 1 | 2 | 3;
  title: string;
  message: string;
  focusResource?: string;
  suggestedAction?: string;
  remainingFailures?: number;
}

export async function requestMentorHint(params: {
  labId?: string;
  lessonId?: string;
  state?: SimulationState;
  hintLevel: 1 | 2 | 3;
  question?: string;
}): Promise<MentorHintResponse> {
  return await apiFetch<MentorHintResponse>("/api/mentor/hint", {
    method: "POST",
    body: JSON.stringify(params)
  });
}

export interface AccountLessonNote {
  lessonSlug: string;
  content: string;
  updatedAt: string | null;
}

export async function fetchLessonNote(lessonSlug: string): Promise<AccountLessonNote> {
  return await apiFetch<AccountLessonNote>(`/api/notes/${encodeURIComponent(lessonSlug)}`, {
    method: "GET"
  });
}

export async function saveLessonNote(lessonSlug: string, content: string): Promise<AccountLessonNote> {
  return await apiFetch<AccountLessonNote>(`/api/notes/${encodeURIComponent(lessonSlug)}`, {
    method: "PUT",
    body: JSON.stringify({ content })
  });
}

export interface ServerWorkspaceSimulation {
  id: string;
  workspaceKey: string;
  state: SimulationState;
  updatedAt: string;
}

export async function fetchWorkspaceSimulation(params: {
  workspaceKey: string;
  presetId: string;
  labSlug?: string;
}): Promise<ServerWorkspaceSimulation> {
  const qs = new URLSearchParams({ presetId: params.presetId });
  if (params.labSlug) qs.set("labSlug", params.labSlug);
  return await apiFetch<ServerWorkspaceSimulation>(
    `/api/simulations/workspace/${encodeURIComponent(params.workspaceKey)}?${qs.toString()}`,
    { method: "GET" }
  );
}

export async function saveWorkspaceSimulation(params: {
  workspaceKey: string;
  state: SimulationState;
  presetId?: string;
  labSlug?: string;
}): Promise<{ id: string; workspaceKey: string; updatedAt: string }> {
  return await apiFetch<{ id: string; workspaceKey: string; updatedAt: string }>(
    `/api/simulations/workspace/${encodeURIComponent(params.workspaceKey)}`,
    {
      method: "PUT",
      body: JSON.stringify({
        state: params.state,
        presetId: params.presetId,
        labSlug: params.labSlug
      })
    }
  );
}

export async function resetWorkspaceSimulation(params: {
  workspaceKey: string;
  presetId: string;
  labSlug?: string;
}): Promise<ServerWorkspaceSimulation> {
  return await apiFetch<ServerWorkspaceSimulation>(
    `/api/simulations/workspace/${encodeURIComponent(params.workspaceKey)}/reset`,
    {
      method: "POST",
      body: JSON.stringify({
        presetId: params.presetId,
        labSlug: params.labSlug
      })
    }
  );
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(init.headers ?? {})
      }
    });
  } catch {
    const err = new Error("Unable to reach the server right now. Check your connection and try again.") as Error & {
      status?: number;
      data?: Record<string, unknown>;
    };
    err.status = 0;
    throw err;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fallbackMessage =
      res.status === 502 || res.status === 503 || res.status === 504
        ? "Service is temporarily unavailable. Please try again in a moment."
        : `Request failed (${res.status})`;
    const message =
      typeof (data as { error?: unknown }).error === "string"
        ? (data as { error: string }).error
        : fallbackMessage;
    const err = new Error(message) as Error & {
      status?: number;
      data?: Record<string, unknown>;
    };
    err.status = res.status;
    err.data = data as Record<string, unknown>;
    throw err;
  }
  return data as T;
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const signal =
      typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
        ? AbortSignal.timeout(8000)
        : undefined;
    const data = await apiFetch<{ user: AuthUser | null }>("/api/auth/me", {
      method: "GET",
      signal
    });
    const confirmedUser = data.user ?? null;
    saveCachedAuthUser(confirmedUser);
    return confirmedUser;
  } catch {
    // Keep cached user on transient network/cold-start failure instead of flashing "Sign in"
    return loadCachedAuthUser();
  }
}

export async function updateUserProfile(payload: {
  displayName: string;
  username: string;
  headline?: string;
}): Promise<AuthUser> {
  const data = await apiFetch<{ user: AuthUser }>("/api/auth/profile", {
    method: "PUT",
    body: JSON.stringify(payload)
  });
  saveCachedAuthUser(data.user);
  return data.user;
}

export async function loginWithEmail(email: string, password: string): Promise<AuthUser> {
  const data = await apiFetch<{ user: AuthUser }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
  saveCachedAuthUser(data.user);
  return data.user;
}

export interface RegisterResponse {
  requiresVerification: boolean;
  email: string;
  emailSent: boolean;
  devCode?: string;
}

export async function registerAccount(payload: {
  email: string;
  username: string;
  password: string;
  displayName: string;
}): Promise<RegisterResponse> {
  return await apiFetch<RegisterResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function verifyEmailCode(email: string, code: string): Promise<{ ok: boolean; verified: boolean; email: string }> {
  return await apiFetch<{ ok: boolean; verified: boolean; email: string }>("/api/auth/verify-email", {
    method: "POST",
    body: JSON.stringify({ email, code })
  });
}

export async function resendVerificationCode(email: string): Promise<{ ok: boolean; email: string; emailSent: boolean; devCode?: string }> {
  return await apiFetch<{ ok: boolean; email: string; emailSent: boolean; devCode?: string }>(
    "/api/auth/resend-verification",
    {
      method: "POST",
      body: JSON.stringify({ email })
    }
  );
}

export async function requestPasswordReset(
  email: string
): Promise<{ ok: boolean; email: string; emailSent: boolean; devCode?: string }> {
  return await apiFetch<{ ok: boolean; email: string; emailSent: boolean; devCode?: string }>(
    "/api/auth/forgot-password",
    {
      method: "POST",
      body: JSON.stringify({ email })
    }
  );
}

export async function resetPasswordWithCode(payload: {
  email: string;
  code: string;
  newPassword: string;
}): Promise<{ ok: boolean; reset: boolean; email: string }> {
  return await apiFetch<{ ok: boolean; reset: boolean; email: string }>(
    "/api/auth/reset-password",
    {
      method: "POST",
      body: JSON.stringify(payload)
    }
  );
}

export async function logoutAccount(): Promise<void> {
  try {
    await apiFetch<{ ok: boolean }>("/api/auth/logout", { method: "POST" });
  } finally {
    saveCachedAuthUser(null);
  }
}

export interface ServerProgressResponse {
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

export async function fetchServerProgress(): Promise<ServerProgressResponse | null> {
  try {
    return await apiFetch<ServerProgressResponse>("/api/progress", { method: "GET" });
  } catch {
    return null;
  }
}

export async function saveLessonProgressOnServer(
  lessonId: string,
  payload: { currentStep: number; completed: boolean; score?: number }
): Promise<void> {
  try {
    await apiFetch(`/api/lessons/${encodeURIComponent(lessonId)}/progress`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  } catch {
    // Ignore when unauthenticated or lesson slug not seeded
  }
}

export async function evaluateLabOnServer(params: {
  labId: string;
  state: SimulationState;
  mode: LabMode;
  hintsUsed: number;
  durationSeconds?: number;
}): Promise<ServerLabEvaluation> {
  try {
    return await apiFetch<ServerLabEvaluation>(`/api/labs/${encodeURIComponent(params.labId)}/evaluate`, {
      method: "POST",
      body: JSON.stringify({
        state: params.state,
        mode: params.mode,
        hintsUsed: params.hintsUsed,
        durationSeconds: params.durationSeconds ?? 0
      })
    });
  } catch (err) {
    const status = (err as { status?: number }).status;
    if (status === 401) {
      // Guest users still receive deterministic server-side evaluation via /api/validate
      return await apiFetch<ServerLabEvaluation>("/api/validate", {
        method: "POST",
        body: JSON.stringify({
          labId: params.labId,
          state: params.state
        })
      });
    }
    throw err;
  }
}
