import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ResponseTimeRow } from "../../types";
import { formatMinutes, truncate } from "../../utils/format";
import { TooltipShell, TooltipRow } from "./ChartTooltip";

export function ResponseTimeChart({ data }: { data: ResponseTimeRow[] }) {
  const height = Math.max(160, data.length * 36);
  const chartData = data.map((d) => ({
    label: d.label,
    you: d.your_avg_reply_minutes ?? 0,
    them: d.their_avg_reply_minutes ?? 0,
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }} barCategoryGap={12}>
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
                    value={formatMinutes(p.value as number)}
                  />
                ))}
              </TooltipShell>
            );
          }}
        />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)" }} />
        <Bar dataKey="you" name="Your reply time" fill="var(--series-1)" radius={[0, 4, 4, 0]} maxBarSize={14} />
        <Bar dataKey="them" name="Their reply time" fill="var(--series-2)" radius={[0, 4, 4, 0]} maxBarSize={14} />
      </BarChart>
    </ResponsiveContainer>
  );
}
