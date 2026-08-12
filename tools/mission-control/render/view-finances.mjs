import { esc, money, moneyCompact, dateCell, monthLabel, statTile, heroFigure, badge, pill, plural } from "./format.mjs";
import { columnChart, barList } from "./charts.mjs";

const invoiceTone = { paid: "done", sent: "active", draft: "neutral", overdue: "muted", void: "muted" };

function invoiceTable(finances) {
  if (!finances.invoices.length) return `<p class="empty">No invoices recorded yet.</p>`;

  const rows = [...finances.invoices]
    .sort((a, b) => String(b.issued).localeCompare(String(a.issued)))
    .map((inv) => {
      const overdue = finances.overdueInvoices.includes(inv);
      return `
      <tr>
        <td class="nowrap"><code>${esc(inv.number)}</code></td>
        <td>${esc(inv.client)}</td>
        <td class="nowrap">${dateCell(inv.issued)}</td>
        <td class="nowrap">${overdue ? badge("critical", `${dateCell(inv.due)}`) : dateCell(inv.due)}</td>
        <td class="num">${esc(money(inv.amount))}</td>
        <td class="nowrap">${pill(inv.status ?? "—", invoiceTone[inv.status] ?? "neutral")}</td>
      </tr>`;
    })
    .join("");

  return `
    <div class="scroller">
      <table>
        <thead>
          <tr>
            <th scope="col">Number</th><th scope="col">Client</th><th scope="col">Issued</th>
            <th scope="col">Due</th><th scope="col" class="num">Amount</th><th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function ledgerTable(rows, kind) {
  if (!rows.length) return `<p class="empty">Nothing recorded yet.</p>`;

  return `
    <div class="scroller">
      <table>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">${kind === "income" ? "Source" : "Vendor"}</th>
            <th scope="col">Category</th>
            <th scope="col" class="num">Amount</th>
            <th scope="col">Note</th>
          </tr>
        </thead>
        <tbody>
          ${[...rows]
            .sort((a, b) => String(b.date).localeCompare(String(a.date)))
            .map(
              (r) => `<tr>
                <td class="nowrap">${dateCell(r.date)}</td>
                <td>${esc(kind === "income" ? r.source : r.vendor)}</td>
                <td class="nowrap">${esc(r.category ?? "—")}</td>
                <td class="num">${esc(money(r.amount))}</td>
                <td class="muted">${esc(r.notes ?? (r.jobId ? `job: ${r.jobId}` : ""))}</td>
              </tr>`,
            )
            .join("")}
        </tbody>
      </table>
    </div>`;
}

export function financesView({ finances }) {
  const tiles = [
    { label: "Income", value: moneyCompact(finances.totalIncome), note: `${plural(finances.income.length, "entry", "entries")} this year` },
    { label: "Expenses", value: moneyCompact(finances.totalExpenses), note: `${plural(finances.expenses.length, "entry", "entries")} this year` },
    {
      label: "Net",
      value: moneyCompact(finances.net),
      note: finances.totalIncome > 0 ? `${Math.round((finances.net / finances.totalIncome) * 100)}% of income kept` : "—",
    },
    {
      label: "Legal & professional",
      value: moneyCompact(finances.legalFees),
      note: `${plural(finances.legalFeeRows.length, "payment")} to lawyers, filings, bookkeeping`,
    },
  ]
    .map(statTile)
    .join("");

  const chart = columnChart({
    id: "cashflow",
    title: "Income and expenses by month",
    sub: "Money that actually moved, from the studio ledger",
    categories: finances.months.map(monthLabel),
    series: [
      { name: "Income", slot: 1, values: finances.incomeSeries },
      { name: "Expenses", slot: 2, values: finances.expenseSeries },
    ],
    format: moneyCompact,
    ariaLabel: "Grouped column chart comparing monthly income against monthly expenses",
  });

  return `
    ${heroFigure({
      label: "Cash position",
      value: moneyCompact(finances.cash),
      note: `Opening balance ${money(finances.opening)}, plus ${money(finances.totalIncome)} in, less ${money(finances.totalExpenses)} out`,
    })}

    <div class="tiles">${tiles}</div>

    ${chart}

    <section class="card" aria-labelledby="spend-heading">
      <h2 class="card__title" id="spend-heading">Where the money goes</h2>
      <p class="card__sub">Expenses by category, largest first</p>
      ${barList({ rows: finances.expenseCategories })}
    </section>

    <section class="card" aria-labelledby="ar-heading">
      <h2 class="card__title" id="ar-heading">Invoices</h2>
      <p class="card__sub">${moneyCompact(finances.unpaidTotal)} outstanding across ${plural(finances.unpaid.length, "invoice")}${
        finances.overdueInvoices.length ? ` · ${finances.overdueInvoices.length} overdue` : ""
      }</p>
      ${invoiceTable(finances)}
    </section>

    <section class="card" aria-labelledby="legalfee-heading">
      <h2 class="card__title" id="legalfee-heading">Legal &amp; professional fees</h2>
      <p class="card__sub">${moneyCompact(finances.legalFees)} year to date — lawyers, filing fees, bookkeeping, and tax prep</p>
      ${ledgerTable(finances.legalFeeRows, "expense")}
    </section>

    <section class="card" aria-labelledby="ledger-heading">
      <h2 class="card__title" id="ledger-heading">Ledger</h2>
      <p class="card__sub">Every entry, newest first</p>
      <details class="table-view"><summary>Income (${finances.income.length})</summary>${ledgerTable(finances.income, "income")}</details>
      <details class="table-view"><summary>Expenses (${finances.expenses.length})</summary>${ledgerTable(finances.expenses, "expense")}</details>
    </section>`;
}
