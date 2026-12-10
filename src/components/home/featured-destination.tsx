import { ArrowRight, MapPin } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import type { Destination } from "@/lib/types";

/** Full-bleed photograph with the story laid over it — a change of pace from the card rows. */
export function FeaturedDestination({ destination }: { destination: Destination | null }) {
  if (!destination) return null;
  const credit = destination.image?.credit;
  return (
    <section aria-labelledby="featured-title" className="relative isolate flex min-h-[560px] items-end overflow-hidden bg-teal-deep lg:min-h-[640px]">
      <Photo photo={destination.image} ratio="fill" sizes="100vw" className="-z-10" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-teal-deep via-teal-deep/45 to-transparent lg:bg-gradient-to-r lg:from-teal-deep/90 lg:via-teal-deep/40" />

      <div className="container-page py-14 lg:py-20">
        <div className="max-w-xl text-white">
          <h2 id="featured-title" className="text-4xl leading-tight sm:text-5xl">
            {destination.name}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-white/85">{destination.summary}</p>
          <p className="mt-4 flex items-center gap-2 text-sm text-white/75">
            <MapPin aria-hidden className="size-4 text-gold" />
            {destination.address}
          </p>
          <ButtonLink
            href={`/explore/${destination.slug}`}
            variant="gold"
            className="mt-8"
            trailingIcon={<ArrowRight aria-hidden className="size-4" />}
          >
            Visit {destination.name}
          </ButtonLink>
        </div>
      </div>

      {credit ? (
        <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="absolute bottom-2 right-4 inline-flex min-h-6 items-center text-xs text-white/70 hover:text-white">
          Photo: {credit.author}, {credit.license}
        </a>
      ) : null}
    </section>
  );
}
