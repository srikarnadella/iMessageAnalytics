import { useState } from "react";
import { fetchOverview, fetchOverallSentiment, fetchTimeseries, fetchTopContacts } from "../api/client";
import { useApiData } from "../hooks/useApiData";
import { useFilters } from "../context/FiltersContext";
import { Card } from "../components/common/Card";
import { StatCard } from "../components/common/StatCard";
import { Async } from "../components/common/Async";
import { OnThisDay } from "../components/overview/OnThisDay";
import { TimeseriesChart } from "../components/charts/TimeseriesChart";
import { HorizontalBarChart } from "../components/charts/HorizontalBarChart";
import { compactNumber, formatDate, sentimentColor, sentimentLabel } from "../utils/format";
import type { Granularity } from "../types";

export function Overview() {
  const { setContact } = useFilters();
  const [granularity, setGranularity] = useState<Granularity>("day");

  const overview = useApiData(fetchOverview);
  const timeseries = useApiData((f) => fetchTimeseries(f, granularity), [granularity]);
  const topContacts = useApiData((f) => fetchTopContacts(f, 5));
  const sentiment = useApiData(fetchOverallSentiment);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
          Overview
        </h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          A snapshot of your entire message history.
        </p>
      </div>

      <OnThisDay />

      <Async state={overview}>
        {(data) => (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            <StatCard label="Total messages" value={compactNumber(data.total_messages)} />
            <StatCard
              label="Sent / Received"
              value={`${data.sent_pct}% / ${data.received_pct}%`}
              hint={`${compactNumber(data.sent)} sent, ${compactNumber(data.received)} received`}
              accent="var(--series-1)"
            />
            <StatCard
              label="Date range"
              value={data.date_min ? `${data.span_days.toLocaleString()}d` : "—"}
              hint={data.date_min ? `${formatDate(data.date_min)} – ${formatDate(data.date_max!)}` : undefined}
            />
            <StatCard label="Active days" value={compactNumber(data.active_days)} />
            <StatCard label="Avg / day" value={data.avg_messages_per_day.toFixed(1)} />
          </div>
        )}
      </Async>

      <Card
        title="Message volume over time"
        subtitle="Sent vs. received"
        action={
          <div className="flex gap-1 rounded-md p-0.5" style={{ background: "var(--surface-2)" }}>
            {(["day", "week", "month"] as Granularity[]).map((g) => (
              <button
                key={g}
                onClick={() => setGranularity(g)}
                className="rounded px-2.5 py-1 text-xs font-medium capitalize"
                style={{
                  background: granularity === g ? "var(--accent)" : "transparent",
                  color: granularity === g ? "white" : "var(--text-secondary)",
                }}
              >
                {g}
              </button>
            ))}
          </div>
        }
      >
        <Async state={timeseries} isEmpty={(d) => d.length === 0}>
          {(data) => <TimeseriesChart data={data} />}
        </Async>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card title="Top 5 conversations" subtitle="Click a bar to filter the dashboard" className="lg:col-span-3">
          <Async state={topContacts} isEmpty={(d) => d.length === 0}>
            {(data) => (
              <HorizontalBarChart
                data={data.map((c) => ({ label: c.label, value: c.total }))}
                onBarClick={(label) => {
                  const match = data.find((c) => c.label === label);
                  if (match) setContact(match.conversation_id);
                }}
              />
            )}
          </Async>
        </Card>

        <Card title="Overall sentiment" subtitle="VADER compound score" className="lg:col-span-2">
          <Async state={sentiment}>
            {(data) => (
              <div className="flex flex-col gap-4">
                <div className="text-center">
                  <p
                    className="tabular text-4xl font-semibold"
                    style={{ color: sentimentColor(data.avg_sentiment) }}
                  >
                    {data.avg_sentiment > 0 ? "+" : ""}
                    {data.avg_sentiment.toFixed(2)}
                  </p>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {sentimentLabel(data.avg_sentiment)} overall
                  </p>
                </div>
                <div className="flex h-2.5 overflow-hidden rounded-full" style={{ background: "var(--surface-2)" }}>
                  <div style={{ width: `${data.positive_pct}%`, background: "var(--sentiment-pos)" }} />
                  <div style={{ width: `${data.neutral_pct}%`, background: "var(--text-muted)", opacity: 0.35 }} />
                  <div style={{ width: `${data.negative_pct}%`, background: "var(--sentiment-neg)" }} />
                </div>
                <div className="flex justify-between text-xs" style={{ color: "var(--text-secondary)" }}>
                  <span>{data.positive_pct}% positive</span>
                  <span>{data.neutral_pct}% neutral</span>
                  <span>{data.negative_pct}% negative</span>
                </div>
              </div>
            )}
          </Async>
        </Card>
      </div>
    </div>
  );
}
