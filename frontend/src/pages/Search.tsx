import { useState } from "react";
import { useFilters } from "../context/FiltersContext";
import { useDebouncedSearch } from "../hooks/useDebouncedSearch";
import { Card } from "../components/common/Card";
import { LoadingState } from "../components/common/LoadingState";
import { EmptyState, ErrorState } from "../components/common/ErrorState";
import { formatDate, truncate } from "../utils/format";

export function Search() {
  const { start, end, contact, setContact } = useFilters();
  const [query, setQuery] = useState("");
  const { results, loading, error, tooShort } = useDebouncedSearch(query, { start, end, contact });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
          Search
        </h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Find a message by text. Respects the date/conversation filters above.
        </p>
      </div>

      <input
        autoFocus
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search your messages…"
        className="filter-input w-full"
        style={{ padding: "0.6rem 0.9rem", fontSize: "0.875rem" }}
      />

      <Card title="Results" subtitle={results ? `${results.length} match${results.length === 1 ? "" : "es"} (max 50)` : undefined}>
        {tooShort ? (
          <EmptyState message="Type at least 2 characters to search." />
        ) : loading && !results ? (
          <LoadingState label="Searching…" />
        ) : error ? (
          <ErrorState message={error} />
        ) : !results || results.length === 0 ? (
          <EmptyState message="No messages match that search." />
        ) : (
          <ul className="flex flex-col divide-y" style={{ borderColor: "var(--border)" }}>
            {results.map((r) => (
              <li
                key={r.message_id}
                className="cursor-pointer py-3 transition-colors"
                onClick={() => setContact(r.conversation_id === contact ? null : r.conversation_id)}
              >
                <p className="text-sm" style={{ color: "var(--text-primary)" }}>
                  {highlight(truncate(r.text, 160), query.trim())}
                </p>
                <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
                  {r.sender} in {truncate(r.conversation_label, 30)} ·{" "}
                  {formatDate(r.date, { month: "short", day: "numeric", year: "numeric" })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function highlight(text: string, query: string) {
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }}>
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}
