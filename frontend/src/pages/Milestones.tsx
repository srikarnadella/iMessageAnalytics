import { useState } from "react";
import { fetchMilestones } from "../api/client";
import { useApiData } from "../hooks/useApiData";
import { Card } from "../components/common/Card";
import { Async } from "../components/common/Async";
import { StatCard } from "../components/common/StatCard";
import type { MilestoneGranularity } from "../types";
import { compactNumber, formatDate, truncate } from "../utils/format";

export function Milestones() {
  const [granularity, setGranularity] = useState<MilestoneGranularity>("month");
  const milestones = useApiData((f) => fetchMilestones(f, granularity), [granularity]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
            Milestones
          </h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Streaks, quiet spells, and standout moments across your history.
          </p>
        </div>
        <select
          value={granularity}
          onChange={(e) => setGranularity(e.target.value as MilestoneGranularity)}
          className="filter-input"
        >
          <option value="month">Quietest month</option>
          <option value="week">Quietest week</option>
        </select>
      </div>

      <Async
        state={milestones}
        isEmpty={(d) => d.longest_streaks.length === 0 && d.longest_silences.length === 0 && !d.busiest_day}
      >
        {(data) => (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {data.busiest_day && (
                <StatCard
                  label="Busiest single day"
                  value={compactNumber(data.busiest_day.message_count)}
                  hint={formatDate(data.busiest_day.date, { month: "long", day: "numeric", year: "numeric" })}
                />
              )}
              {data.quietest_period && (
                <StatCard
                  label={`Quietest ${data.quietest_period.granularity}`}
                  value={compactNumber(data.quietest_period.message_count)}
                  hint={formatDate(
                    data.quietest_period.period,
                    data.quietest_period.granularity === "month"
                      ? { month: "long", year: "numeric" }
                      : { month: "short", day: "numeric", year: "numeric" }
                  )}
                />
              )}
              {data.biggest_sentiment_swing && (
                <StatCard
                  label="Biggest sentiment swing"
                  value={`${data.biggest_sentiment_swing.change > 0 ? "↑" : "↓"} ${Math.abs(
                    data.biggest_sentiment_swing.change
                  ).toFixed(2)}`}
                  accent={
                    data.biggest_sentiment_swing.change > 0 ? "var(--sentiment-pos)" : "var(--sentiment-neg)"
                  }
                  hint={`week of ${formatDate(data.biggest_sentiment_swing.period)} vs. the week before`}
                />
              )}
            </div>

            <Card title="Longest streaks" subtitle="Most consecutive days texting the same conversation">
              {data.longest_streaks.length === 0 ? (
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                  Not enough data
                </p>
              ) : (
                <ol className="flex flex-col divide-y" style={{ borderColor: "var(--border)" }}>
                  {data.longest_streaks.map((s, i) => (
                    <li key={s.conversation_id} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                      <span style={{ color: "var(--text-primary)" }}>
                        <span className="tabular mr-2" style={{ color: "var(--text-muted)" }}>
                          {i + 1}.
                        </span>
                        {truncate(s.label, 32)}
                      </span>
                      <span className="tabular shrink-0" style={{ color: "var(--text-secondary)" }}>
                        {s.streak_days} days · {formatDate(s.start)} – {formatDate(s.end)}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </Card>

            <Card title="Longest silences" subtitle="Biggest gaps between messages in an otherwise-active conversation">
              {data.longest_silences.length === 0 ? (
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                  Not enough data
                </p>
              ) : (
                <ol className="flex flex-col divide-y" style={{ borderColor: "var(--border)" }}>
                  {data.longest_silences.map((s, i) => (
                    <li key={s.conversation_id} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                      <span style={{ color: "var(--text-primary)" }}>
                        <span className="tabular mr-2" style={{ color: "var(--text-muted)" }}>
                          {i + 1}.
                        </span>
                        {truncate(s.label, 32)}
                      </span>
                      <span className="tabular shrink-0" style={{ color: "var(--text-secondary)" }}>
                        {Math.round(s.gap_days)} days silent · {formatDate(s.before)} → {formatDate(s.after)}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          </div>
        )}
      </Async>
    </div>
  );
}
