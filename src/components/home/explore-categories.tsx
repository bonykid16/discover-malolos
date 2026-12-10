import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { photos } from "@/data/photos";

const cards = [
  { label: "Heritage & History", note: "Churches and shrines of the First Republic", href: "/heritage", photo: photos["malolos-cathedral"] },
  { label: "Festivals & Culture", note: "Street dancing, processions and fiestas", href: "/events", photo: photos["singkaban-festival-1"] },
  { label: "Food & Dining", note: "Bulacan kakanin and local kitchens", href: "/food", photo: photos.kakanin },
  { label: "Parks & Recreation", note: "Shaded gardens between landmarks", href: "/things-to-do", photo: photos["hardin-ng-bayani"] },
];

export function ExploreCategories() {
  return (
    <section aria-labelledby="explore-title" className="container-page py-20 lg:py-24">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <h2 id="explore-title" className="text-3xl leading-tight text-teal sm:text-4xl">
          What brings you to Malolos?
        </h2>
        <Link href="/explore" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-teal hover:underline">
          See all destinations <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {cards.map(({ label, note, href, photo }) => (
          <li key={label}>
            <Link href={href} className="group relative block overflow-hidden rounded-2xl shadow-card">
              <Photo
                photo={photo}
                ratio="3/4"
                sizes="(min-width: 1024px) 24vw, 50vw"
                imgClassName="transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-teal-deep/90 via-teal-deep/25 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                <span className="block font-serif text-lg leading-tight sm:text-2xl">{label}</span>
                <span className="mt-1 hidden text-sm text-white/80 sm:block">{note}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
