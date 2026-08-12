"use client";

import Image from "next/image";
import Link from "next/link";
import type { CollectionPiece } from "@/content/types";
import { saveCollection } from "@/lib/admin/actions";
import { PageHeading, SaveBar, move, useEditor } from "./ui";

export function CollectionList({ pieces }: { pieces: CollectionPiece[] }) {
  const editor = useEditor<CollectionPiece[]>(pieces, saveCollection);
  const { value: items, setValue } = editor;

  const remove = (slug: string, title: string) => {
    if (!window.confirm(`Delete “${title}”? This removes the piece from the collection.`)) {
      return;
    }
    setValue(items.filter((p) => p.slug !== slug));
  };

  return (
    <>
      <PageHeading
        title="Collection"
        lead="Pieces available to acquire. The order here is the order shown on the collection page."
        actions={
          <Link href="/admin/collection/new" className="adm-btn adm-btn-primary">
            + New piece
          </Link>
        }
      />

      <ul className="mt-6 space-y-2.5">
        {items.map((piece, index) => (
          <li key={piece.slug} className="adm-card flex items-center gap-4 p-3">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-paper-deep">
              {piece.cover && (
                <Image src={piece.cover} alt="" fill sizes="64px" className="object-cover" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <Link
                href={`/admin/collection/${piece.slug}`}
                className="font-display text-xl text-ink hover:text-sage-deep"
              >
                {piece.title}
              </Link>
              <p className="truncate text-sm text-ink-faint">
                {piece.category}
                {piece.designer ? ` · ${piece.designer}` : ""}
                {piece.price ? ` · ${piece.price}` : ""}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                className="adm-icon-btn"
                aria-label={`Move ${piece.title} up`}
                disabled={index === 0}
                onClick={() => setValue(move(items, index, index - 1))}
              >
                ↑
              </button>
              <button
                type="button"
                className="adm-icon-btn"
                aria-label={`Move ${piece.title} down`}
                disabled={index === items.length - 1}
                onClick={() => setValue(move(items, index, index + 1))}
              >
                ↓
              </button>
              <Link
                href={`/admin/collection/${piece.slug}`}
                className="adm-btn adm-btn-ghost"
              >
                Edit
              </Link>
              <button
                type="button"
                className="adm-btn adm-btn-danger"
                onClick={() => remove(piece.slug, piece.title)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      {items.length === 0 && (
        <p className="mt-6 rounded-lg border border-dashed border-ink/20 px-4 py-10 text-center text-ink-faint">
          No pieces yet. Add the first one.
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
