import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DestinationCard } from "@/components/cards/destination-card";
import { PageHeader } from "@/components/ui/page-header";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import { photos } from "@/data/photos";
import { getDestinations } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Things to Do",
  description: "Walk the historic center, visit museums, join a festival and taste local kakanin in Malolos City.",
  path: "/things-to-do",
  image: photos["singkaban-festival-2"],
});

const lead = {
  title: "Walk the historic center",
  text: "Barasoain Church, the Malolos Cathedral and Casa Real are close enough to see on foot in one unhurried walk. Start at Barasoain, where the First Republic was inaugurated, and end at the Cathedral plaza.",
  href: "/map",
  cta: "See the route on the map",
  photo: photos["barasoain-plaza"],
};

const ideas = [
  {
    title: "Step into political history",
    text: "Casa Real Shrine houses the Museum of Philippine Political History, a short walk from Barasoain Church.",
    href: "/explore/casa-real-shrine",
    cta: "About Casa Real",
    photo: photos["casa-real"],
  },
  {
    title: "Join a festival",
    text: "Street dancing, processions and fiestas fill the streets through the year. Check confirmed dates before you go.",
    href: "/events",
    cta: "See events",
    photo: photos["singkaban-festival-1"],
  },
  {
    title: "Taste Bulacan kakanin",
    text: "Look for suman, puto and kutsinta at markets and pasalubong shops. These rice cakes are what the province is known for.",
    href: "/food",
    cta: "Food & dining",
    photo: photos.kakanin,
  },
  {
    title: "Rest in a city park",
    text: "Shaded lawns and a bandstand at Hardin ng Bayani at Sining make a calm break between landmarks.",
    href: "/explore/hardin-ng-bayani-at-sining",
    cta: "About the park",
    photo: photos["hardin-ng-bayani"],
  },
];

export default async function ThingsToDoPage() {
  const parks = await getDestinations("parks-recreation");

  return (
    <>
      <PageHeader
        eyebrow="Things to Do"
        title="Ways to Spend a Day in Malolos"
        description="History you can walk through, festivals you can join and food worth the trip."
        image={photos["singkaban-festival-2"]}
        crumbs={[{ label: "Things to Do" }]}
      />

      <section aria-labelledby="lead-title" className="container-page pt-16 lg:pt-24">
        <article className="group relative grid overflow-hidden rounded-3xl bg-teal text-white lg:grid-cols-[1.3fr_1fr]">
          <Photo photo={lead.photo} ratio="3/2" sizes="(min-width: 1024px) 55vw, 100vw" imgClassName="transition-transform duration-500 group-hover:scale-[1.02]" />
          <div className="flex flex-col justify-center p-8 sm:p-12">
            <p className="text-sm font-semibold text-gold">If you only have a morning</p>
            <h2 id="lead-title" className="mt-2 text-3xl leading-tight sm:text-4xl">
              {lead.title}
            </h2>
            <p className="mt-4 leading-relaxed text-white/80">{lead.text}</p>
            <Link href={lead.href} className="mt-6 inline-flex items-center gap-1.5 font-semibold text-gold after:absolute after:inset-0">
              {lead.cta} <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </article>
      </section>

      <section aria-labelledby="more-title" className="container-page py-16 lg:py-20">
        <h2 id="more-title" className="text-3xl text-teal">
          More to do
        </h2>
        <ul className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2">
          {ideas.map((idea) => (
            <li key={idea.title} className="group relative grid grid-cols-[7rem_1fr] gap-5 sm:grid-cols-[9rem_1fr]">
              <Photo photo={idea.photo} ratio="1/1" sizes="144px" className="rounded-2xl" imgClassName="transition-transform duration-500 group-hover:scale-[1.05]" />
              <div>
                <h3 className="text-xl leading-snug text-teal">{idea.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{idea.text}</p>
                <Link href={idea.href} className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-teal after:absolute after:inset-0 group-hover:underline">
                  {idea.cta} <ArrowRight aria-hidden className="size-4" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {parks.length > 0 ? (
        <section aria-labelledby="parks-title" className="bg-sand/60 py-16 lg:py-24">
          <div className="container-page">
            <SectionHeading id="parks-title" title="Parks & Recreation" />
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {parks.map((d) => (
                <li key={d.id}>
                  <DestinationCard destination={d} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
