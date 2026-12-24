"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, MapPin, Menu, Search, X } from "lucide-react";
import { mainNav, type NavItem } from "@/lib/site";
import { Logo } from "./logo";

function isActive(pathname: string, item: NavItem) {
  if (item.href === "/") return pathname === "/";
  if (pathname === item.href || pathname.startsWith(item.href + "/")) return true;
  return item.children?.some((c) => pathname === c.href || pathname.startsWith(c.href + "/")) ?? false;
}

/** The frosted glass bar of every page. `classic` is the solid bar of version 1, shown only on /v1. */
export function SiteHeader({ classic = false }: { classic?: boolean }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [dropdown, setDropdown] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const searchInputId = useId();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close open menus on outside click or Escape.
  useEffect(() => {
    if (!dropdown && !searchOpen && !mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAll();
    };
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) closeAll();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [dropdown, searchOpen, mobileOpen]);

  function closeAll() {
    setDropdown(null);
    setSearchOpen(false);
    setMobileOpen(false);
  }

  // Only the version 1 homepage opens with a dark photograph under the bar.
  const overHero = classic && !scrolled && !mobileOpen && !searchOpen;

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-50 h-20 transition-[background-color,box-shadow] duration-300 ${
        overHero
          ? "bg-transparent"
          : classic
            ? "bg-cream/95 shadow-[0_1px_0_var(--color-line)] backdrop-blur"
            : `border-b border-white/80 shadow-[0_8px_30px_-18px_rgba(23,54,58,.35)] backdrop-blur-[28px] backdrop-saturate-[1.35] ${
                // Dark photographs pass under the bar on the inner pages, so the glass is thicker there to keep the menu readable.
                pathname === "/" ? "bg-cream/64" : "bg-cream/82"
              }`
      }`}
    >
      {overHero ? (
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 h-32 bg-gradient-to-b from-black/45 to-transparent" />
      ) : null}

      <div className="container-page flex h-full items-center gap-4">
        <Logo tone={overHero ? "light" : "dark"} animate onClick={closeAll} />

        {/* Desktop navigation */}
        <nav aria-label="Main" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => {
              const active = isActive(pathname, item);
              const pill = `inline-flex min-h-10 items-center gap-1 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-gold text-teal-deep"
                  : overHero
                    ? "text-white/90 hover:bg-white/15 hover:text-white"
                    : "text-charcoal/80 hover:bg-sand hover:text-teal"
              }`;
              if (!item.children) {
                return (
                  <li key={item.href}>
                    <Link href={item.href} onClick={closeAll} className={pill} aria-current={pathname === item.href ? "page" : undefined}>
                      {item.label}
                    </Link>
                  </li>
                );
              }
              const open = dropdown === item.label;
              return (
                <li key={item.href} className="relative">
                  <button
                    type="button"
                    className={pill}
                    aria-expanded={open}
                    aria-controls={`menu-${item.label}`}
                    onClick={() => {
                      setSearchOpen(false);
                      setDropdown(open ? null : item.label);
                    }}
                  >
                    {item.label}
                    <ChevronDown aria-hidden className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
                  </button>
                  {open ? (
                    <ul
                      id={`menu-${item.label}`}
                      className="absolute left-1/2 top-full mt-3 w-72 -translate-x-1/2 rounded-2xl border border-line bg-white p-2 shadow-lift"
                    >
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            onClick={closeAll}
                            className="block rounded-xl px-4 py-3 hover:bg-cream"
                            aria-current={pathname === child.href ? "page" : undefined}
                          >
                            <span className="block text-sm font-semibold text-teal">{child.label}</span>
                            {child.description ? <span className="mt-0.5 block text-xs text-muted">{child.description}</span> : null}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-2">
          <button
            type="button"
            onClick={() => {
              setDropdown(null);
              setMobileOpen(false);
              setSearchOpen((v) => !v);
            }}
            aria-expanded={searchOpen}
            aria-controls="site-search"
            className={`flex size-11 items-center justify-center rounded-full transition-colors ${
              overHero ? "text-white hover:bg-white/15" : "text-teal hover:bg-sand"
            }`}
          >
            {searchOpen ? <X aria-hidden className="size-5" /> : <Search aria-hidden className="size-5" />}
            <span className="sr-only">{searchOpen ? "Close search" : "Search"}</span>
          </button>

          <Link
            href="/map"
            onClick={closeAll}
            className="hidden min-h-11 items-center gap-2 rounded-full bg-teal px-5 text-sm font-semibold text-white transition-colors hover:bg-teal-soft sm:inline-flex"
          >
            <MapPin aria-hidden className="size-4 text-gold" />
            Explore Map
          </Link>

          <button
            type="button"
            onClick={() => {
              setDropdown(null);
              setSearchOpen(false);
              setMobileOpen((v) => !v);
            }}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            className={`flex size-11 items-center justify-center rounded-full xl:hidden ${
              overHero ? "text-white hover:bg-white/15" : "text-teal hover:bg-sand"
            }`}
          >
            {mobileOpen ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
            <span className="sr-only">{mobileOpen ? "Close menu" : "Open menu"}</span>
          </button>
        </div>
      </div>

      {/* Search panel */}
      {searchOpen ? (
        <div id="site-search" className="absolute inset-x-0 top-full border-t border-line bg-cream shadow-card">
          <form action="/search" method="get" role="search" className="container-page flex items-center gap-3 py-5" onSubmit={() => setSearchOpen(false)}>
            <label htmlFor={searchInputId} className="sr-only">
              Search destinations, food, events and businesses
            </label>
            <Search aria-hidden className="size-5 shrink-0 text-muted" />
            <input
              id={searchInputId}
              name="q"
              type="search"
              required
              autoFocus
              placeholder="Search destinations, food, events, businesses…"
              className="min-h-12 w-full rounded-full border border-line bg-white px-5 text-base text-charcoal placeholder:text-muted/80 focus:border-teal focus:outline-none"
            />
            <button type="submit" className="min-h-12 rounded-full bg-teal px-6 text-sm font-semibold text-white hover:bg-teal-soft">
              Search
            </button>
          </form>
        </div>
      ) : null}

      {/* Mobile menu */}
      {mobileOpen ? (
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-line bg-cream pb-8 shadow-lift xl:hidden"
        >
          <ul className="container-page divide-y divide-line">
            {mainNav.map((item) => (
              <li key={item.href} className="py-1">
                <Link
                  href={item.href}
                  onClick={closeAll}
                  className={`flex min-h-12 items-center text-lg font-medium ${isActive(pathname, item) ? "text-gold-deep" : "text-teal"}`}
                >
                  {item.label}
                </Link>
                {item.children ? (
                  <ul className="mb-2 grid grid-cols-2 gap-1 pl-1">
                    {item.children
                      .filter((c) => c.href !== item.href)
                      .map((child) => (
                        <li key={child.href}>
                          <Link href={child.href} onClick={closeAll} className="flex min-h-11 items-center text-sm text-muted hover:text-teal">
                            {child.label}
                          </Link>
                        </li>
                      ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
          <div className="container-page mt-4">
            <Link
              href="/map"
              onClick={closeAll}
              className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-teal text-sm font-semibold text-white"
            >
              <MapPin aria-hidden className="size-4 text-gold" />
              Explore Map
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
