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

## Deploy

Push to GitHub and import on [Vercel](https://vercel.com) (free tier). Add the
`RESEND_API_KEY` / `CONTACT_FROM` env vars in the Vercel project settings.
