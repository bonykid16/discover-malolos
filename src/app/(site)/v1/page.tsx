import type { Metadata } from "next";
import { FoodCulture } from "@/components/home/food-culture";
import { HeritageMosaic } from "@/components/home/heritage-mosaic";
import { HeritageWalk } from "@/components/home/heritage-walk";
import { Hero } from "@/components/home/hero";
import { PeopleOfMalolos } from "@/components/home/people-of-malolos";
import { LocalBusinesses } from "@/components/home/local-businesses";
import { MapSection } from "@/components/home/map-section";
import { Stories } from "@/components/home/stories";
import { ThenAndNow } from "@/components/home/then-and-now";
import { UpcomingEvents } from "@/components/home/upcoming-events";
import { getArticles, getDestinations, getFeaturedBusinesses, getUpcomingEvents } from "@/lib/data";

export const metadata: Metadata = {
  title: "Version 1",
  description: "The first Discover Malolos homepage, kept for comparison with the 3D one.",
  alternates: { canonical: "/v1" },
  robots: { index: false, follow: true },
};

/** The first homepage, kept so the two versions can be compared. Search engines are asked not to list it. */
export default async function VersionOnePage() {
  const [destinations, events, businesses, articles] = await Promise.all([
    getDestinations(),
    getUpcomingEvents(3),
    getFeaturedBusinesses(4),
    getArticles(4),
  ]);

  return (
    <>
      <Hero />
      <ThenAndNow />
      <HeritageMosaic />
      <HeritageWalk destinations={destinations} />
      <PeopleOfMalolos />
      <FoodCulture />
      {/* Listings appear once there is something published to list. */}
      {events.length > 0 ? <UpcomingEvents events={events} /> : null}
      <MapSection destinations={destinations} />
      {businesses.length > 0 ? <LocalBusinesses businesses={businesses} /> : null}
      <Stories articles={articles} />
    </>
  );
}
