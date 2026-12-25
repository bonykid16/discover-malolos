"use client";

import { useEffect, useRef, useState } from "react";
import type { House, View } from "./casa-real-scene";

const views: { id: View; label: string }[] = [
  { id: "corner", label: "Corner" },
  { id: "street", label: "Street side" },
  { id: "garden", label: "Garden side" },
];

/** Casa Real in 3D. The model is fetched and built only when it is about to come into view. */
export function CasaRealView() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const house = useRef<House | null>(null);
  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");

  useEffect(() => {
    const canvas = canvasRef.current!;
    let left = false;
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        void import("./casa-real-scene")
          .then(({ openHouse }) => {
            if (left) return;
            house.current = openHouse(canvas, {
              reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
              onReady: () => setState("ready"),
            });
          })
          .catch((err) => {
            console.warn("The 3D model could not be opened.", err);
            if (!left) setState("failed");
          });
      },
      { rootMargin: "300px" },
    );
    near.observe(canvas);
    return () => {
      left = true;
      near.disconnect();
      house.current?.dispose();
      house.current = null;
    };
  }, []);

  if (state === "failed") return null;
  return (
    <section aria-labelledby="model-title" className="container-page pt-14 lg:pt-20">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <h2 id="model-title" className="text-3xl leading-tight text-teal sm:text-4xl">
            Walk around Casa Real
          </h2>
          <p className="mt-3 max-w-[56ch] leading-relaxed text-muted">Drag to turn the house, or choose a side.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {views.map((v) => (
            <button
              key={v.id}
              type="button"
              disabled={state !== "ready"}
              onClick={() => house.current?.look(v.id)}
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
          aria-label="3D model of Casa Real Shrine: a two-storey grey house with a red tiled roof, a white porch and balcony on the street, and a long white terrace on the garden side"
          className={`absolute inset-0 size-full cursor-grab transition-opacity duration-700 active:cursor-grabbing ${state === "ready" ? "opacity-100" : "opacity-0"}`}
        />
        {state === "waiting" ? <p className="absolute inset-0 grid place-items-center text-sm text-charcoal">Building the model…</p> : null}
      </div>
      <p className="mt-3 text-sm text-muted">An illustration made from photographs, not a measured survey. Parts no photograph shows are left plain.</p>
    </section>
  );
}
