"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { photos } from "@/data/photos";
import type { Photo as PhotoType } from "@/lib/types";

type Place = { name: string; note: string; href: string; photo: PhotoType };

const places: Place[] = [
  {
    name: "Malolos Cathedral",
    note: "Minor Basilica of the Immaculate Conception, seat of the Diocese of Malolos.",
    href: "/explore/malolos-cathedral",
    photo: photos["malolos-cathedral"],
  },
  {
    name: "Casa Real Shrine",
    note: "Spanish-era government house, now the Museum of Philippine Political History.",
    href: "/explore/casa-real-shrine",
    photo: photos["casa-real"],
  },
  {
    name: "Museo ng Republika ng 1899",
    note: "The museum at the Barasoain Church complex.",
    href: "/explore/barasoain-church",
    photo: photos["museo-republika"],
  },
  {
    name: "The ancestral houses",
    note: "Two-storey houses with wooden upper floors line the streets around the churches, like the Jose C. Cojuangco house.",
    href: "/things-to-do",
    photo: photos["cojuangco-house"],
  },
];

/**
 * An editorial index: large place names on the left, one framed photograph on
 * the right that follows the name being pointed at or focused. On phones each
 * entry shows its own photo instead.
 */
export function HeritagePlaces() {
  const [active, setActive] = useState(0);
  const current = places[active];

  return (
    <section aria-labelledby="heritage-title" className="bg-cream py-20 lg:py-32">
      <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <h2 id="heritage-title" className="text-4xl leading-[1.05] text-teal sm:text-5xl lg:text-6xl">
            Stories carved in stone.
          </h2>
          <p className="mt-6 max-w-md text-charcoal/75">
            Beyond Barasoain, the old town keeps its cathedral, its colonial government house and rows of ancestral homes, all within
            walking distance.
          </p>

          <ol className="mt-12 border-b border-charcoal/15 lg:mt-16">
            {places.map((p, i) => {
              const on = i === active;
              return (
                <li key={p.name} className="motion-reveal group relative border-t border-charcoal/15 py-6 lg:py-7">
                  <div className="mb-5 lg:hidden">
                    <Photo photo={p.photo} ratio="4/3" sizes="92vw" showCredit />
                  </div>
                  <div className="flex items-baseline gap-5">
                    <span className={`w-8 shrink-0 font-serif text-lg italic transition-colors ${on ? "text-gold-deep" : "text-charcoal/40"}`}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="flex-1">
                      <h3
                        className={`font-serif text-3xl leading-tight transition-colors duration-300 sm:text-4xl ${
                          on ? "text-teal" : "text-teal lg:text-charcoal/55"
                        } group-hover:text-teal`}
                      >
                        <Link
                          href={p.href}
                          onMouseEnter={() => setActive(i)}
                          onFocus={() => setActive(i)}
                          className="inline-flex items-center gap-3 after:absolute after:inset-0"
                        >
                          {p.name}
                          <ArrowUpRight
                            aria-hidden
                            className={`size-6 shrink-0 text-gold-deep transition-all duration-300 ${on ? "lg:opacity-100" : "lg:opacity-0"} lg:-translate-x-1`}
                          />
                        </Link>
                      </h3>
                      <p
                        className={`mt-2 max-w-md text-sm leading-relaxed text-charcoal/70 transition-[opacity] duration-300 ${
                          on ? "lg:opacity-100" : "lg:opacity-0"
                        }`}
                      >
                        {p.note}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* The frame: every photo is stacked and the active one fades in. */}
        <div className="hidden lg:col-span-6 lg:block">
          <figure className="sticky top-28">
            <div className="bg-print p-3 shadow-print">
              <div className="relative aspect-[4/5] overflow-clip bg-sand">
                {places.map((p, i) => (
                  <Image
                    key={p.name}
                    src={p.photo.src}
                    alt={i === active ? p.photo.alt : ""}
                    aria-hidden={i !== active}
                    fill
                    sizes="(min-width: 1280px) 560px, 45vw"
                    className={`object-cover transition-[opacity,scale] duration-[900ms] ease-out ${
                      i === active ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"
                    }`}
                  />
                ))}
              </div>
            </div>
            <figcaption className="mt-4 flex items-baseline justify-between gap-6 text-[13px] text-sepia">
              <span className="font-serif text-base italic">{current.name}</span>
              {current.photo.credit ? (
                <a
                  href={current.photo.credit.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-6 items-center text-right hover:text-teal"
                >
                  Photo: {current.photo.credit.author}, {current.photo.credit.license}
                </a>
              ) : null}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
