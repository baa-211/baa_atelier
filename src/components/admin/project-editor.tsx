"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import type { GalleryImage, Project } from "@/content/types";
import type { MediaItem } from "@/lib/admin/media-types";
import { saveProjects } from "@/lib/admin/actions";
import { slugify } from "@/lib/admin/slug";
import {
  Field,
  ImageField,
  MediaProvider,
  PageHeading,
  Panel,
  Repeater,
  SaveBar,
  SelectField,
  StringList,
  TextArea,
  useEditor,
} from "./ui";
import { PreviewPane } from "./preview-pane";

export const blankProject = (): Project => ({
  slug: "",
  title: "",
  category: "residential",
  type: "",
  cover: "",
  intro: "",
  finishes: [],
  credits: [],
  gallery: [],
});

export function ProjectEditor({
  projects,
  slug,
  media,
}: {
  /** Every project, so a save writes the whole file back consistently. */
  projects: Project[];
  /** The project being edited, or null when creating a new one. */
  slug: string | null;
  media: MediaItem[];
}) {
  const router = useRouter();
  const creating = slug === null;
  const existing = creating ? undefined : projects.find((p) => p.slug === slug);
  const [previewVersion, setPreviewVersion] = useState(0);

  const save = useCallback(
    (project: Project) => {
      const next = creating
        ? [...projects, project]
        : projects.map((p) => (p.slug === slug ? project : p));
      return saveProjects(next);
    },
    [creating, projects, slug],
  );

  const onSaved = useCallback(
    (project: Project) => {
      setPreviewVersion((n) => n + 1);
      const newSlug = slugify(project.slug || project.title);
      if (newSlug && newSlug !== slug) router.replace(`/admin/projects/${newSlug}`);
    },
    [router, slug],
  );

  const editor = useEditor<Project>(existing ?? blankProject(), save, {
    initiallyDirty: creating,
    onSaved,
  });
  const { value: project, setValue } = editor;

  const set = <K extends keyof Project>(key: K, next: Project[K]) =>
    setValue({ ...project, [key]: next });

  const effectiveSlug = slugify(project.slug || project.title);

  return (
    <MediaProvider media={media}>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <div className="min-w-0">
          <PageHeading
            title={creating ? "New project" : project.title || "Untitled project"}
            lead={
              creating
                ? "Fill in the details, then save to publish it to the site."
                : `Published at /projects/${effectiveSlug}`
            }
          />

          <div className="mt-6 space-y-5">
            <Panel title="The basics">
              <Field
                label="Title"
                value={project.title}
                onChange={(v) => set("title", v)}
                placeholder="Oak Residence"
              />
              <Field
                label="Web address (slug)"
                value={project.slug}
                onChange={(v) => set("slug", v)}
                placeholder={slugify(project.title) || "oak-residence"}
                hint={`The project will live at /projects/${effectiveSlug || "…"}. Changing this changes the link.`}
              />
              <SelectField
                label="Category"
                value={project.category}
                onChange={(v) =>
                  set("category", v === "commercial" ? "commercial" : "residential")
                }
                options={[
                  { value: "residential", label: "Residential" },
                  { value: "commercial", label: "Commercial" },
                ]}
              />
              <Field
                label="Type"
                value={project.type}
                onChange={(v) => set("type", v)}
                placeholder="Floral Studio & Plant Shop"
                hint="Shown above the title, e.g. “Commercial · Design Atelier”."
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Location (optional)"
                  value={project.location ?? ""}
                  onChange={(v) => set("location", v)}
                  placeholder="Los Angeles"
                />
                <Field
                  label="Year (optional)"
                  value={project.year ?? ""}
                  onChange={(v) => set("year", v)}
                  placeholder="2025"
                />
              </div>
            </Panel>

            <Panel
              title="Cover & introduction"
              description="The cover is the large image at the top of the project page and the thumbnail in listings."
            >
              <ImageField
                label="Cover image"
                value={project.cover}
                onChange={(v) => set("cover", v)}
              />
              <TextArea
                label="Introduction"
                value={project.intro}
                onChange={(v) => set("intro", v)}
                rows={5}
                placeholder="A warm Roman Clay wall that grounds the room in earth and light…"
              />
            </Panel>

            <Panel
              title="Finishes"
              description="One line per finish or technique used on this project."
            >
              <StringList
                label="Finish lines"
                items={project.finishes}
                onChange={(v) => set("finishes", v)}
                placeholder="Hand-troweled lime plaster across primary walls"
                addLabel="Add finish line"
                empty="No finishes listed yet."
              />
            </Panel>

            <Panel
              title="Materials & credits"
              description="Paired label and value, e.g. “Oatmeal / Roman Clay” → “@portolapaints”."
            >
              <Repeater
                items={project.credits}
                onChange={(v) => set("credits", v)}
                create={() => ({ label: "", value: "" })}
                addLabel="Add credit"
                itemLabel={(credit) => credit.label || "Credit"}
                empty="No credits yet."
                renderItem={(credit, update) => (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Label"
                      value={credit.label}
                      onChange={(v) => update({ ...credit, label: v })}
                      placeholder="Finish system"
                    />
                    <Field
                      label="Value"
                      value={credit.value}
                      onChange={(v) => update({ ...credit, value: v })}
                      placeholder="baa atelier"
                    />
                  </div>
                )}
              />
            </Panel>

            <Panel
              title="Gallery"
              description="The images below the introduction. “Tall” makes an image span two rows in the grid."
            >
              <Repeater
                items={project.gallery}
                onChange={(v) => set("gallery", v)}
                create={(): GalleryImage => ({ src: "", alt: "" })}
                addLabel="Add gallery image"
                itemLabel={(_, index) => `Image ${index + 1}`}
                empty="No gallery images yet."
                renderItem={(image, update) => (
                  <div className="space-y-4">
                    <ImageField
                      label="Image"
                      value={image.src}
                      onChange={(v) => update({ ...image, src: v })}
                    />
                    <Field
                      label="Alt text"
                      value={image.alt}
                      onChange={(v) => update({ ...image, alt: v })}
                      placeholder="Warm Roman clay wall with sconce"
                      hint="Describe the image for screen readers and search engines."
                    />
                    <label className="flex items-center gap-2.5 text-sm text-ink-soft">
                      <input
                        type="checkbox"
                        checked={image.tall === true}
                        onChange={(event) =>
                          update({ ...image, tall: event.target.checked || undefined })
                        }
                      />
                      Tall image (spans two rows)
                    </label>
                  </div>
                )}
              />
            </Panel>
          </div>

          <SaveBar
            dirty={editor.dirty}
            pending={editor.pending}
            status={editor.status}
            onSave={editor.onSave}
            onRevert={editor.revert}
          />
        </div>

        {!creating && (
          <div className="adm-card sticky top-4 hidden h-[calc(100vh-2rem)] overflow-hidden xl:flex xl:flex-col">
            <PreviewPane path={`/projects/${slug}`} version={previewVersion} />
          </div>
        )}
      </div>
    </MediaProvider>
  );
}
