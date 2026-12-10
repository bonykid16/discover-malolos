import { BusinessDirectory } from "@/components/directory/business-directory";
import { PageHeader } from "@/components/ui/page-header";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import { photos } from "@/data/photos";
import { getBusinesses } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Food & Dining",
  description: "Kakanin, home-style Bulakeño cooking and places to eat in Malolos City.",
  path: "/food",
  image: photos.kakanin,
});

export default async function FoodPage() {
  const restaurants = await getBusinesses("food-dining");

  return (
    <>
      <PageHeader
        eyebrow="Food & Dining"
        title="A Taste of Bulacan"
        description="From market kakanin to family kitchens, eating well is part of every visit to Malolos."
        image={photos.kakanin}
        crumbs={[{ label: "Food & Dining" }]}
      />

      <section aria-labelledby="kakanin-title" className="container-page grid items-center gap-10 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
        <div>
          <SectionHeading
            id="kakanin-title"
            eyebrow="Local flavors"
            title="Kakanin and Bulakeño Cooking"
            description="Bulacan has a long tradition of kakanin — rice cakes such as suman, puto and kutsinta — sold in public markets and pasalubong shops across the province. They are a good place to start."
          />
        </div>
        <Photo photo={photos.kakanin} ratio="4/3" sizes="(min-width: 1024px) 45vw, 100vw" showCredit className="rounded-2xl shadow-card" />
      </section>

      <section aria-labelledby="where-title" className="border-t border-line bg-white py-16 lg:py-24">
        <div className="container-page">
          <SectionHeading id="where-title" eyebrow="Where to eat" title="Restaurants & Cafés" />
          <div className="mt-10">
            <BusinessDirectory businesses={restaurants} showCategories={false} emptyTitle="Restaurant listings are coming soon" />
          </div>
        </div>
      </section>
    </>
  );
}
