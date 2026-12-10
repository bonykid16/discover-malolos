import { Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export function NotFoundContent() {
  return (
    <div className="container-page flex flex-col items-center py-24 text-center lg:py-32">
      <span className="flex size-16 items-center justify-center rounded-full bg-sand text-teal">
        <Compass aria-hidden className="size-8" strokeWidth={1.5} />
      </span>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">Page not found</p>
      <h1 className="mt-3 text-4xl text-teal sm:text-5xl">This street doesn&apos;t lead anywhere</h1>
      <p className="mt-4 max-w-md text-muted">The page you were looking for has moved, was unpublished, or never existed.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/" variant="teal">
          Back to home
        </ButtonLink>
        <ButtonLink href="/explore" variant="outline">
          Explore Malolos
        </ButtonLink>
      </div>
    </div>
  );
}
