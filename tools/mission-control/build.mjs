#!/usr/bin/env node
/**
 * baa atelier — mission control board
 *
 * A standalone, local-only studio dashboard. It reads the typed content in
 * `src/content/` plus the local inquiry log and writes a single self-contained
 * HTML file. Nothing here is imported by the site, and the output folder is
 * git-ignored, so the board never deploys.
 *
 *   npm run board
 *
 * Content modules are TypeScript. Node >= 22.18 strips the types natively; on
 * older runtimes we fall back to the `typescript` devDependency.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { renderBoard } from "./render.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..");
const publicDir = path.join(root, "public");
const boardDir = path.resolve(root, process.env.INQUIRY_LOG_DIR ?? ".mission-control");

/* ---------------------------------------------------------------- content */

async function loadModule(relPath) {
  const file = path.join(root, relPath);
  try {
    return await import(pathToFileURL(file).href);
  } catch (nativeErr) {
    let ts;
    try {
      ts = (await import("typescript")).default;
    } catch {
      throw new Error(
        `Could not load ${relPath}. Use Node >= 22.18 (this is ${process.version}), ` +
          `or run "npm install" so the TypeScript fallback is available.\n` +
          `Original error: ${nativeErr.message}`,
      );
    }
    const source = await readFile(file, "utf8");
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    });
    const encoded = Buffer.from(outputText, "utf8").toString("base64");
    return await import(`data:text/javascript;base64,${encoded}`);
  }
}

/* ------------------------------------------------------------- inquiries */

async function loadInquiries() {
  const file = path.join(boardDir, "inquiries.jsonl");
  if (!existsSync(file)) return { entries: [], malformed: 0 };

  const raw = await readFile(file, "utf8");
  const entries = [];
  let malformed = 0;

  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === "object") entries.push(parsed);
      else malformed += 1;
    } catch {
      malformed += 1;
    }
  }

  entries.sort((a, b) => String(b.at ?? "").localeCompare(String(a.at ?? "")));
  return { entries, malformed };
}

/* ------------------------------------------------------- content health */

const assetMissing = (src) =>
  typeof src === "string" && src.startsWith("/") && !existsSync(path.join(publicDir, src));

function checkContent({ projects, collection, offerings, finishes, processSteps }) {
  const flags = [];
  const add = (severity, kind, subject, detail) =>
    flags.push({ severity, kind, subject, detail });

  const seenProject = new Set();
  for (const p of projects) {
    const where = `projects.ts · ${p.slug}`;
    if (seenProject.has(p.slug)) add("critical", "Project", p.title, `Duplicate slug "${p.slug}" (${where})`);
    seenProject.add(p.slug);

    if (assetMissing(p.cover)) add("critical", "Project", p.title, `Cover image not found: ${p.cover}`);
    for (const shot of p.gallery ?? []) {
      if (assetMissing(shot.src)) add("critical", "Project", p.title, `Gallery image not found: ${shot.src}`);
      if (!shot.alt?.trim()) add("warning", "Project", p.title, `Gallery image has no alt text: ${shot.src}`);
    }

    if ((p.gallery?.length ?? 0) < 3) add("warning", "Project", p.title, `Only ${p.gallery?.length ?? 0} gallery image(s); 3+ reads best`);
    if (!p.year) add("warning", "Project", p.title, "No year set");
    if (!p.location) add("warning", "Project", p.title, "No location set");
    if (!p.credits?.length) add("warning", "Project", p.title, "No credits listed");
  }

  const seenPiece = new Set();
  for (const c of collection) {
    if (seenPiece.has(c.slug)) add("critical", "Collection", c.title, `Duplicate slug "${c.slug}"`);
    seenPiece.add(c.slug);

    if (assetMissing(c.cover)) add("critical", "Collection", c.title, `Cover image not found: ${c.cover}`);
    for (const shot of c.gallery ?? []) {
      if (assetMissing(shot.src)) add("critical", "Collection", c.title, `Gallery image not found: ${shot.src}`);
      if (!shot.alt?.trim()) add("warning", "Collection", c.title, `Gallery image has no alt text: ${shot.src}`);
    }

    if (!c.price) add("warning", "Collection", c.title, "No price set");
    if (!c.availability) add("warning", "Collection", c.title, "No availability set");
  }

  for (const o of offerings) {
    if (assetMissing(o.image)) add("critical", "Service", o.title, `Image not found: ${o.image}`);
  }
  for (const f of finishes) {
    if (assetMissing(f.image)) add("critical", "Finish", f.name, `Image not found: ${f.image}`);
  }
  for (const s of processSteps) {
    if (!s.body?.trim()) add("warning", "Process", s.title, "Step has no body copy");
  }

  const order = { critical: 0, warning: 1 };
  flags.sort((a, b) => order[a.severity] - order[b.severity] || a.subject.localeCompare(b.subject));
  return flags;
}

/* ------------------------------------------------------- inquiry buckets */

const WEEKS = 8;

function startOfWeek(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayFromMonday = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dayFromMonday);
  return d;
}

function weeklyInquiries(entries, now = new Date()) {
  const thisWeek = startOfWeek(now);
  const buckets = [];

  for (let i = WEEKS - 1; i >= 0; i -= 1) {
    const start = new Date(thisWeek);
    start.setUTCDate(start.getUTCDate() - i * 7);
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 7);
    buckets.push({ start, end, count: 0 });
  }

  for (const entry of entries) {
    const at = new Date(entry.at ?? "");
    if (Number.isNaN(at.getTime())) continue;
    const bucket = buckets.find((b) => at >= b.start && at < b.end);
    if (bucket) bucket.count += 1;
  }

  return buckets;
}

/* ------------------------------------------------------------------ main */

async function main() {
  const [projectsMod, collectionMod, servicesMod, siteMod] = await Promise.all([
    loadModule("src/content/projects.ts"),
    loadModule("src/content/collection.ts"),
    loadModule("src/content/services.ts"),
    loadModule("src/content/site.ts"),
  ]);

  const projects = projectsMod.projects ?? [];
  const collection = collectionMod.collection ?? [];
  const offerings = servicesMod.offerings ?? [];
  const finishes = servicesMod.finishes ?? [];
  const processSteps = servicesMod.processSteps ?? [];
  const site = siteMod.site;

  const { entries: inquiries, malformed } = await loadInquiries();
  const flags = checkContent({ projects, collection, offerings, finishes, processSteps });
  const weeks = weeklyInquiries(inquiries);

  const galleryTotal = [...projects, ...collection].reduce(
    (sum, item) => sum + (item.gallery?.length ?? 0),
    0,
  );

  const html = renderBoard({
    site,
    generatedAt: new Date(),
    projects,
    collection,
    offerings,
    finishes,
    inquiries,
    malformed,
    flags,
    weeks,
    galleryTotal,
  });

  await mkdir(boardDir, { recursive: true });
  const out = path.join(boardDir, "index.html");
  await writeFile(out, html, "utf8");

  const critical = flags.filter((f) => f.severity === "critical").length;
  const warning = flags.length - critical;

  console.log(`Mission control board → ${path.relative(root, out)}`);
  const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  console.log(
    `  ${plural(projects.length, "project")} · ${plural(collection.length, "collection piece")} · ` +
      `${plural(inquiries.length, "inquiry", "inquiries")} · ${critical} critical, ${warning} warning`,
  );
  if (malformed) console.log(`  ${malformed} unreadable line(s) in the inquiry log were skipped`);
}

main().catch((err) => {
  console.error(err.message ?? err);
  process.exitCode = 1;
});
