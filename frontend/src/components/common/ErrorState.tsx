export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div
      className="flex h-40 flex-col items-center justify-center gap-2 rounded-xl border px-6 text-center"
      style={{ borderColor: "var(--status-critical)", background: "var(--surface-1)" }}
    >
      <p className="text-sm font-medium" style={{ color: "var(--status-critical)" }}>
        Something went wrong
      </p>
      <p className="max-w-md text-xs" style={{ color: "var(--text-secondary)" }}>
        {message}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 rounded-md px-3 py-1.5 text-xs font-medium"
          style={{ background: "var(--accent)", color: "white" }}
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ message = "No data for this selection." }: { message?: string }) {
  return (
    <div className="flex h-40 items-center justify-center text-sm" style={{ color: "var(--text-muted)" }}>
      {message}
    </div>
  );
}
