import Link from "next/link";
import { CalendarDays, Images, Landmark, MapPin, Store, UtensilsCrossed } from "lucide-react";

const items = [
  { label: "Heritage Sites", href: "/heritage", icon: Landmark },
  { label: "Food & Dining", href: "/food", icon: UtensilsCrossed },
  { label: "Events & Festivals", href: "/events", icon: CalendarDays },
  { label: "Business Directory", href: "/businesses", icon: Store },
  { label: "Interactive Map", href: "/map", icon: MapPin },
  { label: "Photo Gallery", href: "/gallery", icon: Images },
];

export function QuickDiscovery() {
  return (
    <nav aria-label="Quick discovery" className="container-page relative z-10 -mt-16">
      <ul className="grid grid-cols-2 gap-1 rounded-2xl border border-line bg-white p-2 shadow-lift sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-line">
        {items.map(({ label, href, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="group flex min-h-16 items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-cream lg:justify-center lg:rounded-none lg:first:rounded-l-xl"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sand text-teal transition-colors group-hover:bg-gold group-hover:text-teal-deep">
                <Icon aria-hidden className="size-5" strokeWidth={1.7} />
              </span>
              <span className="text-sm font-medium leading-tight text-charcoal">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
