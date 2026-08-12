import { esc, money, moneyCompact, dateCell, jobStatus, pill, badge, statTile, heroFigure, plural } from "./format.mjs";
import { meter } from "./charts.mjs";

const areaStatus = {
  complete: { label: "Complete", tone: "done" },
  "in-progress": { label: "In progress", tone: "active" },
  "not-started": { label: "Not started", tone: "neutral" },
};

const paymentTone = { paid: "done", due: "active", scheduled: "neutral", overdue: "muted" };

function detailTable(caption, head, rows) {
  if (!rows) return "";
  return `
    <div class="job__block">
      <h4 class="job__block-title">${esc(caption)}</h4>
      <div class="scroller">
        <table>
          <thead><tr>${head}</tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>`;
}

function jobCard(job) {
  const status = jobStatus(job.status);

  const areas = job.areas.length
    ? job.areas
        .map((a) => {
          const s = areaStatus[a.status] ?? { label: a.status ?? "—", tone: "neutral" };
          return `<tr>
            <td>${esc(a.name)}</td>
            <td>${esc(a.finish ?? "—")}</td>
            <td class="num">${a.sqft ? a.sqft.toLocaleString("en-US") : "—"}</td>
            <td class="nowrap">${pill(s.label, s.tone)}</td>
          </tr>`;
        })
        .join("")
    : null;

  const milestones = job.milestones.length
    ? job.milestones
        .map(
          (m) => `<tr>
            <td class="nowrap">${dateCell(m.date)}</td>
            <td>${esc(m.label)}</td>
            <td class="nowrap">${m.done ? badge("good", "Done") : `<span class="muted">Open</span>`}</td>
          </tr>`,
        )
        .join("")
    : null;

  const payments = job.payments.length
    ? job.payments
        .map(
          (p) => `<tr>
            <td>${esc(p.label)}</td>
            <td class="nowrap">${dateCell(p.date)}</td>
            <td class="num">${esc(money(p.amount))}</td>
            <td class="nowrap">${pill(p.status ?? "—", paymentTone[p.status] ?? "neutral")}</td>
          </tr>`,
        )
        .join("")
    : null;

  const costs = job.costs.length
    ? job.costs
        .map(
          (c) => `<tr>
            <td>${esc(c.label)}</td>
            <td class="nowrap">${dateCell(c.date)}</td>
            <td class="num">${esc(money(c.amount))}</td>
          </tr>`,
        )
        .join("")
    : null;

  const facts = [
    ["Client", esc(job.client || "—")],
    ["Site", esc(job.site || "—")],
    ["Contact", esc(job.contact || "—")],
    ["Contract value", esc(money(job.value))],
    ["Paid to date", esc(money(job.paid))],
    ["Outstanding", esc(money(job.outstanding))],
    ["Recorded costs", esc(money(job.spent))],
    ["Margin", `${esc(money(job.margin))}${job.marginPct !== null ? ` <span class="muted">(${job.marginPct}%)</span>` : ""}`],
    ["Start", esc(dateCell(job.startDate))],
    ["Target", job.overdue ? badge("critical", dateCell(job.targetDate)) : esc(dateCell(job.targetDate))],
    ["Surface area", job.sqft ? `${job.sqft.toLocaleString("en-US")} sq ft` : "—"],
    ["Finishes", esc((job.finishes ?? []).join(", ") || "—")],
    ["Crew", esc((job.crew ?? []).join(", ") || "—")],
    [
      "Published project",
      job.projectSlug ? `<code>/projects/${esc(job.projectSlug)}</code>` : `<span class="muted">Not published</span>`,
    ],
  ];

  return `
  <article class="job" id="job-${esc(job.id)}" data-job-card data-status="${esc(job.status)}" data-open="${job.open ? "yes" : "no"}">
    <header class="job__head">
      <div>
        <h3 class="job__name">${esc(job.name)}</h3>
        <p class="job__client">${esc(job.client)}${job.site ? ` · ${esc(job.site)}` : ""}</p>
      </div>
      <div class="job__tags">
        ${pill(status.label, status.tone)}
        ${job.priority === "high" ? pill("High priority", "accent") : ""}
        ${job.overdue ? badge("critical", "Past target") : ""}
      </div>
    </header>

    <div class="job__summary">
      <div><span class="job__k">Value</span><span class="job__v">${esc(money(job.value))}</span></div>
      <div><span class="job__k">Outstanding</span><span class="job__v">${esc(money(job.outstanding))}</span></div>
      <div><span class="job__k">Target</span><span class="job__v">${esc(dateCell(job.targetDate))}</span></div>
      <div><span class="job__k">Progress</span><span class="job__v">${meter(job.progress.done, job.progress.total, `${job.name} progress`)}</span></div>
    </div>

    ${
      job.nextMilestone
        ? `<p class="job__next">Next up: <strong>${esc(job.nextMilestone.label)}</strong> on ${esc(dateCell(job.nextMilestone.date))}</p>`
        : ""
    }

    <details class="job__detail">
      <summary>Full detail</summary>
      <div class="job__facts">
        ${facts.map(([k, v]) => `<div><span class="job__k">${k}</span><span class="job__v">${v}</span></div>`).join("")}
      </div>
      ${detailTable(
        "Areas",
        `<th scope="col">Area</th><th scope="col">Finish</th><th scope="col" class="num">Sq ft</th><th scope="col">Status</th>`,
        areas,
      )}
      ${detailTable(
        "Milestones",
        `<th scope="col">Date</th><th scope="col">Milestone</th><th scope="col">State</th>`,
        milestones,
      )}
      ${detailTable(
        "Payment schedule",
        `<th scope="col">Stage</th><th scope="col">Date</th><th scope="col" class="num">Amount</th><th scope="col">Status</th>`,
        payments,
      )}
      ${detailTable("Recorded costs", `<th scope="col">Item</th><th scope="col">Date</th><th scope="col" class="num">Amount</th>`, costs)}
      ${job.notes ? `<div class="job__block"><h4 class="job__block-title">Notes</h4><p class="job__notes">${esc(job.notes)}</p></div>` : ""}
    </details>
  </article>`;
}

export function jobsView({ jobs }) {
  if (!jobs.jobs.length) {
    return `<section class="card"><h2 class="card__title">Jobs</h2>
      <p class="empty">No jobs yet. Add them to <code>.mission-control/data/jobs.json</code>.</p></section>`;
  }

  const tiles = [
    { label: "Booked", value: moneyCompact(jobs.booked), note: `${plural(jobs.active.length, "job")} scheduled or on site` },
    { label: "Pipeline", value: moneyCompact(jobs.pipeline), note: "leads and open quotes" },
    { label: "Still to collect", value: moneyCompact(jobs.receivable), note: "unpaid stages on open jobs" },
    { label: "Past target", value: String(jobs.overdue.length), note: jobs.overdue.length ? "needs a new date" : "all on schedule" },
  ]
    .map(statTile)
    .join("");

  // One filter row, above everything it scopes.
  const filters = `
    <div class="filters" role="group" aria-label="Filter jobs by status">
      <button type="button" class="filter is-on" data-filter="all">All <span class="filter__n">${jobs.jobs.length}</span></button>
      <button type="button" class="filter" data-filter="open">Open <span class="filter__n">${jobs.open.length}</span></button>
      <button type="button" class="filter" data-filter="in-progress">On site <span class="filter__n">${jobs.jobs.filter((j) => j.status === "in-progress").length}</span></button>
      <button type="button" class="filter" data-filter="quoted">Quoted <span class="filter__n">${jobs.jobs.filter((j) => j.status === "quoted").length}</span></button>
      <button type="button" class="filter" data-filter="complete">Complete <span class="filter__n">${jobs.jobs.filter((j) => j.status === "complete").length}</span></button>
    </div>`;

  return `
    ${heroFigure({
      label: "Work on the books",
      value: moneyCompact(jobs.booked + jobs.pipeline),
      note: `${moneyCompact(jobs.booked)} booked · ${moneyCompact(jobs.pipeline)} still to win`,
    })}
    <div class="tiles">${tiles}</div>
    ${filters}
    <div class="jobs">${jobs.jobs.map(jobCard).join("")}</div>`;
}
