import { useEffect, useState } from "react";

type ThemeChoice = "light" | "dark" | "system";

function applyTheme(choice: ThemeChoice) {
  const root = document.documentElement;
  if (choice === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", choice);
}

export function ThemeToggle() {
  const [choice, setChoice] = useState<ThemeChoice>(
    () => (localStorage.getItem("theme") as ThemeChoice) || "system"
  );

  useEffect(() => {
    applyTheme(choice);
    localStorage.setItem("theme", choice);
  }, [choice]);

  const cycle = () => {
    setChoice((c) => (c === "system" ? "dark" : c === "dark" ? "light" : "system"));
  };

  const icon = choice === "system" ? "🌗" : choice === "dark" ? "🌙" : "☀️";

  return (
    <button
      onClick={cycle}
      title={`Theme: ${choice} (click to change)`}
      className="flex h-8 w-8 items-center justify-center rounded-md text-sm transition-colors"
      style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
    >
      {icon}
    </button>
  );
}
