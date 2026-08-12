/**
 * Where each image is used across the content, so the media library can warn
 * before deleting something the site is still pointing at.
 *
 * SERVER ONLY.
 */

import { getCollection, getProjects, getServices, getSite } from "@/content/store";

export type ImageUsage = Map<string, string[]>;

export async function buildImageUsage(): Promise<ImageUsage> {
  const [projects, collection, services, site] = await Promise.all([
    getProjects(),
    getCollection(),
    getServices(),
    getSite(),
  ]);

  const usage: ImageUsage = new Map();
  const note = (src: string, where: string) => {
    if (!src) return;
    const existing = usage.get(src) ?? [];
    if (!existing.includes(where)) existing.push(where);
    usage.set(src, existing);
  };

  for (const project of projects) {
    note(project.cover, `${project.title} (cover)`);
    for (const image of project.gallery) note(image.src, `${project.title} (gallery)`);
  }

  for (const piece of collection) {
    note(piece.cover, `${piece.title} (cover)`);
    for (const image of piece.gallery) note(image.src, `${piece.title} (gallery)`);
  }

  for (const offering of services.offerings) note(offering.image, `Service: ${offering.title}`);
  for (const finish of services.finishes) note(finish.image, `Finish: ${finish.name}`);

  void site; // site content carries no image paths today

  return usage;
}
