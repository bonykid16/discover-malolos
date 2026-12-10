import { CalendarDays } from "lucide-react";
import { EventCard } from "@/components/cards/event-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { photos } from "@/data/photos";
import { getPastEvents, getUpcomingEvents } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Events & Festivals",
  description: "Confirmed festivals, fiestas and community events in Malolos City, Bulacan.",
  path: "/events",
  image: photos["singkaban-festival-1"],
});

export default async function EventsPage() {
  const [upcoming, past] = await Promise.all([getUpcomingEvents(), getPastEvents()]);

  return (
    <>
      <PageHeader
        eyebrow="Events & Festivals"
        title="What's Happening in Malolos"
        description="Festivals, fiestas and community gatherings. Only confirmed, published events are listed here."
        image={photos["singkaban-festival-1"]}
        crumbs={[{ label: "Events" }]}
      />

      <section aria-labelledby="upcoming-title" className="container-page py-16 lg:py-20">
        <SectionHeading id="upcoming-title" eyebrow="Upcoming" title="Upcoming Events" />
        {upcoming.length > 0 ? (
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((e) => (
              <li key={e.id}>
                <EventCard event={e} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={CalendarDays}
            title="No upcoming events published yet"
            className="mt-10"
            action={
              <ButtonLink href="/contact" variant="teal">
                Tell us about an event
              </ButtonLink>
            }
          >
            Festival dates and community events appear here once they are confirmed and published.
          </EmptyState>
        )}
      </section>

      {past.length > 0 ? (
        <section aria-labelledby="past-title" className="border-t border-line bg-white py-16 lg:py-20">
          <div className="container-page">
            <SectionHeading id="past-title" eyebrow="Archive" title="Past Events" />
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {past.map((e) => (
                <li key={e.id}>
                  <EventCard event={e} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
