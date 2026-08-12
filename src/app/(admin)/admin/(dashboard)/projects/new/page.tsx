import type { Metadata } from "next";
import { getProjects } from "@/content/store";
import { listMedia } from "@/lib/admin/media";
import { ProjectEditor } from "@/components/admin/project-editor";

export const metadata: Metadata = { title: "New project" };

export default async function NewProjectPage() {
  const [projects, media] = await Promise.all([getProjects(), listMedia()]);
  return (
    <div className="px-5 py-8 sm:px-8">
      <ProjectEditor
        projects={projects}
        slug={null}
        media={media.flatMap((group) => group.items)}
      />
    </div>
  );
}
