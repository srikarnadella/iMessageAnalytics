import { useState } from "react";
import { fetchSentimentRanking, fetchSentimentTrend } from "../api/client";
import { useApiData } from "../hooks/useApiData";
import { Card } from "../components/common/Card";
import { Async } from "../components/common/Async";
import { SentimentTrendChart } from "../components/charts/SentimentTrendChart";
import { sentimentColor, truncate } from "../utils/format";
import type { Granularity, SentimentRankingRow } from "../types";

export function Sentiment() {
  const [granularity, setGranularity] = useState<Granularity>("week");
  const trend = useApiData((f) => fetchSentimentTrend(f, granularity), [granularity]);
  const ranking = useApiData((f) => fetchSentimentRanking(f, 15));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
          Sentiment
        </h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          On-device sentiment scoring (VADER + emoji) — nothing leaves your machine.
        </p>
      </div>

      <Card
        title="Sentiment over time"
        subtitle="Average VADER compound score per period"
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
        <Async state={trend} isEmpty={(d) => d.length === 0}>
          {(data) => <SentimentTrendChart data={data} />}
        </Async>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Most positive conversations" subtitle="Min. 15 messages in range">
          <Async state={ranking} isEmpty={(d) => d.most_positive.length === 0}>
            {(data) => <RankingList rows={data.most_positive} />}
          </Async>
        </Card>

        <Card title="Most negative conversations" subtitle="Min. 15 messages in range">
          <Async state={ranking} isEmpty={(d) => d.most_negative.length === 0}>
            {(data) => <RankingList rows={data.most_negative} />}
          </Async>
        </Card>
      </div>
    </div>
  );
}

function RankingList({ rows }: { rows: SentimentRankingRow[] }) {
  const maxAbs = Math.max(0.05, ...rows.map((r) => Math.abs(r.avg_sentiment)));
  return (
    <ul className="flex flex-col gap-3">
      {rows.map((r) => (
        <li key={r.conversation_id} className="flex items-center gap-3">
          <span className="w-32 shrink-0 truncate text-sm" style={{ color: "var(--text-primary)" }}>
            {truncate(r.label, 24)}
          </span>
          <div className="relative h-2 flex-1 overflow-hidden rounded-full" style={{ background: "var(--surface-2)" }}>
            <div
              className="h-full rounded-full"
              style={{
                width: `${(Math.abs(r.avg_sentiment) / maxAbs) * 100}%`,
                background: sentimentColor(r.avg_sentiment),
              }}
            />
          </div>
          <span className="tabular w-12 shrink-0 text-right text-xs" style={{ color: "var(--text-secondary)" }}>
            {r.avg_sentiment > 0 ? "+" : ""}
            {r.avg_sentiment.toFixed(2)}
          </span>
        </li>
      ))}
    </ul>
  );
}
