import Image from "next/image";
import type { Photo as PhotoType } from "@/lib/types";

const ratios = {
  "16/9": "aspect-[16/9]",
  "4/3": "aspect-[4/3]",
  "3/2": "aspect-[3/2]",
  "3/4": "aspect-[3/4]",
  "1/1": "aspect-square",
} as const;

type Props = {
  photo: PhotoType | null;
  /** Responsive sizes hint for next/image, e.g. "(min-width: 1024px) 50vw, 100vw". */
  sizes: string;
  ratio?: keyof typeof ratios | "fill";
  className?: string;
  imgClassName?: string;
  preload?: boolean;
  /** Shows a small author/license line in the corner. */
  showCredit?: boolean;
};

/**
 * The one image component for content photos: fixed aspect ratio, cover crop,
 * optimized delivery, and a neutral placeholder when no photo exists yet.
 */
export function Photo({ photo, sizes, ratio = "4/3", className = "", imgClassName = "", preload, showCredit }: Props) {
  const frame = ratio === "fill" ? "absolute inset-0" : `relative ${ratios[ratio]}`;

  if (!photo) {
    return (
      <div
        className={`${frame} flex items-center justify-center overflow-hidden bg-sand text-xs font-medium uppercase tracking-widest text-muted ${className}`}
        role="img"
        aria-label="Photo coming soon"
      >
        Photo coming soon
      </div>
    );
  }

  return (
    <div className={`${frame} overflow-hidden bg-sand ${className}`}>
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        preload={preload}
        fetchPriority={preload ? "high" : undefined}
        className={`object-cover ${imgClassName}`}
      />
      {showCredit && photo.credit ? <PhotoCreditTag credit={photo.credit} /> : null}
    </div>
  );
}

export function PhotoCreditTag({ credit, className = "" }: { credit: NonNullable<PhotoType["credit"]>; className?: string }) {
  return (
    <a
      href={credit.sourceUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`absolute bottom-2 right-2 z-10 inline-flex min-h-6 items-center rounded bg-black/45 px-2 text-[11px] leading-4 text-white/85 backdrop-blur-sm hover:text-white ${className}`}
    >
      Photo: {credit.author} · {credit.license}
    </a>
  );
}
