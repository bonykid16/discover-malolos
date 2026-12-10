"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import type { GalleryItem } from "@/lib/types";

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [category, setCategory] = useState("All");
  const [active, setActive] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const categories = useMemo(() => ["All", ...new Set(items.map((i) => i.category))], [items]);
  const visible = category === "All" ? items : items.filter((i) => i.category === category);
  const current = active !== null ? visible[active] : null;

  function open(index: number) {
    setActive(index);
    dialogRef.current?.showModal();
  }
  function step(delta: number) {
    setActive((i) => (i === null ? i : (i + delta + visible.length) % visible.length));
  }

  return (
    <div>
      {categories.length > 2 ? (
        <div role="group" aria-label="Filter photos" className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={`min-h-10 rounded-full border px-4 text-sm font-medium transition-colors ${
                category === c ? "border-teal bg-teal text-white" : "border-line bg-white text-teal hover:border-teal"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      ) : null}

      <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {visible.map((item, i) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => open(i)}
              className="group relative block w-full overflow-hidden rounded-2xl text-left"
              aria-label={`View larger: ${item.caption}`}
            >
              <Photo
                photo={item.photo}
                ratio="4/3"
                sizes="(min-width: 1024px) 30vw, 50vw"
                imgClassName="transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-10 text-sm font-medium text-white sm:p-4">
                {item.caption}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={() => setActive(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current.close();
        }}
        aria-label={current?.caption ?? "Photo viewer"}
        className="m-auto max-h-[92dvh] w-[min(64rem,94vw)] overflow-hidden rounded-2xl bg-teal-deep p-0 text-white backdrop:bg-black/80"
      >
        {current ? (
          <figure>
            <div className="relative h-[min(70dvh,40rem)] bg-black">
              <Image key={current.id} src={current.photo.src} alt={current.photo.alt} fill sizes="94vw" className="object-contain" />
            </div>
            <figcaption className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <span className="font-serif text-lg">{current.caption}</span>
              {current.photo.credit ? (
                <a href={current.photo.credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-white/70 underline-offset-4 hover:text-white hover:underline">
                  Photo: {current.photo.credit.author} · {current.photo.credit.license}
                </a>
              ) : null}
            </figcaption>
          </figure>
        ) : null}
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close"
          className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full bg-black/50 hover:bg-black/70"
        >
          <X aria-hidden className="size-5" />
        </button>
        {visible.length > 1 ? (
          <>
            <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="absolute left-3 top-[35%] flex size-11 items-center justify-center rounded-full bg-black/50 hover:bg-black/70">
              <ChevronLeft aria-hidden className="size-6" />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next photo" className="absolute right-3 top-[35%] flex size-11 items-center justify-center rounded-full bg-black/50 hover:bg-black/70">
              <ChevronRight aria-hidden className="size-6" />
            </button>
          </>
        ) : null}
      </dialog>
    </div>
  );
}
