import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Info, Landmark, MapPin, Tag } from "lucide-react";
import { DestinationCard } from "@/components/cards/destination-card";
import { DetailSkeleton, InfoPanel, InfoRow, LocationMap, Prose } from "@/components/ui/detail";
import { PageHeader } from "@/components/ui/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { CasaRealView } from "@/components/world/casa-real-view";
import { getDestinationBySlug, getDestinations, toStaticParams } from "@/lib/data";
import { notFoundMetadata, pageMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  return toStaticParams(await getDestinations());
}

export async function generateMetadata({ params }: PageProps<"/explore/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const d = await getDestinationBySlug(slug);
  if (!d) return notFoundMetadata;
  return pageMetadata({ title: d.name, description: d.summary, path: `/explore/${d.slug}`, image: d.image });
}

/**
 * Params are read inside Suspense so every link to this route shares one
 * prefetched shell (instant navigation); the detail streams in after.
 */
export default function DestinationPage({ params }: PageProps<"/explore/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <DestinationContent params={params} />
    </Suspense>
  );
}

async function DestinationContent({ params }: { params: PageProps<"/explore/[slug]">["params"] }) {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);
  if (!destination) notFound();

  const related = (await getDestinations(destination.category.slug)).filter((d) => d.id !== destination.id).slice(0, 3);
  const { latitude, longitude, marker } = destination;

  return (
    <>
      <PageHeader
        eyebrow={destination.category.name}
        title={destination.name}
        description={destination.summary}
        image={destination.image}
        crumbs={[{ label: "Explore", href: "/explore" }, { label: destination.name }]}
      />

      {slug === "casa-real-shrine" ? <CasaRealView /> : null}

      <div className="container-page grid gap-12 py-14 lg:grid-cols-[1fr_22rem] lg:py-20">
        <div>
          <Prose paragraphs={destination.description} />
          {marker ? (
            <figure className="mt-10 max-w-[68ch] rounded-2xl bg-sand/60 p-6 sm:p-8">
              <h2 className="text-2xl leading-tight text-teal">What the marker says</h2>
              <blockquote lang={marker.lang} className="mt-4 leading-relaxed text-charcoal">
                <p className="font-semibold">{marker.title}</p>
                <p className="mt-2">{marker.text}</p>
              </blockquote>
              <figcaption className="mt-4 text-sm text-muted">
                Historical marker installed by the {marker.installedBy}, {marker.installedOn}.
              </figcaption>
            </figure>
          ) : null}
        </div>
        <div className="space-y-6">
          <InfoPanel>
            <InfoRow icon={MapPin} label="Address">
              {destination.address}
            </InfoRow>
            <InfoRow icon={Tag} label="Category">
              {destination.category.name}
            </InfoRow>
            {destination.heritageStatus ? (
              <InfoRow icon={Landmark} label="Heritage status">
                {destination.heritageStatus}
              </InfoRow>
            ) : null}
            <InfoRow icon={Info} label="Hours & fees">
              {destination.visitorInfo ?? "Not yet verified. Please check locally before visiting."}
            </InfoRow>
          </InfoPanel>
          {latitude !== null && longitude !== null ? (
            <LocationMap name={destination.name} href={`/explore/${destination.slug}`} category={destination.category.name} latitude={latitude} longitude={longitude} />
          ) : (
            <p className="rounded-2xl border border-dashed border-line p-5 text-sm text-muted">The exact location is still being verified, so this place is not on the map yet.</p>
          )}
        </div>
      </div>

      {related.length > 0 ? (
        <section aria-labelledby="related-title" className="bg-sand/60 py-16 lg:py-20">
          <div className="container-page">
            <SectionHeading id="related-title" eyebrow="Nearby & related" title={`More ${destination.category.name}`} />
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((d) => (
                <li key={d.id}>
                  <DestinationCard destination={d} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
