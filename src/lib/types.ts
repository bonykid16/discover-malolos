/**
 * Content types shared by the public site and (later) the admin dashboard.
 * Field names mirror the planned Supabase schema so the data layer can swap
 * from sample data to database queries without touching components.
 */

export type PublicationStatus = "draft" | "published" | "archived";

export type PhotoCredit = {
  author: string;
  license: string;
  licenseUrl?: string;
  sourceUrl: string;
};

export type Photo = {
  src: string;
  alt: string;
  width: number;
  height: number;
  credit?: PhotoCredit;
};

export type Category = {
  slug: string;
  name: string;
  description?: string;
};

export type Destination = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  summary: string;
  description: string[];
  address: string;
  latitude: number | null;
  longitude: number | null;
  /** Where the coordinates were verified, e.g. a Wikidata item. */
  coordinateSource?: string;
  image: Photo | null;
  featured?: boolean;
};

export type CityEvent = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  startsAt: string;
  endsAt: string | null;
  location: string;
  image: Photo | null;
};

export type Business = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  summary: string;
  address: string;
  image: Photo | null;
};

export type GalleryItem = {
  id: string;
  caption: string;
  category: string;
  photo: Photo;
};

export type SiteSettings = {
  siteName: string;
  tagline: string;
  contactEmail: string | null;
  contactPhone: string | null;
  contactAddress: string | null;
  socials: { label: "Facebook" | "Instagram" | "YouTube" | "TikTok" | "X"; url: string }[];
};
