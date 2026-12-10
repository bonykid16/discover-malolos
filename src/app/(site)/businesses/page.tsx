import { BusinessDirectory } from "@/components/directory/business-directory";
import { PageHeader } from "@/components/ui/page-header";
import { getBusinesses } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Local Business Directory",
  description: "Restaurants, cafés, shops and services in Malolos City, Bulacan.",
  path: "/businesses",
});

export default async function BusinessesPage() {
  const businesses = await getBusinesses();
  return (
    <>
      <PageHeader
        eyebrow="Directory"
        title="Local Business Directory"
        description="Restaurants, cafés, shops and services run by the people of Malolos."
        crumbs={[{ label: "Directory" }]}
      />
      <div className="container-page py-14 lg:py-20">
        <BusinessDirectory businesses={businesses} />
      </div>
    </>
  );
}
