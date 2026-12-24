import type { MetadataRoute } from "next";
import { getArticles, getBusinesses, getDestinations, getPastEvents, getUpcomingEvents } from "@/lib/data";
import { site } from "@/lib/site";

const staticPaths = [
  "/",
  "/explore",
  "/heritage",
  "/food",
  "/things-to-do",
  "/events",
  "/businesses",
  "/map",
  "/gallery",
  "/old-photographs",
  "/articles",
  "/about",
  "/contact",
  "/photo-credits",
  "/privacy",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [destinations, businesses, upcoming, past, articles] = await Promise.all([
    getDestinations(),
    getBusinesses(),
    getUpcomingEvents(),
    getPastEvents(50),
    getArticles(),
  ]);

  const paths = [
    ...staticPaths,
    ...destinations.map((d) => `/explore/${d.slug}`),
    ...businesses.map((b) => `/businesses/${b.slug}`),
    ...[...upcoming, ...past].map((e) => `/events/${e.slug}`),
    ...articles.map((a) => `/articles/${a.slug}`),
  ];

  return paths.map((p) => ({ url: new URL(p, site.url).toString() }));
}
