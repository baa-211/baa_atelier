import Link from "next/link";
import { ProjectCard } from "@/components/project-card";
import { SectionLabel } from "@/components/section-label";
import { projectsByCategory } from "@/content/store";
import type { ProjectCategory } from "@/content/types";

export async function ProjectsPreview({
  category,
  kicker,
  viewAllHref,
  limit = 3,
}: {
  category: ProjectCategory;
  kicker: string;
  viewAllHref: string;
  limit?: number;
}) {
  const items = (await projectsByCategory(category)).slice(0, limit);

  return (
    <section className="bg-paper">
      <div className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 sm:py-28">
        <div className="mb-12 flex items-end justify-between gap-6">
          <SectionLabel kicker={kicker} title="Projects" />
          <Link
            href={viewAllHref}
            className="group hidden shrink-0 items-center gap-2 text-sm uppercase tracking-[0.18em] text-ink-soft hover:text-ink sm:inline-flex"
          >
            View all
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              &rarr;
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} />
          ))}
        </div>

        <div className="mt-10 sm:hidden">
          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.18em] text-ink-soft"
          >
            View all &rarr;
          </Link>
        </div>
      </div>
    </section>
  );
}
