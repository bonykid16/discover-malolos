import type { MapPlace } from "@/components/map/leaflet-map";
import type { Destination } from "./types";

/** Only destinations with verified coordinates become map places. */
export function toMapPlaces(destinations: Destination[]): MapPlace[] {
  return destinations.flatMap((d) =>
    d.latitude !== null && d.longitude !== null
      ? [{ id: d.id, name: d.name, href: `/explore/${d.slug}`, category: d.category.name, latitude: d.latitude, longitude: d.longitude }]
      : [],
  );
}
