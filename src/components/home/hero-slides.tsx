"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { photos } from "@/data/photos";
import type { Photo } from "@/lib/types";

type Slide = { name: string; photo: Photo | null; position: string; layered?: boolean };

const slides: Slide[] = [
  // Drawn in two layers (sky, then the church cut out of the same photo) for a scroll parallax.
  { name: "Barasoain Church", photo: photos["barasoain-church"], position: "30% center", layered: true },
  { name: "Malolos Cathedral", photo: photos["malolos-cathedral"], position: "center 35%" },
  { name: "Casa Real Shrine", photo: photos["casa-real"], position: "center" },
  { name: "Singkaban Festival 2025, Paseo del Congreso", photo: photos["singkaban-festival-3"], position: "center 40%" },
  { name: "Jose C. Cojuangco ancestral house", photo: photos["cojuangco-house"], position: "center 40%" },
];

const INTERVAL = 7000;
const layeredSizes = "(max-aspect-ratio: 4/3) 134vh, 100vw";
const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * The hero background: photographs of Malolos that cross-fade with a slow
 * zoom. Visitors can pause it or pick a slide; it starts paused for anyone
 * whose device asks for reduced motion.
 */
export function HeroSlides() {
  const [active, setActive] = useState(0);
  // The visitor's own play/pause choice; until they make one, follow their motion setting.
  const [choice, setChoice] = useState<boolean | null>(null);
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(REDUCE).matches, () => false);
  const playing = choice ?? !reduced;

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setActive((i) => (i + 1) % slides.length), INTERVAL);
    return () => clearTimeout(t);
  }, [playing, active]);

  const current = slides[active];

  return (
    <>
      {slides.map((s, i) => {
        if (!s.photo) return null;
        const on = i === active;
        const fade = `absolute inset-0 overflow-clip transition-opacity duration-[1600ms] ease-in-out ${on ? "opacity-100" : "opacity-0"}`;
        if (s.layered) {
          return (
            <div key={s.name} aria-hidden={!on} className={fade}>
              {/* The stage covers the hero like object-cover does, so both layers share one coordinate system. */}
              <div className="absolute left-[calc((100cqw-max(100cqw,133.4cqh))*.3)] top-[calc((100cqh-max(100cqh,74.96cqw))*.5)] h-[max(100cqh,74.96cqw)] w-[max(100cqw,133.4cqh)]">
                <div className="parallax-sky absolute inset-0">
                  <Image src="/images/barasoain-sky.jpg" alt="" fill preload fetchPriority="high" sizes={layeredSizes} className="object-cover" />
                </div>
                <Image
                  src="/images/barasoain-church-front.webp"
                  alt={on ? s.photo.alt : ""}
                  fill
                  preload
                  sizes={layeredSizes}
                  className="object-cover"
                />
              </div>
              <div className="absolute inset-x-0 bottom-14 z-10 md:bottom-16">
                <div className="container-page text-white [text-shadow:0_1px_10px_rgb(0_0_0/.35)]">
                  <p className="max-w-64 text-[11px] font-semibold uppercase leading-relaxed tracking-[.22em]">
                    Where the First Philippine Republic was inaugurated, 23 January 1899
                  </p>
                  <p className="mt-3 text-[11px] tracking-[.2em] text-white/80">14.8464° N · 120.8123° E</p>
                </div>
              </div>
            </div>
          );
        }
        return (
          <div key={s.name} aria-hidden={!on} className={fade}>
            <Image
              src={s.photo.src}
              alt={on ? s.photo.alt : ""}
              fill
              sizes="100vw"
              className={`object-cover ${on && playing ? "motion-kenburns" : ""}`}
              style={{ objectPosition: s.position }}
            />
          </div>
        );
      })}

      {/* Slide controls and the current photo's credit. */}
      <div className="absolute inset-x-0 bottom-14 z-10 md:bottom-16">
        <div className="container-page flex items-center justify-end gap-4">
          <p className="hidden min-w-0 text-right text-[11px] leading-tight text-white/70 md:block">
            <span className="block font-serif text-sm text-white/90">{current.name}</span>
            {current.photo?.credit ? (
              <a
                href={current.photo.credit.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-6 items-center hover:text-white"
              >
                Photo: {current.photo.credit.author}, {current.photo.credit.license}
                {current.layered ? ", sky separated for this layout" : ""}
              </a>
            ) : null}
          </p>
          <div className="flex items-center gap-1 rounded-full bg-teal-deep/50 px-1.5 backdrop-blur-sm">
            {slides.map((s, i) => (
              <button
                key={s.name}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1} of ${slides.length}: ${s.name}`}
                aria-current={i === active}
                className="group flex size-8 items-center justify-center"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-500 ${
                    i === active ? "w-5 bg-gold" : "w-1.5 bg-white/60 group-hover:bg-white"
                  }`}
                />
              </button>
            ))}
            <button
              type="button"
              onClick={() => setChoice(!playing)}
              aria-label={playing ? "Pause the slideshow" : "Play the slideshow"}
              className="flex size-8 items-center justify-center text-white/85 hover:text-white"
            >
              {playing ? <Pause aria-hidden className="size-3.5" /> : <Play aria-hidden className="size-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
