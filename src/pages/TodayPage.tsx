import { useState } from "react";
import { DateNav } from "../components/DateNav";
import { ChecklistCard } from "../components/ChecklistCard";
import { useApp } from "../store/AppContext";
import { todayKey, type ISODate } from "../lib/date";
import { computeStreak } from "../lib/stats";
import { isPerfectDay } from "../lib/selectors";

function StreakSnap({
  flame,
  value,
  label,
}: {
  flame: string;
  value: number;
  label: string;
}) {
  return (
    <div className="card snap-card">
      <span className="snap-flame" aria-hidden>
        {flame}
      </span>
      <span className="snap-value tnum">{value}</span>
      <span className="snap-label">{label}</span>
    </div>
  );
}

export function TodayPage() {
  const { state, dispatch } = useApp();
  const [date, setDate] = useState<ISODate>(todayKey());

  const morning = computeStreak(state, "morning", date);
  const evening = computeStreak(state, "evening", date);
  const perfect = computeStreak(state, "perfect", date);

  const day = state.days[date];
  const perfectToday = isPerfectDay(state, date);

  return (
    <div>
      <DateNav date={date} onChange={setDate} />

      <div className="snapshot">
        <StreakSnap flame="☀" value={morning.current} label="Morning streak" />
        <StreakSnap flame="☾" value={evening.current} label="Evening streak" />
        <StreakSnap
          flame={perfect.current > 0 ? "✦" : "○"}
          value={perfect.current}
          label="Perfect-day streak"
        />
      </div>

      <div className="routines-grid">
        <ChecklistCard date={date} type="morning" />
        <ChecklistCard date={date} type="evening" />
      </div>

      {perfectToday && (
        <p
          style={{
            textAlign: "center",
            marginTop: 22,
            color: "var(--good)",
            fontFamily: "var(--font-display)",
            fontStyle: "italic",
            fontSize: "1.05rem",
          }}
        >
          ✦ A perfect day — both rituals complete.
        </p>
      )}

      <section className="card day-note">
        <div className="eyebrow">Reflection</div>
        <h3>How did this day feel?</h3>
        <textarea
          className="input"
          placeholder="An optional note — energy, sleep, what helped or got in the way…"
          value={day?.note ?? ""}
          onChange={(e) =>
            dispatch({ kind: "setNote", date, note: e.target.value })
          }
        />
      </section>
    </div>
  );
}
