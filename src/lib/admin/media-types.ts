/**
 * Media shapes and formatting helpers.
 *
 * Kept apart from `media.ts` because that module touches `node:fs`; everything
 * here is safe to import from a client component.
 */

export interface MediaItem {
  /** Web path as used in content, e.g. "/projects/form-la/01-studio.jpg". */
  src: string;
  name: string;
  folder: string;
  bytes: number;
  modified: number;
}

export interface MediaFolder {
  /** e.g. "projects/commercial/form-la", or "" for the public root. */
  folder: string;
  items: MediaItem[];
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
