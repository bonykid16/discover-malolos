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
  /** Empty when no page is known to show it. */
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

/** A historical marker set up at a place, in the words it carries. */
export type HistoricalMarker = {
  title: string;
  text: string;
  /** Language of the text, for screen readers. */
  lang: string;
  installedBy: string;
  installedOn: string;
};

/** A longer account of a place, shown around its description. */
export type PlaceStory = {
  /** Heading above the description. */
  title: string;
  chaptersTitle: string;
  chapters: { title: string; text: string }[];
  seeTitle: string;
  see: string[];
  closing: string;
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
  /** Opening hours, fees, tips. Only shown when verified and entered in admin. */
  visitorInfo: string | null;
  /** Declared heritage status, where there is one. */
  heritageStatus?: string;
  marker?: HistoricalMarker;
  story?: PlaceStory;
  image: Photo | null;
  featured?: boolean;
};

export type CityEvent = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string[];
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
  description: string[];
  address: string;
  phone: string | null;
  website: string | null;
  socials: { label: string; url: string }[];
  latitude: number | null;
  longitude: number | null;
  image: Photo | null;
  photos: Photo[];
};

export type Article = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  /** Paragraphs of body text. */
  content: string[];
  author: string;
  publishedAt: string;
  image: Photo | null;
};

export type SearchResult = {
  type: "Destination" | "Business" | "Event" | "Article";
  title: string;
  summary: string;
  href: string;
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
