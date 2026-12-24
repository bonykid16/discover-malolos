import Link from "next/link";
import { OldAlbum, type AlbumPage } from "@/components/world/old-album";
import { RingBells, ScrollWorld } from "@/components/world/scroll-world";
import { FocusHeading, Words } from "@/components/ui/focus-heading";
import { Photo } from "@/components/ui/photo";
import album from "@/data/album.json";
import { photos } from "@/data/photos";
import sketches from "@/data/sketches.json";
import { getDestinations } from "@/lib/data";

const ROUTE = ["barasoain-church", "casa-real-shrine", "malolos-cathedral"];

/** The page pictures are painted ahead of time by scripts/build-album.mjs; run it again after changing album.json. */
const book: AlbumPage[] = album.map((p) => ({ ...p, photo: photos[p.key as keyof typeof photos], drawn: p.key in sketches }));

/* See-through card: the 3D scene shows softly through it, blurred enough to keep the text easy to read. */
const glass = "rounded-2xl border border-white/70 bg-cream/65 backdrop-blur-md backdrop-saturate-125";
const panel = `${glass} p-7 sm:p-9`;
const solid = "inline-flex min-h-12 items-center rounded-full bg-teal px-6 text-sm font-semibold text-white transition-colors hover:bg-teal-soft";
const quiet = "inline-flex min-h-11 items-center text-sm font-semibold text-teal underline decoration-gold decoration-2 underline-offset-8 hover:decoration-teal";

/** A tall section whose panel stays in view while the camera travels behind it. */
function Chapter({ n, id, side, children }: { n: number; id: string; side: "left" | "right"; children: React.ReactNode }) {
  return (
    <section data-chapter={n} aria-labelledby={id} className="pointer-events-none relative h-[190svh]">
      <div className="container-page sticky top-20 flex h-[calc(100svh-5rem)] items-end pb-8 md:items-center md:pb-0">
        <div data-panel className={`pointer-events-auto w-full max-w-md ${panel} ${side === "right" ? "md:ml-auto" : ""}`}>{children}</div>
      </div>
    </section>
  );
}

/** Version 2 of the homepage: a walk through a 3D Barasoain. Version 1 is kept at /v1. */
export default async function HomePage() {
  const destinations = await getDestinations();
  const stops = ROUTE.flatMap((slug) => destinations.filter((d) => d.slug === slug));

  return (
    <div className="relative isolate">
      <ScrollWorld />

      <section data-chapter={0} aria-labelledby="world-title" className="relative -mt-20 h-[100svh] min-h-[600px]">
        <div className="container-page flex h-full flex-col justify-start pt-28 lg:pt-32">
          <h1 id="world-title" className="max-w-[11ch] text-5xl leading-[1.02] text-teal sm:text-6xl lg:text-7xl">
            Walk into Malolos.
          </h1>
          <p className="mt-5 max-w-[34ch] text-lg md:max-w-[22ch] lg:max-w-[34ch] leading-relaxed text-charcoal">
            Scroll to cross the plaza, climb the bell tower and step inside Barasoain Church.
          </p>
          <div className="mt-7 hidden md:block">
            <Link href="/explore" className={solid}>
              See the landmarks
            </Link>
          </div>
        </div>
      </section>

      <Chapter n={1} id="facade-title" side="right">
        <FocusHeading id="facade-title" className="text-4xl leading-[1.05] text-teal sm:text-5xl">
          <Words text="Read the stone above the door." />
        </FocusHeading>
        <p className="mt-5 text-[17px] leading-relaxed text-charcoal">
          High on the façade of Barasoain, a carved plaque names Fr. J. Girón, who directed the work, M. Magpayo, who built it, and
          the year 1885.
        </p>
        <p className="mt-6">
          <Link href="/explore/barasoain-church" className={quiet}>
            Visit Barasoain Church
          </Link>
        </p>
      </Chapter>

      <Chapter n={2} id="tower-title" side="left">
        <FocusHeading id="tower-title" className="text-4xl leading-[1.05] text-teal sm:text-5xl">
          <Words text="Up among the bells." />
        </FocusHeading>
        <p className="mt-5 text-[17px] leading-relaxed text-charcoal">
          Eight sides, two storeys of stone and a belfry of red brick. The tower stands to the left of the church as you face it
          from Paseo del Congreso.
        </p>
        <div className="mt-6">
          <RingBells />
        </div>
      </Chapter>

      <Chapter n={3} id="nave-title" side="left">
        <FocusHeading id="nave-title" className="text-4xl leading-[1.05] text-teal sm:text-5xl">
          <Words text="A republic began in this room." />
        </FocusHeading>
        <figure className="mt-5">
          <Photo photo={photos["congress-1898"]} ratio="3/2" sizes="26rem" showCredit className="rounded-lg" />
          <figcaption className="mt-2 text-sm text-charcoal">The opening of the Malolos Congress, 1898.</figcaption>
        </figure>
        <p className="mt-4 text-[17px] leading-relaxed text-charcoal">
          The Malolos Congress met here from 15 September 1898. On 23 January 1899, the First Philippine Republic was inaugurated
          under the same roof.
        </p>
        <p className="mt-4">
          <Link href="/heritage" className={quiet}>
            Read the full story
          </Link>
        </p>
      </Chapter>

      <section aria-labelledby="walk-title" className="relative overflow-x-clip pb-28 lg:pb-36">
        {/* Open space: the view over the rooftops. */}
        <div data-chapter={4} className="h-[110svh]" />
        <div className="container-page">
          {/* One see-through sheet divided by hairlines; the places are numbered in walking order. */}
          <div data-panel className={`${glass} overflow-clip`}>
            <div className="grid gap-5 p-7 sm:p-9 lg:grid-cols-12 lg:items-end">
              <FocusHeading id="walk-title" className="text-4xl leading-[1.05] text-teal sm:text-5xl lg:col-span-7">
                <Words text="Then keep walking." />
              </FocusHeading>
              <p className="max-w-md text-[17px] leading-relaxed text-charcoal lg:col-span-5">
                The landmarks of the Republic stand close together in the old town. Start at Barasoain and finish at the
                Cathedral plaza.
              </p>
            </div>
            <ol className="grid border-t border-teal/20 max-md:divide-y md:grid-cols-3 md:divide-x divide-teal/20">
              {stops.map((s, i) => (
                <li key={s.slug} className="group relative flex flex-col p-7 transition-colors duration-300 hover:bg-white/45 sm:p-9">
                  <span aria-hidden className="text-sm tabular-nums tracking-widest text-charcoal">0{i + 1}</span>
                  <h3 className="mt-4 text-2xl leading-tight text-teal lg:text-3xl">
                    <Link href={`/explore/${s.slug}`} className="after:absolute after:inset-0">
                      {s.name}
                    </Link>
                  </h3>
                  <p className="mb-7 mt-3 text-[15px] leading-relaxed text-charcoal">{s.summary}</p>
                  <Photo photo={s.image} ratio="16/9" sizes="(min-width: 768px) 28vw, 84vw" showCredit className="mt-auto rounded-lg" />
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100 group-focus-within:scale-x-100" />
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* The scene behind goes out of focus while the book is open. */}
      <section data-focus aria-labelledby="book-title" className="relative h-[165svh] [@media(max-height:639px)]:h-auto [@media(max-height:639px)]:py-24">
        <div className="sticky top-20 flex h-[calc(100svh-5rem)] flex-col items-center justify-center overflow-x-clip px-4 [@media(max-height:639px)]:static [@media(max-height:639px)]:h-auto">
          <h2 id="book-title" className="mb-5 text-center text-3xl leading-[1.05] text-teal sm:text-4xl">
            Malolos, from old photographs.
          </h2>
          <OldAlbum pages={book} />
        </div>
      </section>

      <section data-chapter={5} aria-labelledby="end-title" className="relative h-[100svh] min-h-[640px]">
        <div className="container-page pt-24">
          <div data-panel className={`${glass} mx-auto w-fit px-7 py-6 text-center sm:px-10`}>
            <FocusHeading id="end-title" className="text-3xl leading-[1.05] text-teal sm:text-5xl">
              <Words text="Now see the real one." />
            </FocusHeading>
            <div className="mt-5">
              <Link href="/map" className={solid}>
                Plan a visit on the map
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
