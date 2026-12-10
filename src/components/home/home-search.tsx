import Link from "next/link";
import { Search } from "lucide-react";
import { buttonClass } from "@/components/ui/button";

/** Suggestions limited to terms that return published results today. */
const suggestions = ["Barasoain", "Casa Real", "Cathedral"];

/** Search card overlapping the hero — the header already covers navigation. */
export function HomeSearch() {
  return (
    <div className="container-page relative z-10 -mt-16">
      <div className="rounded-2xl border border-line bg-white p-4 shadow-lift sm:p-5">
        <form role="search" action="/search" className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="home-search" className="sr-only">
            Search Discover Malolos
          </label>
          <div className="relative flex-1">
            <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
            <input
              id="home-search"
              name="q"
              type="search"
              placeholder="Landmarks, food, events…"
              className="min-h-13 w-full rounded-full border border-line bg-cream pl-12 pr-4 text-base focus:border-teal focus:bg-white focus:outline-none"
            />
          </div>
          <button type="submit" className={buttonClass("teal", "min-h-13 px-8")}>
            Search
          </button>
        </form>
        <p className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-1 px-1 text-sm text-muted">
          <span>Try</span>
          {suggestions.map((s, i) => (
            <span key={s}>
              <Link href={`/search?q=${encodeURIComponent(s)}`} className="inline-flex min-h-11 items-center font-medium text-teal underline-offset-4 hover:underline">
                {s}
              </Link>
              {i < suggestions.length - 1 ? "," : null}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
