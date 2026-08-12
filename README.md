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
- **Studio admin** at `/admin`: a browser-based editor for all site content, backed by JSON on disk
- Fonts via `next/font`: Playfair Display (display), Hanken Grotesk (UI/body), Sacramento (script)

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Project structure

```
src/
  app/
    (site)/            the public website (home, projects, collection, about, contact, faq)
      contact/actions.ts Server Action for the inquiry form (Resend)
    (admin)/           the studio admin at /admin (its own root layout, no site chrome)
  components/          Nav, Footer, Banner, ProjectCard, motion primitives, sections
    admin/             the admin's editors, fields, media picker
  content/
    types.ts           content shapes (safe to import anywhere)
    store.ts           server-only reader/writer over the JSON below
    data/*.json        the actual content: site, projects, collection, services
  lib/admin/           auth, media handling, validation, server actions
public/                web-optimized imagery (hero, projects, collection, textures, brand)
_assets_raw/           original source assets + scratch scripts (git-ignored, not shipped)
```

## Editing content

Content lives as plain JSON in `src/content/data/`. There are two ways to edit it.

### From the browser: the studio admin

Run the site and open [http://localhost:3000/admin](http://localhost:3000/admin). It edits
every part of the site the studio actually changes:

- **Projects** and **Collection**: add, edit, reorder, and delete entries, with a live
  preview of the real page beside the form
- **Services**: the offerings, finish swatches, and process steps on the home page
- **Studio details**: name, contact details, locations, and the menu
- **Media**: browse `public/`, upload new imagery, and see which entries use each file
  before deleting it

Saving writes the JSON, revalidates the affected pages, and the live site updates
immediately. To publish to the public site, commit the changed files in
`src/content/data/` (and any new images in `public/`) and push; the host rebuilds.

Set `ADMIN_PASSWORD` in `.env.local` to protect it. Without one, the admin is open on a
local dev machine and switched off entirely in production.

### By hand

Drop optimized images into the matching `public/...` folder and add an entry to
`src/content/data/projects.json` or `collection.json`. New routes generate automatically.

## Contact form / email

The form works out of the box (inquiries are logged server-side). To deliver real emails,
copy `.env.example` to `.env.local` and set `RESEND_API_KEY` (see [resend.com](https://resend.com)).
Once `atelierbaa.com` is verified in Resend, set `CONTACT_FROM` to an address on that domain.

## Deploy

Push to GitHub and import on [Vercel](https://vercel.com) (free tier). Add the
`RESEND_API_KEY` / `CONTACT_FROM` env vars in the Vercel project settings.

A note on the admin in production: Vercel's filesystem is read-only, so the admin can be
browsed there but not used to save. Treat it as a local tool: edit at home, commit the
changed JSON, and push. Leaving `ADMIN_PASSWORD` unset in Vercel switches it off entirely.
