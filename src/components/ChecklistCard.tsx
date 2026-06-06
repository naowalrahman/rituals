import { useState } from "react";
import type { RoutineType } from "../types";
import type { ISODate } from "../lib/date";
import { useApp } from "../store/AppContext";
import { resolveItems, routineProgress } from "../lib/selectors";
import { ProgressRing } from "./ProgressRing";

const META: Record<
  RoutineType,
  { glyph: string; kicker: string; title: string }
> = {
  morning: { glyph: "☀", kicker: "Sunrise", title: "Morning" },
  evening: { glyph: "☾", kicker: "Wind-down", title: "Evening" },
};

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path
        d="M5 13l4 4L19 7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChecklistCard({
  date,
  type,
}: {
  date: ISODate;
  type: RoutineType;
}) {
  const { state, dispatch } = useApp();
  const items = resolveItems(state, date, type);
  const progress = routineProgress(state, date, type);
  const meta = META[type];

  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");

  const submitAdd = () => {
    const title = draft.trim();
    if (!title) {
      setAdding(false);
      return;
    }
    dispatch({ kind: "addCustom", date, type, title });
    setDraft("");
    setAdding(false);
  };

  const allDone = progress.complete;

  return (
    <section className="card routine-card" data-routine={type}>
      <div className="routine-head">
        <div className="routine-glyph" aria-hidden>
          {meta.glyph}
        </div>
        <div className="routine-titles">
          <div className="routine-kicker">{meta.kicker}</div>
          <h2 className="routine-title">{meta.title}</h2>
          <div className="routine-count">
            {progress.total === 0
              ? "No items for this day"
              : allDone
                ? "All done — beautifully ritualized"
                : `${progress.done} of ${progress.total} complete`}
          </div>
        </div>
        <ProgressRing
          ratio={progress.ratio}
          color="var(--accent)"
          size={54}
        >
          <span style={{ fontSize: "0.78rem", fontWeight: 600 }}>
            {Math.round(progress.ratio * 100)}
            <span style={{ fontSize: "0.6rem" }}>%</span>
          </span>
        </ProgressRing>
      </div>

      {items.length > 0 ? (
        <ul className="checklist">
          {items.map((item) => (
            <li
              key={item.id}
              className={`check-item${item.completed ? " done" : ""}`}
            >
              <button
                className="check-box"
                aria-pressed={item.completed}
                aria-label={`${item.completed ? "Uncheck" : "Check"} ${item.title}`}
                onClick={() =>
                  dispatch({ kind: "toggle", date, itemId: item.id })
                }
              >
                <CheckIcon />
              </button>
              <div
                className="check-body"
                onClick={() =>
                  dispatch({ kind: "toggle", date, itemId: item.id })
                }
              >
                <div className="check-title">
                  {item.title}
                  {item.custom && <span className="check-tag">today</span>}
                </div>
                {item.description && (
                  <div className="check-desc">{item.description}</div>
                )}
              </div>
              <button
                className="item-remove"
                title="Remove from this day"
                aria-label={`Remove ${item.title} from this day`}
                onClick={() =>
                  dispatch({
                    kind: "removeDayItem",
                    date,
                    itemId: item.id,
                    isTemplate: !item.custom,
                  })
                }
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">
          Nothing here yet. Add a step below or restore defaults from Routines.
        </p>
      )}

      <div className="routine-foot">
        <div className="mini-progress">
          <div className="mini-progress-track">
            <div
              className="mini-progress-fill"
              style={{ width: `${progress.ratio * 100}%` }}
            />
          </div>
        </div>
        {progress.total > 0 && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() =>
              dispatch({
                kind: "setAllForRoutine",
                date,
                ids: items.map((i) => i.id),
                value: !allDone,
              })
            }
          >
            {allDone ? "Clear all" : "Check all"}
          </button>
        )}
      </div>

      <div className="add-item">
        {adding ? (
          <div className="add-form">
            <input
              className="input"
              autoFocus
              placeholder={`Add a one-off ${meta.title.toLowerCase()} step…`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submitAdd();
                if (e.key === "Escape") {
                  setDraft("");
                  setAdding(false);
                }
              }}
              onBlur={submitAdd}
            />
            <button
              className="btn btn-primary btn-sm"
              onMouseDown={(e) => {
                // Keep focus so the input's onBlur doesn't also fire submitAdd.
                e.preventDefault();
                submitAdd();
              }}
            >
              Add
            </button>
          </div>
        ) : (
          <button className="add-trigger" onClick={() => setAdding(true)}>
            <span aria-hidden>＋</span> Add a step for this day
          </button>
        )}
      </div>
    </section>
  );
}
