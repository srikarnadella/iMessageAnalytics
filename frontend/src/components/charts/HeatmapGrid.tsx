import { useMemo, useState } from "react";
import type { HeatmapCell } from "../../types";
import { TooltipShell } from "./ChartTooltip";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DAY_SHORT: Record<string, string> = {
  Monday: "Mon",
  Tuesday: "Tue",
  Wednesday: "Wed",
  Thursday: "Thu",
  Friday: "Fri",
  Saturday: "Sat",
  Sunday: "Sun",
};

export function HeatmapGrid({ cells }: { cells: HeatmapCell[] }) {
  const [hovered, setHovered] = useState<HeatmapCell | null>(null);

  const { grid, max } = useMemo(() => {
    const g: Record<string, Record<number, number>> = {};
    let m = 0;
    for (const cell of cells) {
      g[cell.day] ??= {};
      g[cell.day][cell.hour] = cell.count;
      if (cell.count > m) m = cell.count;
    }
    return { grid: g, max: m || 1 };
  }, [cells]);

  return (
    <div className="relative">
      <div className="flex">
        <div className="flex w-10 flex-col justify-between gap-[3px] pr-2 pt-[18px]">
          {DAYS.map((d) => (
            <div
              key={d}
              className="flex h-6 items-center text-[11px]"
              style={{ color: "var(--text-muted)" }}
            >
              {DAY_SHORT[d]}
            </div>
          ))}
        </div>
        <div className="flex-1">
          <div className="mb-1 grid grid-cols-[repeat(24,minmax(0,1fr))] gap-[3px]">
            {Array.from({ length: 24 }).map((_, h) => (
              <div key={h} className="text-center text-[9px]" style={{ color: "var(--text-muted)" }}>
                {h % 3 === 0 ? h : ""}
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-[3px]">
            {DAYS.map((day) => (
              <div key={day} className="grid grid-cols-[repeat(24,minmax(0,1fr))] gap-[3px]">
                {Array.from({ length: 24 }).map((_, hour) => {
                  const count = grid[day]?.[hour] ?? 0;
                  const intensity = count / max;
                  return (
                    <div
                      key={hour}
                      className="h-6 cursor-default rounded-[3px] transition-transform hover:scale-110"
                      style={{
                        background:
                          intensity === 0
                            ? "var(--surface-2)"
                            : `color-mix(in oklab, var(--series-1) ${Math.round(
                                18 + intensity * 82
                              )}%, var(--surface-1))`,
                      }}
                      onMouseEnter={() => setHovered({ day, hour, count })}
                      onMouseLeave={() => setHovered(null)}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {hovered && (
        <div className="pointer-events-none absolute right-0 top-0">
          <TooltipShell>
            <p className="font-medium">
              {DAY_SHORT[hovered.day]} {hovered.hour}:00–{hovered.hour + 1}:00
            </p>
            <p style={{ color: "var(--text-secondary)" }}>{hovered.count} messages</p>
          </TooltipShell>
        </div>
      )}
    </div>
  );
}
