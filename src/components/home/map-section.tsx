import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MapPreview } from "@/components/map/map-preview";
import { ButtonLink } from "@/components/ui/button";
import { toMapPlaces } from "@/lib/map";
import type { Destination } from "@/lib/types";
import { FocusHeading, Words } from "@/components/ui/focus-heading";

export function MapSection({ destinations }: { destinations: Destination[] }) {
  const places = toMapPlaces(destinations);

  return (
    <section aria-labelledby="map-title" className="relative overflow-hidden bg-teal text-white">
      {/* The town centre's own street plan, drawn from OpenStreetMap data, fading out behind the text. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-full bg-[url(/images/map-streets.svg)] bg-cover bg-center opacity-45 [mask-image:linear-gradient(to_right,rgb(0_0_0/.35),black_75%)] lg:w-1/2"
      />
      <div className="relative grid lg:min-h-[640px] lg:grid-cols-2">
        <div className="container-page py-20 lg:ml-auto lg:mr-0 lg:max-w-[40rem] lg:py-28 lg:pr-16">
          <FocusHeading id="map-title" className="text-4xl leading-[1.05] text-white sm:text-5xl">
            <Words text="Discover Malolos on the map." />
          </FocusHeading>
          <p className="mt-5 max-w-md text-white/80">
            Barasoain Church, the Cathedral and Casa Real sit within a short walk of each other. Every pin uses verified coordinates.
          </p>
          <ol className="mt-10 border-t border-white/15">
            {places.map((p, i) => (
              <li key={p.id} className="border-b border-white/15">
                <Link href={p.href} className="group flex min-h-16 items-center gap-5 py-2">
                  <span className="w-6 font-serif text-lg text-gold">{i + 1}</span>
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
          <p className="mt-10 text-[11px] text-white/50">
            Background: Malolos street plan from{" "}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-6 items-center underline underline-offset-2 hover:text-white"
            >
              © OpenStreetMap contributors
            </a>
          </p>
        </div>

        {/* Map tiles muted toward the site's cream so they sit with the teal. */}
        <div className="relative h-[420px] border-t border-white/10 sm:h-[520px] lg:h-auto lg:border-l lg:border-t-0 [&_.leaflet-tile-pane]:[filter:grayscale(.85)_sepia(.3)_brightness(.98)]">
          <MapPreview places={places} />
        </div>
      </div>
    </section>
  );
}
