import type { AppState, RoutineType } from "../types";
import {
  addDays,
  diffDays,
  fromKey,
  todayKey,
  WEEKDAYS,
  type ISODate,
} from "./date";
import {
  isPerfectDay,
  resolveItems,
  routineProgress,
} from "./selectors";

/** Was this slice of the day "complete"? `perfect` = both routines complete. */
type Completer = (state: AppState, date: ISODate) => boolean;

const completerFor = (scope: RoutineType | "perfect"): Completer => {
  if (scope === "perfect") return isPerfectDay;
  return (state, date) => routineProgress(state, date, scope).complete;
};

export interface Streak {
  current: number;
  longest: number;
}

/**
 * Current streak counts consecutive complete days ending today. If today isn't
 * complete yet, today is treated as "pending" rather than a break, so the
 * streak holds until the end of the day.
 */
export function computeStreak(
  state: AppState,
  scope: RoutineType | "perfect",
  asOf: ISODate = todayKey(),
): Streak {
  const isComplete = completerFor(scope);

  // ── Current streak ──
  let current = 0;
  let cursor = asOf;
  // Allow today to be unfinished without breaking the run.
  if (!isComplete(state, cursor)) cursor = addDays(cursor, -1);
  while (isComplete(state, cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }

  // ── Longest streak (scan tracked history) ──
  const dates = Object.keys(state.days).sort();
  let longest = current;
  if (dates.length > 0) {
    const start = dates[0];
    let run = 0;
    for (let d = start; d <= asOf; d = addDays(d, 1)) {
      if (isComplete(state, d)) {
        run++;
        if (run > longest) longest = run;
      } else {
        run = 0;
      }
    }
  }

  return { current, longest };
}

export interface PeriodStats {
  days: number;
  perfectDays: number;
  morningComplete: number;
  eveningComplete: number;
  /** Of all expected items in the window, how many were checked (0..1). */
  itemCompletionRatio: number;
  totalItemsExpected: number;
  totalItemsDone: number;
}

/** Aggregate completion over the last `windowDays` (inclusive of today). */
export function periodStats(
  state: AppState,
  windowDays: number,
  asOf: ISODate = todayKey(),
): PeriodStats {
  const start = addDays(asOf, -(windowDays - 1));
  let perfectDays = 0;
  let morningComplete = 0;
  let eveningComplete = 0;
  let expected = 0;
  let done = 0;

  for (let d = start; d <= asOf; d = addDays(d, 1)) {
    if (isPerfectDay(state, d)) perfectDays++;
    if (routineProgress(state, d, "morning").complete) morningComplete++;
    if (routineProgress(state, d, "evening").complete) eveningComplete++;
    for (const type of ["morning", "evening"] as RoutineType[]) {
      const items = resolveItems(state, d, type);
      expected += items.length;
      done += items.filter((i) => i.completed).length;
    }
  }

  return {
    days: windowDays,
    perfectDays,
    morningComplete,
    eveningComplete,
    totalItemsExpected: expected,
    totalItemsDone: done,
    itemCompletionRatio: expected === 0 ? 0 : done / expected,
  };
}

export interface HabitStat {
  id: string;
  title: string;
  type: RoutineType;
  expected: number;
  done: number;
  ratio: number;
}

/** Per-habit completion across the window — surfaces what gets skipped most. */
export function habitStats(
  state: AppState,
  windowDays: number,
  asOf: ISODate = todayKey(),
): HabitStat[] {
  const start = addDays(asOf, -(windowDays - 1));
  const acc = new Map<string, HabitStat>();

  for (let d = start; d <= asOf; d = addDays(d, 1)) {
    for (const type of ["morning", "evening"] as RoutineType[]) {
      for (const item of resolveItems(state, d, type)) {
        if (item.custom) continue; // only track recurring habits here
        const cur =
          acc.get(item.id) ??
          ({
            id: item.id,
            title: item.title,
            type: item.type,
            expected: 0,
            done: 0,
            ratio: 0,
          } satisfies HabitStat);
        cur.expected++;
        if (item.completed) cur.done++;
        acc.set(item.id, cur);
      }
    }
  }

  return [...acc.values()]
    .map((h) => ({ ...h, ratio: h.expected === 0 ? 0 : h.done / h.expected }))
    .sort((a, b) => a.ratio - b.ratio);
}

export interface WeekdayStat {
  weekday: number; // 0 = Sun
  label: string;
  perfectDays: number;
  totalDays: number;
  ratio: number;
}

/** "Which days of the week am I most consistent?" across tracked history. */
export function weekdayStats(
  state: AppState,
  asOf: ISODate = todayKey(),
): WeekdayStat[] {
  const dates = Object.keys(state.days).sort();
  const buckets: WeekdayStat[] = WEEKDAYS.map((label, i) => ({
    weekday: i,
    label,
    perfectDays: 0,
    totalDays: 0,
    ratio: 0,
  }));
  if (dates.length === 0) return buckets;

  for (let d = dates[0]; d <= asOf; d = addDays(d, 1)) {
    const wd = fromKey(d).getDay();
    const hasItems =
      resolveItems(state, d, "morning").length +
        resolveItems(state, d, "evening").length >
      0;
    if (!hasItems) continue;
    buckets[wd].totalDays++;
    if (isPerfectDay(state, d)) buckets[wd].perfectDays++;
  }

  for (const b of buckets) {
    b.ratio = b.totalDays === 0 ? 0 : b.perfectDays / b.totalDays;
  }
  return buckets;
}

export interface HeatCell {
  date: ISODate;
  ratio: number; // 0..1 combined completion
  inFuture: boolean;
  tracked: boolean;
}

/**
 * A GitHub-style grid for the last `weeks` weeks, column-major by week and
 * aligned so each row is a fixed weekday (Sun..Sat).
 */
export function heatmap(
  state: AppState,
  weeks: number,
  asOf: ISODate = todayKey(),
): HeatCell[][] {
  // End on the Saturday of this week so the final column is full.
  const todayDow = fromKey(asOf).getDay();
  const end = addDays(asOf, 6 - todayDow);
  const start = addDays(end, -(weeks * 7 - 1));

  const columns: HeatCell[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col: HeatCell[] = [];
    for (let dow = 0; dow < 7; dow++) {
      const date = addDays(start, w * 7 + dow);
      const future = diffDays(date, asOf) > 0;
      const items =
        resolveItems(state, date, "morning").length +
        resolveItems(state, date, "evening").length;
      const done =
        resolveItems(state, date, "morning").filter((i) => i.completed).length +
        resolveItems(state, date, "evening").filter((i) => i.completed).length;
      col.push({
        date,
        ratio: items === 0 ? 0 : done / items,
        inFuture: future,
        tracked: Boolean(state.days[date]),
      });
    }
    columns.push(col);
  }
  return columns;
}

/** Total distinct days the user has interacted with (any record present). */
export function totalTrackedDays(state: AppState): number {
  return Object.keys(state.days).length;
}
