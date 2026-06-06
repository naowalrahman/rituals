import type { AppState } from "../types";
import { createInitialState, DEFAULT_TEMPLATES } from "../data/defaults";

const STORAGE_KEY = "daily-habits/state/v1";

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return reconcile(parsed);
  } catch {
    return createInitialState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable — fail quietly; the in-memory state still works.
  }
}

/** Defensive merge so a partial / older payload still yields a valid state. */
function reconcile(parsed: Partial<AppState>): AppState {
  const base = createInitialState();
  const templates =
    Array.isArray(parsed.templates) && parsed.templates.length > 0
      ? parsed.templates
      : DEFAULT_TEMPLATES.map((t) => ({ ...t }));
  return {
    version: parsed.version ?? base.version,
    templates,
    days: parsed.days && typeof parsed.days === "object" ? parsed.days : {},
  };
}

export { STORAGE_KEY };
