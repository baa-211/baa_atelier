import type { Metadata } from "next";
import { getCollection } from "@/content/store";
import { CollectionList } from "@/components/admin/collection-list";

export const metadata: Metadata = { title: "Collection" };

export default async function AdminCollectionPage() {
  const pieces = await getCollection();
  return (
    <div className="px-5 py-8 sm:px-8">
      <CollectionList pieces={pieces} />
    </div>
  );
}
