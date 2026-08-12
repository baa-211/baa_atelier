import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCollection, getPiece } from "@/content/store";
import { listMedia } from "@/lib/admin/media";
import { PieceEditor } from "@/components/admin/piece-editor";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const piece = await getPiece(slug);
  return { title: piece ? `Edit ${piece.title}` : "Piece" };
}

export default async function EditPiecePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [pieces, media] = await Promise.all([getCollection(), listMedia()]);
  if (!pieces.some((p) => p.slug === slug)) notFound();

  return (
    <div className="px-5 py-8 sm:px-8">
      <PieceEditor
        pieces={pieces}
        slug={slug}
        media={media.flatMap((group) => group.items)}
      />
    </div>
  );
}
