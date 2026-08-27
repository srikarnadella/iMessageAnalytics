import type { ReactNode } from "react";
import { useBackendStatus } from "../hooks/useBackendStatus";
import { refreshData } from "../api/client";

export function BackendGate({ children }: { children: ReactNode }) {
  const { status, error } = useBackendStatus();

  if (status === "ready") return <>{children}</>;

  return (
    <div
      className="flex h-screen flex-col items-center justify-center gap-4 px-6 text-center"
      style={{ background: "var(--surface-0)" }}
    >
      <p className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
        iMessage Analytics
      </p>

      {status === "error" ? (
        <div className="flex max-w-lg flex-col items-center gap-3">
          <p className="text-sm font-medium" style={{ color: "var(--status-critical)" }}>
            Couldn't load your Messages data
          </p>
          <p className="whitespace-pre-wrap text-xs" style={{ color: "var(--text-secondary)" }}>
            {error}
          </p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            This is usually a missing Full Disk Access grant — see the README's setup section, restart the
            backend after granting it, then retry below.
          </p>
          <button
            onClick={() => refreshData()}
            className="mt-1 rounded-md px-4 py-1.5 text-xs font-medium"
            style={{ background: "var(--accent)", color: "white" }}
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div
            className="h-8 w-8 animate-spin rounded-full border-2 border-t-transparent"
            style={{ borderColor: "var(--accent)", borderTopColor: "transparent" }}
          />
          <p className="text-sm animate-pulse-soft" style={{ color: "var(--text-muted)" }}>
            Reading your message history… this can take a few seconds for large histories.
          </p>
        </div>
      )}
    </div>
  );
}
