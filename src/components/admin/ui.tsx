"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useId,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import type { MediaItem } from "@/lib/admin/media-types";
import { uploadImage, type ActionResult } from "@/lib/admin/actions";

/* ------------------------------------------------------------------ *
   Media context
   The image picker is used deep inside repeaters, so the library travels
   by context rather than being threaded through every level of props.
 * ------------------------------------------------------------------ */

const MediaContext = createContext<MediaItem[]>([]);

export function MediaProvider({
  media,
  children,
}: {
  media: MediaItem[];
  children: ReactNode;
}) {
  return <MediaContext.Provider value={media}>{children}</MediaContext.Provider>;
}

export const useMedia = () => useContext(MediaContext);

/* ------------------------------------------------------------------ *
   Editor state
 * ------------------------------------------------------------------ */

/**
 * Holds a working copy of one content file, tracks whether it differs from
 * what is on disk, and hands the whole value to a save action.
 */
export function useEditor<T>(
  initial: T,
  save: (value: T) => Promise<ActionResult>,
  options: {
    /** Start in a saveable state, e.g. a brand new item nobody has typed into yet. */
    initiallyDirty?: boolean;
    onSaved?: (value: T) => void;
  } = {},
) {
  const { initiallyDirty = false, onSaved } = options;
  const [value, setValue] = useState<T>(initial);
  const [saved, setSaved] = useState<string | null>(() =>
    initiallyDirty ? null : JSON.stringify(initial),
  );
  const [status, setStatus] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const dirty = saved === null || JSON.stringify(value) !== saved;

  // Guard against losing edits on an accidental tab close or back button.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const onSave = useCallback(() => {
    const snapshot = JSON.stringify(value);
    startTransition(async () => {
      const result = await save(value);
      setStatus(result);
      if (result.ok) {
        setSaved(snapshot);
        router.refresh();
        onSaved?.(value);
      }
    });
  }, [value, save, router, onSaved]);

  const revert = useCallback(() => {
    if (saved === null) return;
    setValue(JSON.parse(saved) as T);
    setStatus(null);
  }, [saved]);

  return { value, setValue, dirty, pending, status, onSave, revert };
}

/* ------------------------------------------------------------------ *
   Layout
 * ------------------------------------------------------------------ */

export function PageHeading({
  title,
  lead,
  actions,
}: {
  title: string;
  lead?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 pb-6">
      <div>
        <h1 className="font-display text-3xl text-ink sm:text-4xl">{title}</h1>
        {lead && <p className="mt-2 max-w-2xl text-ink-soft">{lead}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="adm-card p-5 sm:p-6">
      <h2 className="adm-panel-title">{title}</h2>
      {description && <p className="mt-1.5 text-sm text-ink-soft">{description}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ *
   Fields
 * ------------------------------------------------------------------ */

export function Field({
  label,
  value,
  onChange,
  placeholder,
  hint,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  type?: string;
}) {
  const id = useId();
  return (
    <div>
      <label className="adm-label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        className="adm-input"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {hint && <p className="adm-hint">{hint}</p>}
    </div>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 4,
  hint,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  hint?: string;
  placeholder?: string;
}) {
  const id = useId();
  return (
    <div>
      <label className="adm-label" htmlFor={id}>
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        className="adm-textarea"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {hint && <p className="adm-hint">{hint}</p>}
    </div>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  hint?: string;
}) {
  const id = useId();
  return (
    <div>
      <label className="adm-label" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        className="adm-select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && <p className="adm-hint">{hint}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ *
   Repeaters
 * ------------------------------------------------------------------ */

/** Reorder helper shared by every repeating list. */
export function move<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length) return items;
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function Repeater<T>({
  label,
  items,
  onChange,
  create,
  renderItem,
  addLabel = "Add",
  itemLabel,
  empty,
}: {
  label?: string;
  items: T[];
  onChange: (items: T[]) => void;
  create: () => T;
  renderItem: (item: T, update: (item: T) => void, index: number) => ReactNode;
  addLabel?: string;
  itemLabel?: (item: T, index: number) => string;
  empty?: string;
}) {
  const update = (index: number, item: T) =>
    onChange(items.map((existing, i) => (i === index ? item : existing)));

  return (
    <div>
      {label && <span className="adm-label">{label}</span>}

      {items.length === 0 && empty && (
        <p className="rounded-lg border border-dashed border-ink/20 px-4 py-6 text-center text-sm text-ink-faint">
          {empty}
        </p>
      )}

      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={index}
            className="rounded-lg border border-ink/10 bg-paper/60 p-3.5"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="text-xs uppercase tracking-[0.14em] text-ink-faint">
                {itemLabel ? itemLabel(item, index) : `${index + 1}`}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  className="adm-icon-btn"
                  aria-label="Move up"
                  disabled={index === 0}
                  onClick={() => onChange(move(items, index, index - 1))}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="adm-icon-btn"
                  aria-label="Move down"
                  disabled={index === items.length - 1}
                  onClick={() => onChange(move(items, index, index + 1))}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="adm-icon-btn"
                  aria-label="Remove"
                  onClick={() => onChange(items.filter((_, i) => i !== index))}
                >
                  ✕
                </button>
              </div>
            </div>
            {renderItem(item, (next) => update(index, next), index)}
          </div>
        ))}
      </div>

      <button
        type="button"
        className="adm-btn adm-btn-ghost mt-3"
        onClick={() => onChange([...items, create()])}
      >
        + {addLabel}
      </button>
    </div>
  );
}

/** A repeater for a plain list of strings (bullet points, locations, …). */
export function StringList({
  label,
  items,
  onChange,
  placeholder,
  addLabel = "Add line",
  empty,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  addLabel?: string;
  empty?: string;
}) {
  return (
    <div>
      <span className="adm-label">{label}</span>

      {items.length === 0 && empty && (
        <p className="mb-3 rounded-lg border border-dashed border-ink/20 px-4 py-5 text-center text-sm text-ink-faint">
          {empty}
        </p>
      )}

      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              className="adm-input"
              value={item}
              placeholder={placeholder}
              onChange={(event) =>
                onChange(items.map((v, i) => (i === index ? event.target.value : v)))
              }
            />
            <button
              type="button"
              className="adm-icon-btn"
              aria-label="Move up"
              disabled={index === 0}
              onClick={() => onChange(move(items, index, index - 1))}
            >
              ↑
            </button>
            <button
              type="button"
              className="adm-icon-btn"
              aria-label="Move down"
              disabled={index === items.length - 1}
              onClick={() => onChange(move(items, index, index + 1))}
            >
              ↓
            </button>
            <button
              type="button"
              className="adm-icon-btn"
              aria-label="Remove"
              onClick={() => onChange(items.filter((_, i) => i !== index))}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        className="adm-btn adm-btn-ghost mt-3"
        onClick={() => onChange([...items, ""])}
      >
        + {addLabel}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ *
   Image field + picker
 * ------------------------------------------------------------------ */

export function ImageField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
}) {
  const [picking, setPicking] = useState(false);

  return (
    <div>
      <span className="adm-label">{label}</span>
      <div className="flex items-start gap-3">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-ink/10 bg-paper-deep">
          {value ? (
            <Image src={value} alt="" fill sizes="80px" className="object-cover" />
          ) : (
            <span className="flex h-full items-center justify-center text-[0.6rem] uppercase tracking-[0.12em] text-ink-faint">
              None
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <input
            className="adm-input"
            value={value}
            placeholder="/projects/…"
            onChange={(event) => onChange(event.target.value)}
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              className="adm-btn adm-btn-ghost"
              onClick={() => setPicking(true)}
            >
              Choose image
            </button>
            {value && (
              <button
                type="button"
                className="adm-btn adm-btn-ghost"
                onClick={() => onChange("")}
              >
                Clear
              </button>
            )}
          </div>
          {hint && <p className="adm-hint">{hint}</p>}
        </div>
      </div>

      {picking && (
        <ImagePicker
          onClose={() => setPicking(false)}
          onSelect={(src) => {
            onChange(src);
            setPicking(false);
          }}
        />
      )}
    </div>
  );
}

function ImagePicker({
  onClose,
  onSelect,
}: {
  onClose: () => void;
  onSelect: (src: string) => void;
}) {
  const media = useMedia();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [uploading, startUpload] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [folder, setFolder] = useState<string>("");

  const folders = useMemo(
    () => [...new Set(media.map((m) => m.folder).filter(Boolean))].sort(),
    [media],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return media;
    return media.filter((m) => m.src.toLowerCase().includes(needle));
  }, [media, query]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const onUpload = () => {
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setError("Choose a file to upload.");
      return;
    }
    const destination = folder || folders[0];
    if (!destination) {
      setError("Choose a destination folder.");
      return;
    }

    const data = new FormData();
    data.set("file", file);
    data.set("folder", destination);

    startUpload(async () => {
      const result = await uploadImage(null, data);
      if (result.ok && result.src) {
        router.refresh();
        onSelect(result.src);
      } else {
        setError(result.message);
      }
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Choose an image"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-paper"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-ink/10 px-5 py-4">
          <h2 className="adm-panel-title">Media library</h2>
          <button type="button" className="adm-icon-btn" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="border-b border-ink/10 px-5 py-4">
          <input
            className="adm-input"
            placeholder="Filter by path…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          <div className="mt-3 flex flex-wrap items-end gap-2">
            <div className="min-w-0 flex-1">
              <label className="adm-label">Upload into</label>
              <select
                className="adm-select"
                value={folder}
                onChange={(event) => setFolder(event.target.value)}
              >
                <option value="">Choose a folder…</option>
                {folders.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="text-sm" />
            <button
              type="button"
              className="adm-btn adm-btn-primary"
              disabled={uploading}
              onClick={onUpload}
            >
              {uploading ? "Uploading…" : "Upload"}
            </button>
          </div>

          {error && (
            <p role="alert" className="mt-2 text-sm text-[#8f3121]">
              {error}
            </p>
          )}
        </div>

        <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-5 sm:grid-cols-4 lg:grid-cols-5">
          {filtered.map((item) => (
            <button
              key={item.src}
              type="button"
              className="group text-left"
              onClick={() => onSelect(item.src)}
            >
              <div className="relative aspect-square overflow-hidden rounded-lg border border-ink/10 bg-paper-deep">
                <Image
                  src={item.src}
                  alt={item.name}
                  fill
                  sizes="20vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <span className="mt-1.5 block truncate text-[0.7rem] text-ink-faint">
                {item.src}
              </span>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="col-span-full py-10 text-center text-sm text-ink-faint">
              No images match that filter.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
   Save bar
 * ------------------------------------------------------------------ */

export function SaveBar({
  dirty,
  pending,
  status,
  onSave,
  onRevert,
  extra,
}: {
  dirty: boolean;
  pending: boolean;
  status: ActionResult | null;
  onSave: () => void;
  onRevert: () => void;
  extra?: ReactNode;
}) {
  return (
    <div className="sticky bottom-0 z-30 -mx-5 mt-8 border-t border-ink/10 bg-paper/95 px-5 py-3.5 backdrop-blur sm:-mx-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 text-sm">
          {status && (
            <span className={status.ok ? "text-sage-deep" : "text-[#8f3121]"}>
              {status.message}
            </span>
          )}
          {!status && dirty && (
            <span className="text-ink-faint">Unsaved changes.</span>
          )}
          {!status && !dirty && (
            <span className="text-ink-faint">Everything is saved.</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {extra}
          <button
            type="button"
            className="adm-btn adm-btn-ghost"
            disabled={!dirty || pending}
            onClick={onRevert}
          >
            Discard
          </button>
          <button
            type="button"
            className="adm-btn adm-btn-primary"
            disabled={!dirty || pending}
            onClick={onSave}
          >
            {pending ? "Saving…" : "Save & publish"}
          </button>
        </div>
      </div>
    </div>
  );
}
