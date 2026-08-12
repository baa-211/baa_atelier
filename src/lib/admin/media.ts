/**
 * The media library: everything under `public/` that the site can reference.
 *
 * Every path that comes from the browser is re-resolved and checked to be
 * inside `public/` before it is read, written, or unlinked.
 *
 * SERVER ONLY.
 */

import { readdir, stat, writeFile, unlink, mkdir } from "node:fs/promises";
import path from "node:path";
import type { MediaFolder, MediaItem } from "./media-types";

export type { MediaFolder, MediaItem } from "./media-types";

export const publicDir = path.join(process.cwd(), "public");

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".svg"]);

/** Folders that hold framework artwork rather than studio imagery. */
const HIDDEN_ENTRIES = new Set(["next.svg", "vercel.svg", "file.svg", "globe.svg", "window.svg"]);

/** Resolve a caller-supplied web path to an absolute path inside `public/`. */
export function resolveInsidePublic(webPath: string): string | null {
  const normalised = path.normalize(webPath).replace(/^(\.\.(\/|\\|$))+/, "");
  const absolute = path.resolve(publicDir, "." + path.sep + normalised);
  const relative = path.relative(publicDir, absolute);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return null;
  return absolute;
}

async function walk(dir: string, acc: MediaItem[]): Promise<void> {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith(".") || HIDDEN_ENTRIES.has(entry.name)) continue;
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(absolute, acc);
      continue;
    }
    if (!IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) continue;
    const info = await stat(absolute);
    const relative = path.relative(publicDir, absolute);
    acc.push({
      src: "/" + relative.split(path.sep).join("/"),
      name: entry.name,
      folder: path.dirname(relative).split(path.sep).join("/").replace(/^\.$/, ""),
      bytes: info.size,
      modified: info.mtimeMs,
    });
  }
}

/** Every image in `public/`, grouped by folder and sorted for stable display. */
export async function listMedia(): Promise<MediaFolder[]> {
  const items: MediaItem[] = [];
  await walk(publicDir, items);

  const byFolder = new Map<string, MediaItem[]>();
  for (const item of items) {
    const bucket = byFolder.get(item.folder) ?? [];
    bucket.push(item);
    byFolder.set(item.folder, bucket);
  }

  return [...byFolder.entries()]
    .map(([folder, group]) => ({
      folder,
      items: group.sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => a.folder.localeCompare(b.folder));
}

/** Every folder that currently holds images, for the upload destination list. */
export async function listFolders(): Promise<string[]> {
  return (await listMedia()).map((f) => f.folder).filter(Boolean);
}

/** Strip anything that would be awkward or unsafe in a URL or on disk. */
export function safeFileName(name: string): string {
  const ext = path.extname(name).toLowerCase();
  const base = path
    .basename(name, path.extname(name))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "image"}${IMAGE_EXTENSIONS.has(ext) ? ext : ".jpg"}`;
}

export function safeFolder(folder: string): string {
  return folder
    .split("/")
    .map((segment) =>
      segment
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, ""),
    )
    .filter(Boolean)
    .join("/");
}

/**
 * Write an uploaded image into `public/<folder>/`, never overwriting: a
 * numeric suffix is added if the name is taken. Returns the web path.
 */
export async function saveUpload(
  folder: string,
  fileName: string,
  data: Buffer,
): Promise<string> {
  const cleanFolder = safeFolder(folder);
  const cleanName = safeFileName(fileName);

  const targetDir = resolveInsidePublic(cleanFolder);
  if (!targetDir) throw new Error("That destination folder is not allowed.");
  await mkdir(targetDir, { recursive: true });

  const ext = path.extname(cleanName);
  const base = path.basename(cleanName, ext);
  let candidate = cleanName;
  for (let n = 2; ; n += 1) {
    try {
      await stat(path.join(targetDir, candidate));
      candidate = `${base}-${n}${ext}`;
    } catch {
      break; // free
    }
  }

  await writeFile(path.join(targetDir, candidate), data);
  return "/" + [cleanFolder, candidate].filter(Boolean).join("/");
}

export async function deleteMedia(webPath: string): Promise<void> {
  const absolute = resolveInsidePublic(webPath);
  if (!absolute) throw new Error("That file is not allowed.");
  await unlink(absolute);
}
