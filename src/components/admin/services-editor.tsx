"use client";

import { useState } from "react";
import type { ServicesContent } from "@/content/types";
import type { MediaItem } from "@/lib/admin/media-types";
import { saveServices } from "@/lib/admin/actions";
import {
  Field,
  ImageField,
  MediaProvider,
  PageHeading,
  Panel,
  Repeater,
  SaveBar,
  StringList,
  TextArea,
  useEditor,
} from "./ui";
import { PreviewPane } from "./preview-pane";

export function ServicesEditor({
  services,
  media,
}: {
  services: ServicesContent;
  media: MediaItem[];
}) {
  const [previewVersion, setPreviewVersion] = useState(0);
  const editor = useEditor<ServicesContent>(services, saveServices, {
    onSaved: () => setPreviewVersion((n) => n + 1),
  });
  const { value, setValue } = editor;

  return (
    <MediaProvider media={media}>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <div className="min-w-0">
          <PageHeading
            title="Services"
            lead="What the atelier offers, the materials it works in, and how a commission runs. All of this shows on the home page."
          />

          <div className="mt-6 space-y-5">
            <Panel
              title="Offerings"
              description="The service cards in the “What we make for you” grid."
            >
              <Repeater
                items={value.offerings}
                onChange={(offerings) => setValue({ ...value, offerings })}
                create={() => ({
                  title: "",
                  blurb: "",
                  points: [],
                  image: "",
                  cta: { label: "Get in touch", href: "/contact" },
                })}
                addLabel="Add offering"
                itemLabel={(offering) => offering.title || "New offering"}
                empty="No offerings yet."
                renderItem={(offering, update) => (
                  <div className="space-y-4">
                    <Field
                      label="Title"
                      value={offering.title}
                      onChange={(v) => update({ ...offering, title: v })}
                      placeholder="Artisan Wall Finishes"
                    />
                    <TextArea
                      label="Blurb"
                      value={offering.blurb}
                      onChange={(v) => update({ ...offering, blurb: v })}
                      rows={3}
                    />
                    <ImageField
                      label="Image"
                      value={offering.image}
                      onChange={(v) => update({ ...offering, image: v })}
                    />
                    <StringList
                      label="Highlight tags"
                      items={offering.points}
                      onChange={(points) => update({ ...offering, points })}
                      placeholder="Roman clay & limewash"
                      addLabel="Add tag"
                      empty="No tags yet."
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field
                        label="Button label"
                        value={offering.cta.label}
                        onChange={(v) =>
                          update({ ...offering, cta: { ...offering.cta, label: v } })
                        }
                        placeholder="Finish my walls"
                      />
                      <Field
                        label="Button link"
                        value={offering.cta.href}
                        onChange={(v) =>
                          update({ ...offering, cta: { ...offering.cta, href: v } })
                        }
                        placeholder="/contact"
                      />
                    </div>
                  </div>
                )}
              />
            </Panel>

            <Panel
              title="Finishes"
              description="The material swatches in the “Finishes we work in” row."
            >
              <Repeater
                items={value.finishes}
                onChange={(finishes) => setValue({ ...value, finishes })}
                create={() => ({ name: "", note: "", image: "" })}
                addLabel="Add finish"
                itemLabel={(finish) => finish.name || "New finish"}
                empty="No finishes yet."
                renderItem={(finish, update) => (
                  <div className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field
                        label="Name"
                        value={finish.name}
                        onChange={(v) => update({ ...finish, name: v })}
                        placeholder="Roman Clay"
                      />
                      <Field
                        label="Note"
                        value={finish.note}
                        onChange={(v) => update({ ...finish, note: v })}
                        placeholder="Earthy, troweled depth"
                      />
                    </div>
                    <ImageField
                      label="Swatch image"
                      value={finish.image}
                      onChange={(v) => update({ ...finish, image: v })}
                    />
                  </div>
                )}
              />
            </Panel>

            <Panel
              title="Process"
              description="The numbered steps in “From idea to finish”."
            >
              <Repeater
                items={value.processSteps}
                onChange={(processSteps) => setValue({ ...value, processSteps })}
                create={() => ({
                  step: String(value.processSteps.length + 1).padStart(2, "0"),
                  title: "",
                  body: "",
                })}
                addLabel="Add step"
                itemLabel={(step) => `${step.step} ${step.title}`.trim() || "New step"}
                empty="No process steps yet."
                renderItem={(step, update) => (
                  <div className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-[6rem_1fr]">
                      <Field
                        label="Number"
                        value={step.step}
                        onChange={(v) => update({ ...step, step: v })}
                        placeholder="01"
                      />
                      <Field
                        label="Title"
                        value={step.title}
                        onChange={(v) => update({ ...step, title: v })}
                        placeholder="Consultation"
                      />
                    </div>
                    <TextArea
                      label="Body"
                      value={step.body}
                      onChange={(v) => update({ ...step, body: v })}
                      rows={3}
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

        <div className="adm-card sticky top-4 hidden h-[calc(100vh-2rem)] overflow-hidden xl:flex xl:flex-col">
          <PreviewPane path="/#services" version={previewVersion} />
        </div>
      </div>
    </MediaProvider>
  );
}
