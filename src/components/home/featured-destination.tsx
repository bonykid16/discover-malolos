import { ArrowRight, MapPin } from "lucide-react";
import { HeritageSkyline } from "@/components/site/heritage-skyline";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Destination } from "@/lib/types";

export function FeaturedDestination({ destination }: { destination: Destination | null }) {
  if (!destination) return null;
  return (
    <section aria-labelledby="featured-title" className="relative overflow-hidden bg-sand/70 py-20 lg:py-24">
      <HeritageSkyline className="pointer-events-none absolute -left-10 bottom-0 hidden h-56 w-[640px] text-gold-deep/15 lg:block" />
      <div className="container-page relative grid items-center gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div className="lg:pl-16">
          <SectionHeading id="featured-title" eyebrow="Featured destination" title={destination.name} description={destination.summary} />
          <p className="mt-5 flex items-center gap-2 text-sm text-muted">
            <MapPin aria-hidden className="size-4 text-gold-deep" />
            {destination.address}
          </p>
          <ButtonLink
            href={`/explore/${destination.slug}`}
            variant="outline"
            className="mt-8"
            trailingIcon={<ArrowRight aria-hidden className="size-4" />}
          >
            Learn More
            <span className="sr-only"> about {destination.name}</span>
          </ButtonLink>
        </div>
        <Photo
          photo={destination.image}
          ratio="3/2"
          sizes="(min-width: 1024px) 55vw, 100vw"
          showCredit
          className="rounded-2xl shadow-lift"
        />
      </div>
    </section>
  );
}
