import { BookOpen, MapPin } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { photos } from "@/data/photos";

export function Hero() {
  const image = photos["barasoain-church"];
  return (
    <section aria-labelledby="hero-title" className="relative -mt-20 flex min-h-[640px] items-center overflow-hidden bg-teal-deep md:h-[92svh] md:max-h-[880px]">
      <Photo photo={image} ratio="fill" sizes="100vw" preload imgClassName="object-[62%_center]" />
      {/* Readability overlay: darker on the text side, open on the church. */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-teal-deep/85 via-teal-deep/40 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-teal-deep/60 to-transparent" />

      <div className="container-page relative pb-28 pt-32 md:pb-24">
        <div className="max-w-2xl">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            <span aria-hidden className="h-px w-10 bg-gold" />
            Malolos, Bulacan
          </p>
          <h1 id="hero-title" className="mt-6 text-5xl leading-[1.02] text-white sm:text-6xl lg:text-7xl xl:text-[5.5rem]">
            Where the Philippine <span className="text-gold">Republic</span> began
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/85">
            The Malolos Congress met at Barasoain Church in 1898, and the First Republic was inaugurated here in 1899. The church, the
            Cathedral and Casa Real still stand a short walk apart.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/map" variant="gold" icon={<MapPin aria-hidden className="size-4" />}>
              Plan a heritage walk
            </ButtonLink>
            <ButtonLink href="/heritage" variant="outline-light" icon={<BookOpen aria-hidden className="size-4" />}>
              Read the history
            </ButtonLink>
          </div>
        </div>
      </div>

      {image.credit ? (
        <a
          href={image.credit.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-24 right-4 z-10 hidden min-h-6 items-center text-[11px] text-white/70 md:inline-flex hover:text-white"
        >
          Barasoain Church · Photo: {image.credit.author}, {image.credit.license}
        </a>
      ) : null}
    </section>
  );
}
