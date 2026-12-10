"use client";

import dynamic from "next/dynamic";
import type { LeafletMapProps } from "./leaflet-map";

// Leaflet touches `window`, so it only loads in the browser.
const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-sand text-sm text-muted" role="status">
      Loading map…
    </div>
  ),
});

export function MapPreview(props: LeafletMapProps) {
  return <LeafletMap {...props} />;
}
