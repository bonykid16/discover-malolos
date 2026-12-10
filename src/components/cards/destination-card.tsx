import Link from "next/link";
import { MapPin } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import type { Destination } from "@/lib/types";

export function DestinationCard({ destination, headingLevel = "h3" }: { destination: Destination; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-shadow hover:shadow-lift">
      <Photo
        photo={destination.image}
        ratio="3/2"
        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
        imgClassName="transition-transform duration-500 group-hover:scale-[1.03]"
      />
      <div className="flex flex-1 flex-col p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-deep">{destination.category.name}</p>
        <Heading className="mt-2 text-xl leading-snug text-teal">
          <Link href={`/explore/${destination.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {destination.name}
          </Link>
        </Heading>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{destination.summary}</p>
        <p className="mt-auto flex items-center gap-1.5 pt-4 text-xs text-muted">
          <MapPin aria-hidden className="size-3.5 shrink-0 text-gold-deep" />
          {destination.address}
        </p>
      </div>
    </article>
  );
}
