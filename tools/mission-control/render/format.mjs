/** Shared formatting, escaping, and status vocabulary for the board. */

export const esc = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export const truncate = (value, max = 160) => {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
};

export const slug = (value) => String(value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* ------------------------------------------------------------------ money */

const money0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export const money = (amount) => (Number.isFinite(amount) ? money0.format(amount) : "—");

/** Compact form for stat tiles and hero figures: $1.2K, $48.5K, $1.4M. */
export const moneyCompact = (amount) => {
  if (!Number.isFinite(amount)) return "—";
  const sign = amount < 0 ? "-" : "";
  const n = Math.abs(amount);
  if (n >= 1_000_000) return `${sign}$${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`;
  if (n >= 10_000) return `${sign}$${(n / 1000).toFixed(n >= 100_000 ? 0 : 1)}K`;
  return `${sign}${money0.format(n)}`;
};

export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/* ------------------------------------------------------------------ dates */

/** Parse a plain YYYY-MM-DD as a calendar date, with no timezone drift. */
export const day = (value) => {
  if (!value) return null;
  const parts = String(value).slice(0, 10).split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
};

export const today = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
};

export const shortDate = (date) =>
  date ? date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }) : "—";

export const longDate = (date) =>
  date ? date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : "—";

export const dateCell = (value) => longDate(day(value));

export const monthKey = (date) => `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;

export const monthLabel = (key) => {
  const [y, m] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
};

export const daysBetween = (from, to) => Math.round((to - from) / 86_400_000);

/** How a dated item reads relative to today: overdue, due soon, or upcoming. */
export function dueState(value, now = today(), soonWindow = 14) {
  const date = day(value);
  if (!date) return { key: "none", label: "No date", severity: null, days: null };

  const days = daysBetween(now, date);
  if (days < 0) return { key: "overdue", label: `${plural(-days, "day")} overdue`, severity: "critical", days };
  if (days === 0) return { key: "today", label: "Due today", severity: "critical", days };
  if (days <= soonWindow) return { key: "soon", label: `in ${plural(days, "day")}`, severity: "warning", days };
  return { key: "upcoming", label: `in ${plural(days, "day")}`, severity: null, days };
}

/* --------------------------------------------------------------- statuses */

const STATUS_ICON = { critical: "✕", warning: "▲", good: "✓", info: "•" };
const STATUS_WORD = { critical: "Critical", warning: "Warning", good: "All clear", info: "Note" };

/**
 * Status never rides on color alone — every badge carries an icon and a word.
 */
export const badge = (severity, label) =>
  `<span class="badge badge--${severity}"><span class="badge__icon" aria-hidden="true">${STATUS_ICON[severity] ?? "•"}</span>${esc(label ?? STATUS_WORD[severity] ?? severity)}</span>`;

/** Job and to-do states get a neutral pill; they are lifecycle, not severity. */
export const pill = (label, tone = "neutral") =>
  `<span class="pill pill--${tone}">${esc(label)}</span>`;

export const JOB_STATUS = {
  lead: { label: "Lead", tone: "neutral" },
  quoted: { label: "Quoted", tone: "accent" },
  scheduled: { label: "Scheduled", tone: "accent" },
  "in-progress": { label: "In progress", tone: "active" },
  "punch-list": { label: "Punch list", tone: "active" },
  complete: { label: "Complete", tone: "done" },
  "on-hold": { label: "On hold", tone: "muted" },
};

export const TODO_STATUS = {
  open: { label: "Open", tone: "neutral" },
  doing: { label: "Doing", tone: "active" },
  blocked: { label: "Blocked", tone: "muted" },
  done: { label: "Done", tone: "done" },
};

export const jobStatus = (key) => JOB_STATUS[key] ?? { label: key ?? "—", tone: "neutral" };
export const todoStatus = (key) => TODO_STATUS[key] ?? { label: key ?? "—", tone: "neutral" };

/* ------------------------------------------------------------ stat tiles */

export const statTile = ({ label, value, note }) => `
  <div class="tile">
    <p class="tile__label">${esc(label)}</p>
    <p class="tile__value">${esc(value)}</p>
    ${note ? `<p class="tile__note">${esc(note)}</p>` : ""}
  </div>`;

export const heroFigure = ({ label, value, note }) => `
  <section class="hero" aria-label="${esc(label)}">
    <p class="hero__label">${esc(label)}</p>
    <p class="hero__value">${esc(value)}</p>
    ${note ? `<p class="hero__note">${esc(note)}</p>` : ""}
  </section>`;

export const emptyCard = (title, message) => `
  <section class="card">
    <h2 class="card__title">${esc(title)}</h2>
    <p class="empty">${message}</p>
  </section>`;
