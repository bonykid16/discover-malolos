"use client";

import dynamic from "next/dynamic";
import type { MapPlace } from "./leaflet-map";

// Leaflet touches `window`, so it only loads in the browser.
const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-sand text-sm text-muted" role="status">
      Loading map…
    </div>
  ),
});

export function MapPreview({ places }: { places: MapPlace[] }) {
  return <LeafletMap places={places} zoom={16} />;
}
