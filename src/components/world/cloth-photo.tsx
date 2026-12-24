"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Photo, PhotoCreditTag } from "@/components/ui/photo";
import type { Photo as PhotoType } from "@/lib/types";

type Props = {
  photo: PhotoType;
  sizes: string;
  /** Sets the banner's shape, e.g. "aspect-[4/3]". */
  className?: string;
  /** A name tag at the foot that links to the place. */
  href?: string;
  label?: string;
};

/**
 * A photograph hung from a rod like a fiesta banner: it waves in the wind and gives way under the
 * pointer. Visitors who reduce motion, and browsers without WebGL, get the flat photograph.
 */
export function ClothPhoto({ photo, sizes, className = "aspect-[4/3]", href, label }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const [waving, setWaving] = useState(false);

  useEffect(() => {
    const el = frame.current!;
    const img = el.querySelector("img");
    if (!img || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop: (() => void) | null = null;
    let gone = false;
    const hang = async () => {
      if (!img.naturalWidth) return;
      try {
        const { hangCloth } = await import("./cloth");
        if (gone || stop) return;
        stop = hangCloth(el, img);
        setWaving(stop !== null);
      } catch (err) {
        console.warn("Cloth effect unavailable; showing the flat photo.", err);
      }
    };
    if (img.complete) void hang();
    else img.addEventListener("load", hang, { once: true });
    return () => {
      gone = true;
      img.removeEventListener("load", hang);
      stop?.();
      setWaving(false);
    };
  }, []);

  return (
    <div className="group relative h-full">
      <span aria-hidden className="absolute -inset-x-3 -top-1.5 z-10 h-2 rounded-full bg-teal shadow-card before:absolute before:-left-1 before:-top-1 before:size-4 before:rounded-full before:bg-gold after:absolute after:-right-1 after:-top-1 after:size-4 after:rounded-full after:bg-gold" />
      <div className={`relative ${className}`}>
        <div ref={frame} className="absolute inset-0">
          <Photo photo={photo} ratio="fill" sizes={sizes} className={waving ? "opacity-0" : ""} />
        </div>
        {href ? (
          <Link href={href} className="absolute bottom-10 left-4 z-10 bg-cream px-4 py-2 font-serif text-xl leading-tight text-teal shadow-card group-hover:bg-gold sm:text-2xl">
            {label}
          </Link>
        ) : null}
        {photo.credit ? <PhotoCreditTag credit={photo.credit} /> : null}
      </div>
    </div>
  );
}
