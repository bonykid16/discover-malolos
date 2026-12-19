import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import type { Destination } from "@/lib/types";
import { FocusHeading, Words } from "@/components/ui/focus-heading";

/* Walk order through the old town center. Only places with recorded coordinates are drawn. */
const ROUTE = ["barasoain-church", "casa-real-shrine", "malolos-cathedral"];

type Stop = Destination & { latitude: number; longitude: number };

/** Straight-line distance in metres between two coordinates (haversine). */
function metres(a: Stop, b: Stop) {
  const rad = Math.PI / 180;
  const dLat = (b.latitude - a.latitude) * rad;
  const dLon = (b.longitude - a.longitude) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(dLon / 2) ** 2;
  return 6371000 * 2 * Math.asin(Math.sqrt(h));
}

/** "A day in Malolos": the heritage walk as numbered stops, plotted from each place's own coordinates. */
export function HeritageWalk({ destinations }: { destinations: Destination[] }) {
  const stops = ROUTE.map((slug) => destinations.find((d) => d.slug === slug)).filter(
    (d): d is Stop => d != null && d.latitude != null && d.longitude != null,
  );
  if (stops.length < 2) return null;

  const legs = stops.slice(1).map((s, i) => Math.round(metres(stops[i], s) / 10) * 10);
  const total = legs.reduce((a, b) => a + b, 0);

  return (
    <section aria-labelledby="walk-title" className="bg-teal-deep py-20 text-white lg:py-28">
      <div className="container-page grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <FocusHeading id="walk-title" className="text-4xl leading-[1.05] sm:text-5xl">
            <Words text="A morning" /> <em className="not-italic block text-gold"><Words text="on foot." from={2} /></em>
          </FocusHeading>
          <p className="mt-6 max-w-sm text-[17px] leading-relaxed text-white/80">
            The three landmarks of the Republic are close together: about {total} metres from first to last, measured in straight
            lines. Start at Barasoain and finish in the Cathedral plaza.
          </p>
          <RouteSketch stops={stops} />
          <Link href="/map" className="group mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-gold">
            <span className="border-b border-gold/40 pb-0.5 group-hover:border-gold">Open the full map</span>
            <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <ol className="grid gap-10 sm:grid-cols-3 sm:gap-6 lg:col-span-8">
          {stops.map((s, i) => (
            <li key={s.slug} className="motion-reveal relative">
              <Photo photo={s.image} ratio="3/4" sizes="(min-width: 1024px) 22vw, (min-width: 640px) 31vw, 92vw" showCredit />
              <p className="mt-5 flex items-baseline gap-3">
                <span className="font-serif text-4xl text-gold">{i + 1}</span>
                <span className="text-[13px] uppercase tracking-[0.2em] text-white/60">
                  {i === 0 ? "Start here" : `${legs[i - 1]} m from stop ${i}`}
                </span>
              </p>
              <h3 className="mt-2 font-serif text-2xl leading-tight">
                <Link href={`/explore/${s.slug}`} className="hover:text-gold">
                  {s.name}
                </Link>
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-white/75">{s.summary}</p>
            </li>
          ))}
        </ol>
      </div>
      <p className="container-page mt-12 text-[12px] text-white/50">
        Distances are straight lines between the places&apos; recorded coordinates; the walk along the streets is a little longer.
      </p>
    </section>
  );
}

/** A small sketch of the route, drawn to scale from the coordinates. Not a street map. */
function RouteSketch({ stops }: { stops: Stop[] }) {
  const W = 300;
  const H = 210;
  const pad = 28;
  const labelRoom = 130; /* keep space on the right for the place names */
  const midLat = (stops.reduce((a, s) => a + s.latitude, 0) / stops.length) * (Math.PI / 180);
  const pts = stops.map((s) => ({ x: s.longitude * Math.cos(midLat), y: -s.latitude }));
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  const k = Math.min((W - pad * 2 - labelRoom) / (maxX - minX || 1), (H - pad * 2) / (maxY - minY || 1));
  const xy = pts.map((p) => ({
    x: (W - labelRoom) / 2 + (p.x - (minX + maxX) / 2) * k,
    y: H / 2 + (p.y - (minY + maxY) / 2) * k,
  }));
  /* Scale bar: 100 m in sketch units (1 degree of latitude is about 111,320 m). */
  const bar = (100 / 111320) * k;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Sketch of the walk: Barasoain Church to the north, Casa Real Shrine, then Malolos Cathedral to the south" className="mt-10 w-full max-w-[320px]">
      <polyline points={xy.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="var(--color-gold)" strokeWidth="1.5" strokeDasharray="4 5" />
      {xy.map((p, i) => (
        <g key={stops[i].slug}>
          <circle cx={p.x} cy={p.y} r="11" fill="var(--color-gold)" />
          <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--color-teal-deep)">
            {i + 1}
          </text>
          <text x={p.x + 18} y={p.y + 4} fontSize="11" fill="rgb(255 255 255 / 0.75)">
            {stops[i].name}
          </text>
        </g>
      ))}
      <g stroke="rgb(255 255 255 / 0.5)" strokeWidth="1">
        <path d={`M8 ${H - 10}h${bar}M8 ${H - 14}v8M${8 + bar} ${H - 14}v8`} />
      </g>
      <text x={8 + bar + 6} y={H - 6} fontSize="10" fill="rgb(255 255 255 / 0.6)">
        100 m
      </text>
      <text x={W - 12} y="16" textAnchor="middle" fontSize="11" fill="rgb(255 255 255 / 0.6)">
        N
      </text>
      <path d={`M${W - 12} 22v14`} stroke="rgb(255 255 255 / 0.6)" strokeWidth="1" />
    </svg>
  );
}
