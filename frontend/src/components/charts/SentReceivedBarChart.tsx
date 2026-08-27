import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { compactNumber, truncate } from "../../utils/format";
import { TooltipShell, TooltipRow } from "./ChartTooltip";

export interface SentReceivedDatum {
  label: string;
  conversation_id: string;
  sent: number;
  received: number;
}

export function SentReceivedBarChart({
  data,
  onBarClick,
}: {
  data: SentReceivedDatum[];
  onBarClick?: (conversationId: string) => void;
}) {
  const height = Math.max(160, data.length * 34);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
        barCategoryGap={10}
      >
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="label"
          width={150}
          tickFormatter={(v: string) => truncate(v, 22)}
          tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: "var(--surface-2)" }}
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null;
            return (
              <TooltipShell>
                <p className="mb-1 font-medium">{label}</p>
                {payload.map((p) => (
                  <TooltipRow
                    key={p.dataKey as string}
                    color={p.color}
                    label={p.name as string}
                    value={compactNumber(p.value as number)}
                  />
                ))}
              </TooltipShell>
            );
          }}
        />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)" }} />
        <Bar
          dataKey="sent"
          name="Sent"
          stackId="a"
          fill="var(--series-1)"
          radius={[4, 0, 0, 4]}
          maxBarSize={18}
          onClick={(d) => onBarClick?.((d as unknown as SentReceivedDatum).conversation_id)}
          cursor={onBarClick ? "pointer" : "default"}
        />
        <Bar
          dataKey="received"
          name="Received"
          stackId="a"
          fill="var(--series-2)"
          radius={[0, 4, 4, 0]}
          maxBarSize={18}
          onClick={(d) => onBarClick?.((d as unknown as SentReceivedDatum).conversation_id)}
          cursor={onBarClick ? "pointer" : "default"}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
