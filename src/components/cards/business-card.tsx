import Link from "next/link";
import { MapPin } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import type { Business } from "@/lib/types";

export function BusinessCard({ business }: { business: Business }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl bg-white shadow-card transition-shadow hover:shadow-lift">
      <Photo photo={business.image} ratio="4/3" sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 100vw" />
      <div className="p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-deep">{business.category.name}</p>
        <h3 className="mt-1 font-sans text-base font-semibold text-charcoal">
          <Link href={`/businesses/${business.slug}`} className="after:absolute after:inset-0 hover:text-teal">
            {business.name}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted">{business.summary}</p>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
          <MapPin aria-hidden className="size-3.5 text-gold-deep" />
          {business.address}
        </p>
      </div>
    </article>
  );
}
