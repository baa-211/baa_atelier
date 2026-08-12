import { esc, truncate, shortDate, statTile, heroFigure, badge, plural } from "./format.mjs";
import { columnChart } from "./charts.mjs";

const stamp = (value) => {
  const date = new Date(value ?? "");
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
};

function inquiryTable(inquiries, malformed) {
  if (!inquiries.length) {
    return `<p class="empty">Nothing logged yet. Submit the contact form while <code>npm run dev</code> is running and inquiries land in <code>.mission-control/inquiries.jsonl</code>.</p>`;
  }

  const rows = inquiries
    .map(
      (entry) => `
      <tr>
        <td class="nowrap">${esc(stamp(entry.at))}</td>
        <td>${esc(entry.name ?? "—")}</td>
        <td><a href="mailto:${esc(entry.email)}">${esc(entry.email ?? "—")}</a>${
          entry.phone ? `<br /><span class="muted">${esc(entry.phone)}</span>` : ""
        }</td>
        <td>${esc(entry.location || "—")}</td>
        <td>${esc(Array.isArray(entry.types) ? entry.types.join(", ") : "") || "—"}</td>
        <td class="nowrap">${entry.delivered ? "Emailed" : "Logged only"}</td>
        <td class="message">${esc(truncate(entry.message)) || "—"}</td>
      </tr>`,
    )
    .join("");

  return `
    <p class="card__sub">${plural(inquiries.length, "inquiry", "inquiries")} logged, newest first${
      malformed ? ` · ${plural(malformed, "unreadable line")} skipped` : ""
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
    </div>`;
}

function healthCard(flags) {
  if (!flags.length) {
    return `<section class="card"><h2 class="card__title">Content health</h2>
      <p class="empty">${badge("good", "All clear")} Every project, piece, and service has its imagery and metadata in place.</p></section>`;
  }

  const critical = flags.filter((f) => f.severity === "critical").length;

  return `
    <section class="card" aria-labelledby="health-heading">
      <h2 class="card__title" id="health-heading">Content health</h2>
      <p class="card__sub">${critical} critical · ${flags.length - critical} warning. Critical means a referenced image is missing from <code>public/</code> or a slug collides.</p>
      <div class="scroller">
        <table>
          <thead><tr><th scope="col">Severity</th><th scope="col">Kind</th><th scope="col">Item</th><th scope="col">Detail</th></tr></thead>
          <tbody>
            ${flags
              .map(
                (f) => `<tr>
                  <td class="nowrap">${badge(f.severity)}</td>
                  <td class="nowrap">${esc(f.kind)}</td>
                  <td>${esc(f.subject)}</td>
                  <td>${esc(f.detail)}</td>
                </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </section>`;
}

export function studioView({ inquiries, malformed, weeks, flags, projects, collection }) {
  const last30 = inquiries.filter((entry) => {
    const at = new Date(entry.at ?? "");
    return !Number.isNaN(at.getTime()) && Date.now() - at.getTime() < 30 * 86_400_000;
  }).length;

  const galleryTotal = [...projects, ...collection].reduce((total, item) => total + (item.gallery?.length ?? 0), 0);
  const commercial = projects.filter((p) => p.category === "commercial").length;

  const tiles = [
    { label: "Projects", value: String(projects.length), note: `${commercial} commercial · ${projects.length - commercial} residential` },
    { label: "Collection pieces", value: String(collection.length), note: `${galleryTotal} images across all galleries` },
    { label: "Inquiries", value: String(inquiries.length), note: `${last30} in the last 30 days` },
    { label: "Content flags", value: String(flags.length), note: flags.some((f) => f.severity === "critical") ? "some critical" : "nothing critical" },
  ]
    .map(statTile)
    .join("");

  return `
    ${heroFigure({
      label: "Inquiries, last 30 days",
      value: String(last30),
      note: `${plural(inquiries.length, "inquiry", "inquiries")} logged in total`,
    })}

    <div class="tiles">${tiles}</div>

    ${columnChart({
      id: "inquiries",
      title: "Inquiries per week",
      sub: `Last ${weeks.length} weeks`,
      categories: weeks.map((w) => shortDate(w.start)),
      series: [{ name: "Inquiries", slot: 1, values: weeks.map((w) => w.count) }],
      ariaLabel: "Column chart of contact inquiries per week",
    })}

    <section class="card" aria-labelledby="pipeline-heading">
      <h2 class="card__title" id="pipeline-heading">Inquiry pipeline</h2>
      ${inquiryTable(inquiries, malformed)}
    </section>

    ${healthCard(flags)}

    <section class="card" aria-labelledby="projects-heading">
      <h2 class="card__title" id="projects-heading">Projects</h2>
      <p class="card__sub">${plural(projects.length, "project")} published from <code>src/content/projects.ts</code></p>
      <div class="scroller">
        <table>
          <thead>
            <tr>
              <th scope="col">Project</th><th scope="col">Category</th><th scope="col">Location</th>
              <th scope="col">Year</th><th scope="col" class="num">Images</th>
              <th scope="col" class="num">Finishes</th><th scope="col">Route</th>
            </tr>
          </thead>
          <tbody>
            ${projects
              .map(
                (p) => `<tr>
                  <td>${esc(p.title)}<br /><span class="muted">${esc(p.type ?? "")}</span></td>
                  <td class="nowrap">${esc(p.category)}</td>
                  <td>${esc(p.location || "—")}</td>
                  <td class="nowrap">${esc(p.year || "—")}</td>
                  <td class="num">${p.gallery?.length ?? 0}</td>
                  <td class="num">${p.finishes?.length ?? 0}</td>
                  <td class="muted"><code>/projects/${esc(p.slug)}</code></td>
                </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </section>

    <section class="card" aria-labelledby="collection-heading">
      <h2 class="card__title" id="collection-heading">Collection</h2>
      <p class="card__sub">${plural(collection.length, "piece")} from <code>src/content/collection.ts</code></p>
      <div class="scroller">
        <table>
          <thead>
            <tr>
              <th scope="col">Piece</th><th scope="col">Category</th><th scope="col">Price</th>
              <th scope="col">Availability</th><th scope="col">Quantity</th>
              <th scope="col" class="num">Images</th><th scope="col">Route</th>
            </tr>
          </thead>
          <tbody>
            ${collection
              .map(
                (c) => `<tr>
                  <td>${esc(c.title)}${c.designer ? `<br /><span class="muted">${esc(c.designer)}</span>` : ""}</td>
                  <td class="nowrap">${esc(c.category ?? "—")}</td>
                  <td class="nowrap">${esc(c.price || "—")}</td>
                  <td>${esc(c.availability || "—")}</td>
                  <td class="nowrap">${esc(c.quantity || "—")}</td>
                  <td class="num">${c.gallery?.length ?? 0}</td>
                  <td class="muted"><code>/collection/${esc(c.slug)}</code></td>
                </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </section>`;
}
