export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex h-40 flex-col items-center justify-center gap-3">
      <div
        className="h-8 w-8 animate-spin rounded-full border-2 border-t-transparent"
        style={{ borderColor: "var(--accent)", borderTopColor: "transparent" }}
      />
      <p className="text-sm animate-pulse-soft" style={{ color: "var(--text-muted)" }}>
        {label}
      </p>
    </div>
  );
}

export function SkeletonBlock({ className = "h-40" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse-soft rounded-lg ${className}`}
      style={{ background: "var(--surface-2)" }}
    />
  );
}
