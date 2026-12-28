"use client";

import { LABS, type LabMode } from "@exilo/shared";
import {
  evaluateLab,
  type LabEvaluationResult,
  type SimulationState
} from "@exilo/simulation-engine";

// Always call same-origin /api/* (proxied by Next.js rewrites to exilo-api)
export const API_BASE = "";

export interface ServerLabEvaluation extends LabEvaluationResult {
  evaluatedBy?: "server" | "local";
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

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {})
    }
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof (data as { error?: unknown }).error === "string"
        ? (data as { error: string }).error
        : `Request failed (${res.status})`;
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

export async function evaluateLabOnServer(params: {
  labId: string;
  state: SimulationState;
  mode: LabMode;
  hintsUsed: number;
  durationSeconds?: number;
}): Promise<ServerLabEvaluation> {
  try {
    return await apiFetch<ServerLabEvaluation>("/api/validate", {
      method: "POST",
      body: JSON.stringify({
        labId: params.labId,
        state: params.state
      })
    });
  } catch {
    // Fallback to deterministic local evaluation if the API server is unreachable
    const lab = LABS.find((l) => l.id === params.labId);
    if (!lab) {
      throw new Error(`Lab "${params.labId}" not found`);
    }
    const localResult = evaluateLab(params.state, lab);
    return { ...localResult, evaluatedBy: "local" };
  }
}
