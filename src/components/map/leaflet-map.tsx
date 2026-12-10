"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import Link from "next/link";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";

export type MapPlace = {
  id: string;
  name: string;
  href: string;
  category: string;
  latitude: number;
  longitude: number;
};

/** City-center coordinates of Malolos (Wikidata Q2180). */
export const MALOLOS_CENTER: [number, number] = [14.8436, 120.8114];

// A brand-colored pin drawn with CSS/SVG (colors from the theme tokens), so no default Leaflet image assets are needed.
function pin(label: string) {
  return L.divIcon({
    className: "",
    iconSize: [34, 44],
    iconAnchor: [17, 42],
    popupAnchor: [0, -38],
    html: `<span aria-hidden="true" style="position:relative;display:block;width:34px;height:44px;filter:drop-shadow(0 2px 3px rgb(0 0 0 / .35));">
      <svg width="34" height="44" viewBox="0 0 34 44" style="display:block"><path d="M17 1C8.2 1 1 8 1 16.7 1 28.5 17 43 17 43s16-14.5 16-26.3C33 8 25.8 1 17 1z" style="fill:var(--color-teal);stroke:var(--color-gold);stroke-width:2"/></svg>
      <span style="position:absolute;left:0;top:10px;width:34px;text-align:center;font:700 13px/1 system-ui,sans-serif;color:var(--color-gold);">${label}</span>
    </span>`,
  });
}

export type LeafletMapProps = {
  places: MapPlace[];
  center?: [number, number];
  zoom?: number;
  className?: string;
  scrollWheelZoom?: boolean;
  /** Show numbers on pins (matching a numbered list) instead of a dot. */
  numbered?: boolean;
};

export default function LeafletMap({
  places,
  center = MALOLOS_CENTER,
  zoom = 16,
  className = "",
  scrollWheelZoom = false,
  numbered = true,
}: LeafletMapProps) {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom={scrollWheelZoom}
      className={className}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      {places.map((p, i) => (
        <Marker key={p.id} position={[p.latitude, p.longitude]} icon={pin(numbered ? String(i + 1) : "●")} title={p.name} alt={p.name}>
          <Popup>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-gold-deep">{p.category}</span>
            <strong className="mt-1 block font-serif text-base text-teal">{p.name}</strong>
            <Link href={p.href} className="mt-2 inline-block text-xs font-semibold">
              View details →
            </Link>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
