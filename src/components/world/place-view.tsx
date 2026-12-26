"use client";

import { useEffect, useRef, useState } from "react";
import { placeModels } from "./place-models";
import type { Place } from "./place-scene";

/** A place in 3D. The model is fetched and built only when it is about to come into view. */
export function PlaceModelView({ slug }: { slug: string }) {
  const place = placeModels[slug];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const opened = useRef<Place | null>(null);
  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");

  useEffect(() => {
    const canvas = canvasRef.current!;
    const gone = new AbortController();
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        void import("./place-scene")
          .then(async ({ openPlace }) => {
            if (gone.signal.aborted) return;
            opened.current = await openPlace(canvas, place, {
              reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
              signal: gone.signal,
              onReady: () => setState("ready"),
            });
          })
          .catch((err) => {
            console.warn("The 3D model could not be opened.", err);
            if (!gone.signal.aborted) setState("failed");
          });
      },
      { rootMargin: "300px" },
    );
    near.observe(canvas);
    return () => {
      gone.abort();
      near.disconnect();
      opened.current?.dispose();
      opened.current = null;
    };
  }, [place]);

  if (state === "failed") return null;
  return (
    <section aria-labelledby="model-title" className="container-page pt-14 lg:pt-20">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <h2 id="model-title" className="text-3xl leading-tight text-teal sm:text-4xl">
            {place.title}
          </h2>
          <p className="mt-3 max-w-[56ch] leading-relaxed text-muted">{place.hint}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {place.views.map((v, i) => (
            <button
              key={v.label}
              type="button"
              disabled={state !== "ready"}
              onClick={() => opened.current?.look(i)}
              className="inline-flex min-h-11 items-center rounded-full border border-teal/25 bg-cream px-5 text-sm font-semibold text-teal transition-colors hover:bg-teal hover:text-white disabled:opacity-40"
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>
      <div className="relative mt-6 aspect-square max-h-[78svh] w-full overflow-clip rounded-2xl bg-sand sm:aspect-[16/9]">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={place.alt}
          className={`absolute inset-0 size-full cursor-grab transition-opacity duration-700 active:cursor-grabbing ${state === "ready" ? "opacity-100" : "opacity-0"}`}
        />
        {state === "waiting" ? <p className="absolute inset-0 grid place-items-center text-sm text-charcoal">Building the model…</p> : null}
      </div>
      <p className="mt-3 text-sm text-muted">An illustration made from photographs, not a measured survey. Parts no photograph shows are left plain.</p>
    </section>
  );
}
