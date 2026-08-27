import { useState } from "react";
import { fetchEmojiFrequency, fetchWordFrequency } from "../api/client";
import { useApiData } from "../hooks/useApiData";
import { Card } from "../components/common/Card";
import { Async } from "../components/common/Async";
import { HorizontalBarChart } from "../components/charts/HorizontalBarChart";

export function Words() {
  const [sentOnly, setSentOnly] = useState(true);
  const words = useApiData((f) => fetchWordFrequency(f, 25, sentOnly), [sentOnly]);
  const emoji = useApiData((f) => fetchEmojiFrequency(f, 24, sentOnly), [sentOnly]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
            Words & Emoji
          </h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            What you actually say, with stopwords filtered out.
          </p>
        </div>
        <div className="flex gap-1 rounded-md p-0.5" style={{ background: "var(--surface-2)" }}>
          {[
            { key: true, label: "Sent by me" },
            { key: false, label: "All messages" },
          ].map((opt) => (
            <button
              key={String(opt.key)}
              onClick={() => setSentOnly(opt.key)}
              className="rounded px-2.5 py-1 text-xs font-medium"
              style={{
                background: sentOnly === opt.key ? "var(--accent)" : "transparent",
                color: sentOnly === opt.key ? "white" : "var(--text-secondary)",
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <Card title="Top words">
        <Async state={words} isEmpty={(d) => d.length === 0}>
          {(data) => <HorizontalBarChart data={data.map((w) => ({ label: w.word, value: w.count }))} color="var(--series-7)" />}
        </Async>
      </Card>

      <Card title="Top emoji">
        <Async state={emoji} isEmpty={(d) => d.length === 0}>
          {(data) => (
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-8">
              {data.map((e) => (
                <div
                  key={e.emoji}
                  className="flex flex-col items-center gap-1 rounded-lg p-3"
                  style={{ background: "var(--surface-2)" }}
                >
                  <span className="text-2xl">{e.emoji}</span>
                  <span className="tabular text-xs" style={{ color: "var(--text-muted)" }}>
                    {e.count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Async>
      </Card>
    </div>
  );
}
