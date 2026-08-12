# LLC compliance — a working checklist

> **This is not legal or tax advice.** It is a tracking checklist written for a
> California LLC doing hands-on finishing work and selling goods, so that nothing
> quietly lapses. Every date, fee, threshold, and requirement below must be confirmed
> with your own attorney or CPA before you rely on it. Rules change, and several of
> the items here changed recently.

The live version of this lives in the **Legal** view of the mission control board
(`npm run board`), driven by `.mission-control/data/legal.json`. Edit that file to
match your real filing calendar; this document explains what each item is and why it
matters.

---

## 1. Keeping the entity alive

These are the filings that keep the LLC in good standing. Miss them and the company
can be suspended, which means it cannot legally do business or defend a lawsuit.

| Obligation | Form | Cadence | Typical fee |
|---|---|---|---|
| Annual franchise tax | FTB 3522 | Every year | $800 minimum |
| Statement of Information | LLC-12 | Within 90 days of forming, then every 2 years | $20 |
| LLC return of income | Form 568 | Annual | — |
| Estimated LLC fee | FTB 3536 | Annual, only above an income threshold | Tiered |

**The $800 is owed whether or not you earned anything.** It is the single most
commonly missed item for a young studio, and penalties accrue.

**Statement of Information** is easy to forget precisely because it is biennial.
Late filing carries a $250 penalty.

**The estimated LLC fee** only bites once California total income reaches a
threshold (in the $250,000 region). The fee steps up in tiers with income, so confirm
the current table rather than assuming last year's number.

**Registered agent.** Someone must be reachable at a physical in-state address during
business hours. If that lapses, service of process can be missed entirely, and a
default judgment is the kind of thing you find out about far too late.

---

## 2. The liability shield

An LLC only protects you if you treat it as a separate thing. Courts pierce the veil
when the separation is cosmetic.

- **Keep the money separate.** A dedicated business account and card. Paying personal
  costs from the LLC is the most common way the shield gets pierced.
- **Sign as the company.** Contracts, quotes, and invoices go out in the LLC's legal
  name, signed in your capacity as a member, not personally.
- **Keep records.** An operating agreement, even for a single member, plus written
  decisions for anything significant.
- **Capitalise it.** An entity with no assets, taking on large contracts, looks like a
  shell.
- **Carry real insurance.** The LLC limits liability; it does not pay claims. This
  matters more in a trade where you work in other people's homes.

---

## 3. Doing the work legally

This is the section that is specific to a finishing studio, and it is where the real
exposure sits.

**Contractor licensing.** California requires a contractor licence for work of **$500
or more including materials**. Painting and decorating is classification **C-33**.
Unlicensed contracting is a misdemeanour, and an unlicensed contractor can be forced
to return everything they were paid on the job, even work performed perfectly.
Confirm whether specialty plaster scopes sit under C-33 or another classification.

**Workers' compensation.** Required from the first employee. Using subcontracted crew
does not automatically remove the obligation: if a sub is uninsured, you can end up
treated as their employer. Collect certificates of insurance and keep them current.

**Home Improvement Contracts.** Residential work in California carries specific
contract requirements: written contract, defined scope and price, a limit on the
deposit you may take, and a three-day right to cancel. Get your template reviewed
once, properly.

**Lien rights.** Preliminary notices are time-limited. If a client stops paying, the
window to preserve a mechanics lien may already be closing while you are still trying
to resolve it politely.

**Commercial site rules.** Commercial jobs frequently carry their own insurance
minimums, badge requirements, and working-hours limits. Read the contract before you
mobilise, not after.

---

## 4. Tax and money

| Obligation | Form | Cadence |
|---|---|---|
| Federal estimated tax | 1040-ES | 15 Apr · 15 Jun · 15 Sep · 15 Jan |
| Sales & use tax return | CDTFA-401 | Assigned frequency, often quarterly |
| Contractor information returns | 1099-NEC | Annual, by 31 January |
| City business tax renewal | LA BTRC | Annual, 1 Jan to 28 Feb |

**Seller's permit and sales tax.** Selling physical goods, which the collection does,
means registering with CDTFA, collecting sales tax, and remitting it on the schedule
they assign you. Services and goods are treated differently, and a job that mixes
both needs care.

**Estimated taxes.** A single-member LLC is a disregarded entity by default: profit
lands on your personal return, so quarterly estimates are yours to make.

**1099-NEC.** One per unincorporated contractor paid $600 or more in the year.
**Collect the W-9 before the first payment**, not the following January, when people
have moved on and stopped answering.

**City registration.** Los Angeles requires its own Business Tax Registration
Certificate, renewed in the 1 January to 28 February window. Small businesses may
qualify for an exemption but generally still have to file to claim it.

---

## 5. Brand and contracts

- **Fictitious business name.** Trading as "baa atelier" rather than the registered
  legal name requires a filed FBN statement, published as required, renewed every five
  years.
- **Trademark.** Registration is what makes the wordmark defensible beyond the local
  common-law right. Worth doing before the name is widely known, not after someone
  else files.
- **Client contracts** should settle: scope, payment schedule, change orders, access
  and site conditions, dust and containment, cure times, what counts as completion,
  and a **photography clause** so portfolio use is agreed up front rather than
  negotiated after a shoot.
- **Beneficial ownership reporting (FinCEN BOI).** The federal position shifted during
  2025, and domestic reporting companies were exempted by interim rule. Do not assume
  either way from memory: get your current status confirmed in writing.

---

## 6. Working across borders

The studio lists Istanbul alongside Los Angeles and San Diego. Work performed
outside California, or income earned abroad, raises separate questions: foreign
qualification, permanent establishment, treaty positions, and reporting of foreign
accounts. None of that is covered here, and none of it should be guessed at.

---

## 7. A rhythm that works

- **Weekly.** Check the board's to-do list. Chase anything overdue.
- **Monthly.** Reconcile the ledger. File receipts against jobs while you still
  remember what they were for.
- **Quarterly.** Estimated tax. Sales tax return. Review open quotes and receivables.
- **Annually.** Franchise tax, Form 568, city renewal, 1099s, insurance renewals, and
  a look at whether the entity structure still fits the size of the business.
- **Every two years.** Statement of Information. Contractor licence renewal.

Put each of these in `.mission-control/data/legal.json` with a real `nextDue`, and the
board will surface them on the overview before they become urgent.
