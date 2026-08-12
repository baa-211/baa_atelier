/**
 * Loading for everything the board renders.
 *
 * Operating data (jobs, finances, legal, to-dos) lives in `.mission-control/data/`,
 * which is git-ignored — money and legal detail stays off GitHub unless you decide
 * otherwise. On first run the templates in `tools/mission-control/templates/` are
 * copied in as a starting point.
 *
 * Brand facts are not stored anywhere: they are read back out of the real source
 * files (`globals.css`, `layout.tsx`, `public/brand/`) so the documentation cannot
 * drift away from what the site actually ships.
 */
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

import { thumbnail, closeBrowser } from "./thumbnails.mjs";

export const DATA_FILES = ["jobs.json", "finances.json", "legal.json", "todos.json"];

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (err) {
    return { __error: `${path.basename(file)}: ${err.message}` };
  }
}

export async function loadOperatingData({ dataDir, templateDir }) {
  await mkdir(dataDir, { recursive: true });

  const data = {};
  const seeded = [];
  const errors = [];

  for (const name of DATA_FILES) {
    const target = path.join(dataDir, name);
    if (!existsSync(target)) {
      await writeFile(target, await readFile(path.join(templateDir, name), "utf8"), "utf8");
      seeded.push(name);
    }
    const parsed = await readJson(target);
    if (parsed.__error) errors.push(parsed.__error);
    data[name.replace(".json", "")] = parsed;
  }

  return { ...data, seeded, errors };
}

/* -------------------------------------------------------------- brand */

/** Pull the design tokens straight out of the Tailwind `@theme` block. */
function parseTheme(css) {
  const block = css.match(/@theme\s*\{([\s\S]*?)\n\}/);
  if (!block) return { colors: [], fonts: [], easing: [] };

  const colors = [];
  const fonts = [];
  const easing = [];
  let group = "";

  for (const line of block[1].split("\n")) {
    const comment = line.match(/\/\*\s*(.+?)\s*\*\//);
    if (comment) {
      group = comment[1];
      continue;
    }
    const token = line.match(/^\s*(--[\w-]+)\s*:\s*(.+?);\s*$/);
    if (!token) continue;

    const [, name, value] = token;
    if (name.startsWith("--color-")) colors.push({ name, value, group, key: name.replace("--color-", "") });
    else if (name.startsWith("--font-")) fonts.push({ name, value });
    else if (name.startsWith("--ease-")) easing.push({ name, value });
  }

  return { colors, fonts, easing };
}

/** The fluid display sizes and the kicker, as authored. */
function parseTypeScale(css) {
  const scale = [];
  const re = /\.([\w-]+)\s*\{[^}]*?font-size:\s*([^;]+);/g;
  let match;
  while ((match = re.exec(css))) {
    scale.push({ selector: `.${match[1]}`, size: match[2].trim() });
  }
  return scale;
}

/** Which Google fonts the layout actually loads, with the weights it asks for. */
function parseFonts(layout) {
  const imported = layout.match(/import\s*\{([^}]+)\}\s*from\s*"next\/font\/google"/);
  const names = imported ? imported[1].split(",").map((n) => n.trim()) : [];

  return names.map((name) => {
    const call = layout.match(new RegExp(`${name}\\(\\{([\\s\\S]*?)\\n\\}\\)`));
    const body = call ? call[1] : "";
    const variable = body.match(/variable:\s*"([^"]+)"/);
    const weight = body.match(/weight:\s*(\[[^\]]*\]|"[^"]*")/);
    const style = body.match(/style:\s*\[([^\]]*)\]/);

    return {
      family: name.replaceAll("_", " "),
      variable: variable?.[1] ?? "",
      weights: weight ? weight[1].replaceAll('"', "").replace(/[[\]]/g, "").split(",").map((w) => w.trim()).filter(Boolean) : [],
      styles: style ? style[1].replaceAll('"', "").split(",").map((s) => s.trim()).filter(Boolean) : ["normal"],
    };
  });
}

const MIME = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml" };

async function embedLogos(brandDir, cacheDir) {
  if (!existsSync(brandDir)) return [];
  const files = (await readdir(brandDir)).filter((f) => MIME[path.extname(f).toLowerCase()]).sort();

  const logos = [];
  for (const file of files) {
    const full = path.join(brandDir, file);
    const thumb = await thumbnail({ file: full, mime: MIME[path.extname(file).toLowerCase()], cacheDir });
    logos.push({
      file,
      path: `public/brand/${file}`,
      bytes: thumb.bytes,
      scaled: thumb.scaled,
      dataUri: thumb.dataUri,
    });
  }

  await closeBrowser();
  return logos;
}

export async function loadBrand(root, cacheDir) {
  const css = await readFile(path.join(root, "src/app/globals.css"), "utf8");
  const layout = await readFile(path.join(root, "src/app/layout.tsx"), "utf8");

  const theme = parseTheme(css);
  const metaTitle = layout.match(/default:\s*"([^"]+)"/);
  const metaDescription = layout.match(/description:\s*\n?\s*"([^"]+)"/);
  const keywords = layout.match(/keywords:\s*\[([\s\S]*?)\]/);

  return {
    colors: theme.colors,
    fontVariables: theme.fonts,
    easing: theme.easing,
    typeScale: parseTypeScale(css),
    fonts: parseFonts(layout),
    logos: await embedLogos(path.join(root, "public/brand"), cacheDir),
    metaTitle: metaTitle?.[1] ?? "",
    metaDescription: metaDescription?.[1] ?? "",
    keywords: keywords
      ? keywords[1].split(",").map((k) => k.trim().replace(/^"|"$/g, "")).filter(Boolean)
      : [],
    grain: css.includes(".grain::after"),
    reducedMotion: css.includes("prefers-reduced-motion"),
  };
}
