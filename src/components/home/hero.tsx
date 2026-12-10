import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { PaperEdge } from "@/components/ui/paper-edge";
import { Photo } from "@/components/ui/photo";
import { photos } from "@/data/photos";

export function Hero() {
  const image = photos["barasoain-church"];
  return (
    <section aria-labelledby="hero-title" className="relative -mt-20 flex min-h-[680px] items-end overflow-hidden bg-teal-deep md:h-[100svh] md:max-h-[960px]">
      <Photo photo={image} ratio="fill" sizes="100vw" preload imgClassName="motion-settle object-[60%_center]" />
      {/* Cinematic grade: dark at the edges, darkest behind the headline. */}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_35%,transparent_20%,color-mix(in_srgb,var(--color-teal-deep)_60%,transparent)_75%)]" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-teal-deep/95 via-teal-deep/45 to-transparent" />
      <div aria-hidden className="absolute inset-y-0 left-0 w-3/4 bg-gradient-to-r from-teal-deep/70 to-transparent" />

      <div className="container-page relative pb-32 pt-36 md:pb-36">
        <p className="kicker flex items-center gap-3 text-gold">
          <span aria-hidden className="h-px w-10 bg-gold" />
          Malolos, Bulacan
        </p>
        <h1 id="hero-title" className="mt-6 max-w-4xl text-[2.9rem] leading-[0.98] text-white sm:text-7xl lg:text-8xl xl:text-[6.75rem]">
          Where History Lives, <span className="italic text-gold">and Stories Begin.</span>
        </h1>
        <div className="mt-8 flex max-w-4xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="max-w-md text-lg leading-relaxed text-white/85">
            The Malolos Congress met at Barasoain Church in 1898. A few months later, the First Philippine Republic was inaugurated in the
            same church.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink href="/map" variant="gold" icon={<MapPin aria-hidden className="size-4" />}>
              Plan a heritage walk
            </ButtonLink>
            <Link href="/heritage" className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white">
              <span className="border-b border-white/40 pb-0.5 group-hover:border-gold">Read the history</span>
              <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>

      {image.credit ? (
        <a
          href={image.credit.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-16 right-4 z-10 hidden min-h-6 items-center text-[11px] text-white/65 md:inline-flex hover:text-white"
        >
          Barasoain Church · {image.credit.author}, {image.credit.license}
        </a>
      ) : null}

      <PaperEdge className="absolute inset-x-0 -bottom-px h-6 w-full text-paper sm:h-10" />
    </section>
  );
}
