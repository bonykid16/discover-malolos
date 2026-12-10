import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { DetailSkeleton, InfoPanel, InfoRow, Prose } from "@/components/ui/detail";
import { PageHeader } from "@/components/ui/page-header";
import { getEventBySlug, getPastEvents, getUpcomingEvents, toStaticParams } from "@/lib/data";
import { formatEventDate, formatEventTime } from "@/lib/format";
import { notFoundMetadata, pageMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  const [upcoming, past] = await Promise.all([getUpcomingEvents(), getPastEvents(50)]);
  return toStaticParams([...upcoming, ...past]);
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const e = await getEventBySlug(slug);
  if (!e) return notFoundMetadata;
  return pageMetadata({ title: e.title, description: e.summary, path: `/events/${e.slug}`, image: e.image });
}

/**
 * Params are read inside Suspense so every link to this route shares one
 * prefetched shell (instant navigation); the detail streams in after.
 */
export default function EventPage({ params }: PageProps<"/events/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <EventContent params={params} />
    </Suspense>
  );
}

async function EventContent({ params }: { params: PageProps<"/events/[slug]">["params"] }) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  return (
    <>
      <PageHeader
        eyebrow="Event"
        title={event.title}
        description={event.summary}
        image={event.image}
        crumbs={[{ label: "Events", href: "/events" }, { label: event.title }]}
      />
      <div className="container-page grid gap-12 py-14 lg:grid-cols-[1fr_22rem] lg:py-20">
        <Prose paragraphs={event.description} />
        <InfoPanel title="Event details">
          <InfoRow icon={CalendarDays} label="Date">
            {formatEventDate(event.startsAt, event.endsAt)}
          </InfoRow>
          <InfoRow icon={Clock} label="Starts">
            {formatEventTime(event.startsAt)}
          </InfoRow>
          <InfoRow icon={MapPin} label="Location">
            {event.location}
          </InfoRow>
        </InfoPanel>
      </div>
    </>
  );
}
