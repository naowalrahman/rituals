# Rituals — Morning & Evening Tracker

A calm, focused tracker for building consistent morning and evening routines:
streaks, detailed statistics, and a per-day editable checklist. All data lives
on your device (`localStorage`) — no account, no backend.

## Run it

```bash
bun install
bun run dev        # http://localhost:5173
```

Other scripts:

```bash
bun run build      # type-check (tsc -b) + production build to dist/
bun run preview    # serve the production build
bun run typecheck  # types only
```

## Stack

- **Vite + React 19 + TypeScript** — lean, modern, room to grow.
- **React Router** for the three pages.
- Hand-built CSS design system (Fraunces display serif + Inter UI, tabular
  numerals, warm-paper light theme + dusk dark theme).

## The pages

- **Today** (`/`) — Morning and evening checklists with progress rings and a
  streak snapshot. Use the date navigator (arrows / "Pick a date") to open and
  **edit any past day**: check items, add a one-off step, remove a step for that
  day, or jot a reflection.
- **Insights** (`/insights`) — Current & longest streaks (morning, evening, and
  "perfect day"), completion rates over 7/30/90 days, a consistency heatmap, a
  per-habit breakdown (lowest-completion first), and a weekday rhythm chart.
- **Routines** (`/routines`) — Manage the recurring habit templates: add, edit,
  reorder, archive/restore. Edits apply going forward; history is preserved.

## How it's organized

```
src/
  types.ts              Domain types
  data/defaults.ts      Seeded morning & evening habits
  lib/
    date.ts             Local-time YYYY-MM-DD helpers
    storage.ts          localStorage load/save + defensive reconcile
    selectors.ts        Resolve a day's checklist + completion/progress
    stats.ts            Streaks, period stats, per-habit, weekday, heatmap
    useTheme.ts         Light/dark theme hook
  store/AppContext.tsx  Reducer, actions, persistence
  components/           Layout, ChecklistCard, DateNav, ProgressRing
  pages/                Today, Insights, Routines
```

### Design notes

- **Streaks don't break mid-day:** if today's routine isn't finished yet, today
  counts as *pending* rather than a miss, so the streak holds until midnight.
- **No retroactive breakage:** each habit records a `createdAt`; days before a
  habit existed don't count against it. Archiving keeps past records intact.
- **Per-day vs. template edits:** removing/adding a step on the Today page only
  affects that day; changing a habit in Routines changes it going forward.

### Possible next steps

Export/import JSON, reminders/notifications, custom routines beyond AM/PM, or a
sync backend — the store and types are structured to absorb these.
