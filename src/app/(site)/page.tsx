import { ContributeBanner } from "@/components/home/contribute-banner";
import { ExploreCategories } from "@/components/home/explore-categories";
import { FeaturedDestination } from "@/components/home/featured-destination";
import { GalleryPreview } from "@/components/home/gallery-preview";
import { Hero } from "@/components/home/hero";
import { LocalBusinesses } from "@/components/home/local-businesses";
import { MapSection } from "@/components/home/map-section";
import { HomeSearch } from "@/components/home/home-search";
import { UpcomingEvents } from "@/components/home/upcoming-events";
import { getDestinations, getFeaturedBusinesses, getFeaturedDestination, getGallery, getUpcomingEvents } from "@/lib/data";

export default async function HomePage() {
  const [featured, destinations, events, businesses, gallery] = await Promise.all([
    getFeaturedDestination(),
    getDestinations(),
    getUpcomingEvents(3),
    getFeaturedBusinesses(4),
    getGallery(5),
  ]);

  return (
    <>
      <Hero />
      <HomeSearch />
      <ExploreCategories />
      <FeaturedDestination destination={featured} />
      <UpcomingEvents events={events} />
      <LocalBusinesses businesses={businesses} />
      <MapSection destinations={destinations} />
      <GalleryPreview items={gallery} />
      <ContributeBanner />
    </>
  );
}
