"use client";

import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/types";
import { saveProjects } from "@/lib/admin/actions";
import { PageHeading, SaveBar, move, useEditor } from "./ui";

/**
 * Ordering and deletion live here; the field-level editing lives in the
 * per-project page. Both write the whole projects file.
 */
export function ProjectsList({ projects }: { projects: Project[] }) {
  const editor = useEditor<Project[]>(projects, saveProjects);
  const { value: items, setValue } = editor;

  const remove = (slug: string, title: string) => {
    if (!window.confirm(`Delete “${title}”? This removes the project page from the site.`)) {
      return;
    }
    setValue(items.filter((p) => p.slug !== slug));
  };

  return (
    <>
      <PageHeading
        title="Projects"
        lead="The order here is the order visitors see. Drag-free reordering: use the arrows."
        actions={
          <Link href="/admin/projects/new" className="adm-btn adm-btn-primary">
            + New project
          </Link>
        }
      />

      <ul className="mt-6 space-y-2.5">
        {items.map((project, index) => (
          <li key={project.slug} className="adm-card flex items-center gap-4 p-3">
            <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-paper-deep">
              {project.cover && (
                <Image
                  src={project.cover}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <Link
                href={`/admin/projects/${project.slug}`}
                className="font-display text-xl text-ink hover:text-sage-deep"
              >
                {project.title}
              </Link>
              <p className="truncate text-sm text-ink-faint">
                {project.category === "commercial" ? "Commercial" : "Residential"} ·{" "}
                {project.type} · /projects/{project.slug}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                className="adm-icon-btn"
                aria-label={`Move ${project.title} up`}
                disabled={index === 0}
                onClick={() => setValue(move(items, index, index - 1))}
              >
                ↑
              </button>
              <button
                type="button"
                className="adm-icon-btn"
                aria-label={`Move ${project.title} down`}
                disabled={index === items.length - 1}
                onClick={() => setValue(move(items, index, index + 1))}
              >
                ↓
              </button>
              <Link
                href={`/admin/projects/${project.slug}`}
                className="adm-btn adm-btn-ghost"
              >
                Edit
              </Link>
              <button
                type="button"
                className="adm-btn adm-btn-danger"
                onClick={() => remove(project.slug, project.title)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      {items.length === 0 && (
        <p className="mt-6 rounded-lg border border-dashed border-ink/20 px-4 py-10 text-center text-ink-faint">
          No projects yet. Add the first one.
        </p>
      )}

      <SaveBar
        dirty={editor.dirty}
        pending={editor.pending}
        status={editor.status}
        onSave={editor.onSave}
        onRevert={editor.revert}
      />
    </>
  );
}
