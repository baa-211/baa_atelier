import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { ProjectCard } from "@/components/project-card";
import { projectsByCategory } from "@/content/store";

export const metadata: Metadata = {
  title: "Residential Projects",
  description:
    "Residential finishes by baa atelier for feature walls, interiors, and remodels in Roman clay and lime plaster.",
};

export default async function ResidentialPage() {
  const items = await projectsByCategory("residential");
  return (
    <>
      <PageHeader
        kicker="Residential"
        title="Projects"
        lead="Feature walls, full interiors, and remodels. Atmosphere through texture, spaces built with feeling."
      />
      <section className="mx-auto max-w-[1500px] px-5 pb-28 sm:px-8 sm:pb-36">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} priority={i < 3} />
          ))}
        </div>
      </section>
    </>
  );
}
