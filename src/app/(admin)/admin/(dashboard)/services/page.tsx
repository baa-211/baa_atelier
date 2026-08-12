import type { Metadata } from "next";
import { getServices } from "@/content/store";
import { listMedia } from "@/lib/admin/media";
import { ServicesEditor } from "@/components/admin/services-editor";

export const metadata: Metadata = { title: "Services" };

export default async function AdminServicesPage() {
  const [services, media] = await Promise.all([getServices(), listMedia()]);
  return (
    <div className="px-5 py-8 sm:px-8">
      <ServicesEditor
        services={services}
        media={media.flatMap((group) => group.items)}
      />
    </div>
  );
}
