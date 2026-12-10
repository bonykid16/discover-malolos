import { FoodCulture } from "@/components/home/food-culture";
import { HeritagePlaces } from "@/components/home/heritage-places";
import { Hero } from "@/components/home/hero";
import { HistoryIntro } from "@/components/home/history-intro";
import { HistoryTimeline } from "@/components/home/history-timeline";
import { LocalBusinesses } from "@/components/home/local-businesses";
import { MapSection } from "@/components/home/map-section";
import { Stories } from "@/components/home/stories";
import { UpcomingEvents } from "@/components/home/upcoming-events";
import { getArticles, getDestinations, getFeaturedBusinesses, getUpcomingEvents } from "@/lib/data";

export default async function HomePage() {
  const [destinations, events, businesses, articles] = await Promise.all([
    getDestinations(),
    getUpcomingEvents(3),
    getFeaturedBusinesses(4),
    getArticles(4),
  ]);

  return (
    <>
      <Hero />
      <HistoryIntro />
      <HeritagePlaces />
      <HistoryTimeline />
      <FoodCulture />
      {/* Listings appear once there is something published to list. */}
      {events.length > 0 ? <UpcomingEvents events={events} /> : null}
      <MapSection destinations={destinations} />
      {businesses.length > 0 ? <LocalBusinesses businesses={businesses} /> : null}
      <Stories articles={articles} />
    </>
  );
}
