"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { MapPlace } from "./leaflet-map";
import { MapPreview } from "./map-preview";

export function MapExplorer({ places }: { places: MapPlace[] }) {
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => ["All", ...new Set(places.map((p) => p.category))], [places]);
  const visible = category === "All" ? places : places.filter((p) => p.category === category);

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      <div className="order-2 lg:order-1">
        {categories.length > 2 ? (
          <div role="group" aria-label="Filter places" className="flex flex-wrap gap-2">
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
        <ol className="mt-4 space-y-2">
          {visible.map((p, i) => (
            <li key={p.id}>
              <Link href={p.href} className="group flex min-h-14 items-center gap-3 rounded-xl border border-line bg-white px-3 hover:border-teal">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-teal text-xs font-semibold text-gold">{i + 1}</span>
                <span>
                  <span className="block text-sm font-semibold text-teal group-hover:underline">{p.name}</span>
                  <span className="block text-xs text-muted">{p.category}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
      <div className="order-1 h-[60dvh] min-h-[22rem] overflow-hidden rounded-2xl border border-line shadow-card lg:order-2 lg:h-[70dvh]">
        <MapPreview places={visible} zoom={16} scrollWheelZoom />
      </div>
    </div>
  );
}
