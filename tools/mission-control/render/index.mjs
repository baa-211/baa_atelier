/**
 * The page shell: one self-contained HTML file, no network requests.
 *
 * Views are tabs rather than separate files so the whole board stays a single
 * document you can open from disk, keep open, and watch update.
 */
import { esc, plural } from "./format.mjs";
import { overviewView } from "./view-overview.mjs";
import { jobsView } from "./view-jobs.mjs";
import { financesView } from "./view-finances.mjs";
import { legalView } from "./view-legal.mjs";
import { todosView } from "./view-todos.mjs";
import { studioView } from "./view-studio.mjs";
import { brandView } from "./view-brand.mjs";

const VIEWS = [
  ["overview", "Overview"],
  ["jobs", "Jobs"],
  ["finances", "Finances"],
  ["legal", "Legal"],
  ["todos", "To-dos"],
  ["studio", "Studio"],
  ["brand", "Brand"],
];

const styles = `
  :root {
    color-scheme: light;
    --page: #f4f1e9;
    --surface: #f8f6f0;
    --raised: #efebe0;
    --ink: #1a1714;
    --ink-soft: #4c463f;
    --muted: #8a8377;
    --grid: #e4dfd3;
    --baseline: #c9c2b3;
    --border: rgba(26, 23, 20, 0.12);
    --series-1: #2a78d6;
    --series-2: #eb6834;
    --series-1-track: #d7e5f8;
    --good: #0ca30c;
    --warning: #fab219;
    --critical: #d03b3b;
    --sans: system-ui, -apple-system, "Segoe UI", sans-serif;
    --mono: ui-monospace, SFMono-Regular, Menlo, monospace;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      color-scheme: dark;
      --page: #100e0c;
      --surface: #1a1714;
      --raised: #241f1a;
      --ink: #f4f1e9;
      --ink-soft: #c3bdb1;
      --muted: #8a8377;
      --grid: #2c2823;
      --baseline: #3a352e;
      --border: rgba(244, 241, 233, 0.14);
      --series-1: #3987e5;
      --series-2: #d95926;
      --series-1-track: #21344c;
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
  .wrap { max-width: 1180px; margin: 0 auto; padding: 40px 24px 96px; }

  header.masthead { margin-bottom: 24px; }
  .eyebrow { margin: 0 0 8px; font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--muted); }
  h1 { margin: 0; font-size: 28px; font-weight: 600; letter-spacing: -0.01em; }
  .stamp { margin: 8px 0 0; color: var(--ink-soft); font-size: 13px; }

  nav.tabs { display: flex; flex-wrap: wrap; gap: 4px; margin: 0 0 28px; border-bottom: 1px solid var(--border); }
  .tab {
    appearance: none; border: 0; background: none; cursor: pointer;
    font: inherit; font-size: 14px; color: var(--ink-soft);
    padding: 10px 14px; border-bottom: 2px solid transparent; margin-bottom: -1px;
  }
  .tab:hover { color: var(--ink); }
  .tab.is-on { color: var(--ink); font-weight: 600; border-bottom-color: var(--ink); }
  .tab__n { display: inline-block; margin-left: 6px; padding: 1px 6px; border-radius: 999px; background: var(--raised); font-size: 11px; font-weight: 600; }

  .view[hidden] { display: none; }

  .notice, .sample-note {
    margin: 0 0 24px; padding: 12px 16px; border: 1px solid var(--border);
    border-left: 3px solid var(--warning); border-radius: 8px;
    background: var(--surface); font-size: 13.5px; color: var(--ink-soft);
  }
  .notice strong, .sample-note strong { color: var(--ink); }

  .hero { margin: 0 0 24px; padding: 24px 28px; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; }
  .hero__label { margin: 0; font-size: 13px; color: var(--ink-soft); }
  .hero__value { margin: 4px 0 0; font-size: 52px; font-weight: 600; line-height: 1.05; letter-spacing: -0.02em; }
  .hero__note { margin: 6px 0 0; font-size: 13px; color: var(--muted); }

  .alerts { display: flex; flex-wrap: wrap; gap: 10px 18px; margin: 0 0 24px; }

  .tiles { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); margin-bottom: 32px; }
  .tile { padding: 18px 20px; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; }
  .tile__label { margin: 0; font-size: 13px; color: var(--ink-soft); }
  .tile__value { margin: 6px 0 0; font-size: 30px; font-weight: 600; line-height: 1.1; }
  .tile__note { margin: 4px 0 0; font-size: 12px; color: var(--muted); }

  .card { margin-bottom: 28px; padding: 24px 28px 28px; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; }
  .card__title { margin: 0; font-size: 17px; font-weight: 600; }
  .card__sub { margin: 4px 0 20px; font-size: 13px; color: var(--muted); }
  .empty { margin: 0; color: var(--ink-soft); font-size: 14px; }

  code { font-family: var(--mono); font-size: 0.9em; color: var(--ink-soft); }

  .scroller { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
  th, td { padding: 10px 14px 10px 0; text-align: left; vertical-align: top; border-bottom: 1px solid var(--border); }
  th { font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); font-weight: 600; white-space: nowrap; }
  tbody tr:last-child td { border-bottom: 0; }
  td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
  .nowrap { white-space: nowrap; }
  .muted { color: var(--muted); }
  .message { min-width: 240px; color: var(--ink-soft); }
  a { color: inherit; }
  .jump { color: var(--ink-soft); text-decoration: none; font-weight: 600; white-space: nowrap; }
  .jump:hover { color: var(--ink); text-decoration: underline; }

  .badge { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; white-space: nowrap; }
  .badge__icon { font-size: 11px; line-height: 1; }
  .badge--good .badge__icon { color: var(--good); }
  .badge--warning .badge__icon { color: var(--warning); }
  .badge--critical .badge__icon { color: var(--critical); }
  .badge--info .badge__icon { color: var(--muted); }

  .pill {
    display: inline-block; padding: 2px 9px; border-radius: 999px;
    font-size: 11.5px; font-weight: 600; white-space: nowrap;
    background: var(--raised); color: var(--ink-soft); border: 1px solid var(--border);
  }
  .pill--accent { color: var(--ink); border-color: var(--ink-soft); }
  .pill--active { background: var(--series-1-track); color: var(--ink); border-color: transparent; }
  .pill--done { background: transparent; color: var(--muted); }
  .pill--muted { background: transparent; color: var(--muted); border-style: dashed; }

  .chart { position: relative; }
  .chart svg { display: block; width: 100%; height: auto; overflow: visible; }
  .column[data-series="1"] { fill: var(--series-1); }
  .column[data-series="2"] { fill: var(--series-2); }
  .grid { stroke: var(--grid); stroke-width: 1; }
  .baseline { stroke: var(--baseline); stroke-width: 1; }
  .tick { fill: var(--muted); font-size: 11px; font-family: var(--sans); font-variant-numeric: tabular-nums; }
  .value { fill: var(--ink); font-size: 12px; font-weight: 600; font-family: var(--sans); }
  .hit { fill: transparent; }

  .legend { display: flex; flex-wrap: wrap; gap: 6px 20px; margin: 0 0 12px; padding: 0; list-style: none; font-size: 12.5px; color: var(--ink-soft); }
  .legend li { display: flex; align-items: center; gap: 7px; }
  .legend__key { width: 12px; height: 12px; border-radius: 3px; display: inline-block; }
  .legend__key[data-series="1"] { background: var(--series-1); }
  .legend__key[data-series="2"] { background: var(--series-2); }

  .tooltip {
    position: absolute; transform: translate(-50%, -100%);
    padding: 6px 10px; background: var(--ink); color: var(--page);
    border-radius: 6px; font-size: 12px; line-height: 1.35; white-space: nowrap; pointer-events: none;
  }
  .tooltip strong { display: block; font-weight: 600; }

  .table-view { margin-top: 18px; }
  .table-view summary { cursor: pointer; font-size: 13px; color: var(--ink-soft); }
  .table-view[open] summary { margin-bottom: 8px; }

  .bars { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
  .bars__row { display: grid; grid-template-columns: minmax(120px, 190px) 1fr auto; align-items: center; gap: 14px; font-size: 13.5px; }
  .bars__label { color: var(--ink-soft); }
  .bars__track { background: var(--raised); border-radius: 0 4px 4px 0; height: 18px; }
  .bars__fill { display: block; height: 100%; background: var(--series-1); border-radius: 0 4px 4px 0; }
  .bars__value { font-variant-numeric: tabular-nums; font-weight: 600; }

  .meter { display: inline-flex; align-items: center; gap: 8px; }
  .meter__track { width: 68px; height: 6px; border-radius: 3px; background: var(--series-1-track); overflow: hidden; }
  .meter__fill { display: block; height: 100%; background: var(--series-1); border-radius: 3px; }
  .meter__pct { font-size: 12px; font-variant-numeric: tabular-nums; color: var(--ink-soft); }

  .filters { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 20px; }
  .filter {
    appearance: none; cursor: pointer; font: inherit; font-size: 13px;
    padding: 6px 13px; border-radius: 999px; border: 1px solid var(--border);
    background: var(--surface); color: var(--ink-soft);
  }
  .filter:hover { color: var(--ink); }
  .filter.is-on { background: var(--ink); color: var(--page); border-color: var(--ink); }
  .filter__n { opacity: 0.65; margin-left: 4px; font-variant-numeric: tabular-nums; }

  .jobs { display: grid; gap: 20px; }
  .job { padding: 22px 26px; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; }
  .job[hidden] { display: none; }
  .job__head { display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between; align-items: flex-start; }
  .job__name { margin: 0; font-size: 17px; font-weight: 600; }
  .job__client { margin: 3px 0 0; font-size: 13px; color: var(--muted); }
  .job__tags { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .job__summary, .job__facts, .facts {
    display: grid; gap: 14px 24px; margin: 18px 0 0;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  }
  .job__facts, .facts { margin-top: 16px; }
  .job__k { display: block; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); margin-bottom: 3px; }
  .job__v { display: block; font-size: 14px; overflow-wrap: anywhere; }
  .job__next { margin: 16px 0 0; font-size: 13.5px; color: var(--ink-soft); }
  .job__detail { margin-top: 16px; }
  .job__detail > summary { cursor: pointer; font-size: 13px; color: var(--ink-soft); }
  .job__block { margin-top: 22px; }
  .job__block-title { margin: 0 0 8px; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); font-weight: 600; }
  .job__notes { margin: 0; font-size: 13.5px; color: var(--ink-soft); max-width: 70ch; }

  .reference { display: grid; gap: 22px; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); }
  .reference__heading { margin: 0 0 8px; font-size: 13px; font-weight: 600; }
  .reference ul { margin: 0; padding-left: 18px; display: grid; gap: 7px; }
  .reference li, .reference p { font-size: 13.5px; color: var(--ink-soft); margin: 0; }
  .reference strong { color: var(--ink); }

  .logos { display: grid; gap: 20px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
  .logo { margin: 0; }
  .logo__frame {
    display: flex; align-items: center; justify-content: center;
    aspect-ratio: 4 / 3; padding: 18px; border-radius: 8px;
    background: var(--raised); border: 1px solid var(--border);
  }
  .logo__frame img { max-width: 100%; max-height: 100%; object-fit: contain; }
  .logo figcaption { display: grid; gap: 3px; margin-top: 10px; font-size: 12.5px; }
  .wordmark-note { margin-top: 26px; }
  .wordmark-note p { margin: 0; font-size: 13.5px; color: var(--ink-soft); max-width: 70ch; }

  .swatch-group { margin-bottom: 24px; }
  .swatches { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
  .swatch { margin: 0; }
  .swatch__chip { display: block; height: 56px; border-radius: 8px; border: 1px solid var(--border); }
  .swatch figcaption { display: grid; gap: 2px; margin-top: 8px; font-size: 12px; }

  .specimen { padding: 20px 0; border-bottom: 1px solid var(--border); }
  .specimen:last-of-type { border-bottom: 0; }
  .specimen__meta p { margin: 3px 0 0; font-size: 12.5px; }
  .specimen__sample { margin: 14px 0 6px; font-size: 40px; line-height: 1.1; }
  .specimen__alphabet { margin: 0; font-size: 16px; color: var(--ink-soft); word-break: break-word; }

  footer { margin-top: 44px; color: var(--muted); font-size: 12px; }
  footer p { margin: 0 0 4px; }

  @media (max-width: 640px) {
    .wrap { padding: 28px 16px 72px; }
    .card, .job { padding: 20px 18px; }
    .hero { padding: 20px 18px; }
    .hero__value { font-size: 40px; }
  }
`;

const script = `
  (function () {
    var views = ${JSON.stringify(VIEWS.map(([id]) => id))};

    function show(id, opts) {
      if (views.indexOf(id) === -1) id = "overview";
      for (var i = 0; i < views.length; i++) {
        var view = document.getElementById("view-" + views[i]);
        var tab = document.querySelector('[data-tab="' + views[i] + '"]');
        if (view) view.hidden = views[i] !== id;
        if (tab) tab.classList.toggle("is-on", views[i] === id);
      }
      if (history.replaceState) history.replaceState(null, "", "#" + id);
      else location.hash = id;
      try { sessionStorage.setItem("mc-view", id); } catch (e) {}
      if (!opts || !opts.keepScroll) window.scrollTo({ top: 0 });
    }

    document.querySelectorAll("[data-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () { show(tab.dataset.tab); });
    });

    // Cross-view links: "Detail →" on a job, "Open →" on a deadline.
    document.querySelectorAll("[data-goto]").forEach(function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        show(link.dataset.goto);
        var jobId = link.dataset.job;
        if (!jobId) return;
        var card = document.getElementById("job-" + jobId);
        if (!card) return;
        var detail = card.querySelector(".job__detail");
        if (detail) detail.open = true;
        card.hidden = false;
        card.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // Job status filters — one row, scoping every card below it.
    var filters = document.querySelectorAll("[data-filter]");
    filters.forEach(function (button) {
      button.addEventListener("click", function () {
        var mode = button.dataset.filter;
        filters.forEach(function (other) { other.classList.toggle("is-on", other === button); });
        document.querySelectorAll("[data-job-card]").forEach(function (card) {
          var keep =
            mode === "all" ||
            (mode === "open" && card.dataset.open === "yes") ||
            card.dataset.status === mode;
          card.hidden = !keep;
        });
      });
    });

    // Chart tooltips: hover and keyboard focus show the same readout.
    document.querySelectorAll("[data-chart]").forEach(function (chart) {
      var tooltip = chart.querySelector("[data-tooltip]");
      if (!tooltip) return;
      var vbW = Number(chart.dataset.vbW);
      var vbH = Number(chart.dataset.vbH);

      function place(target) {
        var frame = chart.getBoundingClientRect();
        var heading = document.createElement("strong");
        heading.textContent = target.dataset.label;
        tooltip.replaceChildren(heading, document.createTextNode(target.dataset.value));
        tooltip.hidden = false;
        tooltip.style.left = (Number(target.dataset.cx) / vbW) * frame.width + "px";
        tooltip.style.top = (Number(target.dataset.top) / vbH) * frame.height - 8 + "px";
      }
      function hide() { tooltip.hidden = true; }

      chart.querySelectorAll(".hit").forEach(function (hit) {
        hit.setAttribute("tabindex", "0");
        hit.addEventListener("mouseenter", function () { place(hit); });
        hit.addEventListener("focus", function () { place(hit); });
        hit.addEventListener("mouseleave", hide);
        hit.addEventListener("blur", hide);
      });
      chart.addEventListener("mouseleave", hide);
    });

    var start = (location.hash || "").replace("#", "");
    if (!start) { try { start = sessionStorage.getItem("mc-view") || "overview"; } catch (e) { start = "overview"; } }
    show(start, { keepScroll: true });

    // Back/forward and hand-edited hashes switch views too.
    window.addEventListener("hashchange", function () {
      var next = (location.hash || "").replace("#", "");
      if (next) show(next, { keepScroll: true });
    });

    // Restore the scroll position after a live-reload rebuild.
    try {
      var saved = sessionStorage.getItem("mc-scroll");
      if (saved) { window.scrollTo(0, Number(saved)); sessionStorage.removeItem("mc-scroll"); }
      window.addEventListener("beforeunload", function () {
        sessionStorage.setItem("mc-scroll", String(window.scrollY));
      });
    } catch (e) {}
  })();
`;

const liveReload = `
  (function () {
    var source = new EventSource("/__events");
    source.addEventListener("rebuild", function () { location.reload(); });
    source.addEventListener("error", function () { /* server restarting; EventSource retries */ });
  })();
`;

export function renderBoard(model) {
  const { site, generatedAt, sampleFiles, dataErrors, seeded, live } = model;

  const views = {
    overview: overviewView(model),
    jobs: jobsView(model),
    finances: financesView(model),
    legal: legalView(model),
    todos: todosView(model),
    studio: studioView(model),
    brand: brandView(model),
  };

  const counts = {
    jobs: model.jobs.open.length,
    todos: model.todos.overdue.length + model.todos.today.length,
    legal: model.legal.dueSoon.length,
    finances: model.finances.overdueInvoices.length,
  };

  const tabs = VIEWS.map(([id, label]) => {
    const count = counts[id];
    return `<button type="button" class="tab" data-tab="${id}">${esc(label)}${
      count ? `<span class="tab__n">${count}</span>` : ""
    }</button>`;
  }).join("");

  const sampleNote = sampleFiles.length
    ? `<div class="sample-note"><strong>Sample data.</strong> ${esc(
        sampleFiles.join(", "),
      )} still contain the example rows shipped with the board. Edit them in <code>.mission-control/data/</code> and set <code>"sample": false</code> in each file to clear this notice.${
        seeded.length ? ` Created just now: ${esc(seeded.join(", "))}.` : ""
      }</div>`
    : "";

  const errorNote = dataErrors.length
    ? `<div class="notice"><strong>Could not read some data.</strong> ${esc(dataErrors.join(" · "))}</div>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<title>Mission Control · ${esc(site.name)}</title>
<style>${styles}</style>
</head>
<body>
  <div class="wrap">
    <header class="masthead">
      <p class="eyebrow">Mission control</p>
      <h1>${esc(site.name)}</h1>
      <p class="stamp">Generated ${esc(generatedAt)} · local only, never deployed${
        live ? " · live reload on" : ""
      }</p>
    </header>

    <nav class="tabs" aria-label="Board sections">${tabs}</nav>

    ${errorNote}
    ${sampleNote}

    ${VIEWS.map(([id]) => `<div class="view" id="view-${id}" hidden>${views[id]}</div>`).join("\n")}

    <footer>
      <p>Rebuild with <code>npm run board</code>, or keep it live with <code>npm run board:watch</code>.</p>
      <p>Operating data lives in <code>.mission-control/data/</code>. Website content comes from <code>src/content/</code>. Inquiries come from <code>.mission-control/inquiries.jsonl</code>. None of it is committed or deployed.</p>
    </footer>
  </div>
  <script>${script}</script>
  ${live ? `<script>${liveReload}</script>` : ""}
</body>
</html>
`;
}
