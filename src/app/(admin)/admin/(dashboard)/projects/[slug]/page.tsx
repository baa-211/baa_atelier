import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, getProjects } from "@/content/store";
import { listMedia } from "@/lib/admin/media";
import { ProjectEditor } from "@/components/admin/project-editor";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  return { title: project ? `Edit ${project.title}` : "Project" };
}

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [projects, media] = await Promise.all([getProjects(), listMedia()]);
  if (!projects.some((p) => p.slug === slug)) notFound();

  return (
    <div className="px-5 py-8 sm:px-8">
      <ProjectEditor
        projects={projects}
        slug={slug}
        media={media.flatMap((group) => group.items)}
      />
    </div>
  );
}
