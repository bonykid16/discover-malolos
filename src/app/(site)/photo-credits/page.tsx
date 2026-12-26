import type { Metadata } from "next";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import { allPhotoCredits } from "@/data/photos";

export const metadata: Metadata = {
  title: "Photo Credits",
  description: "Authors, licenses and sources for the photographs used on Discover Malolos.",
  alternates: { canonical: "/photo-credits" },
};

export default function PhotoCreditsPage() {
  return (
    <div className="container-page py-16 lg:py-20">
      <SectionHeading
        as="h1"
        eyebrow="Attribution"
        title="Photo Credits"
        description="Most photographs on this site come from Wikimedia Commons and are used under the licenses listed below. Some old photographs come from other collections; where a photographer or date is not known, it says so. Some images are resized or cropped for display."
      />
      <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {allPhotoCredits.map((p) => (
          <li key={p.key} className="overflow-hidden rounded-2xl bg-white shadow-card">
            <Photo photo={p} ratio="3/2" sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" />
            <div className="space-y-1 p-5 text-sm">
              <p className="font-semibold text-charcoal">{p.title}</p>
              <p className="text-muted">By {p.credit?.author}</p>
              <p className="text-muted">
                License:{" "}
                {p.credit?.licenseUrl ? (
                  <a href={p.credit.licenseUrl} target="_blank" rel="noopener noreferrer" className="text-teal underline underline-offset-2">
                    {p.credit.license}
                  </a>
                ) : (
                  p.credit?.license
                )}
              </p>
              {p.credit?.sourceUrl ? (
                <a href={p.credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-block text-teal underline underline-offset-2">
                  {p.credit.sourceUrl.includes("commons.wikimedia.org") ? "View source on Wikimedia Commons" : "See the source"}
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
