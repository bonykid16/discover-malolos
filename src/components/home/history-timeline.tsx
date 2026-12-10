import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ArchivalPrint } from "@/components/ui/archival-print";
import { photos } from "@/data/photos";
import type { Photo } from "@/lib/types";

type Entry = {
  year: string;
  date: string;
  title: string;
  text: string;
  print?: { photo: Photo; caption: string };
};

/** Same documented milestones as /heritage, plus what the photographs and the marker record. */
const entries: Entry[] = [
  {
    year: "1898",
    date: "15 September",
    title: "The Congress convenes",
    text: "The revolutionary congress opens at Barasoain Church, which serves as its session hall.",
    print: { photo: photos["congress-1898-hall"], caption: "The session hall inside Barasoain Church, 1898." },
  },
  {
    year: "1899",
    date: "January",
    title: "A constitution and a republic",
    text: "The Malolos Constitution is promulgated, and on 23 January the First Philippine Republic is inaugurated at Barasoain, with Malolos as its capital.",
  },
  {
    year: "1929",
    date: "About thirty years on",
    title: "The delegates, thirty years later",
    text: "Emilio Aguinaldo sits with ten delegates of the assembly that passed the constitution.",
    print: {
      photo: photos["aguinaldo-delegates-1929"],
      caption: "Aguinaldo, seated at centre, with ten former delegates, about 1929.",
    },
  },
  {
    year: "1940",
    date: "On the church wall",
    title: "Marked for the record",
    text: "The Philippines Historical Committee marks Barasoain as the seat of the Revolutionary Congress. The marker is still there.",
    print: { photo: photos["barasoain-marker"], caption: "The 1940 marker at Barasoain Church." },
  },
];

export function HistoryTimeline() {
  return (
    <section aria-labelledby="timeline-title" className="relative overflow-hidden bg-forest py-20 text-paper lg:py-32">
      <div className="container-page">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="kicker text-gold">A brief timeline</p>
            <h2 id="timeline-title" className="mt-4 text-4xl leading-[1.05] text-white sm:text-5xl lg:text-6xl">
              From congress to commemoration.
            </h2>
          </div>
        </div>

        <ol className="mt-16 border-t border-paper/15">
          {entries.map((e) => (
            <li key={e.title} className="grid gap-6 border-b border-paper/15 py-10 lg:grid-cols-12 lg:gap-10 lg:py-14">
              <p className="lg:col-span-4">
                <span className="block font-serif text-6xl leading-none text-gold sm:text-7xl lg:text-8xl">{e.year}</span>
                <span className="kicker mt-3 block text-paper/60">{e.date}</span>
              </p>
              <div className="lg:col-span-4 lg:pt-3">
                <h3 className="text-2xl text-white sm:text-3xl">{e.title}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-paper/75">{e.text}</p>
              </div>
              {e.print ? (
                <ArchivalPrint
                  photo={e.print.photo}
                  caption={e.print.caption}
                  sizes="(min-width: 1024px) 28vw, 80vw"
                  className="max-w-sm rotate-1 text-paper/80 lg:col-span-4 lg:justify-self-end"
                />
              ) : null}
            </li>
          ))}
        </ol>

        <Link href="/heritage" className="group mt-12 inline-flex min-h-11 items-center gap-2 font-semibold text-gold">
          <span className="border-b border-gold/40 pb-0.5 group-hover:border-gold">The full timeline, with sources</span>
          <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
}
