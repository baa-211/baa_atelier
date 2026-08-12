#!/usr/bin/env node
/**
 * baa atelier — mission control board
 *
 * A standalone, local-only studio dashboard. It reads the typed content in
 * `src/content/`, the studio's operating data in `.mission-control/data/`, and
 * the local inquiry log, then writes a single self-contained HTML file.
 *
 *   npm run board          build once
 *   npm run board:watch    build, serve, and reload on change
 *
 * Nothing here is imported by the site and the output folder is git-ignored, so
 * the board never deploys.
 *
 * Content modules are TypeScript. Node >= 22.18 strips the types natively; on
 * older runtimes we fall back to the `typescript` devDependency.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { loadOperatingData, loadBrand } from "./data.mjs";
import { renderBoard } from "./render/index.mjs";
import { analyzeJobs, analyzeFinances, analyzeLegal, analyzeTodos, upcomingCalendar } from "./render/analyze.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
export const root = path.resolve(here, "..", "..");
const publicDir = path.join(root, "public");
export const boardDir = path.resolve(root, process.env.INQUIRY_LOG_DIR ?? ".mission-control");
const dataDir = path.join(boardDir, "data");
const templateDir = path.join(here, "templates");
const cacheDir = path.join(boardDir, "cache");

/* ---------------------------------------------------------------- content */

async function loadModule(relPath) {
  const file = path.join(root, relPath);
  try {
    return await import(`${pathToFileURL(file).href}?v=${Date.now()}`);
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
  const add = (severity, kind, subject, detail) => flags.push({ severity, kind, subject, detail });

  const seenProject = new Set();
  for (const p of projects) {
    if (seenProject.has(p.slug)) add("critical", "Project", p.title, `Duplicate slug "${p.slug}"`);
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

  for (const o of offerings) if (assetMissing(o.image)) add("critical", "Service", o.title, `Image not found: ${o.image}`);
  for (const f of finishes) if (assetMissing(f.image)) add("critical", "Finish", f.name, `Image not found: ${f.image}`);
  for (const s of processSteps) if (!s.body?.trim()) add("warning", "Process", s.title, "Step has no body copy");

  const order = { critical: 0, warning: 1 };
  flags.sort((a, b) => order[a.severity] - order[b.severity] || a.subject.localeCompare(b.subject));
  return flags;
}

/* ------------------------------------------------------- inquiry buckets */

const WEEKS = 8;

function startOfWeek(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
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

/* ------------------------------------------------------------------ build */

const SAMPLE_LABEL = {
  jobs: "jobs.json",
  finances: "finances.json",
  legal: "legal.json",
  todos: "todos.json",
};

export async function buildBoard({ live = false } = {}) {
  const [projectsMod, collectionMod, servicesMod, siteMod] = await Promise.all([
    loadModule("src/content/projects.ts"),
    loadModule("src/content/collection.ts"),
    loadModule("src/content/services.ts"),
    loadModule("src/content/site.ts"),
  ]);

  const projects = projectsMod.projects ?? [];
  const collection = collectionMod.collection ?? [];
  const offerings = servicesMod.offerings ?? [];
  const finishesList = servicesMod.finishes ?? [];
  const processSteps = servicesMod.processSteps ?? [];
  const site = siteMod.site;

  const [{ entries: inquiries, malformed }, operating, brand] = await Promise.all([
    loadInquiries(),
    loadOperatingData({ dataDir, templateDir }),
    loadBrand(root, cacheDir),
  ]);

  const flags = checkContent({ projects, collection, offerings, finishes: finishesList, processSteps });

  const jobs = analyzeJobs(operating.jobs);
  const finances = analyzeFinances(operating.finances);
  const legal = analyzeLegal(operating.legal);
  const todos = analyzeTodos(operating.todos);
  const calendar = upcomingCalendar({ todos, legal, finances });

  const sampleFiles = Object.entries({ jobs, finances, legal, todos })
    .filter(([, analysis]) => analysis.sample)
    .map(([key]) => SAMPLE_LABEL[key]);

  const html = renderBoard({
    site,
    brand,
    generatedAt: new Date().toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }),
    projects,
    collection,
    offerings,
    finishes: finishesList,
    inquiries,
    malformed,
    weeks: weeklyInquiries(inquiries),
    content: { flags, projectCount: projects.length, collectionCount: collection.length },
    flags,
    jobs,
    finances,
    legal,
    todos,
    calendar,
    sampleFiles,
    seeded: operating.seeded,
    dataErrors: operating.errors,
    live,
  });

  await mkdir(boardDir, { recursive: true });
  const out = path.join(boardDir, "index.html");
  await writeFile(out, html, "utf8");

  return {
    out,
    stats: {
      projects: projects.length,
      collection: collection.length,
      inquiries: inquiries.length,
      malformed,
      jobs: jobs.jobs.length,
      openJobs: jobs.open.length,
      overdueTodos: todos.overdue.length,
      legalDueSoon: legal.dueSoon.length,
      critical: flags.filter((f) => f.severity === "critical").length,
      warning: flags.filter((f) => f.severity === "warning").length,
      seeded: operating.seeded,
      errors: operating.errors,
    },
  };
}

export function reportBuild({ out, stats }) {
  const n = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

  console.log(`Mission control board → ${path.relative(root, out)}`);
  console.log(
    `  ${n(stats.jobs, "job")} (${stats.openJobs} open) · ${n(stats.overdueTodos, "overdue to-do")} · ` +
      `${n(stats.legalDueSoon, "legal filing")} inside 30 days`,
  );
  console.log(
    `  ${n(stats.projects, "project")} · ${n(stats.collection, "collection piece")} · ` +
      `${n(stats.inquiries, "inquiry", "inquiries")} · ${stats.critical} critical, ${stats.warning} warning`,
  );
  if (stats.seeded.length) console.log(`  seeded starter data: ${stats.seeded.join(", ")}`);
  if (stats.malformed) console.log(`  ${n(stats.malformed, "unreadable line")} in the inquiry log skipped`);
  for (const error of stats.errors) console.log(`  data problem: ${error}`);
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (invokedDirectly) {
  buildBoard()
    .then(reportBuild)
    .catch((err) => {
      console.error(err.message ?? err);
      process.exitCode = 1;
    });
}
