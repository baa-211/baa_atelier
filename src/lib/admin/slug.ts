/**
 * Slug rules, shared by the browser (to preview the resulting URL as you type)
 * and the server (to normalise before writing). Keep the two identical.
 */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
