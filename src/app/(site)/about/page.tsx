import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import { photos } from "@/data/photos";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About Malolos",
  description: "Malolos, the capital of Bulacan and seat of the First Philippine Republic — and about this independent city guide.",
  path: "/about",
  image: photos["capitol-monument"],
});

const principles = [
  { title: "Facts we can stand behind", text: "Histories stick to well-documented events, and events are only listed once dates are confirmed." },
  { title: "Credited photography", text: "Every photo is used under its license and credited to its author. No AI-generated landmarks." },
  { title: "Verified locations", text: "Map pins use verified coordinates. Places still being checked stay off the map." },
  { title: "Independent", text: "We are not a government website. Listings are reviewed by our editors, not paid placements." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About Malolos"
        title="A City Where a Republic Began"
        description="The capital of Bulacan, a short trip north of Metro Manila, with a historic center that shaped the nation."
        image={photos["capitol-monument"]}
        crumbs={[{ label: "About" }]}
      />

      <section aria-labelledby="city-title" className="container-page grid items-center gap-10 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
        <div>
          <SectionHeading id="city-title" title="Capital of Bulacan" />
          <div className="mt-6 space-y-4 leading-relaxed text-muted">
            <p>
              Malolos is the capital of the province of Bulacan in Central Luzon. It is best known as the seat of the First Philippine Republic: the
              Malolos Congress met at Barasoain Church in 1898, and the Republic was inaugurated there on January 23, 1899.
            </p>
            <p>
              Its old town still keeps the churches, government houses and ancestral homes of that era, alongside busy markets, schools and
              neighborhoods that make it a living city rather than a museum.
            </p>
          </div>
          <ButtonLink href="/heritage" variant="teal" className="mt-8">
            Read the history
          </ButtonLink>
        </div>
        <Photo photo={photos["heritage-house"]} ratio="4/3" sizes="(min-width: 1024px) 45vw, 100vw" showCredit className="rounded-2xl shadow-card" />
      </section>

      <section aria-labelledby="site-title" className="bg-teal py-16 text-white lg:py-24">
        <div className="container-page">
          <SectionHeading id="site-title" tone="light" title="About this guide" description={site.transparency} />
          <dl className="mt-12 grid gap-x-12 gap-y-8 border-t border-white/15 pt-10 sm:grid-cols-2">
            {principles.map(({ title, text }) => (
              <div key={title}>
                <dt className="font-serif text-xl text-gold">{title}</dt>
                <dd className="mt-2 max-w-md leading-relaxed text-white/80">{text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-10 text-sm text-white/75">
            Spotted a mistake?{" "}
            <Link href="/contact" className="font-semibold text-gold underline underline-offset-4">
              Send us a correction
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
