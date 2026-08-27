import { useState } from "react";
import { fetchHeatmap, fetchInitiation, fetchResponseTimes, fetchTimeseries } from "../api/client";
import { useApiData } from "../hooks/useApiData";
import { Card } from "../components/common/Card";
import { Async } from "../components/common/Async";
import { TimeseriesChart } from "../components/charts/TimeseriesChart";
import { HeatmapGrid } from "../components/charts/HeatmapGrid";
import { ResponseTimeChart } from "../components/charts/ResponseTimeChart";
import { compactNumber } from "../utils/format";
import type { Granularity } from "../types";

export function Trends() {
  const [granularity, setGranularity] = useState<Granularity>("week");
  const timeseries = useApiData((f) => fetchTimeseries(f, granularity), [granularity]);
  const heatmap = useApiData(fetchHeatmap);
  const responseTimes = useApiData((f) => fetchResponseTimes(f));
  const initiation = useApiData(fetchInitiation);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
          Trends & Activity
        </h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          When you text, how fast you reply, and who starts the conversation.
        </p>
      </div>

      <Card
        title="Message frequency"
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

      <Card
        title="Activity heatmap"
        subtitle={
          heatmap.data?.busiest_day
            ? `Busiest: ${heatmap.data.busiest_day}s around ${heatmap.data.busiest_hour}:00`
            : undefined
        }
      >
        <Async state={heatmap} isEmpty={(d) => d.cells.every((c) => c.count === 0)}>
          {(data) => <HeatmapGrid cells={data.cells} />}
        </Async>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Response time" subtitle="Avg reply gap, capped at 8h so overnight gaps don't skew it">
          <Async state={responseTimes} isEmpty={(d) => d.length === 0}>
            {(data) => <ResponseTimeChart data={data.slice(0, 10)} />}
          </Async>
        </Card>

        <Card title="Who starts the conversation" subtitle="After an 8h+ gap of silence">
          <Async state={initiation} isEmpty={(d) => d.by_conversation.length === 0}>
            {(data) => (
              <div className="flex flex-col gap-4">
                <div>
                  <div className="mb-1 flex justify-between text-xs" style={{ color: "var(--text-secondary)" }}>
                    <span>You: {data.overall.you_pct}%</span>
                    <span>Them: {(100 - data.overall.you_pct).toFixed(1)}%</span>
                  </div>
                  <div className="flex h-3 overflow-hidden rounded-full" style={{ background: "var(--surface-2)" }}>
                    <div style={{ width: `${data.overall.you_pct}%`, background: "var(--series-1)" }} />
                    <div style={{ width: `${100 - data.overall.you_pct}%`, background: "var(--series-2)" }} />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  {data.by_conversation.slice(0, 8).map((row) => (
                    <div key={row.conversation_id} className="flex items-center gap-3 text-sm">
                      <span className="w-32 shrink-0 truncate" style={{ color: "var(--text-primary)" }}>
                        {row.label}
                      </span>
                      <div className="flex h-2 flex-1 overflow-hidden rounded-full" style={{ background: "var(--surface-2)" }}>
                        <div style={{ width: `${row.you_pct}%`, background: "var(--series-1)" }} />
                        <div style={{ width: `${100 - row.you_pct}%`, background: "var(--series-2)" }} />
                      </div>
                      <span className="tabular w-10 shrink-0 text-right text-xs" style={{ color: "var(--text-muted)" }}>
                        {compactNumber(row.total_starts)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Async>
        </Card>
      </div>
    </div>
  );
}
