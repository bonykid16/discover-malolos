import { Compass, Landmark } from "lucide-react";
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
            Welcome to Malolos, Bulacan
          </p>
          <h1 id="hero-title" className="mt-6 text-5xl leading-[1.02] text-white sm:text-6xl lg:text-7xl xl:text-[5.5rem]">
            Discover the Soul of <span className="text-gold">Malolos</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/85">
            Explore historic landmarks, local destinations, and the vibrant life of our city.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/explore" variant="gold" icon={<Compass aria-hidden className="size-4" />}>
              Explore Malolos
            </ButtonLink>
            <ButtonLink href="/about" variant="outline-light" icon={<Landmark aria-hidden className="size-4" />}>
              Discover the City
            </ButtonLink>
          </div>
        </div>
      </div>

      {image.credit ? (
        <a
          href={image.credit.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-24 right-4 z-10 hidden text-[10px] text-white/60 hover:text-white md:block"
        >
          Barasoain Church · Photo: {image.credit.author}, {image.credit.license}
        </a>
      ) : null}
    </section>
  );
}
