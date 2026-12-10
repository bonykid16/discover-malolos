import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { MapPreview } from "@/components/map/map-preview";

/** Placeholder shown while a detail page's content streams in. */
export function DetailSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse">
      <div className="h-72 bg-sand/70 sm:h-96" />
      <div className="container-page grid gap-12 py-14 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          {[100, 95, 90, 70].map((w) => (
            <div key={w} className="h-4 rounded bg-sand" style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className="h-48 rounded-2xl bg-sand/70" />
      </div>
    </div>
  );
}

/** Body text for detail pages: comfortable measure and rhythm. */
export function Prose({ paragraphs, className = "" }: { paragraphs: string[]; className?: string }) {
  return (
    <div className={`max-w-prose space-y-5 text-[1.0625rem] leading-[1.8] text-charcoal/90 ${className}`}>
      {paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

/** Sidebar card holding key facts (address, date, contact) on detail pages. */
export function InfoPanel({ title = "Visitor information", children }: { title?: string; children: ReactNode }) {
  return (
    <aside aria-label={title} className="rounded-2xl border border-line bg-white p-6 shadow-card">
      <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-gold-deep">{title}</h2>
      <dl className="mt-4 space-y-4">{children}</dl>
    </aside>
  );
}

export function InfoRow({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-teal" />
      <div className="min-w-0">
        <dt className="text-xs font-medium text-muted">{label}</dt>
        <dd className="mt-0.5 break-words text-sm text-charcoal">{children}</dd>
      </div>
    </div>
  );
}

/** Small single-place map with a directions link (only for verified coordinates). */
export function LocationMap({ name, href, category, latitude, longitude }: { name: string; href: string; category: string; latitude: number; longitude: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
      <div className="h-64">
        <MapPreview
          places={[{ id: href, name, href, category, latitude, longitude }]}
          center={[latitude, longitude]}
          zoom={17}
          numbered={false}
        />
      </div>
      <a
        href={`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=18/${latitude}/${longitude}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-11 items-center justify-center border-t border-line text-sm font-semibold text-teal hover:bg-cream"
      >
        Open in OpenStreetMap
      </a>
    </div>
  );
}
