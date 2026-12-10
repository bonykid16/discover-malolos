import { ArrowRight, CalendarDays } from "lucide-react";
import { EventCard } from "@/components/cards/event-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import type { CityEvent } from "@/lib/types";

export function UpcomingEvents({ events }: { events: CityEvent[] }) {
  return (
    <section aria-labelledby="events-title" className="container-page grid gap-10 py-20 lg:grid-cols-[0.85fr_2fr] lg:items-start lg:gap-12 lg:py-24">
      <div className="lg:pt-6">
        <SectionHeading
          id="events-title"
          eyebrow="What's happening"
          title="Upcoming Events"
          description="Be part of the celebrations and activities in our city."
        />
        <ButtonLink href="/events" variant="outline" className="mt-8" trailingIcon={<ArrowRight aria-hidden className="size-4" />}>
          View All Events
        </ButtonLink>
      </div>

      {events.length > 0 ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <li key={event.id}>
              <EventCard event={event} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={CalendarDays} title="No upcoming events published yet" className="lg:min-h-72">
          Festival dates and community events appear here once they are confirmed and published. Check back soon.
        </EmptyState>
      )}
    </section>
  );
}
