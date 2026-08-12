# baa atelier

The website for **baa atelier**, Baha Irs's luxury artisan paint-finishing studio and
creative collective. An editorial, magazine-style site (Architectural Digest energy) with
buttery smooth-scroll animations, built in code.

## Stack

- **Next.js 15** (App Router) + React 19 + TypeScript
- **Tailwind CSS v4** for styling, with design tokens in [`src/app/globals.css`](src/app/globals.css)
- **Motion** (`motion/react`) for scroll-linked reveals, masked headings, and transitions
- **Lenis** for site-wide momentum smooth scroll
- **Resend** for contact-form email delivery (optional; logs inquiries if unconfigured)
- Fonts via `next/font`: Playfair Display (display), Hanken Grotesk (UI/body), Sacramento (script)

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run board    # mission control board (local studio dashboard)
```

## Project structure

```
src/
  app/                 routes (home, projects, collection, about, contact, faq)
    contact/actions.ts Server Action for the inquiry form (Resend)
  components/          Nav, Footer, Banner, ProjectCard, motion primitives, sections
  content/             typed content; edit text & image paths here
    site.ts            brand, nav, contact details
    projects.ts        all projects (commercial + residential)
    collection.ts      collection pieces
  lib/inquiry-log.ts   local, git-ignored record of contact-form inquiries
docs/                  brand documentation and the LLC compliance checklist
tools/mission-control/ generator for the local studio dashboard (not part of the site)
  templates/           starter jobs / finances / legal / to-do data
  render/              one module per board view
public/                web-optimized imagery (hero, projects, collection, textures, brand)
_assets_raw/           original source assets + scratch scripts (git-ignored, not shipped)
```

## Editing content

The site is **CMS-ready but hardcoded** for now. To add a project or collection piece:

1. Drop optimized images into the matching `public/...` folder.
2. Add an entry to `src/content/projects.ts` or `src/content/collection.ts`.

New routes generate automatically (static). A visual CMS (e.g. Sanity) can be wired later
against these same data shapes without a rebuild of the UI.

## Contact form / email

The form works out of the box (inquiries are logged server-side). To deliver real emails,
copy `.env.example` to `.env.local` and set `RESEND_API_KEY` (see [resend.com](https://resend.com)).
Once `atelierbaa.com` is verified in Resend, set `CONTACT_FROM` to an address on that domain.

## Mission control board

The local dashboard for running the studio. One self-contained HTML page, generated
on demand:

```bash
npm run board          # build once, then open .mission-control/index.html
npm run board:watch    # serve at http://localhost:4321 and reload on every change
```

It is **standalone**: nothing in `src/` imports it, its folder is git-ignored, and it
never deploys with the site. Seven views:

| View | What it answers |
|---|---|
| **Overview** | Cash position, what is overdue, and everything falling due in the next 60 days across to-dos, filings, and invoices |
| **Jobs** | Every job with value, progress, and dates, each expanding to a full drill-down: areas, milestones, payment schedule, costs, margin, crew, notes |
| **Finances** | Income and expenses by month, spend by category, invoices and what is overdue, legal and professional fees |
| **Legal** | Filing calendar with dates and fees, entity details, licences, insurance, contracts, and a plain-language guide to LLC obligations |
| **To-dos** | Dated tasks grouped overdue / today / this week / later, linked to the job or filing they belong to |
| **Studio** | Website side: contact-form inquiries, content health, published projects and collection |
| **Brand** | Logos, colour tokens, typefaces, type scale, motion, and voice, read live from the source files |

### Where the data lives

- **Operating data** in `.mission-control/data/` — `jobs.json`, `finances.json`,
  `legal.json`, `todos.json`. These are git-ignored, so finances and legal detail stay
  off GitHub by default. On first run they are seeded from
  `tools/mission-control/templates/` with worked examples; replace those and set
  `"sample": false` in each file to clear the sample-data banner. Each file opens with
  a `_readme` describing its shape.
- **Website content** from `src/content/`, including a health check that flags missing
  metadata and, as critical, any image path absent from `public/` or a duplicate slug.
- **Inquiries** from `.mission-control/inquiries.jsonl`, appended by the contact form.
  On in development, off in production by default because hosted filesystems are
  read-only; override with `INQUIRY_LOG=1` or `0`. `INQUIRY_LOG_DIR` moves the whole
  board folder.
- **Brand facts** are not stored anywhere. They are parsed back out of `globals.css`,
  `layout.tsx`, and `public/brand/` on every build, so the documentation cannot drift
  from what ships.

Written up in full: [`docs/BRAND.md`](docs/BRAND.md) and
[`docs/LEGAL-COMPLIANCE.md`](docs/LEGAL-COMPLIANCE.md).

The board reads the TypeScript content files directly. Node 22.18+ handles this on
its own; on older versions it falls back to the `typescript` devDependency.

## Deploy

Push to GitHub and import on [Vercel](https://vercel.com) (free tier). Add the
`RESEND_API_KEY` / `CONTACT_FROM` env vars in the Vercel project settings.
