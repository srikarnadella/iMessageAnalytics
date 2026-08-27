import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SentimentTrendPoint } from "../../types";
import { formatDate, sentimentColor, sentimentLabel } from "../../utils/format";
import { TooltipShell, TooltipRow } from "./ChartTooltip";

export function SentimentTrendChart({ data }: { data: SentimentTrendPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <CartesianGrid stroke="var(--gridline)" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={(v) => formatDate(v)}
          tick={{ fill: "var(--text-muted)", fontSize: 11 }}
          axisLine={{ stroke: "var(--baseline)" }}
          tickLine={false}
          minTickGap={32}
        />
        <YAxis
          domain={[-1, 1]}
          ticks={[-1, -0.5, 0, 0.5, 1]}
          tick={{ fill: "var(--text-muted)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={36}
        />
        <ReferenceLine y={0} stroke="var(--baseline)" strokeDasharray="3 3" />
        <Tooltip
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null;
            const v = payload[0].value as number;
            return (
              <TooltipShell>
                <p className="mb-1 font-medium">
                  {formatDate(label as string, { month: "short", day: "numeric", year: "numeric" })}
                </p>
                <TooltipRow color={sentimentColor(v)} label={sentimentLabel(v)} value={v.toFixed(2)} />
              </TooltipShell>
            );
          }}
        />
        <Line
          type="monotone"
          dataKey="avg_sentiment"
          stroke="var(--text-muted)"
          strokeWidth={2}
          dot={(props) => {
            const { cx, cy, payload, index } = props;
            return (
              <circle
                key={`dot-${index}`}
                cx={cx}
                cy={cy}
                r={4}
                fill={sentimentColor(payload.avg_sentiment)}
                stroke="var(--surface-1)"
                strokeWidth={2}
              />
            );
          }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
