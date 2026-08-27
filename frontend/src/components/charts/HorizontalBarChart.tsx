import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { compactNumber, truncate } from "../../utils/format";
import { TooltipShell, TooltipRow } from "./ChartTooltip";

export interface BarDatum {
  label: string;
  value: number;
  color?: string;
}

export function HorizontalBarChart({
  data,
  color = "var(--series-1)",
  height,
  onBarClick,
  valueFormatter = compactNumber,
}: {
  data: BarDatum[];
  color?: string;
  height?: number;
  onBarClick?: (label: string) => void;
  valueFormatter?: (v: number) => string;
}) {
  const rowHeight = 30;
  const chartHeight = height ?? Math.max(120, data.length * rowHeight);

  return (
    <ResponsiveContainer width="100%" height={chartHeight}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 0, right: 24, left: 0, bottom: 0 }}
        barCategoryGap={8}
      >
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="label"
          width={140}
          tickFormatter={(v: string) => truncate(v, 20)}
          tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: "var(--surface-2)" }}
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const d = payload[0].payload as BarDatum;
            return (
              <TooltipShell>
                <p className="mb-1 font-medium">{d.label}</p>
                <TooltipRow color={d.color ?? color} label="Count" value={valueFormatter(d.value)} />
              </TooltipShell>
            );
          }}
        />
        <Bar
          dataKey="value"
          radius={[0, 4, 4, 0]}
          maxBarSize={22}
          onClick={(d) => onBarClick?.((d as unknown as BarDatum).label)}
          cursor={onBarClick ? "pointer" : "default"}
          label={{
            position: "right",
            fill: "var(--text-secondary)",
            fontSize: 11,
            formatter: (v: React.ReactNode) => valueFormatter(Number(v)),
          }}
        >
          {data.map((d, i) => (
            <Cell key={i} fill={d.color ?? color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
