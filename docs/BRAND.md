# baa atelier — brand documentation

The complete record of how the brand looks, sounds, and behaves. Everything here is
drawn from what the site actually ships, so it can be checked against the code rather
than taken on trust. The **Brand** view of the mission control board (`npm run board`)
renders the same material live, reading the colours and fonts straight out of the
source files, so it cannot drift.

**Source of truth for each part**

| Part | Lives in |
|---|---|
| Colour tokens | `src/app/globals.css` (`@theme` block) |
| Typefaces | `src/app/layout.tsx` (`next/font/google`) |
| Type scale, grain, easing | `src/app/globals.css` |
| Live wordmark | `src/components/wordmark.tsx` |
| Logo rasters | `public/brand/` |
| Names, contact, locations | `src/content/site.ts` |
| Metadata and keywords | `src/app/layout.tsx` |

---

## 1. The name

**baa atelier**, always lowercase, including at the start of a sentence. Never
"BAA Atelier", never "Baa Atelier". The studio is led by **Baha Irs**.

- Tagline: **Movement & Texture**
- Locations: **Istanbul · Los Angeles · San Diego**
- Domain: `atelierbaa.com` · Instagram: `@atelier.baa`
- Legal entity trades under a registered fictitious business name; see
  [`LEGAL-COMPLIANCE.md`](./LEGAL-COMPLIANCE.md).

The studio is a luxury artisan paint-finishing practice and creative collective:
handcrafted finishes, architectural surfaces, curated material application. Two
revenue streams, commissions and the collection.

---

## 2. Logos

Three rasters ship in `public/brand/`:

| File | Size | Use |
|---|---|---|
| `logo-brush.png` | 1200 × 1200 | The brush mark, a textural stamp. Sits well on paper tones. |
| `logo-cream.png` | 1000 × 1000 | Cream lockup for dark and photographic backgrounds. |
| `signature.png` | 1000 × 359 | Horizontal signature lockup, for headers and documents. |

### The live wordmark

In the interface the lockup is **set in live type**, not shipped as an image
(`src/components/wordmark.tsx`): the script word "baa" stacked over "atelier" in
uppercase at `0.5em` letter-spacing, `leading-none`, the lower line at 90% opacity.

Prefer the live wordmark anywhere it renders, so it stays crisp at any size and
inherits the current text colour. Keep the rasters for print, social, documents, and
anywhere type cannot be relied on.

**Rules.** Never recolour the marks. Never set them on a busy area of a photograph
without a scrim. Give the lockup at least the height of its own "atelier" line as
clear space on every side. Never stretch, rotate, or add effects.

---

## 3. Colour

Defined once, as Tailwind v4 theme tokens in `src/app/globals.css`. Use the token,
never a raw hex, so a change propagates everywhere.

### Paper + ink

| Token | Hex | Role |
|---|---|---|
| `--color-paper` | `#f4f1e9` | Page ground. The default background of the whole site. |
| `--color-paper-deep` | `#ebe6da` | Recessed panels, alternating bands. |
| `--color-paper-card` | `#f8f6f0` | Raised surfaces, cards. |
| `--color-ink` | `#1a1714` | Body text and the darkest ground. |
| `--color-ink-soft` | `#4c463f` | Secondary text. |
| `--color-ink-faint` | `#8a8377` | Muted labels, captions, metadata. |

### Botanical accents

| Token | Hex | Role |
|---|---|---|
| `--color-sage` | `#7c8a7a` | Primary accent. Selection highlight. |
| `--color-sage-deep` | `#3c4740` | Deep accent grounds. |
| `--color-sage-soft` | `#aab3a4` | Soft accent washes. |

### Earth / clay

| Token | Hex | Role |
|---|---|---|
| `--color-clay` | `#a8896b` | The material note. Echoes the finishes themselves. |
| `--color-clay-light` | `#c9b79c` | Lighter clay wash. |

### Deep contact teal

| Token | Hex | Role |
|---|---|---|
| `--color-teal-deep` | `#1c322d` | Reserved for the contact surface. Used sparingly, so it still reads as an arrival. |

`::selection` is sage on paper. The default `--background` / `--foreground` pair is
paper on ink.

---

## 4. Typography

Three families, all loaded through `next/font/google` in `src/app/layout.tsx` with
`display: "swap"` and the `latin` subset.

| Family | Variable | Weights | Role |
|---|---|---|---|
| **Playfair Display** | `--font-playfair` → `--font-display` | 400–900, normal + italic | Display face. Headlines, project titles, the editorial voice. |
| **Hanken Grotesk** | `--font-hanken` → `--font-sans` | 300–700 | UI and body. Navigation, paragraphs, labels, buttons. |
| **Sacramento** | `--font-script` | 400 | Script face. The "baa" of the wordmark. Never body copy. |

Body copy carries `font-feature-settings: "ss01", "kern"` and is antialiased.

### Fluid display scale

Sizes are `clamp()`-based, so they scale with the viewport instead of stepping at
breakpoints.

| Class | Size |
|---|---|
| `.display-xl` | `clamp(3.2rem, 11vw, 11rem)` |
| `.display-lg` | `clamp(2.6rem, 8vw, 7.5rem)` |
| `.display-md` | `clamp(2rem, 5vw, 4.25rem)` |
| `.kicker` | `0.72rem`, uppercase, `0.32em` tracking, weight 500 |

`.font-display` sets Playfair at weight 500, `-0.01em` letter-spacing, `0.95` line
height. Display type is set tight; body type is set at `1.5`.

---

## 5. Motion and texture

The site should feel unhurried and physical. Nothing snaps.

| Element | Implementation |
|---|---|
| Smooth scroll | **Lenis**, site-wide momentum scrolling. Native `scroll-behavior` is disabled everywhere so the two never fight. |
| Reveals | **Motion** (`motion/react`) for scroll-linked reveals, masked headings, and parallax imagery. |
| Easing out | `--ease-out-soft`: `cubic-bezier(0.22, 1, 0.36, 1)` |
| Easing in-out | `--ease-in-out-soft`: `cubic-bezier(0.65, 0, 0.35, 1)` |
| Nav underline | `.link-underline` wipes in from the left over `0.5s` on the soft-out curve, and out to the right. |
| Paper grain | `.grain::after`, a fractal-noise SVG at **4% opacity**, `mix-blend-mode: multiply`, fixed to the viewport at `z-index: 9999`, pointer-events off. |
| Reduced motion | `prefers-reduced-motion: reduce` collapses all animation and transition durations to `0.001ms`. |

The grain is what keeps large flat paper areas from reading as flat digital colour.
It is atmosphere, not decoration: never raise its opacity.

---

## 6. Voice

- **Plain, unhurried sentences.** The work is the luxury. State what was done and
  where, without inflating it.
- **No em dashes.** A house rule across the whole site. Restructure the sentence
  instead, so the reading rhythm stays calm.
- **Material first.** Name the actual finish, whether that is Roman Clay, Marmorino,
  limewash, or limestone plaster, rather than reaching for "bespoke" or "luxury".
- **Lowercase brand.** "baa atelier", always.
- **Place matters.** Istanbul, Los Angeles, San Diego appear in copy and metadata.
- **Credit the makers.** Projects list material credits by supplier handle.

---

## 7. Metadata

Set in `src/app/layout.tsx`. Base URL `https://atelierbaa.com`.

- Title default: `baa atelier · Movement & Texture`
- Title template: `%s · baa atelier`
- Open Graph image: `/hero/hero-lounge.jpg`
- Icons: `/favicon.ico`, plus `icon.png` and `apple-icon.png`

**Description.** "baa atelier creates handcrafted finishes, architectural surfaces,
and curated material applications. Roman clay, limewash, and lime plaster artistry
for residential and commercial spaces. Istanbul · Los Angeles · San Diego."

**Keywords.** Roman clay · limewash · lime plaster · Venetian plaster · artisan paint
finishes · accent walls · Marmorino · luxury interior finishes · Los Angeles

---

## 8. Imagery

Photography is warm, natural-light, and material-led: surfaces at a raking angle so
texture reads, interiors that show the finish in context rather than in isolation.

`public/` is organised by use: `hero/`, `home/`, `about/`, `projects/<category>/<slug>/`,
`collection/<slug>/`, `textures/`, `brand/`. Originals stay in the git-ignored
`_assets_raw/` and never ship.

Every gallery image carries real alt text describing the surface and the space. The
mission control board's content health check flags any image that is missing, and any
alt text left blank.

**Generating new imagery.** Per the K13 house rule, use `/imagegen`. Assets land in
the shared pool first and only the chosen, renamed file enters this repo.
