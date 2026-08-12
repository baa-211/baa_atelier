/**
 * Everything derived from the raw data, in one place, so the views stay
 * presentational and the same number never gets computed two different ways.
 */
import { day, today, monthKey, daysBetween, dueState } from "./format.mjs";

const sum = (rows, pick) => rows.reduce((total, row) => total + (Number(pick(row)) || 0), 0);

/* ------------------------------------------------------------------ jobs */

const OPEN_STATUSES = new Set(["lead", "quoted", "scheduled", "in-progress", "punch-list", "on-hold"]);
const BOOKED_STATUSES = new Set(["scheduled", "in-progress", "punch-list"]);
const PIPELINE_STATUSES = new Set(["lead", "quoted"]);

export function analyzeJobs(jobsFile, now = today()) {
  const jobs = (jobsFile?.jobs ?? []).map((job) => {
    const areas = job.areas ?? [];
    const milestones = job.milestones ?? [];
    const payments = job.payments ?? [];
    const costs = job.costs ?? [];

    const areasDone = areas.filter((a) => a.status === "complete").length;
    const milestonesDone = milestones.filter((m) => m.done).length;

    // Prefer areas as the progress signal; fall back to milestones.
    const progress = areas.length
      ? { done: areasDone, total: areas.length, basis: "areas" }
      : { done: milestonesDone, total: milestones.length, basis: "milestones" };

    const paid = sum(payments.filter((p) => p.status === "paid"), (p) => p.amount);
    const outstanding = sum(payments.filter((p) => p.status !== "paid"), (p) => p.amount);
    const spent = sum(costs, (c) => c.amount);
    const value = Number(job.contractValue) || 0;

    const nextMilestone = milestones
      .filter((m) => !m.done && day(m.date))
      .sort((a, b) => day(a.date) - day(b.date))[0] ?? null;

    const target = day(job.targetDate);
    const overdue = Boolean(target && OPEN_STATUSES.has(job.status) && daysBetween(now, target) < 0);

    return {
      ...job,
      areas,
      milestones,
      payments,
      costs,
      progress,
      paid,
      outstanding,
      spent,
      value,
      margin: value - spent,
      marginPct: value > 0 ? Math.round(((value - spent) / value) * 100) : null,
      sqft: sum(areas, (a) => a.sqft),
      nextMilestone,
      overdue,
      open: OPEN_STATUSES.has(job.status),
    };
  });

  const open = jobs.filter((j) => j.open);

  return {
    jobs,
    open,
    active: jobs.filter((j) => BOOKED_STATUSES.has(j.status)),
    booked: sum(jobs.filter((j) => BOOKED_STATUSES.has(j.status)), (j) => j.value),
    pipeline: sum(jobs.filter((j) => PIPELINE_STATUSES.has(j.status)), (j) => j.value),
    receivable: sum(open, (j) => j.outstanding),
    overdue: jobs.filter((j) => j.overdue),
    sample: Boolean(jobsFile?.sample),
  };
}

/* -------------------------------------------------------------- finances */

const LEGAL_CATEGORY = /legal|professional|accounting/i;

export function analyzeFinances(file, now = today()) {
  const income = file?.income ?? [];
  const expenses = file?.expenses ?? [];
  const invoices = file?.invoices ?? [];

  const totalIncome = sum(income, (r) => r.amount);
  const totalExpenses = sum(expenses, (r) => r.amount);
  const opening = Number(file?.openingBalance) || 0;

  // Twelve months back from the current month, trimmed to months that carry data.
  const keys = [];
  for (let i = 11; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    keys.push(monthKey(d));
  }

  const bucket = (rows) => {
    const map = new Map(keys.map((k) => [k, 0]));
    for (const row of rows) {
      const d = day(row.date);
      if (!d) continue;
      const key = monthKey(d);
      if (map.has(key)) map.set(key, map.get(key) + (Number(row.amount) || 0));
    }
    return map;
  };

  const incomeByMonth = bucket(income);
  const expenseByMonth = bucket(expenses);
  const firstActive = keys.findIndex((k) => incomeByMonth.get(k) > 0 || expenseByMonth.get(k) > 0);
  const months = firstActive === -1 ? keys.slice(-6) : keys.slice(firstActive);

  const byCategory = (rows) => {
    const map = new Map();
    for (const row of rows) map.set(row.category ?? "Uncategorised", (map.get(row.category ?? "Uncategorised") ?? 0) + (Number(row.amount) || 0));
    return [...map.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  };

  const unpaid = invoices.filter((i) => i.status !== "paid" && i.status !== "void");

  return {
    income,
    expenses,
    invoices,
    months,
    incomeSeries: months.map((k) => incomeByMonth.get(k) ?? 0),
    expenseSeries: months.map((k) => expenseByMonth.get(k) ?? 0),
    totalIncome,
    totalExpenses,
    net: totalIncome - totalExpenses,
    cash: opening + totalIncome - totalExpenses,
    opening,
    expenseCategories: byCategory(expenses),
    incomeCategories: byCategory(income),
    legalFees: sum(expenses.filter((e) => LEGAL_CATEGORY.test(e.category ?? "")), (e) => e.amount),
    legalFeeRows: expenses
      .filter((e) => LEGAL_CATEGORY.test(e.category ?? ""))
      .sort((a, b) => String(b.date).localeCompare(String(a.date))),
    unpaid,
    unpaidTotal: sum(unpaid, (i) => i.amount),
    overdueInvoices: unpaid.filter((i) => {
      const d = day(i.due);
      return d && daysBetween(now, d) < 0;
    }),
    sample: Boolean(file?.sample),
  };
}

/* ----------------------------------------------------------------- legal */

export function analyzeLegal(file, now = today()) {
  const obligations = (file?.obligations ?? [])
    .map((o) => ({ ...o, state: dueState(o.nextDue, now, 30) }))
    .sort((a, b) => {
      if (!a.nextDue) return 1;
      if (!b.nextDue) return -1;
      return String(a.nextDue).localeCompare(String(b.nextDue));
    });

  const insurance = (file?.insurance ?? []).map((i) => ({ ...i, state: dueState(i.renews, now, 60) }));
  const licenses = (file?.licenses ?? []).map((l) => ({ ...l, state: dueState(l.expires, now, 60) }));

  return {
    entity: file?.entity ?? {},
    disclaimer: file?.disclaimer ?? "",
    obligations,
    insurance,
    licenses,
    contracts: file?.contracts ?? [],
    dueSoon: obligations.filter((o) => o.state.severity),
    annualFees: obligations.reduce((total, o) => total + (Number(o.fee) || 0), 0),
    insurancePremiums: insurance.reduce((total, i) => total + (Number(i.premium) || 0), 0),
    sample: Boolean(file?.sample),
  };
}

/* ----------------------------------------------------------------- todos */

export function analyzeTodos(file, now = today()) {
  const todos = (file?.todos ?? []).map((t) => ({ ...t, state: dueState(t.due, now, 7) }));
  const live = todos.filter((t) => t.status !== "done");

  const rank = { high: 0, medium: 1, low: 2 };
  const byDate = (a, b) => {
    const ad = a.state.days;
    const bd = b.state.days;
    if (ad === null) return 1;
    if (bd === null) return -1;
    return ad - bd || (rank[a.priority] ?? 3) - (rank[b.priority] ?? 3);
  };

  return {
    all: todos,
    overdue: live.filter((t) => t.state.key === "overdue").sort(byDate),
    today: live.filter((t) => t.state.key === "today").sort(byDate),
    soon: live.filter((t) => t.state.key === "soon").sort(byDate),
    later: live.filter((t) => t.state.key === "upcoming" || t.state.key === "none").sort(byDate),
    done: todos.filter((t) => t.status === "done"),
    live,
    sample: Boolean(file?.sample),
  };
}

/* ------------------------------------------------- the one merged calendar */

/**
 * To-dos, legal filings, and unpaid invoices on a single timeline — the answer
 * to "what actually needs me next".
 */
export function upcomingCalendar({ todos, legal, finances }, now = today(), horizon = 60) {
  const items = [];

  for (const t of todos.live) {
    if (t.state.days === null || t.state.days > horizon) continue;
    items.push({ kind: "To-do", title: t.title, due: t.due, state: t.state, detail: t.owner ?? "", view: "todos" });
  }

  for (const o of legal.obligations) {
    if (o.state.days === null || o.state.days > horizon) continue;
    items.push({
      kind: "Legal",
      title: o.title,
      due: o.nextDue,
      state: o.state,
      detail: [o.form, o.fee ? `$${o.fee.toLocaleString("en-US")}` : ""].filter(Boolean).join(" · "),
      view: "legal",
    });
  }

  for (const i of finances.unpaid) {
    const state = dueState(i.due, now, 30);
    if (state.days === null || state.days > horizon) continue;
    items.push({
      kind: "Invoice",
      title: `${i.number} — ${i.client}`,
      due: i.due,
      state,
      detail: `$${(Number(i.amount) || 0).toLocaleString("en-US")}`,
      view: "finances",
    });
  }

  return items.sort((a, b) => (a.state.days ?? 9999) - (b.state.days ?? 9999));
}
