import { useEffect, useState } from "react";
import { fetchOnThisDay } from "../api/client";
import type { OnThisDay } from "../types";

/** Fetches once on mount -- deliberately not tied to the global filters. */
export function useOnThisDay() {
  const [data, setData] = useState<OnThisDay | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOnThisDay()
      .then((d) => {
        setData(d);
        setError(null);
      })
      .catch((err) => {
        setError(err?.response?.data?.detail || err?.message || "Failed to load");
      })
      .finally(() => setLoading(false));
  }, []);

  return { data, loading, error };
}
