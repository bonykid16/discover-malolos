import Link from "next/link";
import { FocusHeading, Words } from "@/components/ui/focus-heading";
import { Photo, PhotoCreditTag } from "@/components/ui/photo";
import { photos } from "@/data/photos";
import type { Photo as PhotoType } from "@/lib/types";

const sheet = "overflow-clip rounded-2xl border border-white/70 bg-cream/80 backdrop-blur-md backdrop-saturate-125";
const heading = "text-4xl leading-[1.05] text-teal sm:text-5xl";
const more = "inline-flex min-h-11 items-center text-sm font-semibold text-teal underline decoration-gold decoration-2 underline-offset-8 hover:decoration-teal";

/** Malolos links per Wikipedia's articles on gorgoria, inipit and Alberta Uitangcoy-Santos. */
const sweets = [
  { name: "Pastillas de leche", text: "Soft milk candy made with carabao’s milk and rolled in sugar.", photo: photos.pastillas },
  { name: "Inipit", text: "Sponge cake pressed around a sweet filling.", photo: photos.inipit },
  { name: "Kakanin", text: "Rice cakes such as suman, puto and kutsinta, sold in markets around town.", photo: photos.kakanin },
];

/** Credits for pictures too small to carry their own. */
function Credits({ items, className = "" }: { items: { label: string; photo: PhotoType }[]; className?: string }) {
  return (
    <p className={`text-xs leading-relaxed text-charcoal/80 ${className}`}>
      Photos:{" "}
      {items.map(({ label, photo }, i) => (
        <span key={photo.src}>
          {i ? "; " : ""}
          <a href={photo.credit?.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-teal">
            {label}
          </a>
          , {photo.credit?.author}, {photo.credit?.license}
        </span>
      ))}
      .
    </p>
  );
}

/** Food and festival, after the landmarks: two sheets over the open plaza. */
export function TownLife() {
  return (
    <div className="container-page space-y-28 pb-28 lg:space-y-36 lg:pb-36">
      <section data-panel aria-labelledby="sweets-title" className={`${sheet} grid md:grid-cols-[1.08fr_1fr]`}>
        <div className="relative min-h-[330px]">
          <Photo photo={photos.gorgoria} ratio="fill" sizes="(min-width: 768px) 48vw, 92vw" showCredit />
          {/* The shade is a picture one pixel wide: a CSS gradient here made scrolling stumble. */}
          <div aria-hidden className="absolute inset-x-0 bottom-0 top-[45%] bg-[url(/images/shade-up.png)] bg-[length:100%_100%]" />
          <div className="absolute inset-x-6 bottom-11 text-white lg:inset-x-9 lg:bottom-12">
            <h3 className="text-3xl leading-tight text-white lg:text-[2.75rem]">Gorgoria</h3>
            <p className="mt-2 max-w-[38ch] text-[15px] leading-relaxed lg:text-[17px]">
              A fried, sugar-coated cookie scented with dayap rind. It traces back to Malolos.
            </p>
          </div>
        </div>
        <div className="p-6 sm:p-9 lg:p-10 lg:pb-8">
          <FocusHeading id="sweets-title" className={heading}>
            <Words text="Taste the town." />
          </FocusHeading>
          <p className="mt-4 text-[17px] leading-relaxed text-charcoal">
            Several of its best-known sweets are credited to Alberta Uitangcoy-Santos, leader of the Women of Malolos.
          </p>
          <ul className="mt-6 divide-y divide-teal/20 border-t border-teal/20">
            {sweets.map((s) => (
              <li key={s.name} className="grid grid-cols-[5.75rem_1fr] items-center gap-4 py-4 lg:grid-cols-[8rem_1fr] lg:gap-5">
                <Photo photo={s.photo} ratio="4/3" sizes="8rem" className="rounded-lg" />
                <div>
                  <h3 className="text-xl leading-tight text-teal lg:text-2xl">{s.name}</h3>
                  <p className="mt-1 text-[15px] leading-normal text-charcoal">{s.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link href="/food" className={`${more} mt-3`}>
            What to eat in Malolos
          </Link>
          <Credits items={sweets.map((s) => ({ label: s.name, photo: s.photo }))} className="mt-2" />
        </div>
      </section>

      <section data-panel aria-labelledby="festival-title" className={sheet}>
        <div className="grid grid-cols-2 grid-rows-[230px_130px] gap-1 md:h-[min(440px,52svh)] md:min-h-[320px] md:grid-cols-[2fr_1fr] md:grid-rows-2">
          <div className="relative max-md:col-span-2 md:row-span-2">
            <Photo photo={photos["singkaban-festival-3"]} ratio="fill" sizes="(min-width: 768px) 60vw, 92vw" showCredit imgClassName="object-[50%_70%]" />
          </div>
          {[photos["singkaban-festival-2"], photos["singkaban-festival-1"]].map((p) => (
            <div key={p.src} className="relative">
              <Photo photo={p} ratio="fill" sizes="(min-width: 768px) 30vw, 46vw" imgClassName="object-[50%_65%]" />
              {p.credit ? <PhotoCreditTag credit={p.credit} className="max-lg:hidden" /> : null}
            </div>
          ))}
        </div>
        <div className="grid gap-4 p-6 sm:p-9 md:grid-cols-2 md:gap-12 lg:px-10">
          <FocusHeading id="festival-title" className={heading}>
            <Words text="The street becomes a stage." />
          </FocusHeading>
          <div>
            <p className="text-[17px] leading-relaxed text-charcoal">
              Singkaban, the provincial festival of Bulacan, brings dancers in bright costumes down Paseo del Congreso, the same
              avenue as Barasoain Church.
            </p>
            <Link href="/events" className={`${more} mt-3`}>
              Festivals and events
            </Link>
            <Credits
              items={[
                { label: "Second", photo: photos["singkaban-festival-2"] },
                { label: "third", photo: photos["singkaban-festival-1"] },
              ]}
              className="mt-2 lg:hidden"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
