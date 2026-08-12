/**
 * The content store: reads and writes the JSON files in `src/content/data`.
 *
 * SERVER ONLY. This module uses `node:fs` and must never be imported from a
 * client component. Client components take content as props instead, and the
 * shared shapes live in `./types`.
 *
 * Content is plain JSON on disk so the studio admin (`/admin`) can edit it
 * without a database, and so every change is a reviewable diff in git.
 */

import { access, readFile, writeFile, rename } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import { cache } from "react";
import type {
  CollectionPiece,
  ContentBundle,
  ContentKey,
  Project,
  ProjectCategory,
  ServicesContent,
  SiteContent,
} from "./types";

/** Where the JSON lives. Overridable for tests or a non-standard deploy. */
export const contentDir =
  process.env.CONTENT_DIR ?? path.join(process.cwd(), "src", "content", "data");

const FILES: Record<ContentKey, string> = {
  site: "site.json",
  projects: "projects.json",
  collection: "collection.json",
  services: "services.json",
};

async function readJson<K extends ContentKey>(key: K): Promise<ContentBundle[K]> {
  const raw = await readFile(path.join(contentDir, FILES[key]), "utf8");
  return JSON.parse(raw) as ContentBundle[K];
}

/* ------------------------------------------------------------------ *
   Readers
   `cache()` dedupes reads within a single render pass.
 * ------------------------------------------------------------------ */

export const getSite = cache((): Promise<SiteContent> => readJson("site"));
export const getProjects = cache((): Promise<Project[]> => readJson("projects"));
export const getCollection = cache((): Promise<CollectionPiece[]> => readJson("collection"));
export const getServices = cache((): Promise<ServicesContent> => readJson("services"));

export async function getProject(slug: string): Promise<Project | undefined> {
  return (await getProjects()).find((p) => p.slug === slug);
}

export async function projectsByCategory(category: ProjectCategory): Promise<Project[]> {
  return (await getProjects()).filter((p) => p.category === category);
}

export async function getPiece(slug: string): Promise<CollectionPiece | undefined> {
  return (await getCollection()).find((p) => p.slug === slug);
}

/* ------------------------------------------------------------------ *
   Writer
 * ------------------------------------------------------------------ */

/**
 * Persist one content file. Writes to a temp file first and renames, so a
 * crash mid-write can never leave the site with truncated JSON.
 *
 * Callers are responsible for authorisation and for revalidating routes.
 */
export async function writeContent<K extends ContentKey>(
  key: K,
  value: ContentBundle[K],
): Promise<void> {
  const target = path.join(contentDir, FILES[key]);
  const tmp = `${target}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(value, null, 2) + "\n", "utf8");
  await rename(tmp, target);
}

/**
 * True when the content directory is writable (it is not on Vercel).
 *
 * Checked with `access`, never by writing a probe file: the content directory
 * lives under `src/`, which the dev server watches, and touching it on every
 * admin request would trigger a recompile mid-render.
 */
export async function isContentWritable(): Promise<boolean> {
  try {
    await access(contentDir, constants.W_OK);
    return true;
  } catch {
    return false;
  }
}
