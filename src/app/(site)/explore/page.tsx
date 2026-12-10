import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { DestinationCard } from "@/components/cards/destination-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { photos } from "@/data/photos";
import { getDestinationCategories, getDestinations } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Explore Malolos",
  description: "Historic churches, museums, parks and landmarks across Malolos City, Bulacan.",
  path: "/explore",
  image: photos["heritage-house"],
});

export default async function ExplorePage() {
  const [destinations, categories] = await Promise.all([getDestinations(), getDestinationCategories()]);

  return (
    <>
      <PageHeader
        eyebrow="Explore Malolos"
        title="Places to Discover"
        description="Landmarks of the First Republic, quiet parks and the streets of the old town — start here to plan your visit."
        image={photos["heritage-house"]}
        crumbs={[{ label: "Explore" }]}
      />

      <div className="container-page py-14 lg:py-20">
        {categories.length > 1 ? (
          <nav aria-label="Jump to category" className="mb-12 flex flex-wrap gap-2">
            {categories.map((c) => (
              <a
                key={c.slug}
                href={`#${c.slug}`}
                className="inline-flex min-h-10 items-center rounded-full border border-line bg-white px-4 text-sm font-medium text-teal hover:border-teal"
              >
                {c.name}
              </a>
            ))}
            <Link
              href="/map"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-teal px-4 text-sm font-medium text-white hover:bg-teal-soft"
            >
              View on map <ArrowRight aria-hidden className="size-4" />
            </Link>
          </nav>
        ) : null}

        {destinations.length === 0 ? (
          <EmptyState icon={Compass} title="No destinations published yet">
            Destinations will appear here once they are published.
          </EmptyState>
        ) : (
          <div className="space-y-16">
            {categories.map((c) => {
              const items = destinations.filter((d) => d.category.slug === c.slug);
              return (
                <section key={c.slug} id={c.slug} aria-labelledby={`${c.slug}-title`} className="scroll-mt-28">
                  <h2 id={`${c.slug}-title`} className="text-3xl text-teal">
                    {c.name}
                  </h2>
                  <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((d) => (
                      <li key={d.id}>
                        <DestinationCard destination={d} />
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        )}

        <div className="mt-20 flex flex-col items-start gap-4 rounded-2xl bg-sand/70 p-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl text-teal">Know a place we should feature?</h2>
            <p className="mt-1 text-sm text-muted">Suggestions are reviewed before they are published.</p>
          </div>
          <ButtonLink href="/contact" variant="teal">
            Suggest a place
          </ButtonLink>
        </div>
      </div>
    </>
  );
}
