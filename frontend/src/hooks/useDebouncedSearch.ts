import { useEffect, useState } from "react";
import { searchMessages, type GlobalFilters } from "../api/client";
import type { SearchResult } from "../types";

/** Debounces `query` and re-searches whenever it (or the global filters)
 * settle. Queries under 2 characters are treated as "not searching yet"
 * rather than firing a request. */
export function useDebouncedSearch(query: string, filters: GlobalFilters, delayMs = 300) {
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmed = query.trim();
  const tooShort = trimmed.length < 2;

  useEffect(() => {
    if (tooShort) return;
    setLoading(true);
    const id = setTimeout(() => {
      searchMessages(filters, trimmed, 50)
        .then((data) => {
          setResults(data);
          setError(null);
        })
        .catch((err) => {
          setError(err?.response?.data?.detail || err?.message || "Search failed");
        })
        .finally(() => setLoading(false));
    }, delayMs);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trimmed, tooShort, filters.start, filters.end, filters.contact, delayMs]);

  return { results, loading, error, tooShort };
}
