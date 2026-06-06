import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import type {
  AppState,
  DayRecord,
  HabitTemplate,
  RoutineType,
} from "../types";
import type { ISODate } from "../lib/date";
import { loadState, saveState } from "../lib/storage";

function uid(prefix: string): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${rand}`;
}

/** Ensure a mutable day record exists, returning a shallow clone to edit. */
function draftDay(state: AppState, date: ISODate): DayRecord {
  const existing = state.days[date];
  return existing
    ? {
        ...existing,
        completed: { ...existing.completed },
        hiddenTemplateIds: existing.hiddenTemplateIds
          ? [...existing.hiddenTemplateIds]
          : undefined,
        customItems: existing.customItems
          ? existing.customItems.map((c) => ({ ...c }))
          : undefined,
      }
    : { date, completed: {} };
}

type Action =
  | { kind: "toggle"; date: ISODate; itemId: string }
  | { kind: "setCompleted"; date: ISODate; itemId: string; value: boolean }
  | { kind: "setAllForRoutine"; date: ISODate; ids: string[]; value: boolean }
  | {
      kind: "addCustom";
      date: ISODate;
      type: RoutineType;
      title: string;
      description?: string;
    }
  | { kind: "removeDayItem"; date: ISODate; itemId: string; isTemplate: boolean }
  | { kind: "restoreTemplateForDay"; date: ISODate; templateId: string }
  | { kind: "setNote"; date: ISODate; note: string }
  | {
      kind: "addTemplate";
      type: RoutineType;
      title: string;
      description: string;
    }
  | {
      kind: "updateTemplate";
      id: string;
      patch: Partial<Pick<HabitTemplate, "title" | "description">>;
    }
  | { kind: "archiveTemplate"; id: string }
  | { kind: "restoreTemplate"; id: string }
  | { kind: "moveTemplate"; id: string; direction: "up" | "down" }
  | { kind: "replaceState"; state: AppState };

function reducer(state: AppState, action: Action): AppState {
  switch (action.kind) {
    case "toggle": {
      const day = draftDay(state, action.date);
      day.completed[action.itemId] = !day.completed[action.itemId];
      return { ...state, days: { ...state.days, [action.date]: day } };
    }
    case "setCompleted": {
      const day = draftDay(state, action.date);
      day.completed[action.itemId] = action.value;
      return { ...state, days: { ...state.days, [action.date]: day } };
    }
    case "setAllForRoutine": {
      const day = draftDay(state, action.date);
      for (const id of action.ids) day.completed[id] = action.value;
      return { ...state, days: { ...state.days, [action.date]: day } };
    }
    case "addCustom": {
      const day = draftDay(state, action.date);
      day.customItems = [
        ...(day.customItems ?? []),
        {
          id: uid("c"),
          type: action.type,
          title: action.title.trim(),
          description: action.description?.trim() || undefined,
        },
      ];
      return { ...state, days: { ...state.days, [action.date]: day } };
    }
    case "removeDayItem": {
      const day = draftDay(state, action.date);
      delete day.completed[action.itemId];
      if (action.isTemplate) {
        day.hiddenTemplateIds = [
          ...(day.hiddenTemplateIds ?? []),
          action.itemId,
        ];
      } else {
        day.customItems = (day.customItems ?? []).filter(
          (c) => c.id !== action.itemId,
        );
      }
      return { ...state, days: { ...state.days, [action.date]: day } };
    }
    case "restoreTemplateForDay": {
      const day = draftDay(state, action.date);
      day.hiddenTemplateIds = (day.hiddenTemplateIds ?? []).filter(
        (id) => id !== action.templateId,
      );
      return { ...state, days: { ...state.days, [action.date]: day } };
    }
    case "setNote": {
      const day = draftDay(state, action.date);
      day.note = action.note;
      return { ...state, days: { ...state.days, [action.date]: day } };
    }
    case "addTemplate": {
      const siblings = state.templates.filter(
        (t) => t.type === action.type && !t.archived,
      );
      const order =
        siblings.reduce((max, t) => Math.max(max, t.order), -1) + 1;
      const tpl: HabitTemplate = {
        id: uid(action.type === "morning" ? "m" : "e"),
        type: action.type,
        title: action.title.trim(),
        description: action.description.trim(),
        order,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      return { ...state, templates: [...state.templates, tpl] };
    }
    case "updateTemplate": {
      return {
        ...state,
        templates: state.templates.map((t) =>
          t.id === action.id
            ? {
                ...t,
                ...("title" in action.patch
                  ? { title: action.patch.title!.trim() }
                  : {}),
                ...("description" in action.patch
                  ? { description: action.patch.description!.trim() }
                  : {}),
              }
            : t,
        ),
      };
    }
    case "archiveTemplate": {
      return {
        ...state,
        templates: state.templates.map((t) =>
          t.id === action.id ? { ...t, archived: true } : t,
        ),
      };
    }
    case "restoreTemplate": {
      return {
        ...state,
        templates: state.templates.map((t) =>
          t.id === action.id ? { ...t, archived: false } : t,
        ),
      };
    }
    case "moveTemplate": {
      const target = state.templates.find((t) => t.id === action.id);
      if (!target) return state;
      const group = state.templates
        .filter((t) => t.type === target.type && !t.archived)
        .sort((a, b) => a.order - b.order);
      const idx = group.findIndex((t) => t.id === action.id);
      const swapIdx = action.direction === "up" ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= group.length) return state;
      const a = group[idx];
      const b = group[swapIdx];
      return {
        ...state,
        templates: state.templates.map((t) => {
          if (t.id === a.id) return { ...t, order: b.order };
          if (t.id === b.id) return { ...t, order: a.order };
          return t;
        }),
      };
    }
    case "replaceState":
      return action.state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(
    reducer,
    undefined,
    loadState as () => AppState,
  );

  useEffect(() => {
    saveState(state);
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within <AppProvider>");
  return ctx;
}
