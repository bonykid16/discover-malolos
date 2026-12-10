import Link from "next/link";
import { BadgeCheck, Camera, MapPinned, ShieldCheck } from "lucide-react";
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
  { icon: BadgeCheck, title: "Facts we can stand behind", text: "Histories stick to well-documented events, and events are only listed once dates are confirmed." },
  { icon: Camera, title: "Credited photography", text: "Every photo is used under its license and credited to its author. No AI-generated landmarks." },
  { icon: MapPinned, title: "Verified locations", text: "Map pins use verified coordinates. Places still being checked stay off the map." },
  { icon: ShieldCheck, title: "Independent", text: "We are not a government website. Listings are reviewed by our editors, not paid placements." },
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
          <SectionHeading id="city-title" eyebrow="The city" title="Capital of Bulacan" />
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
          <SectionHeading id="site-title" tone="light" eyebrow="About this site" title="An Independent City Guide" description={site.transparency} />
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <Icon aria-hidden className="size-7 text-gold" strokeWidth={1.6} />
                <h3 className="mt-4 font-sans text-base font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{text}</p>
              </li>
            ))}
          </ul>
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
