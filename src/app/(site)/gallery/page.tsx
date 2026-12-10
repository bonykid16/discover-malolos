import Link from "next/link";
import { Images } from "lucide-react";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getGallery } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Photo Gallery",
  description: "Photographs of Malolos City — heritage churches, festivals, parks and food. Every photo credited to its author.",
  path: "/gallery",
});

export default async function GalleryPage() {
  const items = await getGallery();
  return (
    <>
      <PageHeader
        eyebrow="Photo Gallery"
        title="Malolos Through the Lens"
        description="Stone churches, street festivals and everyday corners of the city."
        crumbs={[{ label: "Gallery" }]}
      />
      <div className="container-page py-14 lg:py-20">
        {items.length > 0 ? (
          <GalleryGrid items={items} />
        ) : (
          <EmptyState icon={Images} title="No photos published yet">
            Photos will appear here once they are published.
          </EmptyState>
        )}
        <p className="mt-10 text-sm text-muted">
          Photos are used under their stated licenses. See{" "}
          <Link href="/photo-credits" className="text-teal underline underline-offset-4">
            photo credits
          </Link>{" "}
          for authors and sources.
        </p>
      </div>
    </>
  );
}
