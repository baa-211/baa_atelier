"use client";

import type { SiteContent } from "@/content/types";
import { saveSite } from "@/lib/admin/actions";
import {
  Field,
  PageHeading,
  Panel,
  Repeater,
  SaveBar,
  StringList,
  TextArea,
  useEditor,
} from "./ui";

export function SiteEditor({ site }: { site: SiteContent }) {
  const editor = useEditor<SiteContent>(site, saveSite);
  const { value, setValue } = editor;

  const set = <K extends keyof SiteContent>(key: K, next: SiteContent[K]) =>
    setValue({ ...value, [key]: next });

  return (
    <>
      <PageHeading
        title="Studio details"
        lead="Your name, contact details, and the menu. These appear in the header, the footer, the contact page, and the FAQ."
      />

      <div className="mt-6 space-y-5">
        <Panel title="Identity">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Studio name"
              value={value.name}
              onChange={(v) => set("name", v)}
            />
            <Field label="Owner" value={value.owner} onChange={(v) => set("owner", v)} />
          </div>
          <Field
            label="Tagline"
            value={value.tagline}
            onChange={(v) => set("tagline", v)}
            placeholder="Movement & Texture"
          />
          <TextArea
            label="Introduction"
            value={value.intro}
            onChange={(v) => set("intro", v)}
            rows={4}
            hint="Used as the hero's screen-reader summary and as general studio copy."
          />
        </Panel>

        <Panel title="Contact">
          <Field
            label="Email"
            value={value.email}
            onChange={(v) => set("email", v)}
            hint="Inquiries from the contact form are delivered here."
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Phone" value={value.phone} onChange={(v) => set("phone", v)} />
            <Field
              label="Phone link"
              value={value.phoneHref}
              onChange={(v) => set("phoneHref", v)}
              placeholder="tel:+13234973794"
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Instagram handle"
              value={value.instagram}
              onChange={(v) => set("instagram", v)}
              placeholder="@atelier.baa"
            />
            <Field
              label="Instagram URL"
              value={value.instagramUrl}
              onChange={(v) => set("instagramUrl", v)}
            />
          </div>
          <StringList
            label="Studio locations"
            items={value.locations}
            onChange={(v) => set("locations", v)}
            placeholder="Los Angeles"
            addLabel="Add location"
            empty="No locations yet."
          />
        </Panel>

        <Panel
          title="Menu"
          description="The links in the header and the footer's Explore column, in order."
        >
          <Repeater
            items={value.nav}
            onChange={(v) => set("nav", v)}
            create={() => ({ label: "", href: "/" })}
            addLabel="Add menu item"
            itemLabel={(item) => item.label || "New item"}
            empty="No menu items yet."
            renderItem={(item, update) => (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Label"
                  value={item.label}
                  onChange={(v) => update({ ...item, label: v })}
                  placeholder="Projects"
                />
                <Field
                  label="Link"
                  value={item.href}
                  onChange={(v) => update({ ...item, href: v })}
                  placeholder="/projects"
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
    </>
  );
}
