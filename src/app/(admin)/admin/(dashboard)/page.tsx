import type { Metadata } from "next";
import Link from "next/link";
import { stat } from "node:fs/promises";
import path from "node:path";
import {
  contentDir,
  getCollection,
  getProjects,
  getServices,
  getSite,
} from "@/content/store";
import { listMedia } from "@/lib/admin/media";
import { buildImageUsage } from "@/lib/admin/usage";

export const metadata: Metadata = { title: "Overview" };

/** "3 minutes ago" style stamp for the last time a content file was written. */
function relativeTime(from: number): string {
  const seconds = Math.round((Date.now() - from) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

async function lastEdited(file: string): Promise<string> {
  try {
    const info = await stat(path.join(contentDir, file));
    return relativeTime(info.mtimeMs);
  } catch {
    return "unknown";
  }
}

export default async function AdminOverviewPage() {
  const [projects, collection, services, site, media, usage] = await Promise.all([
    getProjects(),
    getCollection(),
    getServices(),
    getSite(),
    listMedia(),
    buildImageUsage(),
  ]);

  const imageCount = media.reduce((sum, group) => sum + group.items.length, 0);
  const unusedCount = media
    .flatMap((group) => group.items)
    .filter((item) => !usage.has(item.src)).length;

  const cards = [
    {
      href: "/admin/projects",
      title: "Projects",
      count: `${projects.length} project${projects.length === 1 ? "" : "s"}`,
      detail: `${projects.filter((p) => p.category === "commercial").length} commercial · ${
        projects.filter((p) => p.category === "residential").length
      } residential`,
      edited: await lastEdited("projects.json"),
    },
    {
      href: "/admin/collection",
      title: "Collection",
      count: `${collection.length} piece${collection.length === 1 ? "" : "s"}`,
      detail: "Objects available to acquire",
      edited: await lastEdited("collection.json"),
    },
    {
      href: "/admin/services",
      title: "Services",
      count: `${services.offerings.length} offerings`,
      detail: `${services.finishes.length} finishes · ${services.processSteps.length} process steps`,
      edited: await lastEdited("services.json"),
    },
    {
      href: "/admin/site",
      title: "Studio details",
      count: site.name,
      detail: `${site.locations.join(" · ")}`,
      edited: await lastEdited("site.json"),
    },
    {
      href: "/admin/media",
      title: "Media",
      count: `${imageCount} images`,
      detail: `${unusedCount} not currently used`,
      edited: "—",
    },
  ];

  return (
    <div className="px-5 py-8 sm:px-8">
      <div className="border-b border-ink/10 pb-6">
        <h1 className="font-display text-3xl text-ink sm:text-4xl">
          Good to see you, {site.owner.split(" ")[0]}
        </h1>
        <p className="mt-2 max-w-2xl text-ink-soft">
          Everything the website publishes lives here. Edit it, save it, and the
          live pages update straight away.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="adm-card group p-5 transition-colors hover:border-sage/50"
          >
            <h2 className="adm-panel-title group-hover:text-sage-deep">{card.title}</h2>
            <p className="mt-2 text-2xl text-ink">{card.count}</p>
            <p className="mt-1 text-sm text-ink-soft">{card.detail}</p>
            <p className="mt-4 text-xs uppercase tracking-[0.14em] text-ink-faint">
              Edited {card.edited}
            </p>
          </Link>
        ))}
      </div>

      <section className="adm-card mt-6 p-5 sm:p-6">
        <h2 className="adm-panel-title">Publishing</h2>
        <p className="mt-2 max-w-3xl leading-relaxed text-ink-soft">
          Saving writes to the site&apos;s content files and refreshes the pages on
          this server immediately, so changes are visible right away at{" "}
          <Link href="/" target="_blank" className="link-underline text-ink">
            the live site
          </Link>
          . To publish those edits to the public site, commit the changed files in{" "}
          <code className="text-ink">src/content/data/</code> (and any new images in{" "}
          <code className="text-ink">public/</code>) and push. The host rebuilds
          from there.
        </p>
      </section>
    </div>
  );
}
