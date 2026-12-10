import type { Metadata } from "next";
import type { Photo } from "./types";

/** Consistent title / description / canonical / Open Graph for a page. */
export function pageMetadata({
  title,
  description,
  path,
  image,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  image?: Photo | null;
  type?: "website" | "article";
}): Metadata {
  const images = image ? [{ url: image.src, width: image.width, height: image.height, alt: image.alt }] : undefined;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type, ...(images ? { images } : {}) },
  };
}

export const notFoundMetadata: Metadata = { title: "Not found", robots: { index: false } };
