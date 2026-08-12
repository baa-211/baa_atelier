import { esc, money, moneyCompact, dateCell, statTile, heroFigure, badge, pill, plural } from "./format.mjs";

/**
 * Plain-language reference for what an LLC has to keep up with. General
 * information for tracking, not legal advice — the disclaimer rides at the top
 * of the view and in the data file.
 */
const REFERENCE = [
  {
    heading: "Keeping the entity alive",
    points: [
      "<strong>Franchise tax.</strong> California charges an $800 minimum every year the LLC exists, earning or not. Missing it accrues penalties and can suspend the entity.",
      "<strong>Statement of Information.</strong> Due within 90 days of forming, then every two years. Late filing carries a $250 penalty.",
      "<strong>Annual return.</strong> Form 568 for the LLC, separate from the franchise tax payment.",
      "<strong>Registered agent.</strong> Someone has to be reachable at a physical in-state address during business hours. If that lapses, service of process can be missed entirely.",
    ],
  },
  {
    heading: "The liability shield",
    points: [
      "<strong>Keep the money separate.</strong> A dedicated business account and card. Paying personal costs from the LLC is the single most common way the shield gets pierced.",
      "<strong>Sign as the company.</strong> Contracts and quotes go out in the LLC's legal name, signed in your capacity as a member, not personally.",
      "<strong>Keep records.</strong> An operating agreement, even single-member, plus written decisions for anything significant.",
      "<strong>Carry real insurance.</strong> The LLC limits liability; it does not pay claims. General liability and, for hands-on trade work, inland marine on tools.",
    ],
  },
  {
    heading: "Doing the work legally",
    points: [
      "<strong>Trade licensing.</strong> California requires a contractor licence for work of $500 or more including materials; painting and decorating sits under C-33. Confirm which classification covers specialty plaster scopes.",
      "<strong>Workers' compensation.</strong> Required from the first employee. Subcontracting does not automatically shift it — collect certificates of insurance and keep them current.",
      "<strong>Permits and site rules.</strong> Commercial jobs frequently carry their own insurance minimums, badge requirements, and working-hours limits. Read the contract before mobilising.",
      "<strong>Lien rights.</strong> Preliminary notices are time-limited. If a client stops paying, the window to preserve a mechanics lien may already be closing.",
    ],
  },
  {
    heading: "Tax and money",
    points: [
      "<strong>Seller's permit and sales tax.</strong> Selling physical goods, like the collection pieces, means collecting and remitting sales tax on a schedule CDTFA assigns you.",
      "<strong>Estimated taxes.</strong> A single-member LLC's profit lands on your personal return, so quarterly estimates are yours to pay: 15 April, 15 June, 15 September, 15 January.",
      "<strong>1099-NEC.</strong> One per unincorporated contractor paid $600 or more. Collect the W-9 before the first payment, not the following January.",
      "<strong>City tax registration.</strong> Los Angeles requires its own registration certificate, renewed between 1 January and 28 February each year.",
    ],
  },
  {
    heading: "Brand and contracts",
    points: [
      "<strong>Fictitious business name.</strong> Trading as a name other than the registered legal name needs a filed FBN statement, renewed every five years.",
      "<strong>Trademark.</strong> Registration is what makes the wordmark defensible beyond the local common-law right.",
      "<strong>Client contracts.</strong> Scope, payment schedule, change orders, and a photography clause so portfolio use is settled up front.",
      "<strong>Beneficial ownership reporting.</strong> The federal position shifted during 2025. Get your current status confirmed in writing rather than assuming either way.",
    ],
  },
];

function obligationRows(obligations) {
  return obligations
    .map((o) => {
      const state = o.status === "verify" ? badge("warning", "Verify") : o.state.severity ? badge(o.state.severity, o.state.label) : `<span class="muted">${esc(o.state.label)}</span>`;

      return `
      <tr>
        <td class="nowrap">${o.nextDue ? dateCell(o.nextDue) : `<span class="muted">—</span>`}</td>
        <td class="nowrap">${state}</td>
        <td>${esc(o.title)}${o.notes ? `<br /><span class="muted">${esc(o.notes)}</span>` : ""}</td>
        <td class="nowrap">${esc(o.authority ?? "—")}${o.form ? `<br /><code>${esc(o.form)}</code>` : ""}</td>
        <td class="nowrap">${esc(o.cadence ?? "—")}</td>
        <td class="num">${o.fee ? esc(money(o.fee)) : `<span class="muted">—</span>`}</td>
        <td class="nowrap muted">${o.lastFiled ? dateCell(o.lastFiled) : "never"}</td>
      </tr>`;
    })
    .join("");
}

export function legalView({ legal }) {
  const entity = legal.entity;

  const entityFacts = [
    ["Legal name", entity.legalName],
    ["Trading as", entity.dba],
    ["Type", entity.type],
    ["State", entity.state],
    ["Formed", entity.formed ? dateCell(entity.formed) : "—"],
    ["EIN", entity.ein],
    ["SOS number", entity.sosNumber],
    ["Registered agent", entity.registeredAgent],
    ["Principal address", entity.principalAddress],
    ["Fiscal year end", entity.fiscalYearEnd],
    ["Members", (entity.members ?? []).join(", ")],
    ["Tax treatment", entity.taxTreatment],
  ];

  const next = legal.obligations.find((o) => o.state.days !== null && o.state.days >= 0);

  const tiles = [
    { label: "Tracked obligations", value: String(legal.obligations.length), note: `${legal.dueSoon.length} inside 30 days` },
    { label: "Annual filing fees", value: moneyCompact(legal.annualFees), note: "sum of tracked filing fees" },
    { label: "Insurance premiums", value: moneyCompact(legal.insurancePremiums), note: `${plural(legal.insurance.length, "policy", "policies")}` },
    { label: "Active licences", value: String(legal.licenses.length), note: legal.licenses.some((l) => l.state.severity) ? "one expiring soon" : "all current" },
  ]
    .map(statTile)
    .join("");

  return `
    <div class="notice">
      <strong>Not legal advice.</strong> ${esc(legal.disclaimer || "General information for tracking purposes only.")}
      Every date, fee, and threshold below is a starting point to confirm with your attorney or CPA.
    </div>

    ${heroFigure({
      label: next ? `Next filing — ${next.title}` : "Next filing",
      value: next ? dateCell(next.nextDue) : "None scheduled",
      note: next ? `${next.authority}${next.form ? ` · ${next.form}` : ""}${next.fee ? ` · ${money(next.fee)}` : ""}` : "Add obligations to legal.json",
    })}

    <div class="tiles">${tiles}</div>

    <section class="card" aria-labelledby="deadlines-heading">
      <h2 class="card__title" id="deadlines-heading">Filing calendar</h2>
      <p class="card__sub">Everything with a statutory date on it, soonest first</p>
      <div class="scroller">
        <table>
          <thead>
            <tr>
              <th scope="col">Due</th><th scope="col">When</th><th scope="col">Obligation</th>
              <th scope="col">Authority</th><th scope="col">Cadence</th>
              <th scope="col" class="num">Fee</th><th scope="col">Last filed</th>
            </tr>
          </thead>
          <tbody>${obligationRows(legal.obligations)}</tbody>
        </table>
      </div>
    </section>

    <section class="card" aria-labelledby="entity-heading">
      <h2 class="card__title" id="entity-heading">The entity</h2>
      <p class="card__sub">Who the company legally is</p>
      <div class="facts">
        ${entityFacts
          .map(([k, v]) => `<div><span class="job__k">${esc(k)}</span><span class="job__v">${esc(v || "—")}</span></div>`)
          .join("")}
      </div>
    </section>

    <section class="card" aria-labelledby="licences-heading">
      <h2 class="card__title" id="licences-heading">Licences &amp; permits</h2>
      <div class="scroller">
        <table>
          <thead><tr><th scope="col">Licence</th><th scope="col">Number</th><th scope="col">Issuer</th><th scope="col">Issued</th><th scope="col">Expires</th></tr></thead>
          <tbody>
            ${legal.licenses
              .map(
                (l) => `<tr>
                  <td>${esc(l.name)}</td>
                  <td class="nowrap"><code>${esc(l.number ?? "—")}</code></td>
                  <td class="nowrap">${esc(l.issuer ?? "—")}</td>
                  <td class="nowrap">${dateCell(l.issued)}</td>
                  <td class="nowrap">${l.expires ? (l.state.severity ? badge(l.state.severity, dateCell(l.expires)) : dateCell(l.expires)) : `<span class="muted">No expiry</span>`}</td>
                </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </section>

    <section class="card" aria-labelledby="insurance-heading">
      <h2 class="card__title" id="insurance-heading">Insurance</h2>
      <p class="card__sub">${moneyCompact(legal.insurancePremiums)} in annual premiums</p>
      <div class="scroller">
        <table>
          <thead><tr><th scope="col">Cover</th><th scope="col">Carrier</th><th scope="col">Policy</th><th scope="col">Limit</th><th scope="col" class="num">Premium</th><th scope="col">Renews</th></tr></thead>
          <tbody>
            ${legal.insurance
              .map(
                (i) => `<tr>
                  <td>${esc(i.type)}</td>
                  <td class="nowrap">${esc(i.carrier ?? "—")}</td>
                  <td class="nowrap"><code>${esc(i.policy ?? "—")}</code></td>
                  <td class="nowrap">${esc(i.coverage ?? "—")}</td>
                  <td class="num">${esc(money(i.premium))}</td>
                  <td class="nowrap">${i.state.severity ? badge(i.state.severity, dateCell(i.renews)) : dateCell(i.renews)}</td>
                </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </section>

    <section class="card" aria-labelledby="contracts-heading">
      <h2 class="card__title" id="contracts-heading">Contracts on file</h2>
      <div class="scroller">
        <table>
          <thead><tr><th scope="col">Agreement</th><th scope="col">Counterparty</th><th scope="col">Signed</th><th scope="col">Expires</th><th scope="col" class="num">Value</th></tr></thead>
          <tbody>
            ${legal.contracts
              .map(
                (c) => `<tr>
                  <td>${esc(c.name)}</td>
                  <td>${esc(c.counterparty ?? "—")}</td>
                  <td class="nowrap">${dateCell(c.signed)}</td>
                  <td class="nowrap">${c.expires ? dateCell(c.expires) : `<span class="muted">—</span>`}</td>
                  <td class="num">${c.value ? esc(money(c.value)) : `<span class="muted">—</span>`}</td>
                </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </section>

    <section class="card" aria-labelledby="reference-heading">
      <h2 class="card__title" id="reference-heading">What an LLC has to keep up with</h2>
      <p class="card__sub">The recurring obligations behind the calendar above. Full write-up in <code>docs/LEGAL-COMPLIANCE.md</code>.</p>
      <div class="reference">
        ${REFERENCE.map(
          (block) => `
          <div class="reference__block">
            <h3 class="reference__heading">${esc(block.heading)}</h3>
            <ul>${block.points.map((p) => `<li>${p}</li>`).join("")}</ul>
          </div>`,
        ).join("")}
      </div>
    </section>`;
}
