import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { MapPlace } from "@/components/map/leaflet-map";
import { MapPreview } from "@/components/map/map-preview";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Destination } from "@/lib/types";

export function MapSection({ destinations }: { destinations: Destination[] }) {
  const places: MapPlace[] = destinations
    .filter((d) => d.latitude !== null && d.longitude !== null)
    .map((d) => ({
      id: d.id,
      name: d.name,
      href: `/explore/${d.slug}`,
      category: d.category.name,
      latitude: d.latitude!,
      longitude: d.longitude!,
    }));

  return (
    <section aria-labelledby="map-title" className="bg-teal py-20 text-white lg:py-24">
      <div className="container-page grid gap-10 lg:grid-cols-[0.85fr_2fr] lg:items-stretch lg:gap-12">
        <div className="flex flex-col">
          <SectionHeading
            id="map-title"
            tone="light"
            eyebrow="Find your way"
            title="Explore the Historic Center"
            description="Barasoain Church, the Cathedral and Casa Real sit within a short walk of each other."
          />
          <ol className="mt-8 space-y-2">
            {places.map((p, i) => (
              <li key={p.id}>
                <Link href={p.href} className="group flex min-h-12 items-center gap-3 rounded-xl px-2 hover:bg-white/5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-gold text-xs font-semibold text-gold">
                    {i + 1}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold group-hover:text-gold">{p.name}</span>
                    <span className="block text-xs text-white/60">{p.category}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <ButtonLink href="/map" variant="gold" className="mt-8 self-start" trailingIcon={<ArrowRight aria-hidden className="size-4" />}>
            Explore Map
          </ButtonLink>
        </div>

        <div className="relative h-[380px] overflow-hidden rounded-2xl border border-white/10 shadow-lift sm:h-[460px] lg:h-auto lg:min-h-[460px]">
          <MapPreview places={places} />
        </div>
      </div>
    </section>
  );
}
