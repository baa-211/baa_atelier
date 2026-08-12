import type { Metadata } from "next";
import { CategorySplit } from "@/components/projects/category-split";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Commercial and residential projects by baa atelier, featuring handcrafted Roman clay, limewash, and plaster finishes.",
};

export default function ProjectsPage() {
  return (
    <>
      <PageHeader
        kicker="Selected Work"
        title="Projects"
        lead="Two worlds, one craft. Choose a path: commercial environments or residential spaces."
      />
      <CategorySplit />
    </>
  );
}
