"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { ButtonLink, buttonClass } from "@/components/ui/button";

export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="container-page flex flex-col items-center py-24 text-center lg:py-32">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">Something went wrong</p>
      <h1 className="mt-3 text-4xl text-teal">We couldn&apos;t load this page</h1>
      <p className="mt-4 max-w-md text-muted">This is usually temporary. Please try again in a moment.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => retry()} className={buttonClass("teal")}>
          <RotateCcw aria-hidden className="size-4" /> Try again
        </button>
        <ButtonLink href="/" variant="outline">
          Back to home
        </ButtonLink>
      </div>
    </div>
  );
}
