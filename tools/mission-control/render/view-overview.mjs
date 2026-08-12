import { esc, money, moneyCompact, statTile, heroFigure, badge, pill, dateCell, jobStatus, plural } from "./format.mjs";
import { meter } from "./charts.mjs";

const KIND_VIEW = { "To-do": "todos", Legal: "legal", Invoice: "finances" };

function needsYouNext(calendar) {
  if (!calendar.length) {
    return `<p class="empty">Nothing falls due in the next 60 days.</p>`;
  }

  const rows = calendar
    .slice(0, 14)
    .map(
      (item) => `
      <tr>
        <td class="nowrap">${dateCell(item.due)}</td>
        <td class="nowrap">${
          item.state.severity ? badge(item.state.severity, item.state.label) : `<span class="muted">${esc(item.state.label)}</span>`
        }</td>
        <td class="nowrap">${pill(item.kind, item.kind === "Legal" ? "accent" : item.kind === "Invoice" ? "active" : "neutral")}</td>
        <td>${esc(item.title)}</td>
        <td class="muted">${esc(item.detail)}</td>
        <td class="nowrap"><a class="jump" href="#" data-goto="${KIND_VIEW[item.kind] ?? "overview"}">Open →</a></td>
      </tr>`,
    )
    .join("");

  return `
    <div class="scroller">
      <table>
        <thead>
          <tr>
            <th scope="col">Due</th><th scope="col">When</th><th scope="col">Kind</th>
            <th scope="col">Item</th><th scope="col">Detail</th><th scope="col"></th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function activeJobs(jobs) {
  if (!jobs.active.length) return `<p class="empty">No jobs are on site right now.</p>`;

  return `
    <div class="scroller">
      <table>
        <thead>
          <tr>
            <th scope="col">Job</th><th scope="col">Status</th><th scope="col">Progress</th>
            <th scope="col">Target</th><th scope="col" class="num">Value</th>
            <th scope="col" class="num">Outstanding</th><th scope="col"></th>
          </tr>
        </thead>
        <tbody>
          ${jobs.active
            .map((job) => {
              const status = jobStatus(job.status);
              return `
              <tr>
                <td>${esc(job.name)}<br /><span class="muted">${esc(job.client)}</span></td>
                <td class="nowrap">${pill(status.label, status.tone)}</td>
                <td class="nowrap">${meter(job.progress.done, job.progress.total, `${job.name} progress`)}</td>
                <td class="nowrap">${
                  job.overdue ? badge("critical", dateCell(job.targetDate)) : dateCell(job.targetDate)
                }</td>
                <td class="num">${esc(money(job.value))}</td>
                <td class="num">${esc(money(job.outstanding))}</td>
                <td class="nowrap"><a class="jump" href="#" data-goto="jobs" data-job="${esc(job.id)}">Detail →</a></td>
              </tr>`;
            })
            .join("")}
        </tbody>
      </table>
    </div>`;
}

export function overviewView({ jobs, finances, legal, todos, calendar, content, inquiries }) {
  const criticalFlags = content.flags.filter((f) => f.severity === "critical").length;

  const alerts = [];
  if (todos.overdue.length) alerts.push(`${badge("critical", `${plural(todos.overdue.length, "overdue to-do")}`)}`);
  if (finances.overdueInvoices.length)
    alerts.push(badge("critical", `${plural(finances.overdueInvoices.length, "overdue invoice")}, ${moneyCompact(finances.overdueInvoices.reduce((t, i) => t + i.amount, 0))}`));
  if (legal.dueSoon.length) alerts.push(badge("warning", `${plural(legal.dueSoon.length, "legal filing")} inside 30 days`));
  if (jobs.overdue.length) alerts.push(badge("warning", `${plural(jobs.overdue.length, "job")} past target date`));
  if (criticalFlags) alerts.push(badge("critical", `${plural(criticalFlags, "broken content reference")}`));
  if (!alerts.length) alerts.push(badge("good", "Nothing overdue"));

  const tiles = [
    { label: "Booked work", value: moneyCompact(jobs.booked), note: `${plural(jobs.active.length, "job")} scheduled or on site` },
    { label: "Pipeline", value: moneyCompact(jobs.pipeline), note: `${plural(jobs.open.filter((j) => j.status === "quoted" || j.status === "lead").length, "open quote")}` },
    { label: "Owed to you", value: moneyCompact(finances.unpaidTotal), note: `${plural(finances.unpaid.length, "unpaid invoice")}` },
    { label: "Legal fees, year to date", value: moneyCompact(finances.legalFees), note: `${plural(legal.obligations.length, "tracked obligation")}` },
  ]
    .map(statTile)
    .join("");

  return `
    ${heroFigure({
      label: "Cash position",
      value: moneyCompact(finances.cash),
      note: `Opening ${money(finances.opening)} · in ${money(finances.totalIncome)} · out ${money(finances.totalExpenses)}`,
    })}

    <div class="alerts">${alerts.join("")}</div>

    <div class="tiles">${tiles}</div>

    <section class="card" aria-labelledby="next-heading">
      <h2 class="card__title" id="next-heading">Needs you next</h2>
      <p class="card__sub">To-dos, legal filings, and unpaid invoices falling due in the next 60 days</p>
      ${needsYouNext(calendar)}
    </section>

    <section class="card" aria-labelledby="active-heading">
      <h2 class="card__title" id="active-heading">On site now</h2>
      <p class="card__sub">Jobs that are scheduled, in progress, or on the punch list</p>
      ${activeJobs(jobs)}
    </section>

    <section class="card" aria-labelledby="pulse-heading">
      <h2 class="card__title" id="pulse-heading">Studio pulse</h2>
      <p class="card__sub">The website side of the business</p>
      <div class="scroller">
        <table>
          <tbody>
            <tr><td>Inquiries logged</td><td class="num">${inquiries.length}</td><td class="muted">from the contact form</td></tr>
            <tr><td>Published projects</td><td class="num">${content.projectCount}</td><td class="muted">live on the site</td></tr>
            <tr><td>Collection pieces</td><td class="num">${content.collectionCount}</td><td class="muted">for sale</td></tr>
            <tr><td>Content flags</td><td class="num">${content.flags.length}</td><td class="muted">${criticalFlags} critical</td></tr>
          </tbody>
        </table>
      </div>
    </section>`;
}
