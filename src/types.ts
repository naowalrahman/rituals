export type RoutineType = "morning" | "evening";

/** A recurring habit that appears on every day's checklist by default. */
export interface HabitTemplate {
  id: string;
  type: RoutineType;
  title: string;
  description: string;
  order: number;
  /** ISO date (YYYY-MM-DD) the habit started applying. Days before this don't require it. */
  createdAt: string;
  /** Soft-removed: stops appearing going forward but preserves history. */
  archived?: boolean;
}

/** A one-off item added to a single day's checklist. */
export interface DayCustomItem {
  id: string;
  type: RoutineType;
  title: string;
  description?: string;
}

/** Everything tracked for a single calendar day. */
export interface DayRecord {
  date: string; // YYYY-MM-DD
  /** itemId -> completed. Covers both template ids and custom item ids. */
  completed: Record<string, boolean>;
  /** Template ids hidden for just this day. */
  hiddenTemplateIds?: string[];
  /** One-off items for just this day. */
  customItems?: DayCustomItem[];
  /** Optional free-text reflection for the day. */
  note?: string;
}

export interface AppState {
  templates: HabitTemplate[];
  days: Record<string, DayRecord>;
  version: number;
}

/** A resolved checklist item for a specific day (template or custom). */
export interface ResolvedItem {
  id: string;
  type: RoutineType;
  title: string;
  description?: string;
  /** True when this came from a custom (one-off) day item rather than a template. */
  custom: boolean;
  completed: boolean;
}
