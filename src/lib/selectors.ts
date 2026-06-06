import type {
  AppState,
  DayRecord,
  ResolvedItem,
  RoutineType,
} from "../types";
import type { ISODate } from "./date";

export const ROUTINES: RoutineType[] = ["morning", "evening"];

export function getDay(state: AppState, date: ISODate): DayRecord | undefined {
  return state.days[date];
}

/**
 * The concrete checklist for a routine on a given day: active templates that
 * had started by that date (minus per-day hidden ones) plus that day's custom
 * items, each annotated with its completion state.
 */
export function resolveItems(
  state: AppState,
  date: ISODate,
  type: RoutineType,
): ResolvedItem[] {
  const day = state.days[date];
  const hidden = new Set(day?.hiddenTemplateIds ?? []);
  const completed = day?.completed ?? {};

  const fromTemplates: ResolvedItem[] = state.templates
    .filter(
      (t) =>
        t.type === type &&
        !t.archived &&
        t.createdAt <= date &&
        !hidden.has(t.id),
    )
    .sort((a, b) => a.order - b.order)
    .map((t) => ({
      id: t.id,
      type: t.type,
      title: t.title,
      description: t.description,
      custom: false,
      completed: completed[t.id] === true,
    }));

  const fromCustom: ResolvedItem[] = (day?.customItems ?? [])
    .filter((c) => c.type === type)
    .map((c) => ({
      id: c.id,
      type: c.type,
      title: c.title,
      description: c.description,
      custom: true,
      completed: completed[c.id] === true,
    }));

  return [...fromTemplates, ...fromCustom];
}

export interface RoutineProgress {
  total: number;
  done: number;
  /** Whole routine done (has items and all are checked). */
  complete: boolean;
  /** 0..1; 0 when there are no items. */
  ratio: number;
}

export function routineProgress(
  state: AppState,
  date: ISODate,
  type: RoutineType,
): RoutineProgress {
  const items = resolveItems(state, date, type);
  const total = items.length;
  const done = items.filter((i) => i.completed).length;
  return {
    total,
    done,
    complete: total > 0 && done === total,
    ratio: total === 0 ? 0 : done / total,
  };
}

/** Combined progress across both routines for a day. */
export function dayProgress(state: AppState, date: ISODate): RoutineProgress {
  const morning = routineProgress(state, date, "morning");
  const evening = routineProgress(state, date, "evening");
  const total = morning.total + evening.total;
  const done = morning.done + evening.done;
  return {
    total,
    done,
    complete: total > 0 && done === total,
    ratio: total === 0 ? 0 : done / total,
  };
}

/** A "perfect day" requires both routines to be individually complete. */
export function isPerfectDay(state: AppState, date: ISODate): boolean {
  return (
    routineProgress(state, date, "morning").complete &&
    routineProgress(state, date, "evening").complete
  );
}
