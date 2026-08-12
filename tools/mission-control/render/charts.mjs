/**
 * Chart primitives.
 *
 * House rules held here: thin marks capped at 24px, a 4px rounded data-end that
 * stays square at the baseline, a 2px surface gap between touching bars, solid
 * hairline gridlines, a legend whenever there are two or more series, direct
 * labels only where they stay selective, and a table view twin for every chart.
 */
import { esc, moneyCompact } from "./format.mjs";

const VB_W = 760;
const PAD_L = 56;
const PAD_R = 16;
const PLOT_TOP = 16;
const PLOT_H = 180;
const PLOT_BOTTOM = PLOT_TOP + PLOT_H;
const AXIS_Y = PLOT_BOTTOM + 22;
const VB_H = AXIS_Y + 16;
const MAX_COL = 24;
const GAP = 2;

export function niceMax(value) {
  if (!(value > 0)) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  for (const step of [1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10]) {
    if (step * magnitude >= value) return step * magnitude;
  }
  return 10 * magnitude;
}

/** Rounded at the data end, square where it meets the baseline. */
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

/**
 * Grouped (or single-series) column chart.
 *
 * @param {object}   spec
 * @param {string[]} spec.categories  x-axis labels
 * @param {object[]} spec.series      [{ name, values[], slot }] — slot picks the CSS series color
 * @param {Function} [spec.format]    value formatter for ticks, labels, and tooltips
 * @param {boolean}  [spec.labelPeak] direct-label the peak (single series only)
 */
export function columnChart({
  id,
  title,
  sub,
  categories,
  series,
  format = (v) => String(v),
  labelPeak = true,
  ariaLabel,
  unit = "",
}) {
  const every = series.flatMap((s) => s.values);
  const peak = Math.max(0, ...every);

  const tableView = `
    <details class="table-view">
      <summary>Table view</summary>
      <div class="scroller">
        <table>
          <thead><tr><th scope="col">Period</th>${series
            .map((s) => `<th scope="col" class="num">${esc(s.name)}</th>`)
            .join("")}</tr></thead>
          <tbody>${categories
            .map(
              (label, i) =>
                `<tr><td>${esc(label)}</td>${series
                  .map((s) => `<td class="num">${esc(format(s.values[i] ?? 0))}</td>`)
                  .join("")}</tr>`,
            )
            .join("")}</tbody>
        </table>
      </div>
    </details>`;

  const legend =
    series.length > 1
      ? `<ul class="legend">${series
          .map(
            (s) =>
              `<li><span class="legend__key" data-series="${s.slot}" aria-hidden="true"></span>${esc(s.name)}</li>`,
          )
          .join("")}</ul>`
      : "";

  if (peak <= 0) {
    return `
      <section class="card" aria-labelledby="${id}-heading">
        <h2 class="card__title" id="${id}-heading">${esc(title)}</h2>
        ${sub ? `<p class="card__sub">${esc(sub)}</p>` : ""}
        <p class="empty">Nothing to plot yet.</p>
        ${tableView}
      </section>`;
  }

  const max = niceMax(peak);
  const band = (VB_W - PAD_L - PAD_R) / categories.length;
  const scale = (v) => (Math.max(0, v) / max) * PLOT_H;

  const groupW = Math.min(series.length * MAX_COL + (series.length - 1) * GAP, band - 10);
  const colW = (groupW - (series.length - 1) * GAP) / series.length;

  const gridlines = [0, max / 2, max]
    .map((tick) => {
      const y = PLOT_BOTTOM - scale(tick);
      return `<line class="${tick === 0 ? "baseline" : "grid"}" x1="${PAD_L}" y1="${y}" x2="${VB_W - PAD_R}" y2="${y}" />
        <text class="tick" x="${PAD_L - 10}" y="${y + 4}" text-anchor="end">${esc(format(tick))}</text>`;
    })
    .join("");

  // Direct-label the peak only while it stays selective.
  const peakCount = series.length === 1 ? series[0].values.filter((v) => v === peak).length : 0;
  const showPeak = labelPeak && series.length === 1 && peakCount <= 3 && peakCount < categories.length;

  const marks = categories
    .map((label, i) => {
      const groupX = PAD_L + band * i + (band - groupW) / 2;

      const bars = series
        .map((s, sIndex) => {
          const value = s.values[i] ?? 0;
          if (value <= 0) return "";
          const x = groupX + sIndex * (colW + GAP);
          return `<path class="column" data-series="${s.slot}" d="${columnPath(x, colW, scale(value))}" />`;
        })
        .join("");

      const direct =
        showPeak && series[0].values[i] === peak
          ? `<text class="value" x="${groupX + groupW / 2}" y="${PLOT_BOTTOM - scale(peak) - 8}" text-anchor="middle">${esc(format(peak))}</text>`
          : "";

      const readout = series.map((s) => `${s.name}: ${format(s.values[i] ?? 0)}${unit}`).join(" · ");
      const hit = `<rect class="hit" x="${PAD_L + band * i}" y="${PLOT_TOP}" width="${band}" height="${PLOT_H}"
        data-label="${esc(label)}" data-value="${esc(readout)}"
        data-cx="${PAD_L + band * i + band / 2}" data-top="${PLOT_BOTTOM - scale(Math.max(...series.map((s) => s.values[i] ?? 0)))}"
        ><title>${esc(label)}: ${esc(readout)}</title></rect>`;

      const axis = `<text class="tick" x="${PAD_L + band * i + band / 2}" y="${AXIS_Y}" text-anchor="middle">${esc(label)}</text>`;

      return bars + direct + hit + axis;
    })
    .join("");

  return `
    <section class="card" aria-labelledby="${id}-heading">
      <h2 class="card__title" id="${id}-heading">${esc(title)}</h2>
      ${sub ? `<p class="card__sub">${esc(sub)}</p>` : ""}
      ${legend}
      <div class="chart" data-chart data-vb-w="${VB_W}" data-vb-h="${VB_H}">
        <svg viewBox="0 0 ${VB_W} ${VB_H}" role="img" aria-label="${esc(ariaLabel ?? title)}">
          ${gridlines}
          ${marks}
        </svg>
        <div class="tooltip" data-tooltip hidden></div>
      </div>
      ${tableView}
    </section>`;
}

/**
 * Ranked horizontal bars — one series, so one color for every bar.
 * Values ride at the tip, outside the mark, so nothing is ever clipped.
 */
export function barList({ rows, format = moneyCompact }) {
  const peak = Math.max(0, ...rows.map((r) => r.value));
  if (peak <= 0) return `<p class="empty">Nothing recorded yet.</p>`;

  return `<ul class="bars">${rows
    .map(
      (row) => `
      <li class="bars__row">
        <span class="bars__label">${esc(row.label)}</span>
        <span class="bars__track"><span class="bars__fill" style="width:${((row.value / peak) * 100).toFixed(1)}%"></span></span>
        <span class="bars__value">${esc(format(row.value))}</span>
      </li>`,
    )
    .join("")}</ul>`;
}

/** A single ratio against a limit: the track is a lighter step of the fill's own ramp. */
export function meter(done, total, label) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return `<span class="meter" role="img" aria-label="${esc(label ?? `${pct}% complete`)}">
    <span class="meter__track"><span class="meter__fill" style="width:${pct}%"></span></span>
    <span class="meter__pct">${pct}%</span>
  </span>`;
}
