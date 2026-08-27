import { useEffect, useState } from "react";
import { fetchStatus } from "../api/client";
import type { Status } from "../types";

export function useBackendStatus() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    async function poll() {
      try {
        const res = await fetchStatus();
        if (cancelled) return;
        setStatus(res.status);
        setError(res.error);
        if (res.status !== "ready") {
          timer = setTimeout(poll, 1000);
        }
      } catch {
        if (cancelled) return;
        setStatus("error");
        setError("Could not reach the backend. Is it running on port 8000?");
        timer = setTimeout(poll, 2000);
      }
    }
    poll();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  return { status, error };
}
