import type { Metadata } from "next";
import { getProjects } from "@/content/store";
import { ProjectsList } from "@/components/admin/projects-list";

export const metadata: Metadata = { title: "Projects" };

export default async function AdminProjectsPage() {
  const projects = await getProjects();
  return (
    <div className="px-5 py-8 sm:px-8">
      <ProjectsList projects={projects} />
    </div>
  );
}
