import Image from "next/image";
import type { Photo } from "@/lib/types";

type Props = {
  photo: Photo;
  /** What the photograph shows and when, as documented at its source. */
  caption: string;
  sizes: string;
  className?: string;
};

/**
 * A historical photograph shown as a mounted print: white border, caption and
 * credit underneath. The image itself is shown as published, never re-tinted.
 */
export function ArchivalPrint({ photo, caption, sizes, className = "" }: Props) {
  return (
    <figure className={className}>
      <div className="bg-[#fbf8f1] p-2.5 shadow-[0_1px_2px_rgb(0_0_0/0.12),0_14px_30px_-14px_rgb(60_40_10/0.45)] sm:p-3">
        <div className="relative" style={{ aspectRatio: `${photo.width} / ${photo.height}` }}>
          <Image src={photo.src} alt={photo.alt} fill sizes={sizes} className="object-cover" />
        </div>
      </div>
      <figcaption className="mt-3 text-[13px] leading-snug text-current/80">
        {caption}
        {photo.credit ? (
          <>
            {" "}
            <a href={photo.credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-6 items-center underline-offset-2 opacity-80 hover:underline hover:opacity-100">
              {photo.credit.author}, {photo.credit.license}
            </a>
          </>
        ) : null}
      </figcaption>
    </figure>
  );
}
