import { NavLink } from "react-router-dom";
import clsx from "clsx";
import { ThemeToggle } from "./ThemeToggle";

const NAV_ITEMS = [
  { to: "/", label: "Overview", icon: "◆", end: true },
  { to: "/contacts", label: "Contacts", icon: "◈" },
  { to: "/trends", label: "Trends & Activity", icon: "▤" },
  { to: "/reactions", label: "Reactions", icon: "♥" },
  { to: "/sentiment", label: "Sentiment", icon: "◐" },
  { to: "/words", label: "Words & Emoji", icon: "✎" },
  { to: "/milestones", label: "Milestones", icon: "★" },
  { to: "/search", label: "Search", icon: "⌕" },
];

export function Sidebar() {
  return (
    <aside
      className="flex h-full w-56 shrink-0 flex-col border-r px-3 py-4"
      style={{ background: "var(--surface-1)", borderColor: "var(--border)" }}
    >
      <div className="mb-6 flex items-center justify-between px-2">
        <div>
          <p className="text-sm font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
            iMessage Analytics
          </p>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Local & private
          </p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={clsx("flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors")}
            style={({ isActive }) => ({
              background: isActive ? "var(--accent-soft)" : "transparent",
              color: isActive ? "var(--accent-strong)" : "var(--text-secondary)",
            })}
          >
            <span aria-hidden className="text-base leading-none">
              {item.icon}
            </span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center justify-between px-2 pt-3">
        <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
          Runs 100% on-device
        </p>
        <ThemeToggle />
      </div>
    </aside>
  );
}
