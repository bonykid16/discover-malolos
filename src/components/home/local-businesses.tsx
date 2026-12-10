import { ArrowRight, Store } from "lucide-react";
import { BusinessCard } from "@/components/cards/business-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Business } from "@/lib/types";

export function LocalBusinesses({ businesses }: { businesses: Business[] }) {
  return (
    <section aria-labelledby="business-title" className="border-y border-line bg-white py-20 lg:py-24">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            id="business-title"
            eyebrow="Support local"
            title="Local Business Discovery"
            description="Restaurants, cafés, shops and services run by the people of Malolos."
          />
          <ButtonLink href="/businesses" variant="outline" trailingIcon={<ArrowRight aria-hidden className="size-4" />}>
            Browse the Directory
          </ButtonLink>
        </div>

        {businesses.length > 0 ? (
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {businesses.map((b) => (
              <li key={b.id}>
                <BusinessCard business={b} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={Store}
            title="The directory is opening soon"
            className="mt-10"
            action={
              <ButtonLink href="/contact" variant="teal">
                Suggest a business
              </ButtonLink>
            }
          >
            We verify every listing before it goes live. Own or know a local business in Malolos? Tell us about it.
          </EmptyState>
        )}
      </div>
    </section>
  );
}
