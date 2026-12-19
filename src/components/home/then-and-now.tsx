"use client";

import Image from "next/image";
import { useState } from "react";
import { photos } from "@/data/photos";
import { FocusHeading, Words } from "@/components/ui/focus-heading";

const then = photos["congress-1898"];
const now = photos["barasoain-interior"];

/**
 * The same nave of Barasoain Church in 1898 and in 2025, compared with a drag handle.
 * A native range input drives it, so it works with a mouse, touch and the keyboard.
 */
export function ThenAndNow() {
  const [pos, setPos] = useState(50);

  return (
    <section aria-labelledby="then-now-title" className="bg-paper py-20 text-charcoal lg:py-28">
      <div className="container-page">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <FocusHeading id="then-now-title" className="text-4xl leading-[1.05] text-teal sm:text-5xl lg:col-span-7">
            <Words text="The same nave," /> <em className="not-italic text-sepia"><Words text="1898 and today." from={3} /></em>
          </FocusHeading>
          <p className="max-w-md text-[17px] leading-relaxed text-charcoal/80 lg:col-span-5">
            Drag across the photograph. On the left, delegates fill Barasoain Church for the opening of the Malolos Congress. On the
            right, the same view down the aisle in 2025.
          </p>
        </div>

        <figure className="mt-12">
          <div className="relative aspect-[707/446] w-full select-none overflow-clip bg-sand shadow-print">
            <Image src={now.src} alt={now.alt} fill sizes="(min-width: 1280px) 1200px, 94vw" className="object-cover" />
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              <Image src={then.src} alt={then.alt} fill sizes="(min-width: 1280px) 1200px, 94vw" className="object-cover sepia-[.35]" />
            </div>

            <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-teal-deep/70 px-3 py-1 font-serif text-lg text-white">
              1898
            </span>
            <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-teal-deep/70 px-3 py-1 font-serif text-lg text-white">
              2025
            </span>

            <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white" style={{ left: `${pos}%` }}>
              <span className="absolute left-1/2 top-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-teal-deep/80 text-white">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m9 6-6 6 6 6M15 6l6 6-6 6" />
                </svg>
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={pos}
              onChange={(e) => setPos(Number(e.target.value))}
              aria-label="Compare 1898 and 2025: move left to see more of today, right to see more of 1898"
              aria-valuetext={`${pos}% showing 1898`}
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>

          <figcaption className="mt-4 flex flex-col gap-1 text-[13px] text-charcoal/70 sm:flex-row sm:justify-between">
            <span>
              1898: opening of the Malolos Congress ·{" "}
              <a href={then.credit?.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-teal">
                {then.credit?.author}, {then.credit?.license}
              </a>
            </span>
            <span>
              2025: the nave today ·{" "}
              <a href={now.credit?.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-teal">
                {now.credit?.author}, {now.credit?.license}
              </a>
            </span>
          </figcaption>
        </figure>

        <dl className="mt-14 grid gap-8 border-t border-line pt-10 sm:grid-cols-3">
          <div>
            <dt className="font-serif text-2xl text-sepia">15 September 1898</dt>
            <dd className="mt-2 text-[15px] leading-relaxed text-charcoal/80">The Malolos Congress opens in Barasoain Church.</dd>
          </div>
          <div>
            <dt className="font-serif text-2xl text-sepia">The Malolos Constitution</dt>
            <dd className="mt-2 text-[15px] leading-relaxed text-charcoal/80">Drafted here; the first republican constitution in Asia.</dd>
          </div>
          <div>
            <dt className="font-serif text-2xl text-sepia">23 January 1899</dt>
            <dd className="mt-2 text-[15px] leading-relaxed text-charcoal/80">The First Philippine Republic is inaugurated in the same church.</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
