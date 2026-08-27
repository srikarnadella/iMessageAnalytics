import { useEffect } from "react";
import { fetchFiltersMeta } from "../../api/client";
import { useFilters } from "../../context/FiltersContext";
import { compactNumber, truncate } from "../../utils/format";

export function FilterBar() {
  const {
    start,
    end,
    contact,
    dateMin,
    dateMax,
    conversations,
    setStart,
    setEnd,
    setContact,
    setBounds,
    setConversations,
    reset,
  } = useFilters();

  useEffect(() => {
    fetchFiltersMeta().then((meta) => {
      setBounds(meta.date_min, meta.date_max);
      setConversations(meta.conversations);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasFilters = Boolean(start || end || contact);

  return (
    <div
      className="flex flex-wrap items-center gap-3 border-b px-6 py-3"
      style={{ background: "var(--surface-1)", borderColor: "var(--border)" }}
    >
      <FilterField label="From">
        <input
          type="date"
          value={start ?? ""}
          min={dateMin ?? undefined}
          max={end ?? dateMax ?? undefined}
          onChange={(e) => setStart(e.target.value || null)}
          className="filter-input"
        />
      </FilterField>

      <FilterField label="To">
        <input
          type="date"
          value={end ?? ""}
          min={start ?? dateMin ?? undefined}
          max={dateMax ?? undefined}
          onChange={(e) => setEnd(e.target.value || null)}
          className="filter-input"
        />
      </FilterField>

      <FilterField label="Conversation">
        <select
          value={contact ?? ""}
          onChange={(e) => setContact(e.target.value || null)}
          className="filter-input min-w-[220px]"
        >
          <option value="">All conversations</option>
          {conversations.map((c) => (
            <option key={c.conversation_id} value={c.conversation_id}>
              {c.is_group ? "👥 " : ""}
              {truncate(c.label, 32)} ({compactNumber(c.total)})
            </option>
          ))}
        </select>
      </FilterField>

      {hasFilters && (
        <button
          onClick={reset}
          className="ml-auto rounded-md px-3 py-1.5 text-xs font-medium"
          style={{ color: "var(--text-secondary)", border: "1px solid var(--border)" }}
        >
          Clear filters
        </button>
      )}

      <style>{`
        .filter-input {
          background: var(--surface-2);
          border: 1px solid var(--border);
          color: var(--text-primary);
          border-radius: 0.5rem;
          padding: 0.375rem 0.6rem;
          font-size: 0.8125rem;
          outline: none;
        }
        .filter-input:focus {
          border-color: var(--accent);
        }
      `}</style>
    </div>
  );
}

function FilterField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex items-center gap-2 text-xs font-medium" style={{ color: "var(--text-muted)" }}>
      {label}
      {children}
    </label>
  );
}
