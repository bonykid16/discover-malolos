import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ArchivalPrint } from "@/components/ui/archival-print";
import { Photo } from "@/components/ui/photo";
import { photos } from "@/data/photos";

export function HistoryIntro() {
  return (
    <section aria-labelledby="intro-title" className="bg-paper relative overflow-hidden py-20 text-charcoal lg:py-32">
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-6 -right-6 select-none font-serif text-[9rem] leading-none text-sepia/10 sm:text-[14rem] lg:-bottom-16 lg:-right-10 lg:text-[20rem]"
      >
        1898
      </span>

      <div className="container-page relative grid gap-14 lg:grid-cols-12 lg:gap-10">
        {/* Then and now: the archival print overlaps today's church. */}
        <div className="relative lg:col-span-7">
          <ArchivalPrint
            photo={photos["congress-1898"]}
            caption="Opening of the Malolos Congress inside Barasoain Church, 15 September 1898."
            sizes="(min-width: 1024px) 560px, 92vw"
            className="relative z-10 max-w-[560px] -rotate-[1.25deg] text-sepia"
          />
          <figure className="motion-reveal relative ml-auto mt-8 w-4/5 sm:w-3/5 lg:-mt-24 lg:mr-0 lg:w-1/2">
            <Photo
              photo={photos["barasoain-plaza"]}
              ratio="3/4"
              sizes="(min-width: 1024px) 26vw, (min-width: 640px) 55vw, 92vw"
              showCredit
            />
            <figcaption className="mt-3 text-[13px] text-sepia">The same church today, on Paseo del Congreso.</figcaption>
          </figure>
        </div>

        <div className="order-first lg:order-none lg:col-span-5 lg:pt-16">
          <h2 id="intro-title" className="text-4xl leading-[1.08] text-teal sm:text-5xl lg:text-[3.5rem]">
            The Republic began <em className="text-sepia">in this church.</em>
          </h2>
          <span aria-hidden className="mt-8 block h-px w-16 bg-gold-deep" />
          <div className="mt-8 space-y-5 text-[17px] leading-relaxed text-charcoal/85">
            <p>
              On 15 September 1898 the revolutionary congress convened at Barasoain Church and made the nave its session hall. Its
              delegates drafted the Malolos Constitution, the first republican constitution in Asia.
            </p>
            <p>
              On 23 January 1899 the First Philippine Republic was inaugurated in the same church, with Emilio Aguinaldo as president and
              Malolos as its capital.
            </p>
          </div>
          <Link href="/heritage" className="group mt-10 inline-flex min-h-11 items-center gap-2 font-semibold text-teal">
            <span className="border-b border-teal/30 pb-0.5 group-hover:border-gold">Read the full history</span>
            <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
