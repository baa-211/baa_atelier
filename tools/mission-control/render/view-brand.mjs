import { esc, heroFigure, statTile, plural } from "./format.mjs";

const kb = (bytes) => `${Math.round(bytes / 1024).toLocaleString("en-US")} KB`;

/**
 * Specimens name the real family first and fall back to a stock face, so the
 * page stays self-contained: nothing is fetched over the network.
 */
const STACK = {
  "Playfair Display": '"Playfair Display", Georgia, "Times New Roman", serif',
  "Hanken Grotesk": '"Hanken Grotesk", system-ui, -apple-system, sans-serif',
  Sacramento: '"Sacramento", "Snell Roundhand", "Brush Script MT", cursive',
};

const ROLE = {
  "Playfair Display": "Display face. Headlines, project titles, the editorial voice of the page.",
  "Hanken Grotesk": "UI and body. Navigation, paragraphs, labels, buttons.",
  Sacramento: "Script face. The “baa” of the wordmark, used sparingly and never for body copy.",
};

const LOGO_USE = {
  "logo-cream.png": "Cream lockup for dark and photographic backgrounds.",
  "logo-brush.png": "Brush mark, the textural stamp. Works on paper tones.",
  "signature.png": "Signature lockup, the horizontal form for headers and documents.",
};

const VOICE = [
  ["Plain, unhurried sentences.", "The work is the luxury. Copy states what was done and where, without inflating it."],
  ["No em dashes.", "House rule across the site. Sentences are restructured rather than dashed together, so the reading rhythm stays calm."],
  ["Material first.", "Name the actual finish, whether that is Roman Clay, Marmorino, limewash, or limestone plaster, rather than reaching for “bespoke” or “luxury”."],
  ["Lowercase brand.", "“baa atelier” is set lowercase everywhere, including sentence starts."],
  ["Place matters.", "Istanbul, Los Angeles, San Diego. Locations are part of the identity and appear in copy and metadata."],
];

function swatches(colors) {
  const groups = new Map();
  for (const color of colors) {
    const key = color.group || "Tokens";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(color);
  }

  return [...groups.entries()]
    .map(
      ([group, items]) => `
      <div class="swatch-group">
        <h3 class="reference__heading">${esc(group)}</h3>
        <div class="swatches">
          ${items
            .map(
              (c) => `
            <figure class="swatch">
              <span class="swatch__chip" style="background:${esc(c.value)}"></span>
              <figcaption>
                <strong>${esc(c.key)}</strong>
                <code>${esc(c.value)}</code>
                <span class="muted">${esc(c.name)}</span>
              </figcaption>
            </figure>`,
            )
            .join("")}
        </div>
      </div>`,
    )
    .join("");
}

export function brandView({ brand, site }) {
  const tiles = [
    { label: "Colour tokens", value: String(brand.colors.length), note: "defined in globals.css" },
    { label: "Typefaces", value: String(brand.fonts.length), note: "loaded through next/font" },
    { label: "Logo files", value: String(brand.logos.length), note: "in public/brand" },
    { label: "Display sizes", value: String(brand.typeScale.length), note: "fluid clamp() steps" },
  ]
    .map(statTile)
    .join("");

  return `
    ${heroFigure({
      label: "Brand system",
      value: site.name,
      note: `${site.tagline} · ${site.locations.join(" · ")}`,
    })}

    <div class="tiles">${tiles}</div>

    <section class="card" aria-labelledby="logos-heading">
      <h2 class="card__title" id="logos-heading">Logos</h2>
      <p class="card__sub">Every mark in <code>public/brand</code>, embedded so this page stays portable. Larger files are shown downscaled; the originals in the repo are untouched.</p>
      <div class="logos">
        ${brand.logos
          .map(
            (logo) => `
          <figure class="logo">
            <span class="logo__frame"><img src="${logo.dataUri}" alt="${esc(logo.file)}" /></span>
            <figcaption>
              <strong>${esc(logo.file)}</strong>
              <span class="muted">${esc(LOGO_USE[logo.file] ?? "Brand mark.")}</span>
              <code>${esc(logo.path)}</code>
              <span class="muted">${kb(logo.bytes)} source${logo.scaled ? ", shown downscaled" : ""}</span>
            </figcaption>
          </figure>`,
          )
          .join("")}
      </div>
      <div class="wordmark-note">
        <h3 class="reference__heading">The live wordmark</h3>
        <p>Outside these rasters the lockup is set in live type by <code>src/components/wordmark.tsx</code>: the script
        “baa” stacked over “atelier” in uppercase at 0.5em letter-spacing. Prefer the live wordmark in the interface,
        so it stays crisp at any size, and keep the rasters for documents, social, and print.</p>
      </div>
    </section>

    <section class="card" aria-labelledby="colour-heading">
      <h2 class="card__title" id="colour-heading">Colour</h2>
      <p class="card__sub">Read live from the <code>@theme</code> block in <code>src/app/globals.css</code>, so this cannot drift from the site</p>
      ${swatches(brand.colors)}
    </section>

    <section class="card" aria-labelledby="type-heading">
      <h2 class="card__title" id="type-heading">Typography</h2>
      <p class="card__sub">${plural(brand.fonts.length, "family", "families")} loaded through <code>next/font/google</code> in <code>layout.tsx</code>. The board fetches nothing over the network, so a specimen below renders in the real face only if it is installed on this machine, and falls back to a stock equivalent otherwise.</p>

      ${brand.fonts
        .map(
          (font) => `
        <div class="specimen">
          <div class="specimen__meta">
            <h3 class="reference__heading">${esc(font.family)}</h3>
            <p class="muted">${esc(ROLE[font.family] ?? "Supporting face.")}</p>
            <p class="muted">CSS variable <code>${esc(font.variable)}</code> · weights ${esc(font.weights.join(", ") || "400")} · ${esc(font.styles.join(", "))}</p>
          </div>
          <p class="specimen__sample" style="font-family:${STACK[font.family] ?? "serif"}">Movement &amp; Texture</p>
          <p class="specimen__alphabet" style="font-family:${STACK[font.family] ?? "serif"}">ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789</p>
        </div>`,
        )
        .join("")}

      <div class="job__block">
        <h4 class="job__block-title">Fluid display scale</h4>
        <div class="scroller">
          <table>
            <thead><tr><th scope="col">Class</th><th scope="col">Size</th></tr></thead>
            <tbody>
              ${brand.typeScale
                .map((t) => `<tr><td><code>${esc(t.selector)}</code></td><td><code>${esc(t.size)}</code></td></tr>`)
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="card" aria-labelledby="motion-heading">
      <h2 class="card__title" id="motion-heading">Motion &amp; texture</h2>
      <p class="card__sub">The feel of the site, as authored</p>
      <div class="scroller">
        <table>
          <tbody>
            ${brand.easing.map((e) => `<tr><td><code>${esc(e.name)}</code></td><td><code>${esc(e.value)}</code></td><td class="muted">easing curve</td></tr>`).join("")}
            <tr><td>Smooth scroll</td><td>Lenis</td><td class="muted">momentum scrolling site-wide; native smooth is disabled so the two never fight</td></tr>
            <tr><td>Reveals</td><td>Motion (<code>motion/react</code>)</td><td class="muted">scroll-linked reveals, masked headings, parallax imagery</td></tr>
            <tr><td>Paper grain</td><td>${brand.grain ? "On" : "Off"}</td><td class="muted">fractal-noise SVG overlay at 4% opacity, multiply blend, fixed to the viewport</td></tr>
            <tr><td>Reduced motion</td><td>${brand.reducedMotion ? "Respected" : "Not handled"}</td><td class="muted">animation and transition durations collapse to near zero</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="card" aria-labelledby="voice-heading">
      <h2 class="card__title" id="voice-heading">Voice</h2>
      <p class="card__sub">How the studio writes</p>
      <div class="reference">
        ${VOICE.map(([rule, detail]) => `<div class="reference__block"><h3 class="reference__heading">${esc(rule)}</h3><p>${esc(detail)}</p></div>`).join("")}
      </div>
    </section>

    <section class="card" aria-labelledby="meta-heading">
      <h2 class="card__title" id="meta-heading">Naming &amp; metadata</h2>
      <p class="card__sub">The words the brand is indexed by</p>
      <div class="facts">
        <div><span class="job__k">Name</span><span class="job__v">${esc(site.name)}</span></div>
        <div><span class="job__k">Owner</span><span class="job__v">${esc(site.owner)}</span></div>
        <div><span class="job__k">Tagline</span><span class="job__v">${esc(site.tagline)}</span></div>
        <div><span class="job__k">Title</span><span class="job__v">${esc(brand.metaTitle)}</span></div>
        <div><span class="job__k">Email</span><span class="job__v">${esc(site.email)}</span></div>
        <div><span class="job__k">Phone</span><span class="job__v">${esc(site.phone)}</span></div>
        <div><span class="job__k">Instagram</span><span class="job__v">${esc(site.instagram)}</span></div>
        <div><span class="job__k">Locations</span><span class="job__v">${esc(site.locations.join(" · "))}</span></div>
      </div>
      <div class="job__block">
        <h4 class="job__block-title">Description</h4>
        <p class="job__notes">${esc(brand.metaDescription)}</p>
      </div>
      <div class="job__block">
        <h4 class="job__block-title">Keywords</h4>
        <p>${brand.keywords.map((k) => `<span class="pill pill--neutral">${esc(k)}</span>`).join(" ")}</p>
      </div>
    </section>`;
}
