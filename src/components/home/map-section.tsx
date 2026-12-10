import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MapPreview } from "@/components/map/map-preview";
import { ButtonLink } from "@/components/ui/button";
import { toMapPlaces } from "@/lib/map";
import type { Destination } from "@/lib/types";

export function MapSection({ destinations }: { destinations: Destination[] }) {
  const places = toMapPlaces(destinations);

  return (
    <section aria-labelledby="map-title" className="relative overflow-hidden bg-teal text-white">
      {/* Faint survey grid, like the margin of an old city plan. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(var(--color-gold)_1px,transparent_1px),linear-gradient(90deg,var(--color-gold)_1px,transparent_1px)] [background-size:56px_56px]"
      />
      <div className="relative grid lg:min-h-[640px] lg:grid-cols-2">
        <div className="container-page py-20 lg:ml-auto lg:mr-0 lg:max-w-[40rem] lg:py-28 lg:pr-16">
          <p className="kicker text-gold">City discovery</p>
          <h2 id="map-title" className="mt-4 text-4xl leading-[1.05] sm:text-5xl">
            Discover Malolos on the map.
          </h2>
          <p className="mt-5 max-w-md text-white/80">
            Barasoain Church, the Cathedral and Casa Real sit within a short walk of each other. Every pin uses verified coordinates.
          </p>
          <ol className="mt-10 border-t border-white/15">
            {places.map((p, i) => (
              <li key={p.id} className="border-b border-white/15">
                <Link href={p.href} className="group flex min-h-16 items-center gap-5 py-2">
                  <span className="w-6 font-serif text-lg italic text-gold">{i + 1}</span>
                  <span className="flex-1">
                    <span className="block font-serif text-xl group-hover:text-gold">{p.name}</span>
                    <span className="block text-xs uppercase tracking-[0.16em] text-white/55">{p.category}</span>
                  </span>
                  <ArrowRight aria-hidden className="size-4 text-white/40 transition-transform group-hover:translate-x-1 group-hover:text-gold" />
                </Link>
              </li>
            ))}
          </ol>
          <ButtonLink href="/map" variant="gold" className="mt-10" trailingIcon={<ArrowRight aria-hidden className="size-4" />}>
            Open the interactive map
          </ButtonLink>
        </div>

        <div className="relative h-[420px] border-t border-white/10 sm:h-[520px] lg:h-auto lg:border-l lg:border-t-0">
          <MapPreview places={places} />
        </div>
      </div>
    </section>
  );
}
