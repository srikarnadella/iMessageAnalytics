import { useOnThisDay } from "../../hooks/useOnThisDay";
import { useFilters } from "../../context/FiltersContext";
import { Card } from "../common/Card";
import { formatDate, truncate } from "../../utils/format";

/** Silently renders nothing while loading, on error, or when today just
 * has no history behind it -- this is a delight widget, not a stat that
 * needs to justify an empty state. */
export function OnThisDay() {
  const { data, loading, error } = useOnThisDay();
  const { setContact } = useFilters();

  if (loading || error || !data) return null;
  if (data.highlights.length === 0 && data.anniversaries.length === 0) return null;

  return (
    <Card title="On this day" subtitle={formatDate(data.date, { month: "long", day: "numeric" })}>
      <div className="flex flex-col gap-4">
        {data.anniversaries.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {data.anniversaries.map((a) => (
              <button
                key={a.conversation_id}
                onClick={() => setContact(a.conversation_id)}
                className="rounded-full px-3 py-1 text-xs font-medium"
                style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }}
              >
                🎉 {a.years} year{a.years === 1 ? "" : "s"} with {truncate(a.label, 24)}
              </button>
            ))}
          </div>
        )}

        {data.highlights.length > 0 && (
          <ul className="flex flex-col divide-y" style={{ borderColor: "var(--border)" }}>
            {data.highlights.map((h) => (
              <li
                key={`${h.conversation_id}-${h.year}`}
                className="cursor-pointer py-3"
                onClick={() => setContact(h.conversation_id)}
              >
                <p className="text-sm" style={{ color: "var(--text-primary)" }}>
                  “{truncate(h.text, 140)}”
                </p>
                <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
                  {h.sender} in {truncate(h.conversation_label, 30)} · {h.years_ago} year
                  {h.years_ago === 1 ? "" : "s"} ago
                  {h.reaction_count > 0 && ` · ${h.reaction_count} reaction${h.reaction_count === 1 ? "" : "s"}`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
