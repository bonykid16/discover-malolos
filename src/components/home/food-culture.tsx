import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { photos } from "@/data/photos";

export function FoodCulture() {
  const festival = photos["singkaban-festival-1"];
  return (
    <section aria-labelledby="culture-title" className="relative overflow-hidden bg-teal-deep text-white">
      <div className="relative min-h-[640px] lg:min-h-[820px]">
        <Photo photo={festival} ratio="fill" sizes="100vw" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-teal-deep via-teal-deep/80 to-teal-deep/40 lg:bg-gradient-to-r lg:from-teal-deep/90 lg:via-teal-deep/40 lg:to-transparent" />

        <div className="container-page relative grid min-h-[640px] items-end gap-12 pb-16 pt-40 lg:min-h-[820px] lg:grid-cols-12 lg:items-center lg:py-28">
          <div className="lg:col-span-5">
            <p className="kicker text-gold">Food and culture</p>
            <h2 id="culture-title" className="mt-4 text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">
              Colour on Paseo del Congreso.
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-white/85">
              Singkaban, the provincial festival of Bulacan, brings street dancers in bright costumes down the same avenue as Barasoain
              Church.
            </p>
            <p className="mt-4 max-w-md leading-relaxed text-white/75">
              Between stops, look for kakanin: rice cakes such as suman, puto and kutsinta, sold in markets and pasalubong shops.
            </p>
            <div className="mt-9 flex flex-wrap gap-x-8 gap-y-2">
              <Link href="/events" className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
                <span className="border-b border-white/40 pb-0.5 group-hover:border-gold">Festivals and events</span>
                <ArrowRight aria-hidden className="size-4" />
              </Link>
              <Link href="/food" className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
                <span className="border-b border-white/40 pb-0.5 group-hover:border-gold">What to eat</span>
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
          </div>

          {/* Two prints laid over the festival photograph (desktop). */}
          <div className="relative hidden h-[560px] lg:col-span-6 lg:col-start-7 lg:block">
            <figure className="absolute right-0 top-0 w-[62%] rotate-2 bg-white p-2.5 shadow-lift">
              <Photo photo={photos["singkaban-festival-2"]} ratio="4/3" sizes="26vw" showCredit />
              <figcaption className="px-1 pt-2 text-xs text-charcoal/70">Singkaban street dancing</figcaption>
            </figure>
            <figure className="absolute bottom-0 left-6 w-[52%] -rotate-3 bg-white p-2.5 shadow-lift">
              <Photo photo={photos.kakanin} ratio="4/3" sizes="22vw" showCredit />
              <figcaption className="px-1 pt-2 text-xs text-charcoal/70">Bulacan kakanin</figcaption>
            </figure>
          </div>
        </div>

        {festival.credit ? (
          <a
            href={festival.credit.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-3 right-4 inline-flex min-h-6 items-center text-[11px] text-white/65 hover:text-white"
          >
            Singkaban 2025 · {festival.credit.author}, {festival.credit.license}
          </a>
        ) : null}
      </div>
    </section>
  );
}
