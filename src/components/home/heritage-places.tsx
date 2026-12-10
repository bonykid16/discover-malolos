import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { photos } from "@/data/photos";
import type { Photo as PhotoType } from "@/lib/types";

type Place = {
  n: string;
  name: string;
  note: string;
  href: string;
  photo: PhotoType;
  ratio: "3/4" | "4/3" | "16/9";
  sizes: string;
  className: string;
};

const places: Place[] = [
  {
    n: "01",
    name: "Malolos Cathedral",
    note: "Minor Basilica of the Immaculate Conception, seat of the Diocese of Malolos.",
    href: "/explore/malolos-cathedral",
    photo: photos["malolos-cathedral"],
    ratio: "3/4",
    sizes: "(min-width: 1024px) 40vw, 92vw",
    className: "lg:col-span-5 lg:row-span-2",
  },
  {
    n: "02",
    name: "Casa Real Shrine",
    note: "Spanish-era government house, now the Museum of Philippine Political History.",
    href: "/explore/casa-real-shrine",
    photo: photos["casa-real"],
    ratio: "4/3",
    sizes: "(min-width: 1024px) 45vw, 92vw",
    className: "lg:col-span-6 lg:col-start-7",
  },
  {
    n: "03",
    name: "Museo ng Republika ng 1899",
    note: "The museum at the Barasoain Church complex.",
    href: "/explore/barasoain-church",
    photo: photos["museo-republika"],
    ratio: "4/3",
    sizes: "(min-width: 1024px) 32vw, 92vw",
    className: "lg:col-span-4 lg:col-start-8",
  },
];

export function HeritagePlaces() {
  const houses = photos["bautista-house"];
  return (
    <section aria-labelledby="heritage-title" className="bg-cream py-20 lg:py-32">
      <div className="container-page">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="kicker text-gold-deep">Explore our heritage</p>
            <h2 id="heritage-title" className="mt-4 text-4xl leading-[1.05] text-teal sm:text-5xl lg:text-6xl">
              Stories carved in stone.
            </h2>
          </div>
          <p className="max-w-md text-charcoal/75 lg:col-span-5 lg:justify-self-end">
            Beyond Barasoain, the old town keeps its cathedral, its colonial government house and rows of ancestral homes, all within
            walking distance.
          </p>
        </div>

        <ul className="mt-14 grid gap-x-10 gap-y-14 lg:mt-20 lg:grid-cols-12">
          {places.map((p) => (
            <li key={p.name} className={`group relative ${p.className}`}>
              {/* The title link stretches over the item; the photo credit stays its own link above it. */}
              <div className="overflow-hidden">
                <Photo
                  photo={p.photo}
                  ratio={p.ratio}
                  sizes={p.sizes}
                  showCredit
                  imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-5 flex items-start gap-4 border-t border-charcoal/15 pt-4">
                <span className="font-serif text-sm italic text-gold-deep">{p.n}</span>
                <div className="flex-1">
                  <h3 className="text-2xl text-teal group-hover:text-gold-deep">
                    <Link href={p.href} className="inline-flex items-center gap-2 after:absolute after:inset-0">
                      {p.name}
                      <ArrowUpRight aria-hidden className="size-5 opacity-0 transition-opacity group-hover:opacity-100" />
                    </Link>
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-charcoal/70">{p.note}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Full-bleed band: the ancestral houses. */}
      <figure className="relative mt-20 h-[420px] overflow-hidden sm:h-[520px] lg:mt-28 lg:h-[620px]">
        <Photo photo={houses} ratio="fill" sizes="100vw" imgClassName="object-[center_40%]" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-teal-deep/80 via-teal-deep/30 to-transparent" />
        <figcaption className="container-page relative flex h-full flex-col justify-end pb-12 text-white lg:pb-16">
          <span className="font-serif text-sm italic text-gold">04</span>
          <span className="mt-2 max-w-lg font-serif text-3xl leading-tight sm:text-4xl">The ancestral houses of the old town</span>
          <span className="mt-3 max-w-md text-white/80">
            Two-storey houses with carved wooden upper floors still line the streets around the churches. This one is the Bautista house.
          </span>
          <Link href="/things-to-do" className="group mt-6 inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold">
            <span className="border-b border-white/40 pb-0.5 group-hover:border-gold">Walk the historic center</span>
            <ArrowUpRight aria-hidden className="size-4" />
          </Link>
          {houses.credit ? (
            <a
              href={houses.credit.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-3 right-5 inline-flex min-h-6 items-center text-[11px] text-white/65 hover:text-white"
            >
              Photo: {houses.credit.author}, {houses.credit.license}
            </a>
          ) : null}
        </figcaption>
      </figure>
    </section>
  );
}
