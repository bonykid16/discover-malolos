"use client";

import { useId, useMemo, useState } from "react";
import { Search, Store } from "lucide-react";
import { BusinessCard } from "@/components/cards/business-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import type { Business } from "@/lib/types";

type Props = {
  businesses: Business[];
  /** Hide category chips when the page is already scoped to one category. */
  showCategories?: boolean;
  emptyTitle?: string;
};

export function BusinessDirectory({ businesses, showCategories = true, emptyTitle = "The directory is opening soon" }: Props) {
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const inputId = useId();

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const b of businesses) map.set(b.category.slug, b.category.name);
    return [...map.entries()].map(([slug, name]) => ({ slug, name }));
  }, [businesses]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return businesses.filter(
      (b) =>
        (category === "all" || b.category.slug === category) &&
        (!q || `${b.name} ${b.summary} ${b.address} ${b.category.name}`.toLowerCase().includes(q)),
    );
  }, [businesses, category, query]);

  if (businesses.length === 0) {
    return (
      <EmptyState
        icon={Store}
        title={emptyTitle}
        action={
          <ButtonLink href="/contact" variant="teal">
            Suggest a business
          </ButtonLink>
        }
      >
        Every listing is checked before it goes live. Own or know a local business in Malolos? Tell us about it.
      </EmptyState>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {showCategories && categories.length > 1 ? (
          <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
            {[{ slug: "all", name: "All" }, ...categories].map((c) => (
              <button
                key={c.slug}
                type="button"
                aria-pressed={category === c.slug}
                onClick={() => setCategory(c.slug)}
                className={`min-h-10 rounded-full border px-4 text-sm font-medium transition-colors ${
                  category === c.slug ? "border-teal bg-teal text-white" : "border-line bg-white text-teal hover:border-teal"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        <div className="relative w-full lg:max-w-xs">
          <label htmlFor={inputId} className="sr-only">
            Filter businesses
          </label>
          <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name or area"
            className="min-h-11 w-full rounded-full border border-line bg-white pl-10 pr-4 text-sm focus:border-teal focus:outline-none"
          />
        </div>
      </div>

      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "listing" : "listings"}
      </p>

      {filtered.length > 0 ? (
        <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((b) => (
            <li key={b.id}>
              <BusinessCard business={b} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={Search} title="No matching businesses" className="mt-4">
          Try a different category or search term.
        </EmptyState>
      )}
    </div>
  );
}
