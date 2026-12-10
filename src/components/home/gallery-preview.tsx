import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import type { GalleryItem } from "@/lib/types";

export function GalleryPreview({ items }: { items: GalleryItem[] }) {
  if (items.length === 0) return null;
  const [lead, ...rest] = items;
  return (
    <section aria-labelledby="gallery-title" className="container-page py-20 lg:py-24">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionHeading
          id="gallery-title"
          eyebrow="Photo gallery"
          title="Malolos Through the Lens"
          description="Stone churches, street festivals and everyday corners of the city."
        />
        <ButtonLink href="/gallery" variant="outline" trailingIcon={<ArrowRight aria-hidden className="size-4" />}>
          View Gallery
        </ButtonLink>
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <li className="col-span-2 lg:row-span-2">
          <GalleryTile item={lead} large />
        </li>
        {rest.slice(0, 4).map((item) => (
          <li key={item.id}>
            <GalleryTile item={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function GalleryTile({ item, large }: { item: GalleryItem; large?: boolean }) {
  return (
    <figure className="group relative h-full overflow-hidden rounded-2xl">
      <Photo
        photo={item.photo}
        ratio={large ? "4/3" : "1/1"}
        className={large ? "lg:aspect-auto lg:h-full" : ""}
        sizes={large ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
        imgClassName="transition-transform duration-500 group-hover:scale-[1.04]"
      />
      <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10 text-sm font-medium text-white">
        {item.caption}
      </figcaption>
    </figure>
  );
}
