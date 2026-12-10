import Link from "next/link";
import { MapPin } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { eventDateParts, formatEventDate } from "@/lib/format";
import type { CityEvent } from "@/lib/types";

export function EventCard({ event }: { event: CityEvent }) {
  const { month, day } = eventDateParts(event.startsAt);
  return (
    <article className="group relative overflow-hidden rounded-2xl bg-white shadow-card transition-shadow hover:shadow-lift">
      <div className="relative">
        <Photo photo={event.image} ratio="16/9" sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 100vw" />
        <div className="absolute left-3 top-3 flex flex-col items-center rounded-lg bg-white px-2.5 py-1.5 leading-none shadow-card">
          <span className="text-[10px] font-semibold tracking-wider text-muted">{month}</span>
          <span className="mt-0.5 text-lg font-bold text-teal">{day}</span>
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-sans text-base font-semibold leading-snug text-charcoal">
          <Link href={`/events/${event.slug}`} className="after:absolute after:inset-0 hover:text-teal">
            {event.title}
          </Link>
        </h3>
        <p className="mt-1 text-xs text-muted">{formatEventDate(event.startsAt, event.endsAt)}</p>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
          <MapPin aria-hidden className="size-3.5 text-gold-deep" />
          {event.location}
        </p>
        <span className="mt-3 inline-block text-xs font-semibold text-teal group-hover:underline">View details</span>
      </div>
    </article>
  );
}
