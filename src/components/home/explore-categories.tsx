import Link from "next/link";
import { ArrowRight, Landmark, PartyPopper, Trees, UtensilsCrossed } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import { photos } from "@/data/photos";

const cards = [
  { label: "Heritage & History", href: "/heritage", icon: Landmark, photo: photos["malolos-cathedral"] },
  { label: "Festivals & Culture", href: "/events", icon: PartyPopper, photo: photos["singkaban-festival-1"] },
  { label: "Food & Dining", href: "/food", icon: UtensilsCrossed, photo: photos.kakanin },
  { label: "Parks & Recreation", href: "/things-to-do", icon: Trees, photo: photos["hardin-ng-bayani"] },
];

export function ExploreCategories() {
  return (
    <section aria-labelledby="explore-title" className="container-page grid gap-10 py-20 lg:grid-cols-[0.85fr_2fr] lg:items-center lg:gap-12 lg:py-24">
      <div>
        <SectionHeading
          id="explore-title"
          eyebrow="Explore Malolos"
          title="A City Rich in History and Culture"
          description="From centuries-old churches to lively festivals, Malolos is a city where the past and present come together."
        />
        <ButtonLink href="/explore" variant="teal" className="mt-8" trailingIcon={<ArrowRight aria-hidden className="size-4" />}>
          Discover More
        </ButtonLink>
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {cards.map(({ label, href, icon: Icon, photo }) => (
          <li key={label}>
            <Link href={href} className="group relative block overflow-hidden rounded-2xl shadow-card">
              <Photo
                photo={photo}
                ratio="3/4"
                sizes="(min-width: 1024px) 16vw, (min-width: 768px) 24vw, 50vw"
                imgClassName="transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-teal-deep/90 via-teal-deep/20 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-4 text-white">
                <Icon aria-hidden className="size-6 text-gold" strokeWidth={1.6} />
                <span className="font-serif text-lg leading-tight sm:text-xl">{label}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
