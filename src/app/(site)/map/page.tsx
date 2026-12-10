import Link from "next/link";
import { MapExplorer } from "@/components/map/map-explorer";
import { PageHeader } from "@/components/ui/page-header";
import { getDestinations } from "@/lib/data";
import { toMapPlaces } from "@/lib/map";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Map of Malolos",
  description: "Interactive map of heritage sites and places to visit in Malolos City, Bulacan.",
  path: "/map",
});

export default async function MapPage() {
  const destinations = await getDestinations();
  const places = toMapPlaces(destinations);
  const unmapped = destinations.filter((d) => d.latitude === null || d.longitude === null);

  return (
    <>
      <PageHeader
        eyebrow="Interactive map"
        title="Find Your Way Around Malolos"
        description="Every pin uses verified coordinates. Tap a pin or a place in the list for details."
        crumbs={[{ label: "Map" }]}
      />
      <div className="container-page py-10 lg:py-14">
        <MapExplorer places={places} />
        {unmapped.length > 0 ? (
          <p className="mt-6 text-sm text-muted">
            Not on the map yet (location still being verified):{" "}
            {unmapped.map((d, i) => (
              <span key={d.id}>
                {i > 0 ? ", " : null}
                <Link href={`/explore/${d.slug}`} className="text-teal underline underline-offset-4">
                  {d.name}
                </Link>
              </span>
            ))}
            .
          </p>
        ) : null}
      </div>
    </>
  );
}
