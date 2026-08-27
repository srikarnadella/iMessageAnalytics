export function compactNumber(n: number): string {
  if (Math.abs(n) < 1000) return n.toLocaleString();
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", opts);
}

export function formatMinutes(min: number | null): string {
  if (min === null || min === undefined) return "—";
  if (min < 60) return `${Math.round(min)}m`;
  const hours = min / 60;
  if (hours < 24) return `${hours.toFixed(1)}h`;
  return `${(hours / 24).toFixed(1)}d`;
}

export const SERIES_COLORS = [
  "var(--series-1)",
  "var(--series-2)",
  "var(--series-3)",
  "var(--series-4)",
  "var(--series-5)",
  "var(--series-6)",
  "var(--series-7)",
  "var(--series-8)",
];

export function seriesColor(i: number): string {
  return SERIES_COLORS[i % SERIES_COLORS.length];
}

/** Diverging blue -> gray -> red for a sentiment score in [-1, 1]. */
export function sentimentColor(score: number): string {
  if (score > 0.05) return "var(--sentiment-pos)";
  if (score < -0.05) return "var(--sentiment-neg)";
  return "var(--sentiment-neutral)";
}

export function sentimentLabel(score: number): string {
  if (score > 0.3) return "Very positive";
  if (score > 0.05) return "Positive";
  if (score < -0.3) return "Very negative";
  if (score < -0.05) return "Negative";
  return "Neutral";
}

const REACTION_EMOJI: Record<string, string> = {
  love: "❤️",
  like: "👍",
  dislike: "👎",
  laugh: "😂",
  emphasize: "‼️",
  question: "❓",
};

export function reactionEmoji(type: string): string {
  return REACTION_EMOJI[type] ?? type;
}

const SEQUENTIAL_BLUE = [
  "#cde2fb",
  "#b7d3f6",
  "#9ec5f4",
  "#86b6ef",
  "#6da7ec",
  "#5598e7",
  "#3987e5",
  "#2a78d6",
  "#256abf",
  "#1c5cab",
  "#184f95",
  "#104281",
  "#0d366b",
];

/** t in [0, 1], 0 = near-zero (recedes toward surface), 1 = max magnitude. */
export function sequentialColor(t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const idx = Math.round(clamped * (SEQUENTIAL_BLUE.length - 1));
  return SEQUENTIAL_BLUE[idx];
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function formatBirthday(month: number | null, day: number | null, year: number | null): string | null {
  if (!month || !day) return null;
  const name = MONTH_NAMES[month - 1];
  return year ? `${name} ${day}, ${year}` : `${name} ${day}`;
}

export function formatHour(hour: number): string {
  const period = hour < 12 ? "AM" : "PM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12} ${period}`;
}

export function truncate(text: string, max = 80): string {
  if (text.length <= max) return text;
  return text.slice(0, max - 1) + "…";
}
