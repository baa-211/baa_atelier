import type { Metadata } from "next";
import { getCollection } from "@/content/store";
import { listMedia } from "@/lib/admin/media";
import { PieceEditor } from "@/components/admin/piece-editor";

export const metadata: Metadata = { title: "New piece" };

export default async function NewPiecePage() {
  const [pieces, media] = await Promise.all([getCollection(), listMedia()]);
  return (
    <div className="px-5 py-8 sm:px-8">
      <PieceEditor
        pieces={pieces}
        slug={null}
        media={media.flatMap((group) => group.items)}
      />
    </div>
  );
}
