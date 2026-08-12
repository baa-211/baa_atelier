/**
 * HTML rendering for the mission control board.
 *
 * The output is one self-contained file: no network requests, no build step,
 * no framework. Everything the visitor-submitted inquiry log contains is
 * escaped before it reaches the page.
 */

const esc = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const truncate = (value, max = 160) => {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
};

const shortDate = (date) =>
  date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

const stampDate = (value) => {
  const date = new Date(value ?? "");
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const STATUS = {
  critical: { icon: "✕", label: "Critical" },
  warning: { icon: "▲", label: "Warning" },
  good: { icon: "✓", label: "All clear" },
};

/** Status never rides on color alone — every badge carries its icon and word. */
const badge = (severity) =>
  `<span class="badge badge--${severity}"><span class="badge__icon" aria-hidden="true">${STATUS[severity].icon}</span>${STATUS[severity].label}</span>`;

/* ------------------------------------------------------------ stat tiles */

const statTile = ({ label, value, note }) => `
  <div class="tile">
    <p class="tile__label">${esc(label)}</p>
    <p class="tile__value">${esc(value)}</p>
    ${note ? `<p class="tile__note">${esc(note)}</p>` : ""}
  </div>`;

/* ----------------------------------------------------------- weekly chart */

const VB_W = 720;
const PAD_L = 48;
const PAD_R = 16;
const PLOT_TOP = 16;
const PLOT_H = 180;
const PLOT_BOTTOM = PLOT_TOP + PLOT_H;
const AXIS_Y = PLOT_BOTTOM + 22;
const VB_H = AXIS_Y + 16;
const COL_W = 24;

function niceMax(value) {
  if (value <= 4) return 4;
  const step = value <= 10 ? 2 : value <= 50 ? 5 : 10;
  return Math.ceil(value / step) * step;
}

/** Rounded at the data end, square at the baseline. */
function columnPath(x, width, height) {
  const top = PLOT_BOTTOM - height;
  const r = Math.min(4, height, width / 2);
  return [
    `M${x},${PLOT_BOTTOM}`,
    `L${x},${top + r}`,
    `Q${x},${top} ${x + r},${top}`,
    `L${x + width - r},${top}`,
    `Q${x + width},${top} ${x + width},${top + r}`,
    `L${x + width},${PLOT_BOTTOM}`,
    "Z",
  ].join(" ");
}

function renderChart(weeks) {
  const counts = weeks.map((w) => w.count);
  const peak = Math.max(0, ...counts);

  const tableRows = weeks
    .map(
      (w) =>
        `<tr><td>Week of ${esc(shortDate(w.start))}</td><td class="num">${w.count}</td></tr>`,
    )
    .join("");

  const tableView = `
    <details class="table-view">
      <summary>Table view</summary>
      <table>
        <thead><tr><th scope="col">Week</th><th scope="col" class="num">Inquiries</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </details>`;

  if (peak === 0) {
    return `
    <section class="card" aria-labelledby="volume-heading">
      <h2 class="card__title" id="volume-heading">Inquiries per week</h2>
      <p class="card__sub">Last ${weeks.length} weeks</p>
      <p class="empty">No inquiries logged yet. Submit the contact form while <code>npm run dev</code> is running and they will appear here.</p>
      ${tableView}
    </section>`;
  }

  const max = niceMax(peak);
  const band = (VB_W - PAD_L - PAD_R) / weeks.length;
  const scale = (count) => (count / max) * PLOT_H;
  const ticks = [0, max / 2, max];
  // Direct-label the peak — but only while it stays selective. If most weeks tie
  // for the top, the axis and tooltip carry the values instead.
  const peakColumns = counts.filter((c) => c === peak).length;
  const labelPeak = peakColumns <= 3 && peakColumns < weeks.length;

  const gridlines = ticks
    .map((tick) => {
      const y = PLOT_BOTTOM - scale(tick);
      return `<line class="${tick === 0 ? "baseline" : "grid"}" x1="${PAD_L}" y1="${y}" x2="${VB_W - PAD_R}" y2="${y}" />
        <text class="tick" x="${PAD_L - 10}" y="${y + 4}" text-anchor="end">${tick}</text>`;
    })
    .join("");

  const columns = weeks
    .map((week, i) => {
      const x = PAD_L + band * i + (band - COL_W) / 2;
      const height = scale(week.count);
      const label = `Week of ${shortDate(week.start)}`;
      const plural = week.count === 1 ? "inquiry" : "inquiries";

      const mark =
        week.count > 0
          ? `<path class="column" d="${columnPath(x, COL_W, height)}" />`
          : "";

      const direct =
        labelPeak && week.count === peak
          ? `<text class="value" x="${x + COL_W / 2}" y="${PLOT_BOTTOM - height - 8}" text-anchor="middle">${week.count}</text>`
          : "";

      const hit = `<rect class="hit" x="${PAD_L + band * i}" y="${PLOT_TOP}" width="${band}" height="${PLOT_H}"
        data-label="${esc(label)}" data-value="${week.count} ${plural}"
        data-cx="${PAD_L + band * i + band / 2}" data-top="${PLOT_BOTTOM - height}"
        ><title>${esc(label)}: ${week.count} ${plural}</title></rect>`;

      const axis = `<text class="tick" x="${PAD_L + band * i + band / 2}" y="${AXIS_Y}" text-anchor="middle">${esc(shortDate(week.start))}</text>`;

      return mark + direct + hit + axis;
    })
    .join("");

  return `
    <section class="card" aria-labelledby="volume-heading">
      <h2 class="card__title" id="volume-heading">Inquiries per week</h2>
      <p class="card__sub">Last ${weeks.length} weeks · peak ${peak}</p>
      <div class="chart" data-chart data-vb-w="${VB_W}" data-vb-h="${VB_H}">
        <svg viewBox="0 0 ${VB_W} ${VB_H}" role="img" aria-label="Column chart of contact inquiries per week over the last ${weeks.length} weeks">
          ${gridlines}
          ${columns}
        </svg>
        <div class="tooltip" data-tooltip hidden></div>
      </div>
      ${tableView}
    </section>`;
}

/* ---------------------------------------------------------------- tables */

function renderInquiries(inquiries, malformed) {
  if (!inquiries.length) {
    return `
    <section class="card" aria-labelledby="inquiries-heading">
      <h2 class="card__title" id="inquiries-heading">Inquiry pipeline</h2>
      <p class="empty">Nothing logged yet. The log fills up as the contact form is used locally, and lives in <code>.mission-control/inquiries.jsonl</code>.</p>
    </section>`;
  }

  const rows = inquiries
    .map((entry) => {
      const types = Array.isArray(entry.types) ? entry.types.join(", ") : "";
      return `
      <tr>
        <td class="nowrap">${esc(stampDate(entry.at))}</td>
        <td>${esc(entry.name ?? "—")}</td>
        <td><a href="mailto:${esc(entry.email)}">${esc(entry.email ?? "—")}</a>${
          entry.phone ? `<br /><span class="muted">${esc(entry.phone)}</span>` : ""
        }</td>
        <td>${esc(entry.location || "—")}</td>
        <td>${esc(types || "—")}</td>
        <td class="nowrap">${entry.delivered ? "Emailed" : "Logged only"}</td>
        <td class="message">${esc(truncate(entry.message)) || "—"}</td>
      </tr>`;
    })
    .join("");

  return `
    <section class="card" aria-labelledby="inquiries-heading">
      <h2 class="card__title" id="inquiries-heading">Inquiry pipeline</h2>
      <p class="card__sub">${inquiries.length} logged, newest first${
        malformed ? ` · ${malformed} unreadable line(s) skipped` : ""
      }</p>
      <div class="scroller">
        <table>
          <thead>
            <tr>
              <th scope="col">Received</th><th scope="col">Name</th><th scope="col">Contact</th>
              <th scope="col">Location</th><th scope="col">Project type</th>
              <th scope="col">Email</th><th scope="col">Message</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>`;
}

function renderHealth(flags) {
  if (!flags.length) {
    return `
    <section class="card" aria-labelledby="health-heading">
      <h2 class="card__title" id="health-heading">Content health</h2>
      <p class="empty">${badge("good")} Every project, piece, and service has its imagery and metadata in place.</p>
    </section>`;
  }

  const rows = flags
    .map(
      (flag) => `
      <tr>
        <td class="nowrap">${badge(flag.severity)}</td>
        <td class="nowrap">${esc(flag.kind)}</td>
        <td>${esc(flag.subject)}</td>
        <td>${esc(flag.detail)}</td>
      </tr>`,
    )
    .join("");

  const critical = flags.filter((f) => f.severity === "critical").length;

  return `
    <section class="card" aria-labelledby="health-heading">
      <h2 class="card__title" id="health-heading">Content health</h2>
      <p class="card__sub">${critical} critical · ${flags.length - critical} warning. Critical means a referenced image is missing from <code>public/</code> or a slug collides.</p>
      <div class="scroller">
        <table>
          <thead><tr><th scope="col">Severity</th><th scope="col">Kind</th><th scope="col">Item</th><th scope="col">Detail</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>`;
}

function renderProjects(projects) {
  const rows = projects
    .map(
      (p) => `
      <tr>
        <td>${esc(p.title)}<br /><span class="muted">${esc(p.type ?? "")}</span></td>
        <td class="nowrap">${esc(p.category)}</td>
        <td>${esc(p.location || "—")}</td>
        <td class="nowrap">${esc(p.year || "—")}</td>
        <td class="num">${p.gallery?.length ?? 0}</td>
        <td class="num">${p.finishes?.length ?? 0}</td>
        <td class="muted"><code>/projects/${esc(p.slug)}</code></td>
      </tr>`,
    )
    .join("");

  return `
    <section class="card" aria-labelledby="projects-heading">
      <h2 class="card__title" id="projects-heading">Projects</h2>
      <p class="card__sub">${projects.length} published from <code>src/content/projects.ts</code></p>
      <div class="scroller">
        <table>
          <thead>
            <tr>
              <th scope="col">Project</th><th scope="col">Category</th><th scope="col">Location</th>
              <th scope="col">Year</th><th scope="col" class="num">Images</th>
              <th scope="col" class="num">Finishes</th><th scope="col">Route</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>`;
}

function renderCollection(collection) {
  const rows = collection
    .map(
      (c) => `
      <tr>
        <td>${esc(c.title)}${c.designer ? `<br /><span class="muted">${esc(c.designer)}</span>` : ""}</td>
        <td class="nowrap">${esc(c.category ?? "—")}</td>
        <td class="nowrap">${esc(c.price || "—")}</td>
        <td>${esc(c.availability || "—")}</td>
        <td class="nowrap">${esc(c.quantity || "—")}</td>
        <td class="num">${c.gallery?.length ?? 0}</td>
        <td class="muted"><code>/collection/${esc(c.slug)}</code></td>
      </tr>`,
    )
    .join("");

  return `
    <section class="card" aria-labelledby="collection-heading">
      <h2 class="card__title" id="collection-heading">Collection</h2>
      <p class="card__sub">${collection.length} piece${collection.length === 1 ? "" : "s"} from <code>src/content/collection.ts</code></p>
      <div class="scroller">
        <table>
          <thead>
            <tr>
              <th scope="col">Piece</th><th scope="col">Category</th><th scope="col">Price</th>
              <th scope="col">Availability</th><th scope="col">Quantity</th>
              <th scope="col" class="num">Images</th><th scope="col">Route</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>`;
}

/* ------------------------------------------------------------------ page */

export function renderBoard({
  site,
  generatedAt,
  projects,
  collection,
  offerings,
  finishes,
  inquiries,
  malformed,
  flags,
  weeks,
  galleryTotal,
}) {
  const commercial = projects.filter((p) => p.category === "commercial").length;
  const residential = projects.filter((p) => p.category === "residential").length;
  const critical = flags.filter((f) => f.severity === "critical").length;
  const last30 = inquiries.filter((entry) => {
    const at = new Date(entry.at ?? "");
    return !Number.isNaN(at.getTime()) && Date.now() - at.getTime() < 30 * 86_400_000;
  }).length;

  const tiles = [
    { label: "Projects", value: String(projects.length), note: `${commercial} commercial · ${residential} residential` },
    { label: "Collection pieces", value: String(collection.length), note: `${galleryTotal} images across all galleries` },
    { label: "Services", value: String(offerings.length), note: `${finishes.length} signature finishes` },
    {
      label: "Content flags",
      value: String(flags.length),
      note: critical ? `${critical} critical` : "nothing critical",
    },
  ]
    .map(statTile)
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<title>Mission Control · ${esc(site.name)}</title>
<style>
  :root {
    color-scheme: light;
    --page: #f4f1e9;
    --surface: #f8f6f0;
    --ink: #1a1714;
    --ink-soft: #4c463f;
    --muted: #8a8377;
    --grid: #e4dfd3;
    --baseline: #c9c2b3;
    --border: rgba(26, 23, 20, 0.12);
    --series: #2a78d6;
    --good: #0ca30c;
    --warning: #fab219;
    --critical: #d03b3b;
    --sans: system-ui, -apple-system, "Segoe UI", sans-serif;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      color-scheme: dark;
      --page: #100e0c;
      --surface: #1a1714;
      --ink: #f4f1e9;
      --ink-soft: #c3bdb1;
      --muted: #8a8377;
      --grid: #2c2823;
      --baseline: #3a352e;
      --border: rgba(244, 241, 233, 0.14);
      --series: #3987e5;
    }
  }

  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--page);
    color: var(--ink);
    font-family: var(--sans);
    font-size: 15px;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }
  .wrap { max-width: 1120px; margin: 0 auto; padding: 48px 24px 96px; }

  header { margin-bottom: 40px; }
  .eyebrow {
    margin: 0 0 8px;
    font-size: 11px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--muted);
  }
  h1 { margin: 0; font-size: 28px; font-weight: 600; letter-spacing: -0.01em; }
  .stamp { margin: 8px 0 0; color: var(--ink-soft); font-size: 13px; }

  .hero {
    margin: 32px 0 40px;
    padding: 24px 28px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
  }
  .hero__label { margin: 0; font-size: 13px; color: var(--ink-soft); }
  .hero__value { margin: 4px 0 0; font-size: 52px; font-weight: 600; line-height: 1.05; letter-spacing: -0.02em; }
  .hero__note { margin: 6px 0 0; font-size: 13px; color: var(--muted); }

  .tiles { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); margin-bottom: 40px; }
  .tile { padding: 18px 20px; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; }
  .tile__label { margin: 0; font-size: 13px; color: var(--ink-soft); }
  .tile__value { margin: 6px 0 0; font-size: 30px; font-weight: 600; line-height: 1.1; }
  .tile__note { margin: 4px 0 0; font-size: 12px; color: var(--muted); }

  .card {
    margin-bottom: 32px;
    padding: 24px 28px 28px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
  }
  .card__title { margin: 0; font-size: 17px; font-weight: 600; }
  .card__sub { margin: 4px 0 20px; font-size: 13px; color: var(--muted); }
  .empty { margin: 0; color: var(--ink-soft); font-size: 14px; }

  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.9em;
    color: var(--ink-soft);
  }

  .scroller { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
  th, td { padding: 10px 14px 10px 0; text-align: left; vertical-align: top; border-bottom: 1px solid var(--border); }
  th {
    font-size: 11px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted);
    font-weight: 600;
    white-space: nowrap;
  }
  tbody tr:last-child td { border-bottom: 0; }
  td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
  .nowrap { white-space: nowrap; }
  .muted { color: var(--muted); }
  .message { min-width: 260px; color: var(--ink-soft); }
  a { color: inherit; }

  .badge { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; white-space: nowrap; }
  .badge__icon { font-size: 11px; line-height: 1; }
  .badge--good .badge__icon { color: var(--good); }
  .badge--warning .badge__icon { color: var(--warning); }
  .badge--critical .badge__icon { color: var(--critical); }

  .chart { position: relative; }
  .chart svg { display: block; width: 100%; height: auto; overflow: visible; }
  .column { fill: var(--series); }
  .grid { stroke: var(--grid); stroke-width: 1; }
  .baseline { stroke: var(--baseline); stroke-width: 1; }
  .tick { fill: var(--muted); font-size: 11px; font-family: var(--sans); font-variant-numeric: tabular-nums; }
  .value { fill: var(--ink); font-size: 12px; font-weight: 600; font-family: var(--sans); }
  .hit { fill: transparent; }

  .tooltip {
    position: absolute;
    transform: translate(-50%, -100%);
    padding: 6px 10px;
    background: var(--ink);
    color: var(--page);
    border-radius: 6px;
    font-size: 12px;
    line-height: 1.35;
    white-space: nowrap;
    pointer-events: none;
  }
  .tooltip strong { display: block; font-weight: 600; }

  .table-view { margin-top: 20px; }
  .table-view summary { cursor: pointer; font-size: 13px; color: var(--ink-soft); }
  .table-view table { margin-top: 12px; max-width: 320px; }

  footer { margin-top: 48px; color: var(--muted); font-size: 12px; }
</style>
</head>
<body>
  <div class="wrap">
    <header>
      <p class="eyebrow">Mission control</p>
      <h1>${esc(site.name)}</h1>
      <p class="stamp">Generated ${esc(stampDate(generatedAt))} · local only, never deployed</p>
    </header>

    <section class="hero" aria-label="Inquiries in the last 30 days">
      <p class="hero__label">Inquiries, last 30 days</p>
      <p class="hero__value">${last30}</p>
      <p class="hero__note">${inquiries.length} logged in total</p>
    </section>

    <div class="tiles">${tiles}</div>

    ${renderChart(weeks)}
    ${renderInquiries(inquiries, malformed)}
    ${renderHealth(flags)}
    ${renderProjects(projects)}
    ${renderCollection(collection)}

    <footer>
      <p>Rebuild with <code>npm run board</code>. Inquiries are read from <code>.mission-control/inquiries.jsonl</code>; everything else comes from <code>src/content/</code>.</p>
    </footer>
  </div>

  <script>
    for (const chart of document.querySelectorAll("[data-chart]")) {
      const tooltip = chart.querySelector("[data-tooltip]");
      if (!tooltip) continue;

      const vbW = Number(chart.dataset.vbW);
      const vbH = Number(chart.dataset.vbH);

      const show = (target) => {
        const frame = chart.getBoundingClientRect();
        const heading = document.createElement("strong");
        heading.textContent = target.dataset.label;
        tooltip.replaceChildren(heading, document.createTextNode(target.dataset.value));
        tooltip.hidden = false;
        // The SVG scales to the container, so map viewBox units back to pixels.
        tooltip.style.left = (Number(target.dataset.cx) / vbW) * frame.width + "px";
        tooltip.style.top = (Number(target.dataset.top) / vbH) * frame.height - 8 + "px";
      };
      const hide = () => { tooltip.hidden = true; };

      for (const hit of chart.querySelectorAll(".hit")) {
        hit.setAttribute("tabindex", "0");
        hit.addEventListener("mouseenter", () => show(hit));
        hit.addEventListener("focus", () => show(hit));
        hit.addEventListener("mouseleave", hide);
        hit.addEventListener("blur", hide);
      }
      chart.addEventListener("mouseleave", hide);
    }
  </script>
</body>
</html>
`;
}
