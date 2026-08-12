"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import type { CollectionPiece } from "@/content/types";
import type { MediaItem } from "@/lib/admin/media-types";
import { saveCollection } from "@/lib/admin/actions";
import { slugify } from "@/lib/admin/slug";
import {
  Field,
  ImageField,
  MediaProvider,
  PageHeading,
  Panel,
  Repeater,
  SaveBar,
  TextArea,
  useEditor,
} from "./ui";
import { PreviewPane } from "./preview-pane";

export const blankPiece = (): CollectionPiece => ({
  slug: "",
  title: "",
  category: "",
  description: "",
  cover: "",
  gallery: [],
});

export function PieceEditor({
  pieces,
  slug,
  media,
}: {
  pieces: CollectionPiece[];
  slug: string | null;
  media: MediaItem[];
}) {
  const router = useRouter();
  const creating = slug === null;
  const existing = creating ? undefined : pieces.find((p) => p.slug === slug);
  const [previewVersion, setPreviewVersion] = useState(0);

  const save = useCallback(
    (piece: CollectionPiece) => {
      const next = creating
        ? [...pieces, piece]
        : pieces.map((p) => (p.slug === slug ? piece : p));
      return saveCollection(next);
    },
    [creating, pieces, slug],
  );

  const onSaved = useCallback(
    (piece: CollectionPiece) => {
      setPreviewVersion((n) => n + 1);
      const newSlug = slugify(piece.slug || piece.title);
      if (newSlug && newSlug !== slug) router.replace(`/admin/collection/${newSlug}`);
    },
    [router, slug],
  );

  const editor = useEditor<CollectionPiece>(existing ?? blankPiece(), save, {
    initiallyDirty: creating,
    onSaved,
  });
  const { value: piece, setValue } = editor;

  const set = <K extends keyof CollectionPiece>(key: K, next: CollectionPiece[K]) =>
    setValue({ ...piece, [key]: next });

  const effectiveSlug = slugify(piece.slug || piece.title);

  return (
    <MediaProvider media={media}>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <div className="min-w-0">
          <PageHeading
            title={creating ? "New piece" : piece.title || "Untitled piece"}
            lead={
              creating
                ? "Fill in the details, then save to publish it to the collection."
                : `Published at /collection/${effectiveSlug}`
            }
          />

          <div className="mt-6 space-y-5">
            <Panel title="The basics">
              <Field
                label="Title"
                value={piece.title}
                onChange={(v) => set("title", v)}
                placeholder="Amanda Pendant"
              />
              <Field
                label="Web address (slug)"
                value={piece.slug}
                onChange={(v) => set("slug", v)}
                placeholder={slugify(piece.title) || "amanda-pendant"}
                hint={`The piece will live at /collection/${effectiveSlug || "…"}.`}
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Category"
                  value={piece.category}
                  onChange={(v) => set("category", v)}
                  placeholder="Lighting"
                  hint="Lighting, Art, Furniture, Vessel…"
                />
                <Field
                  label="Designer (optional)"
                  value={piece.designer ?? ""}
                  onChange={(v) => set("designer", v)}
                  placeholder="Thomas Pheasant"
                />
              </div>
            </Panel>

            <Panel
              title="Acquisition details"
              description="Each of these appears as a row in the fact list. Leave blank to hide the row."
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Price"
                  value={piece.price ?? ""}
                  onChange={(v) => set("price", v)}
                  placeholder="$4,000"
                />
                <Field
                  label="Quantity"
                  value={piece.quantity ?? ""}
                  onChange={(v) => set("quantity", v)}
                  placeholder="Limited"
                />
              </div>
              <Field
                label="Condition"
                value={piece.condition ?? ""}
                onChange={(v) => set("condition", v)}
                placeholder="Like new, no imperfections"
              />
              <Field
                label="Availability"
                value={piece.availability ?? ""}
                onChange={(v) => set("availability", v)}
                placeholder="Shipping or pick up in the Los Angeles area"
              />
            </Panel>

            <Panel title="Cover & description">
              <ImageField
                label="Cover image"
                value={piece.cover}
                onChange={(v) => set("cover", v)}
              />
              <TextArea
                label="Description"
                value={piece.description}
                onChange={(v) => set("description", v)}
                rows={6}
              />
            </Panel>

            <Panel title="Gallery" description="Additional photographs of the piece.">
              <Repeater
                items={piece.gallery}
                onChange={(v) => set("gallery", v)}
                create={() => ({ src: "", alt: "" })}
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
                      placeholder="Amanda Pendant crystal detail"
                    />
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
            <PreviewPane path={`/collection/${slug}`} version={previewVersion} />
          </div>
        )}
      </div>
    </MediaProvider>
  );
}
