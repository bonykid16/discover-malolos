import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Globe, MapPin, Phone, Share2, Tag } from "lucide-react";
import { DetailSkeleton, InfoPanel, InfoRow, LocationMap, Prose } from "@/components/ui/detail";
import { PageHeader } from "@/components/ui/page-header";
import { Photo } from "@/components/ui/photo";
import { getBusinessBySlug, getBusinesses, toStaticParams } from "@/lib/data";
import { notFoundMetadata, pageMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  return toStaticParams(await getBusinesses());
}

export async function generateMetadata({ params }: PageProps<"/businesses/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const b = await getBusinessBySlug(slug);
  if (!b) return notFoundMetadata;
  return pageMetadata({ title: b.name, description: b.summary, path: `/businesses/${b.slug}`, image: b.image });
}

/**
 * Params are read inside Suspense so every link to this route shares one
 * prefetched shell (instant navigation); the detail streams in after.
 */
export default function BusinessPage({ params }: PageProps<"/businesses/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <BusinessContent params={params} />
    </Suspense>
  );
}

async function BusinessContent({ params }: { params: PageProps<"/businesses/[slug]">["params"] }) {
  const { slug } = await params;
  const business = await getBusinessBySlug(slug);
  if (!business) notFound();
  const { latitude, longitude } = business;

  return (
    <>
      <PageHeader
        eyebrow={business.category.name}
        title={business.name}
        description={business.summary}
        image={business.image}
        crumbs={[{ label: "Directory", href: "/businesses" }, { label: business.name }]}
      />

      <div className="container-page grid gap-12 py-14 lg:grid-cols-[1fr_22rem] lg:py-20">
        <div>
          {business.description.length > 0 ? <Prose paragraphs={business.description} /> : null}
          {business.photos.length > 0 ? (
            <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {business.photos.map((p) => (
                <li key={p.src}>
                  <Photo photo={p} ratio="1/1" sizes="(min-width: 640px) 20vw, 50vw" className="rounded-xl" />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="space-y-6">
          <InfoPanel title="Business details">
            <InfoRow icon={MapPin} label="Address">
              {business.address}
            </InfoRow>
            <InfoRow icon={Tag} label="Category">
              {business.category.name}
            </InfoRow>
            {business.phone ? (
              <InfoRow icon={Phone} label="Phone">
                <a href={`tel:${business.phone.replace(/\s+/g, "")}`} className="text-teal underline underline-offset-4">
                  {business.phone}
                </a>
              </InfoRow>
            ) : null}
            {business.website ? (
              <InfoRow icon={Globe} label="Website">
                <a href={business.website} target="_blank" rel="noopener noreferrer" className="text-teal underline underline-offset-4">
                  {business.website.replace(/^https?:\/\//, "")}
                </a>
              </InfoRow>
            ) : null}
            {business.socials.length > 0 ? (
              <InfoRow icon={Share2} label="Social">
                {business.socials.map((s, i) => (
                  <span key={s.url}>
                    {i > 0 ? " · " : null}
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-teal underline underline-offset-4">
                      {s.label}
                    </a>
                  </span>
                ))}
              </InfoRow>
            ) : null}
          </InfoPanel>
          {latitude !== null && longitude !== null ? (
            <LocationMap name={business.name} href={`/businesses/${business.slug}`} category={business.category.name} latitude={latitude} longitude={longitude} />
          ) : null}
        </div>
      </div>
    </>
  );
}
