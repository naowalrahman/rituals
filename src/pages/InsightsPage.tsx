import { useMemo, useState } from "react";
import { useApp } from "../store/AppContext";
import {
  computeStreak,
  habitStats,
  heatmap,
  periodStats,
  totalTrackedDays,
  weekdayStats,
  type HeatCell,
} from "../lib/stats";
import { formatLong } from "../lib/date";

const WINDOWS = [
  { label: "7 days", value: 7 },
  { label: "30 days", value: 30 },
  { label: "90 days", value: 90 },
] as const;

const HEAT_WEEKS = 18;

function heatLevel(cell: HeatCell): number {
  if (cell.ratio === 0) return 0;
  if (cell.ratio >= 1) return 4;
  return Math.ceil(cell.ratio * 3); // 1..3
}

function pct(n: number): string {
  return `${Math.round(n * 100)}`;
}

export function InsightsPage() {
  const { state } = useApp();
  const [windowDays, setWindowDays] = useState<number>(30);

  const tracked = totalTrackedDays(state);
  const perfect = computeStreak(state, "perfect");
  const morning = computeStreak(state, "morning");
  const evening = computeStreak(state, "evening");

  const period = useMemo(
    () => periodStats(state, windowDays),
    [state, windowDays],
  );
  const habits = useMemo(
    () => habitStats(state, windowDays),
    [state, windowDays],
  );
  const grid = useMemo(() => heatmap(state, HEAT_WEEKS), [state]);
  const weekdays = useMemo(() => weekdayStats(state), [state]);

  const bestWeekday = weekdays
    .filter((w) => w.totalDays > 0)
    .sort((a, b) => b.ratio - a.ratio)[0];

  if (tracked === 0) {
    return (
      <div>
        <div className="page-head">
          <h1 className="page-title">Insights</h1>
          <p className="page-sub">
            Your patterns will bloom here once you start checking off rituals.
          </p>
        </div>
        <div className="card empty" style={{ padding: 50 }}>
          Head to <strong>Today</strong> and complete a step to begin your first
          streak.
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-head">
        <h1 className="page-title">Insights</h1>
        <p className="page-sub">
          {tracked} {tracked === 1 ? "day" : "days"} tracked. Consistency over
          intensity.
        </p>
      </div>

      {/* ── Streaks ─────────────────────────────────────────────── */}
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">Streaks</h2>
          <span className="section-note">current · best</span>
        </div>
        <div className="stat-grid">
          <StreakCard
            cls="accent-morning"
            flame="☀"
            label="Morning ritual"
            current={morning.current}
            best={morning.longest}
          />
          <StreakCard
            cls="accent-evening"
            flame="☾"
            label="Evening ritual"
            current={evening.current}
            best={evening.longest}
          />
          <StreakCard
            cls=""
            flame="✦"
            label="Perfect days"
            current={perfect.current}
            best={perfect.longest}
          />
        </div>
      </section>

      {/* ── Window stats ────────────────────────────────────────── */}
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">Completion</h2>
          <div className="range-tabs">
            {WINDOWS.map((w) => (
              <button
                key={w.value}
                className={`range-tab${windowDays === w.value ? " active" : ""}`}
                onClick={() => setWindowDays(w.value)}
              >
                {w.label}
              </button>
            ))}
          </div>
        </div>
        <div className="stat-grid">
          <div className="card stat-card">
            <div className="stat-value tnum">
              {pct(period.itemCompletionRatio)}
              <span className="unit">%</span>
            </div>
            <div className="stat-label">Steps completed</div>
            <div className="stat-sub">
              {period.totalItemsDone} of {period.totalItemsExpected} ritual steps
            </div>
          </div>
          <div className="card stat-card">
            <div className="stat-value tnum">{period.perfectDays}</div>
            <div className="stat-label">Perfect days</div>
            <div className="stat-sub">
              {pct(period.perfectDays / windowDays)}% of the window
            </div>
          </div>
          <div className="card stat-card accent-morning">
            <div className="stat-value tnum">{period.morningComplete}</div>
            <div className="stat-label">Mornings completed</div>
            <div className="stat-sub">
              {pct(period.morningComplete / windowDays)}% of days
            </div>
          </div>
          <div className="card stat-card accent-evening">
            <div className="stat-value tnum">{period.eveningComplete}</div>
            <div className="stat-label">Evenings completed</div>
            <div className="stat-sub">
              {pct(period.eveningComplete / windowDays)}% of days
            </div>
          </div>
        </div>
      </section>

      {/* ── Heatmap ─────────────────────────────────────────────── */}
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">Consistency map</h2>
          <span className="section-note">last {HEAT_WEEKS} weeks</span>
        </div>
        <div className="card heatmap-wrap">
          <div className="heatmap" role="img" aria-label="Daily completion heatmap">
            {grid.map((col, ci) => (
              <div className="heat-col" key={ci}>
                {col.map((cell) => (
                  <div
                    key={cell.date}
                    className="heat-cell"
                    data-level={heatLevel(cell)}
                    data-future={cell.inFuture ? "true" : "false"}
                    title={`${formatLong(cell.date)} — ${pct(cell.ratio)}%`}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="heat-legend">
            <span>Less</span>
            <div className="heat-cell" data-level="0" />
            <div className="heat-cell" data-level="1" />
            <div className="heat-cell" data-level="2" />
            <div className="heat-cell" data-level="3" />
            <div className="heat-cell" data-level="4" />
            <span>More</span>
          </div>
        </div>
      </section>

      {/* ── Habit breakdown ─────────────────────────────────────── */}
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">By habit</h2>
          <span className="section-note">
            last {windowDays} days · lowest first
          </span>
        </div>
        <div className="card manage-card">
          {habits.length === 0 ? (
            <p className="empty">No recurring habits tracked in this window.</p>
          ) : (
            <div className="habit-list">
              {habits.map((h) => (
                <div className="habit-row" key={h.id}>
                  <div className="habit-name">
                    <span className={`habit-dot ${h.type}`} />
                    {h.title}
                  </div>
                  <div className="habit-pct tnum">
                    {pct(h.ratio)}%
                    <span style={{ color: "var(--ink-faint)" }}>
                      {" "}
                      · {h.done}/{h.expected}
                    </span>
                  </div>
                  <div className="habit-track">
                    <div
                      className={`habit-fill ${h.type}`}
                      style={{ width: `${h.ratio * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Weekday rhythm ──────────────────────────────────────── */}
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">Weekday rhythm</h2>
          <span className="section-note">
            {bestWeekday
              ? `Strongest on ${bestWeekday.label}`
              : "perfect-day rate"}
          </span>
        </div>
        <div className="card weekday-chart">
          {weekdays.map((w) => (
            <div className="weekday-col" key={w.weekday}>
              <span className="weekday-val tnum">
                {w.totalDays > 0 ? `${pct(w.ratio)}%` : "—"}
              </span>
              <div className="weekday-bar-track">
                <div
                  className="weekday-bar-fill"
                  style={{ height: `${Math.max(w.ratio * 100, w.totalDays > 0 ? 4 : 0)}%` }}
                />
              </div>
              <span className="weekday-label">{w.label}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function StreakCard({
  cls,
  flame,
  label,
  current,
  best,
}: {
  cls: string;
  flame: string;
  label: string;
  current: number;
  best: number;
}) {
  return (
    <div className={`card stat-card ${cls}`}>
      <div className="streak-pair">
        <div className="stat-value tnum">
          {flame} {current}
        </div>
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-sub">
        Best: <span className="tnum">{best}</span>{" "}
        {best === 1 ? "day" : "days"}
      </div>
    </div>
  );
}
