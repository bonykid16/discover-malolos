import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import * as sample from "@/data/sample";
import type {
  Article,
  Business,
  Category,
  CityEvent,
  Destination,
  GalleryItem,
  SearchResult,
  SiteSettings,
} from "./types";

/**
 * Single read API for public content.
 * Phase 2/3: backed by sample data. Phase 4 replaces these bodies with
 * Supabase queries (published rows only) — call sites stay the same.
 * Every read is cached and tagged so admin edits can revalidate by tag.
 */

/* ---------- Destinations ---------- */

export async function getDestinations(categorySlug?: string): Promise<Destination[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("destinations");
  return categorySlug ? sample.destinations.filter((d) => d.category.slug === categorySlug) : sample.destinations;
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

export async function getDestinationCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("destinations", "categories");
  const seen = new Map<string, Category>();
  for (const d of sample.destinations) seen.set(d.category.slug, d.category);
  return [...seen.values()];
}

/* ---------- Events ---------- */

export async function getUpcomingEvents(limit?: number): Promise<CityEvent[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("events");
  const now = Date.now();
  const upcoming = sample.events
    .filter((e) => new Date(e.endsAt ?? e.startsAt).getTime() >= now)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return limit ? upcoming.slice(0, limit) : upcoming;
}

export async function getPastEvents(limit = 6): Promise<CityEvent[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("events");
  const now = Date.now();
  return sample.events
    .filter((e) => new Date(e.endsAt ?? e.startsAt).getTime() < now)
    .sort((a, b) => b.startsAt.localeCompare(a.startsAt))
    .slice(0, limit);
}

export async function getEventBySlug(slug: string): Promise<CityEvent | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("events");
  return sample.events.find((e) => e.slug === slug) ?? null;
}

/* ---------- Businesses ---------- */

export async function getBusinesses(categorySlug?: string): Promise<Business[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("businesses");
  const list = categorySlug ? sample.businesses.filter((b) => b.category.slug === categorySlug) : sample.businesses;
  return [...list].sort((a, b) => a.name.localeCompare(b.name));
}

export async function getFeaturedBusinesses(limit = 4): Promise<Business[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("businesses");
  return sample.businesses.slice(0, limit);
}

export async function getBusinessBySlug(slug: string): Promise<Business | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("businesses");
  return sample.businesses.find((b) => b.slug === slug) ?? null;
}

/* ---------- Articles ---------- */

export async function getArticles(limit?: number): Promise<Article[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  const list = [...sample.articles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return limit ? list.slice(0, limit) : list;
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  return sample.articles.find((a) => a.slug === slug) ?? null;
}

/* ---------- Gallery & settings ---------- */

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

/* ---------- Search ---------- */

export type SearchType = "all" | "destinations" | "businesses" | "events" | "articles";

/**
 * Case-insensitive search across published content.
 * Phase 6 moves this into Postgres full-text search; the signature stays.
 */
export async function searchContent(query: string, type: SearchType = "all"): Promise<SearchResult[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("destinations", "businesses", "events", "articles");
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  const matches = (...fields: (string | null | undefined)[]) => {
    const hay = fields.filter(Boolean).join(" ").toLowerCase();
    return terms.every((t) => hay.includes(t));
  };

  const results: SearchResult[] = [];
  if (type === "all" || type === "destinations") {
    for (const d of sample.destinations)
      if (matches(d.name, d.summary, d.category.name, d.address, ...d.description))
        results.push({ type: "Destination", title: d.name, summary: d.summary, href: `/explore/${d.slug}`, image: d.image });
  }
  if (type === "all" || type === "businesses") {
    for (const b of sample.businesses)
      if (matches(b.name, b.summary, b.category.name, b.address, ...b.description))
        results.push({ type: "Business", title: b.name, summary: b.summary, href: `/businesses/${b.slug}`, image: b.image });
  }
  if (type === "all" || type === "events") {
    for (const e of sample.events)
      if (matches(e.title, e.summary, e.location, ...e.description))
        results.push({ type: "Event", title: e.title, summary: e.summary, href: `/events/${e.slug}`, image: e.image });
  }
  if (type === "all" || type === "articles") {
    for (const a of sample.articles)
      if (matches(a.title, a.excerpt, a.author, ...a.content))
        results.push({ type: "Article", title: a.title, summary: a.excerpt, href: `/articles/${a.slug}`, image: a.image });
  }
  return results;
}

/* ---------- Static params ---------- */

/** Placeholder slug used when a list is empty at build time (Cache Components needs ≥1 param). */
export const PLACEHOLDER_SLUG = "__placeholder__";

export function toStaticParams(items: { slug: string }[]) {
  return items.length > 0 ? items.map((i) => ({ slug: i.slug })) : [{ slug: PLACEHOLDER_SLUG }];
}
