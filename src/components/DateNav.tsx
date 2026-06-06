import { addDays, isToday, relativeLabel, formatShort, todayKey } from "../lib/date";
import type { ISODate } from "../lib/date";

export function DateNav({
  date,
  onChange,
}: {
  date: ISODate;
  onChange: (next: ISODate) => void;
}) {
  const atToday = isToday(date);
  const label = relativeLabel(date);
  // Show the calendar date as a secondary line unless it's already the title.
  const showSub = label === "Today" || label === "Yesterday";

  return (
    <div className="date-nav">
      <button
        className="icon-btn"
        aria-label="Previous day"
        onClick={() => onChange(addDays(date, -1))}
      >
        ‹
      </button>

      <div className="date-heading">
        <div className="date-eyebrow">Daily ritual</div>
        <h1 className="date-title">{label}</h1>
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 4 }}>
          {showSub && (
            <span className="hint">{formatShort(date)}</span>
          )}
          {!atToday && (
            <button className="date-jump" onClick={() => onChange(todayKey())}>
              Jump to today
            </button>
          )}
          <label className="date-jump" style={{ position: "relative" }}>
            Pick a date
            <input
              type="date"
              value={date}
              max={todayKey()}
              onChange={(e) => e.target.value && onChange(e.target.value)}
              style={{
                position: "absolute",
                inset: 0,
                opacity: 0,
                cursor: "pointer",
                width: "100%",
              }}
            />
          </label>
        </div>
      </div>

      <button
        className="icon-btn"
        aria-label="Next day"
        disabled={atToday}
        onClick={() => onChange(addDays(date, 1))}
      >
        ›
      </button>
    </div>
  );
}
