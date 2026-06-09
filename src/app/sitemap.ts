import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { collection } from "@/content/collection";

const BASE = "https://atelierbaa.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/projects",
    "/projects/commercial",
    "/projects/residential",
    "/collection",
    "/about",
    "/contact",
    "/faq",
  ].map((path) => ({
    url: `${BASE}${path}`,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const projectRoutes = projects.map((p) => ({
    url: `${BASE}/projects/${p.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const collectionRoutes = collection.map((c) => ({
    url: `${BASE}/collection/${c.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...projectRoutes, ...collectionRoutes];
}
