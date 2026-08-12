"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useTransition } from "react";
import { removeImage, uploadImage } from "@/lib/admin/actions";
import { formatBytes, type MediaFolder } from "@/lib/admin/media-types";
import { PageHeading, Panel } from "./ui";

export function MediaLibrary({
  folders,
  usage,
}: {
  folders: MediaFolder[];
  /** Image path → the content entries pointing at it. */
  usage: Record<string, string[]>;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, startTransition] = useTransition();

  const fileRef = useRef<HTMLInputElement>(null);
  const [folder, setFolder] = useState("");
  const [newFolder, setNewFolder] = useState("");

  const folderNames = useMemo(
    () => folders.map((f) => f.folder).filter(Boolean),
    [folders],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return folders;
    return folders
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => item.src.toLowerCase().includes(needle)),
      }))
      .filter((group) => group.items.length > 0);
  }, [folders, query]);

  const totalCount = folders.reduce((sum, group) => sum + group.items.length, 0);

  const onUpload = () => {
    const file = fileRef.current?.files?.[0];
    const destination = newFolder.trim() || folder;

    if (!file) return setStatus({ ok: false, message: "Choose an image to upload." });
    if (!destination) {
      return setStatus({ ok: false, message: "Choose or name a destination folder." });
    }

    const data = new FormData();
    data.set("file", file);
    data.set("folder", destination);

    startTransition(async () => {
      const result = await uploadImage(null, data);
      setStatus(result);
      if (result.ok) {
        if (fileRef.current) fileRef.current.value = "";
        setNewFolder("");
        router.refresh();
      }
    });
  };

  const onDelete = (src: string) => {
    const used = usage[src];
    const warning = used?.length
      ? `“${src}” is still used by:\n\n${used.join("\n")}\n\nDelete it anyway? Those pages will show a broken image.`
      : `Delete “${src}”? This cannot be undone.`;
    if (!window.confirm(warning)) return;

    startTransition(async () => {
      const result = await removeImage(src);
      setStatus(result);
      if (result.ok) router.refresh();
    });
  };

  return (
    <>
      <PageHeading
        title="Media"
        lead={`${totalCount} images in the site's public folder. Upload new imagery here, then pick it in any editor.`}
      />

      <div className="mt-6 space-y-5">
        <Panel
          title="Upload"
          description="Optimise images before uploading: aim for web-sized JPGs under about 500 KB."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="adm-label">Existing folder</label>
              <select
                className="adm-select"
                value={folder}
                onChange={(event) => setFolder(event.target.value)}
                disabled={newFolder.trim().length > 0}
              >
                <option value="">Choose a folder…</option>
                {folderNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="adm-label">…or a new folder</label>
              <input
                className="adm-input"
                value={newFolder}
                onChange={(event) => setNewFolder(event.target.value)}
                placeholder="projects/residential/new-project"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input ref={fileRef} type="file" accept="image/*" className="text-sm" />
            <button
              type="button"
              className="adm-btn adm-btn-primary"
              disabled={busy}
              onClick={onUpload}
            >
              {busy ? "Working…" : "Upload image"}
            </button>
          </div>

          {status && (
            <p
              role="status"
              className={`text-sm ${status.ok ? "text-sage-deep" : "text-[#8f3121]"}`}
            >
              {status.message}
            </p>
          )}
        </Panel>

        <div>
          <input
            className="adm-input"
            placeholder="Filter by path…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        {filtered.map((group) => (
          <section key={group.folder || "root"}>
            <h2 className="mb-3 text-xs uppercase tracking-[0.16em] text-ink-faint">
              /{group.folder} · {group.items.length}
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {group.items.map((item) => {
                const used = usage[item.src] ?? [];
                return (
                  <figure key={item.src} className="adm-card overflow-hidden">
                    <div className="relative aspect-square bg-paper-deep">
                      <Image
                        src={item.src}
                        alt={item.name}
                        fill
                        sizes="20vw"
                        className="object-cover"
                      />
                    </div>
                    <figcaption className="space-y-1.5 p-2.5">
                      <p className="truncate text-xs text-ink" title={item.src}>
                        {item.name}
                      </p>
                      <p className="text-[0.68rem] text-ink-faint">
                        {formatBytes(item.bytes)} ·{" "}
                        {used.length ? `used ${used.length}×` : "unused"}
                      </p>
                      {used.length > 0 && (
                        <p
                          className="truncate text-[0.68rem] text-sage-deep"
                          title={used.join(", ")}
                        >
                          {used.join(", ")}
                        </p>
                      )}
                      <button
                        type="button"
                        className="adm-btn adm-btn-danger w-full"
                        disabled={busy}
                        onClick={() => onDelete(item.src)}
                      >
                        Delete
                      </button>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </section>
        ))}

        {filtered.length === 0 && (
          <p className="rounded-lg border border-dashed border-ink/20 px-4 py-10 text-center text-ink-faint">
            No images match that filter.
          </p>
        )}
      </div>
    </>
  );
}
