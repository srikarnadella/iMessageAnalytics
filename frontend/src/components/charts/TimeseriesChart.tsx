import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TimeseriesPoint } from "../../types";
import { formatDate, compactNumber } from "../../utils/format";
import { TooltipShell, TooltipRow } from "./ChartTooltip";

export function TimeseriesChart({ data }: { data: TimeseriesPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="sentFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--series-1)" stopOpacity={0.22} />
            <stop offset="100%" stopColor="var(--series-1)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="receivedFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--series-2)" stopOpacity={0.22} />
            <stop offset="100%" stopColor="var(--series-2)" stopOpacity={0} />
          </linearGradient>
        </defs>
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
          tick={{ fill: "var(--text-muted)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={compactNumber}
          width={40}
        />
        <Tooltip
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null;
            return (
              <TooltipShell>
                <p className="mb-1 font-medium">{formatDate(label as string, { month: "short", day: "numeric", year: "numeric" })}</p>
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
        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)" }}
        />
        <Area
          type="monotone"
          dataKey="sent"
          name="Sent"
          stroke="var(--series-1)"
          strokeWidth={2}
          fill="url(#sentFill)"
        />
        <Area
          type="monotone"
          dataKey="received"
          name="Received"
          stroke="var(--series-2)"
          strokeWidth={2}
          fill="url(#receivedFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
