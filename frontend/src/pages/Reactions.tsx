import { fetchReactionBreakdown, fetchReactionLeaderboard, fetchTopReactedMessages } from "../api/client";
import { useApiData } from "../hooks/useApiData";
import { Card } from "../components/common/Card";
import { Async } from "../components/common/Async";
import { HorizontalBarChart } from "../components/charts/HorizontalBarChart";
import { formatDate, reactionEmoji, truncate } from "../utils/format";

export function Reactions() {
  const topMessages = useApiData((f) => fetchTopReactedMessages(f, 15));
  const breakdown = useApiData(fetchReactionBreakdown);
  const leaderboard = useApiData(fetchReactionLeaderboard);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
          Reactions
        </h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Tapbacks: hearts, likes, laughs, and everything in between.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Reacts to me the most" subtitle="Who taps back on your messages">
          <Async state={leaderboard} isEmpty={(d) => d.reacts_to_me.length === 0}>
            {(data) => (
              <HorizontalBarChart
                data={data.reacts_to_me.map((e) => ({ label: e.person, value: e.count }))}
                color="var(--series-5)"
              />
            )}
          </Async>
        </Card>

        <Card title="You react to the most" subtitle="Whose messages you tap back on">
          <Async state={leaderboard} isEmpty={(d) => d.i_react_to.length === 0}>
            {(data) => (
              <HorizontalBarChart
                data={data.i_react_to.map((e) => ({ label: e.person, value: e.count }))}
                color="var(--series-3)"
              />
            )}
          </Async>
        </Card>
      </div>

      <Card title="Most-reacted messages">
        <Async state={topMessages} isEmpty={(d) => d.length === 0}>
          {(data) => (
            <ul className="flex flex-col divide-y" style={{ borderColor: "var(--border)" }}>
              {data.map((m) => (
                <li key={m.target_message_id} className="flex items-start justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm" style={{ color: "var(--text-primary)" }}>
                      {m.text ? `"${truncate(m.text, 90)}"` : <em style={{ color: "var(--text-muted)" }}>Attachment / no text</em>}
                    </p>
                    <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
                      {m.is_from_me ? "You" : m.sender} in {truncate(m.conversation_label, 30)}
                      {m.date && ` · ${formatDate(m.date, { month: "short", day: "numeric", year: "numeric" })}`}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1 text-sm">
                    {Object.entries(m.breakdown).map(([type, count]) => (
                      <span
                        key={type}
                        title={type}
                        className="flex items-center gap-1 rounded-full px-2 py-0.5 text-xs"
                        style={{ background: "var(--surface-2)" }}
                      >
                        {reactionEmoji(type)} {count}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Async>
      </Card>

      <Card title="Reaction breakdown by conversation">
        <Async state={breakdown} isEmpty={(d) => d.length === 0}>
          {(data) => (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr style={{ color: "var(--text-muted)" }} className="text-xs uppercase tracking-wide">
                    <th className="pb-2 font-medium">Conversation</th>
                    <th className="tabular pb-2 text-right font-medium">Total</th>
                    <th className="pb-2 text-right font-medium">Breakdown</th>
                  </tr>
                </thead>
                <tbody>
                  {data.slice(0, 15).map((row) => (
                    <tr key={row.conversation_id} className="border-t" style={{ borderColor: "var(--border)" }}>
                      <td className="py-2 font-medium" style={{ color: "var(--text-primary)" }}>
                        {truncate(row.label, 32)}
                      </td>
                      <td className="tabular py-2 text-right">{row.total}</td>
                      <td className="py-2 text-right">
                        <div className="flex justify-end gap-2">
                          {Object.entries(row.breakdown).map(([type, count]) => (
                            <span key={type} className="text-xs" style={{ color: "var(--text-secondary)" }}>
                              {reactionEmoji(type)} {count}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Async>
      </Card>
    </div>
  );
}
