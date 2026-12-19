import { HeroHeadline } from "@/components/home/hero-headline";
import { HeroSlides } from "@/components/home/hero-slides";

/** The front page opens on the photographs and one line of text; the heading is for screen readers and search. */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative -mt-20 flex h-[680px] items-end overflow-hidden bg-teal-deep md:h-[100svh] md:max-h-[960px] [container-type:size]">
      <HeroSlides />
      {/* A light grade so the photographs lead; darkest only at the foot, behind the controls. */}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_35%,transparent_35%,color-mix(in_srgb,var(--color-teal-deep)_40%,transparent)_85%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-teal-deep/85 via-teal-deep/30 to-transparent" />

      <HeroHeadline />

      <h1 id="hero-title" className="sr-only">Malolos, Bulacan</h1>
    </section>
  );
}
