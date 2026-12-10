import { ArrowRight } from "lucide-react";
import { HeritageSkyline } from "@/components/site/heritage-skyline";
import { ButtonLink } from "@/components/ui/button";

export function PrideBanner() {
  return (
    <section aria-labelledby="pride-title" className="container-page pb-20 lg:pb-24">
      <div className="relative flex flex-col items-start gap-6 overflow-hidden rounded-3xl bg-teal px-8 py-12 sm:px-12 md:flex-row md:items-center md:justify-between">
        <HeritageSkyline className="pointer-events-none absolute -bottom-2 left-0 h-32 w-[520px] text-gold/25" />
        <div className="relative md:pl-[22rem] lg:pl-[24rem]">
          <h2 id="pride-title" className="text-3xl text-white sm:text-4xl">
            Proudly Maloleño.
          </h2>
          <p className="mt-2 font-serif text-lg italic text-white/80">Celebrating our heritage, our people, and our future.</p>
        </div>
        <ButtonLink href="/explore" variant="gold" className="relative" trailingIcon={<ArrowRight aria-hidden className="size-4" />}>
          Explore Malolos
        </ButtonLink>
      </div>
    </section>
  );
}
