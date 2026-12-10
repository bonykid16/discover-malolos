import { ArrowRight } from "lucide-react";
import { HeritageSkyline } from "@/components/site/heritage-skyline";
import { ButtonLink } from "@/components/ui/button";

export function ContributeBanner() {
  return (
    <section aria-labelledby="contribute-title" className="container-page pb-20 lg:pb-24">
      <div className="relative flex flex-col items-start gap-6 overflow-hidden rounded-3xl bg-teal px-8 py-12 sm:px-12 md:flex-row md:items-center md:justify-between">
        <HeritageSkyline className="pointer-events-none absolute -bottom-2 left-0 h-32 w-[520px] text-gold/25" />
        <div className="relative md:pl-[22rem] lg:pl-[24rem]">
          <h2 id="contribute-title" className="text-3xl text-white sm:text-4xl">
            Know a place we&apos;re missing?
          </h2>
          <p className="mt-2 text-white/80">Tell us about a landmark, business or event. Every suggestion is checked before it&apos;s published.</p>
        </div>
        <ButtonLink href="/contact" variant="gold" className="relative shrink-0" trailingIcon={<ArrowRight aria-hidden className="size-4" />}>
          Suggest a place
        </ButtonLink>
      </div>
    </section>
  );
}
