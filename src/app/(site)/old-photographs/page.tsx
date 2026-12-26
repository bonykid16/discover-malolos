import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { OldAlbum, type AlbumPage } from "@/components/world/old-album";
import album from "@/data/album.json";
import { photos } from "@/data/photos";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Malolos, from old photographs",
  description:
    "A book of photographs of Malolos between 1889 and 1929: the Malolos Congress, Aguinaldo's proclamation, the taking of the town, its cathedral, streets and stone bridge, and the delegates a generation later.",
  path: "/old-photographs",
  image: photos["congress-1898"],
});

/** The page pictures are painted ahead of time by scripts/build-album.mjs; run it again after changing album.json. */
const book: AlbumPage[] = album.map((p) => ({ ...p, photo: photos[p.key as keyof typeof photos], cover: !p.crop }));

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
        <div className="mt-8 flex justify-center px-4">
          <ButtonLink href="/heritage" variant="outline">
            Read the history of the Republic
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
