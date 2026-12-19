import Link from "next/link";
import Image from "next/image";
import { photos } from "@/data/photos";
import type { Photo } from "@/lib/types";
import { FocusHeading, Words } from "@/components/ui/focus-heading";

type Tile = { name: string; note: string; href: string; photo: Photo; span: string };

const tiles: Tile[] = [
  {
    name: "Barasoain Church",
    note: "Where the Republic was inaugurated",
    href: "/explore/barasoain-church",
    photo: photos["barasoain-church"],
    span: "sm:col-span-2 sm:row-span-2",
  },
  { name: "Malolos Cathedral", note: "Aguinaldo's office was in its convent", href: "/explore/malolos-cathedral", photo: photos["malolos-cathedral"], span: "" },
  { name: "Casa Real Shrine", note: "Museum of Philippine Political History", href: "/explore/casa-real-shrine", photo: photos["casa-real"], span: "" },
  { name: "Singkaban Festival", note: "Bulacan's festival on Paseo del Congreso", href: "/events", photo: photos["singkaban-festival-3"], span: "sm:col-span-2" },
  { name: "The ancestral houses", note: "Old family homes of the town center", href: "/things-to-do", photo: photos["ancestral-house-pink"], span: "sm:col-span-2" },
  { name: "Museo ng Republika ng 1899", note: "At the Barasoain Church complex", href: "/explore/barasoain-church", photo: photos["museo-republika"], span: "sm:col-span-2" },
];

/** Photo-led index of the heritage town: mixed tile sizes, names set on the photographs. */
export function HeritageMosaic() {
  return (
    <section aria-labelledby="mosaic-title" className="bg-cream py-20 lg:py-28">
      <div className="container-page">
        <FocusHeading id="mosaic-title" className="max-w-2xl text-4xl leading-[1.05] text-teal sm:text-5xl">
          <Words text="Stories carved in stone." />
        </FocusHeading>

        <ul className="mt-12 grid auto-rows-[260px] gap-3 sm:grid-cols-4 sm:auto-rows-[230px] lg:auto-rows-[270px]">
          {tiles.map((t) => (
            <li key={t.name} className={`motion-reveal group relative overflow-clip bg-sand focus-within:outline focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-gold ${t.span}`}>
              <Image
                src={t.photo.src}
                alt={t.photo.alt}
                fill
                sizes="(min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-teal-deep/85 via-teal-deep/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <h3 className="font-serif text-2xl leading-tight text-white lg:text-[1.65rem]">
                  <Link href={t.href} className="after:absolute after:inset-0">
                    {t.name}
                  </Link>
                </h3>
                <p className="mt-1 text-sm text-white/80">{t.note}</p>
              </div>
              {t.photo.credit ? (
                <a
                  href={t.photo.credit.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute right-2 top-2 z-10 max-w-[80%] truncate rounded bg-black/45 px-2 py-0.5 text-[11px] text-white/85 backdrop-blur-sm hover:text-white"
                >
                  Photo: {t.photo.credit.author} · {t.photo.credit.license}
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
