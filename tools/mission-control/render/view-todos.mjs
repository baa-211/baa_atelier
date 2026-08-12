import { esc, dateCell, statTile, heroFigure, badge, pill, todoStatus, plural } from "./format.mjs";

const priorityTone = { high: "accent", medium: "neutral", low: "muted" };

const LINK_LABEL = { job: "Job", legal: "Legal", finance: "Invoice" };

function todoRows(todos) {
  return todos
    .map((t) => {
      const status = todoStatus(t.status);
      const when = t.state.severity ? badge(t.state.severity, t.state.label) : `<span class="muted">${esc(t.state.label)}</span>`;

      const link = t.link?.id
        ? `<a class="jump" href="#" data-goto="${t.link.kind === "job" ? "jobs" : t.link.kind === "legal" ? "legal" : "finances"}"${
            t.link.kind === "job" ? ` data-job="${esc(t.link.id)}"` : ""
          }>${esc(LINK_LABEL[t.link.kind] ?? t.link.kind)}: ${esc(t.link.id)} →</a>`
        : `<span class="muted">—</span>`;

      return `
      <tr>
        <td class="nowrap">${dateCell(t.due)}</td>
        <td class="nowrap">${when}</td>
        <td>${esc(t.title)}${t.notes ? `<br /><span class="muted">${esc(t.notes)}</span>` : ""}</td>
        <td class="nowrap">${esc(t.owner ?? "—")}</td>
        <td class="nowrap">${pill(t.priority ?? "—", priorityTone[t.priority] ?? "neutral")}</td>
        <td class="nowrap">${pill(status.label, status.tone)}</td>
        <td class="nowrap">${link}</td>
      </tr>`;
    })
    .join("");
}

function group(title, sub, todos) {
  if (!todos.length) return "";
  return `
    <section class="card" aria-label="${esc(title)}">
      <h2 class="card__title">${esc(title)}</h2>
      <p class="card__sub">${esc(sub)}</p>
      <div class="scroller">
        <table>
          <thead>
            <tr>
              <th scope="col">Due</th><th scope="col">When</th><th scope="col">Task</th>
              <th scope="col">Owner</th><th scope="col">Priority</th>
              <th scope="col">Status</th><th scope="col">Linked to</th>
            </tr>
          </thead>
          <tbody>${todoRows(todos)}</tbody>
        </table>
      </div>
    </section>`;
}

export function todosView({ todos }) {
  const tiles = [
    { label: "Overdue", value: String(todos.overdue.length), note: todos.overdue.length ? "deal with these first" : "nothing late" },
    { label: "Due this week", value: String(todos.today.length + todos.soon.length), note: "next seven days" },
    { label: "Open in total", value: String(todos.live.length), note: `${todos.done.length} already done` },
    {
      label: "High priority",
      value: String(todos.live.filter((t) => t.priority === "high").length),
      note: "still open",
    },
  ]
    .map(statTile)
    .join("");

  const soonest = todos.overdue[0] ?? todos.today[0] ?? todos.soon[0] ?? todos.later[0];

  const body = [
    group("Overdue", "Past their date and still open", todos.overdue),
    group("Due today", "On the date now", todos.today),
    group("This week", "Falling due in the next seven days", todos.soon),
    group("Later", "Everything else still open", todos.later),
  ]
    .filter(Boolean)
    .join("");

  return `
    ${heroFigure({
      label: todos.overdue.length ? "Overdue tasks" : "Open tasks",
      value: String(todos.overdue.length || todos.live.length),
      note: soonest ? `Next up: ${soonest.title} — ${dateCell(soonest.due)}` : "Nothing on the list",
    })}

    <div class="tiles">${tiles}</div>

    ${body || `<section class="card"><h2 class="card__title">To-dos</h2><p class="empty">Nothing open. Add items to <code>.mission-control/data/todos.json</code>.</p></section>`}

    ${
      todos.done.length
        ? `<section class="card">
             <h2 class="card__title">Done</h2>
             <p class="card__sub">${plural(todos.done.length, "completed task")}</p>
             <details class="table-view"><summary>Show completed</summary>
               <div class="scroller"><table>
                 <thead><tr><th scope="col">Due</th><th scope="col">When</th><th scope="col">Task</th><th scope="col">Owner</th><th scope="col">Priority</th><th scope="col">Status</th><th scope="col">Linked to</th></tr></thead>
                 <tbody>${todoRows(todos.done)}</tbody>
               </table></div>
             </details>
           </section>`
        : ""
    }`;
}
