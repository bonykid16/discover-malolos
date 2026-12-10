import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Photo } from "@/components/ui/photo";
import { searchContent, type SearchType } from "@/lib/data";

export const metadata: Metadata = {
  title: "Search",
  description: "Search destinations, businesses, events and stories in Malolos City.",
  robots: { index: false, follow: true },
};

const types: { value: SearchType; label: string }[] = [
  { value: "all", label: "Everything" },
  { value: "destinations", label: "Destinations" },
  { value: "businesses", label: "Businesses" },
  { value: "events", label: "Events" },
  { value: "articles", label: "Stories" },
];

function parse(sp: Record<string, string | string[] | undefined>) {
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q ?? "").trim().slice(0, 100);
  const t = Array.isArray(sp.type) ? sp.type[0] : sp.type;
  const type = types.some((x) => x.value === t) ? (t as SearchType) : "all";
  return { q, type };
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <>
      <PageHeader eyebrow="Search" title="Search Discover Malolos" crumbs={[{ label: "Search" }]} />
      <div className="container-page py-12 lg:py-16">
        <Suspense fallback={<SearchSkeleton />}>
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function SearchResults({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const { q, type } = parse(await searchParams);
  const results = q ? await searchContent(q, type) : [];

  return (
    <>
      <form role="search" action="/search" className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="search-q" className="sr-only">
          Search terms
        </label>
        <input
          id="search-q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Try “Barasoain” or “church”"
          className="min-h-12 flex-1 rounded-full border border-line bg-white px-5 text-sm focus:border-teal focus:outline-none"
        />
        <label htmlFor="search-type" className="sr-only">
          Content type
        </label>
        <select id="search-type" name="type" defaultValue={type} className="min-h-12 rounded-full border border-line bg-white px-5 text-sm focus:border-teal focus:outline-none">
          {types.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <button type="submit" className={buttonClass("teal", "min-h-12")}>
          <Search aria-hidden className="size-4" /> Search
        </button>
      </form>

      {!q ? (
        <p className="mt-8 text-sm text-muted">Enter a word or two to search destinations, businesses, events and stories.</p>
      ) : results.length === 0 ? (
        <EmptyState icon={Search} title={`No results for “${q}”`} className="mt-10">
          Check the spelling, try a broader word, or{" "}
          <Link href="/explore" className="text-teal underline underline-offset-4">
            browse all destinations
          </Link>
          .
        </EmptyState>
      ) : (
        <>
          <p className="mt-8 text-sm text-muted" aria-live="polite">
            {results.length} {results.length === 1 ? "result" : "results"} for “{q}”
          </p>
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
            {results.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="group flex gap-4 p-4 hover:bg-cream sm:p-5">
                  <Photo photo={r.image} ratio="1/1" sizes="96px" className="w-20 shrink-0 rounded-xl sm:w-24" />
                  <span className="min-w-0">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-deep">{r.type}</span>
                    <span className="mt-1 block font-serif text-lg text-teal group-hover:underline">{r.title}</span>
                    <span className="mt-1 line-clamp-2 block text-sm text-muted">{r.summary}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

function SearchSkeleton() {
  return (
    <div role="status" aria-label="Loading search" className="animate-pulse">
      <div className="h-12 rounded-full bg-sand" />
      <div className="mt-8 h-40 rounded-2xl bg-sand/70" />
    </div>
  );
}
