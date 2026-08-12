import type { Metadata } from "next";
import { getSite } from "@/content/store";
import { SiteEditor } from "@/components/admin/site-editor";

export const metadata: Metadata = { title: "Studio details" };

export default async function AdminSitePage() {
  const site = await getSite();
  return (
    <div className="px-5 py-8 sm:px-8">
      <SiteEditor site={site} />
    </div>
  );
}
