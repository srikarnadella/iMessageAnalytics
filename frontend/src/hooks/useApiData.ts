import { useEffect, useRef, useState } from "react";
import type { GlobalFilters } from "../api/client";
import { useFilters } from "../context/FiltersContext";

interface QueryState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

/** Re-runs `fetcher` whenever the global filters or `deps` change. Ignores
 * stale in-flight responses so a fast filter change can't clobber a later one. */
export function useApiData<T>(
  fetcher: (filters: GlobalFilters) => Promise<T>,
  deps: unknown[] = []
): QueryState<T> {
  const { start, end, contact } = useFilters();
  const [state, setState] = useState<QueryState<T>>({ data: null, loading: true, error: null });
  const requestId = useRef(0);

  useEffect(() => {
    const id = ++requestId.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    fetcher({ start, end, contact })
      .then((data) => {
        if (requestId.current === id) setState({ data, loading: false, error: null });
      })
      .catch((err) => {
        if (requestId.current === id) {
          const message = err?.response?.data?.detail || err?.message || "Failed to load data";
          setState({ data: null, loading: false, error: message });
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start, end, contact, ...deps]);

  return state;
}
