import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { OldAlbum, type AlbumPage } from "@/components/world/old-album";
import album from "@/data/album.json";
import { photos } from "@/data/photos";
import sketches from "@/data/sketches.json";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Malolos, from old photographs",
  description:
    "A sketchbook drawn from photographs of Malolos between 1889 and 1929: the Malolos Congress, the taking of the town and the delegates a generation later.",
  path: "/old-photographs",
  image: photos["congress-1898"],
});

/** The page pictures are painted ahead of time by scripts/build-album.mjs; run it again after changing album.json. */
const book: AlbumPage[] = album.map((p) => ({ ...p, photo: photos[p.key as keyof typeof photos], drawn: p.key in sketches }));
const inOrder = [...book].sort((a, b) => Number(a.year.match(/\d{4}/)) - Number(b.year.match(/\d{4}/)));

export default function OldPhotographsPage() {
  return (
    <>
      <section aria-labelledby="book-title" className="overflow-x-clip bg-sand/60 pb-14 pt-6">
        <div className="container-page">
          <Breadcrumbs items={[{ label: "Old Photographs" }]} />
          <h1 id="book-title" className="mb-6 mt-5 text-center text-3xl leading-[1.05] text-teal sm:text-5xl">
            Malolos, from old photographs.
          </h1>
        </div>
        <div className="flex justify-center px-4">
          <OldAlbum pages={book} />
        </div>
      </section>

      <section aria-labelledby="photographs-title" className="container-page py-16 lg:py-24">
        <h2 id="photographs-title" className="text-3xl leading-tight text-teal sm:text-4xl">
          The pictures behind the pages
        </h2>
        <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-muted">
          The drawings in the book were made from these photographs. Rizal&rsquo;s letter appears as its printed cover.
        </p>
        <ol className="mt-10 divide-y divide-line border-y border-line">
          {inOrder.map((p) => (
            <li key={p.key} className="grid gap-5 py-8 md:grid-cols-12 md:gap-10">
              <p className="font-serif text-3xl text-gold-deep md:col-span-2">{p.year}</p>
              <div className="md:col-span-5">
                <h3 className="text-2xl leading-tight text-teal">{p.title}</h3>
                <p className="mt-3 leading-relaxed text-charcoal">{p.text}</p>
                <p className="mt-3 text-sm text-muted">
                  {p.holder}. {p.photo.credit?.license}.{" "}
                  <a href={p.photo.credit?.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-teal underline underline-offset-2">
                    View the original
                  </a>
                </p>
              </div>
              <Photo photo={p.photo} ratio="3/2" sizes="(min-width: 768px) 38vw, 92vw" className="rounded-lg md:col-span-5" />
            </li>
          ))}
        </ol>
        <ButtonLink href="/heritage" variant="teal" className="mt-10">
          Read the history of the Republic
        </ButtonLink>
      </section>
    </>
  );
}
