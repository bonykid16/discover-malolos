import { DestinationCard } from "@/components/cards/destination-card";
import { PageHeader } from "@/components/ui/page-header";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import { photos } from "@/data/photos";
import { getDestinations } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Heritage & History",
  description:
    "How Malolos became the seat of the First Philippine Republic — the Malolos Congress, the Malolos Constitution and the landmarks where it happened.",
  path: "/heritage",
  image: photos["barasoain-church"],
});

/** Milestones limited to widely documented events; see sources below. */
const timeline = [
  {
    year: "1889",
    title: "The Women of Malolos",
    text: "A group of young women of Malolos petitioned the Spanish governor-general for permission to open a school where they could learn Spanish. José Rizal wrote them a celebrated letter, To the Young Women of Malolos, praising their courage.",
  },
  {
    year: "1898",
    title: "The Malolos Congress",
    text: "The revolutionary congress convened at Barasoain Church on September 15, 1898, making the church its session hall.",
  },
  {
    year: "1899",
    title: "The Malolos Constitution",
    text: "The congress drafted the Malolos Constitution, which was promulgated in January 1899. It was the first republican constitution in Asia.",
  },
  {
    year: "1899",
    title: "The First Philippine Republic",
    text: "On January 23, 1899, the First Philippine Republic was inaugurated at Barasoain Church, with Emilio Aguinaldo as president and Malolos as its capital.",
  },
];

const sources = [
  { label: "Malolos Congress", href: "https://en.wikipedia.org/wiki/Malolos_Congress" },
  { label: "Malolos Constitution", href: "https://en.wikipedia.org/wiki/Malolos_Constitution" },
  { label: "First Philippine Republic", href: "https://en.wikipedia.org/wiki/First_Philippine_Republic" },
  { label: "To the Young Women of Malolos", href: "https://en.wikipedia.org/wiki/To_the_Young_Women_of_Malolos" },
];

export default async function HeritagePage() {
  const heritage = await getDestinations("heritage");

  return (
    <>
      <PageHeader
        eyebrow="Heritage & History"
        title="The Cradle of the First Republic"
        description="In 1898 and 1899 this town became the capital of a young nation. The churches and houses where it happened still stand."
        image={photos["barasoain-church"]}
        crumbs={[{ label: "Heritage & History" }]}
      />

      <section aria-labelledby="timeline-title" className="container-page grid gap-12 py-16 lg:grid-cols-[1fr_1.1fr] lg:gap-20 lg:py-24">
        <div>
          <SectionHeading
            id="timeline-title"
            eyebrow="A brief timeline"
            title="Malolos and the Birth of a Republic"
            description="Malolos was the seat of the revolutionary government and the place where Filipinos wrote and proclaimed their first republican constitution."
          />
          <Photo
            photo={photos["casa-real"]}
            ratio="4/3"
            sizes="(min-width: 1024px) 45vw, 100vw"
            showCredit
            className="mt-10 hidden rounded-2xl shadow-card lg:block"
          />
        </div>

        <ol className="relative space-y-10 border-l border-gold/50 pl-8">
          {timeline.map((t) => (
            <li key={t.title} className="relative">
              <span aria-hidden className="absolute -left-[2.45rem] top-1 size-3.5 rounded-full border-2 border-gold bg-cream" />
              <p className="font-serif text-2xl text-gold-deep">{t.year}</p>
              <h3 className="mt-1 font-sans text-lg font-semibold text-teal">{t.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{t.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="landmarks-title" className="bg-sand/60 py-16 lg:py-24">
        <div className="container-page">
          <SectionHeading id="landmarks-title" eyebrow="Visit" title="Heritage Landmarks" />
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {heritage.map((d) => (
              <li key={d.id}>
                <DestinationCard destination={d} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <aside aria-labelledby="sources-title" className="container-page py-12">
        <h2 id="sources-title" className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-muted">
          Further reading
        </h2>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {sources.map((s) => (
            <li key={s.href}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-teal underline underline-offset-4 hover:text-teal-soft">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </aside>
    </>
  );
}
