import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { ProjectCard } from "@/components/project-card";
import { projectsByCategory } from "@/content/store";

export const metadata: Metadata = {
  title: "Commercial Projects",
  description:
    "Commercial finishes by baa atelier for studios, storefronts, and hospitality spaces in Roman clay, limestone plaster, and Marmorino.",
};

export default async function CommercialPage() {
  const items = await projectsByCategory("commercial");
  return (
    <>
      <PageHeader
        kicker="Commercial"
        title="Projects"
        lead="Storefronts, design studios, and hospitality spaces, with surfaces built to be lived in and worked in."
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
