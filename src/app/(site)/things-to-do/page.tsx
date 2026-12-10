import Link from "next/link";
import { ArrowRight, CalendarDays, Footprints, Images, Landmark, Trees, UtensilsCrossed } from "lucide-react";
import { DestinationCard } from "@/components/cards/destination-card";
import { PageHeader } from "@/components/ui/page-header";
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

const ideas = [
  {
    icon: Footprints,
    title: "Walk the historic center",
    text: "Barasoain Church, the Malolos Cathedral and Casa Real are close enough to see on foot in one unhurried walk.",
    href: "/map",
    cta: "See them on the map",
  },
  {
    icon: Landmark,
    title: "Step into political history",
    text: "Casa Real Shrine houses the Museum of Philippine Political History, in the heart of the heritage district.",
    href: "/explore/casa-real-shrine",
    cta: "About Casa Real",
  },
  {
    icon: CalendarDays,
    title: "Join a festival",
    text: "Street dancing, processions and fiestas fill the town's streets through the year. Check confirmed dates before you go.",
    href: "/events",
    cta: "Upcoming events",
  },
  {
    icon: UtensilsCrossed,
    title: "Taste Bulacan kakanin",
    text: "Look for suman, puto and kutsinta at markets and pasalubong shops — rice cakes the province is known for.",
    href: "/food",
    cta: "Food & dining",
  },
  {
    icon: Trees,
    title: "Rest in a city park",
    text: "Shaded lawns and a bandstand at Hardin ng Bayani at Sining make a calm break between landmarks.",
    href: "/explore/hardin-ng-bayani-at-sining",
    cta: "About the park",
  },
  {
    icon: Images,
    title: "Browse the photo gallery",
    text: "Get a feel for the city — its stone churches, festivals and heritage houses — before you visit.",
    href: "/gallery",
    cta: "Open gallery",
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

      <section aria-labelledby="ideas-title" className="container-page py-16 lg:py-24">
        <SectionHeading id="ideas-title" eyebrow="Ideas" title="Where to Begin" />
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ideas.map(({ icon: Icon, title, text, href, cta }) => (
            <li key={title} className="group relative flex flex-col rounded-2xl border border-line bg-white p-7 shadow-card transition-shadow hover:shadow-lift">
              <span className="flex size-12 items-center justify-center rounded-full bg-sand text-teal">
                <Icon aria-hidden className="size-6" strokeWidth={1.6} />
              </span>
              <h3 className="mt-5 text-xl text-teal">{title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{text}</p>
              <Link href={href} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal after:absolute after:inset-0">
                {cta} <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {parks.length > 0 ? (
        <section aria-labelledby="parks-title" className="bg-sand/60 py-16 lg:py-24">
          <div className="container-page">
            <SectionHeading id="parks-title" eyebrow="Outdoors" title="Parks & Recreation" />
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
