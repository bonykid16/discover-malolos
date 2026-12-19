import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { photos } from "@/data/photos";
import type { Photo as PhotoType } from "@/lib/types";
import { FocusHeading, Words } from "@/components/ui/focus-heading";

type Person = { name: string; role: string; text: string; photo: PhotoType };

/** Roles as given in each person's Wikipedia article; see /heritage for sources. */
const congress: Person[] = [
  {
    name: "Emilio Aguinaldo",
    role: "President of the First Philippine Republic",
    text: "Inaugurated at Barasoain Church on 23 January 1899, with Malolos as the capital.",
    photo: photos["emilio-aguinaldo"],
  },
  {
    name: "Pedro Paterno",
    role: "President of the Malolos Congress",
    text: "The only president the assembly had. He later became the Republic's second prime minister.",
    photo: photos["pedro-paterno"],
  },
  {
    name: "Felipe G. Calderón",
    role: "Father of the Malolos Constitution",
    text: "A lawyer, remembered as the main author of the constitution debated here.",
    photo: photos["felipe-calderon"],
  },
  {
    name: "Apolinario Mabini",
    role: "First Prime Minister",
    text: "Legal adviser to the revolutionary government, called the “brain of the revolution”.",
    photo: photos["apolinario-mabini"],
  },
];

export function PeopleOfMalolos() {
  const house = photos["uitangcoy-santos-house"];
  const letter = photos["rizal-letter-1889"];

  return (
    <section aria-labelledby="people-title" className="bg-sand py-20 lg:py-32">
      <div className="container-page">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <FocusHeading id="people-title" className="text-4xl leading-[1.05] sm:text-5xl lg:col-span-6 lg:text-6xl">
            <Words text="The people behind" /> <span className="text-sepia"><Words text="the Republic." from={3} /></span>
          </FocusHeading>
          <p className="max-w-md text-lg leading-relaxed text-charcoal/80 lg:col-span-5 lg:col-start-8">
            Malolos made history through people as much as buildings: young women who fought for their schooling, and the leaders
            who met here in 1898 and 1899.
          </p>
        </div>

        {/* The Women of Malolos */}
        <article className="mt-16 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="relative lg:col-span-7">
            <figure>
              <Photo photo={house} ratio="3/2" sizes="(min-width: 1024px) 55vw, 100vw" showCredit className="shadow-print" />
              <figcaption className="mt-3 text-sm text-charcoal/70">
                The Uitangcoy-Santos House, home of Alberta Uitangcoy-Santos and now the Museum of the Women of Malolos.
              </figcaption>
            </figure>
            <figure className="absolute -right-3 -top-10 hidden w-36 rotate-3 bg-print p-2 shadow-print sm:block lg:-right-8 lg:w-44">
              <Photo photo={letter} ratio="3/4" sizes="12rem" />
              <figcaption className="px-0.5 pt-1.5 text-[11px] leading-snug text-charcoal/70">
                Rizal&rsquo;s letter, in a later printing ·{" "}
                <a href={letter.credit?.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                  public domain
                </a>
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-5">
            <p className="font-serif text-2xl text-sepia">1888 – 1889</p>
            <h3 className="mt-2 text-3xl sm:text-4xl">The Women of Malolos</h3>
            <p className="mt-5 leading-relaxed text-charcoal/85">
              On 12 December 1888, a group of young women of Malolos petitioned Governor-General Valeriano Weyler for permission to
              open a night school where they could learn Spanish. Alberta Uitangcoy handed him the petition herself.
            </p>
            <p className="mt-4 leading-relaxed text-charcoal/85">
              On 22 February 1889, José Rizal wrote to them in Tagalog, praising their courage, in the letter now known as{" "}
              <cite className="not-italic font-medium">To the Young Women of Malolos</cite>.
            </p>
            <Link href="/heritage" className="group mt-7 inline-flex min-h-11 items-center gap-2 font-semibold text-teal">
              <span className="border-b border-teal/30 pb-0.5 group-hover:border-teal">Their story in our history of Malolos</span>
              <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </article>

        {/* The Congress */}
        <div className="mt-24 border-t border-charcoal/15 pt-10 lg:mt-28">
          <h3 className="text-2xl sm:text-3xl">
            At the Congress, <span className="text-sepia">1898 – 1899</span>
          </h3>
          <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-8">
            {congress.map((p) => (
              <li key={p.name}>
                <div className="bg-print p-2 shadow-print">
                  <Photo
                    photo={p.photo}
                    ratio="3/4"
                    sizes="(min-width: 1024px) 22vw, 45vw"
                    imgClassName="object-top grayscale-[.4] sepia-[.25]"
                  />
                </div>
                <h4 className="mt-4 font-serif text-xl sm:text-2xl">{p.name}</h4>
                <p className="mt-1 text-sm font-semibold text-sepia">{p.role}</p>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/80">{p.text}</p>
                {p.photo.credit ? (
                  <a
                    href={p.photo.credit.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex min-h-6 items-center text-[11px] text-charcoal/55 hover:text-charcoal"
                  >
                    Photo: {p.photo.credit.author} · {p.photo.credit.license}
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
