import type { ReactNode } from "react";
import { HeritageSkyline } from "@/components/site/heritage-skyline";
import type { Photo as PhotoType } from "@/lib/types";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";
import { Photo } from "./photo";

type Props = {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  image?: PhotoType | null;
  crumbs?: Crumb[];
  children?: ReactNode;
};

/**
 * Opening band for listing and info pages. With an image it becomes a
 * photographic banner; without one it is a calm cream band with line art.
 */
export function PageHeader({ eyebrow, title, description, image, crumbs, children }: Props) {
  if (image) {
    return (
      <header className="relative isolate overflow-hidden bg-teal-deep">
        <Photo photo={image} ratio="fill" sizes="100vw" preload className="-z-10" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-teal-deep/90 via-teal-deep/60 to-teal-deep/20" />
        <div className="container-page py-16 sm:py-24">
          {crumbs ? <Breadcrumbs items={crumbs} tone="light" /> : null}
          <p className="mt-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            <span aria-hidden className="h-px w-8 bg-gold" />
            {eyebrow}
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl leading-tight text-white sm:text-5xl lg:text-6xl">{title}</h1>
          {description ? <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/85">{description}</p> : null}
          {children}
        </div>
        {image.credit ? (
          <a
            href={image.credit.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-2 right-3 text-[10px] text-white/60 hover:text-white"
          >
            Photo: {image.credit.author}, {image.credit.license}
          </a>
        ) : null}
      </header>
    );
  }

  return (
    <header className="relative overflow-hidden border-b border-line bg-sand/60">
      <HeritageSkyline className="pointer-events-none absolute -right-10 bottom-0 hidden h-40 w-[560px] text-gold-deep/15 md:block" />
      <div className="container-page relative py-14 sm:py-20">
        {crumbs ? <Breadcrumbs items={crumbs} /> : null}
        <p className="mt-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">
          <span aria-hidden className="h-px w-8 bg-current" />
          {eyebrow}
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl leading-tight text-teal sm:text-5xl">{title}</h1>
        {description ? <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{description}</p> : null}
        {children}
      </div>
    </header>
  );
}
