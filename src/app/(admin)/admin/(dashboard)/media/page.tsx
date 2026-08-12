import type { Metadata } from "next";
import { listMedia } from "@/lib/admin/media";
import { buildImageUsage } from "@/lib/admin/usage";
import { MediaLibrary } from "@/components/admin/media-library";

export const metadata: Metadata = { title: "Media" };

export default async function AdminMediaPage() {
  const [folders, usage] = await Promise.all([listMedia(), buildImageUsage()]);
  return (
    <div className="px-5 py-8 sm:px-8">
      <MediaLibrary folders={folders} usage={Object.fromEntries(usage)} />
    </div>
  );
}
