import type { ReactNode } from "react";

export function TooltipShell({ children }: { children: ReactNode }) {
  return (
    <div
      className="rounded-lg border px-3 py-2 text-xs shadow-lg"
      style={{ background: "var(--surface-2)", borderColor: "var(--border)", color: "var(--text-primary)" }}
    >
      {children}
    </div>
  );
}

export function TooltipRow({ color, label, value }: { color?: string; label: string; value: ReactNode }) {
  return (
    <div className="flex items-center gap-2 py-0.5">
      {color && <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />}
      <span style={{ color: "var(--text-secondary)" }}>{label}</span>
      <span className="tabular ml-auto font-medium">{value}</span>
    </div>
  );
}
