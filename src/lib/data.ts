import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import * as sample from "@/data/sample";
import type { Business, CityEvent, Destination, GalleryItem, SiteSettings } from "./types";

/**
 * Single read API for public content.
 * Phase 2/3: backed by sample data. Phase 4 replaces these bodies with
 * Supabase queries (published rows only) — call sites stay the same.
 * Every read is cached and tagged so admin edits can revalidate by tag.
 */

export async function getDestinations(): Promise<Destination[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("destinations");
  return sample.destinations;
}

export async function getDestinationBySlug(slug: string): Promise<Destination | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("destinations");
  return sample.destinations.find((d) => d.slug === slug) ?? null;
}

export async function getFeaturedDestination(): Promise<Destination | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("destinations", "settings");
  return sample.destinations.find((d) => d.featured) ?? sample.destinations[0] ?? null;
}

export async function getUpcomingEvents(limit = 3): Promise<CityEvent[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("events");
  const now = Date.now();
  return sample.events
    .filter((e) => new Date(e.endsAt ?? e.startsAt).getTime() >= now)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .slice(0, limit);
}

export async function getFeaturedBusinesses(limit = 4): Promise<Business[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("businesses");
  return sample.businesses.slice(0, limit);
}

export async function getGallery(limit?: number): Promise<GalleryItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("gallery");
  return limit ? sample.gallery.slice(0, limit) : sample.gallery;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  return sample.settings;
}
