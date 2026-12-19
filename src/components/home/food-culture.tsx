import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { photos } from "@/data/photos";
import { FocusHeading, Words } from "@/components/ui/focus-heading";

/** Malolos links per Wikipedia's articles on gorgoria, inipit and Alberta Uitangcoy-Santos. */
const sweets = [
  { name: "Gorgoria", text: "A fried, sugar-coated cookie scented with dayap rind. It traces back to Malolos.", photo: photos.gorgoria },
  { name: "Pastillas de leche", text: "Soft milk candy made with carabao’s milk and rolled in sugar.", photo: photos.pastillas },
  { name: "Inipit", text: "Sponge cake pressed around a sweet filling. Malolos and Guiguinto are known for it.", photo: photos.inipit },
  { name: "Kakanin", text: "Rice cakes such as suman, puto and kutsinta, sold in markets around town.", photo: photos.kakanin },
  { name: "Pabalat", text: "Pastillas wrappers cut by hand from coloured paper, a craft the women of Malolos were known for.", photo: photos["pastillas-wrappers"] },
];

function SweetsGroup({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 gap-5 pr-5" aria-hidden={hidden || undefined} inert={hidden || undefined}>
      {sweets.map((s) => (
        <li key={s.name} className="w-64 shrink-0 sm:w-72">
          <Photo photo={s.photo} ratio="4/3" sizes="18rem" showCredit />
          <h4 className="mt-4 font-serif text-xl text-gold sm:text-2xl">{s.name}</h4>
          <p className="mt-1.5 text-sm leading-relaxed text-white/75">{s.text}</p>
        </li>
      ))}
    </ul>
  );
}

export function FoodCulture() {
  return (
    <section aria-labelledby="culture-title" className="overflow-clip bg-teal-deep py-20 text-white lg:py-32">
      <div className="container-page">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <FocusHeading id="culture-title" className="text-4xl leading-[1.05] sm:text-5xl lg:col-span-6 lg:text-6xl">
            <Words text="Colour on" /> <span className="text-gold"><Words text="Paseo del Congreso." from={2} /></span>
          </FocusHeading>
          <p className="max-w-md text-lg leading-relaxed text-white/80 lg:col-span-5 lg:col-start-8">
            Singkaban, the provincial festival of Bulacan, brings street dancers in bright costumes down the same avenue as Barasoain
            Church.
          </p>
        </div>

        {/* Festival filmstrip: one large frame and two smaller ones, staggered. */}
        <div className="mt-14 grid gap-3 sm:grid-cols-12 lg:mt-16 lg:gap-4">
          <div className="relative aspect-[4/3] sm:col-span-7 sm:row-span-2 sm:aspect-auto">
            <Photo photo={photos["singkaban-festival-3"]} ratio="fill" sizes="(min-width: 640px) 58vw, 100vw" showCredit imgClassName="motion-drift" />
          </div>
          <Photo photo={photos["singkaban-festival-2"]} ratio="4/3" sizes="(min-width: 640px) 40vw, 100vw" showCredit className="sm:col-span-5" />
          <Photo photo={photos["singkaban-festival-1"]} ratio="4/3" sizes="(min-width: 640px) 40vw, 100vw" showCredit className="sm:col-span-5" />
        </div>
        <p className="mt-3 text-sm text-white/60">Singkaban 2025, Malolos.</p>

        {/* Sweets of Malolos */}
        <div className="mt-20 grid gap-6 border-t border-white/15 pt-12 lg:mt-24 lg:grid-cols-12 lg:items-end">
          <h3 className="text-3xl sm:text-4xl lg:col-span-5">
            Matamis <span className="text-gold">ng Malolos.</span>
          </h3>
          <p className="max-w-xl leading-relaxed text-white/80 lg:col-span-6 lg:col-start-7">
            Many of the town&rsquo;s best-known sweets are credited to Alberta Uitangcoy-Santos, leader of the Women of Malolos: an
            ensaymada made with lard instead of water, pastillas de leche from carabao&rsquo;s milk, and gorgoria.
          </p>
        </div>
      </div>

      {/* A slow marquee of sweets; the ends blur and fade into the section. */}
      <div className="marquee relative mt-12">
        <div className="marquee-track flex w-max">
          <SweetsGroup />
          <SweetsGroup hidden />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-teal-deep to-transparent backdrop-blur-[3px] [mask-image:linear-gradient(to_right,black,transparent)] sm:w-40" />
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-teal-deep to-transparent backdrop-blur-[3px] [mask-image:linear-gradient(to_left,black,transparent)] sm:w-40" />
      </div>

      <div className="container-page">
        <div className="mt-12 flex flex-wrap gap-x-8 gap-y-2">
          <Link href="/food" className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
            <span className="border-b border-white/40 pb-0.5 group-hover:border-gold">What to eat in Malolos</span>
            <ArrowRight aria-hidden className="size-4" />
          </Link>
          <Link href="/events" className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
            <span className="border-b border-white/40 pb-0.5 group-hover:border-gold">Festivals and events</span>
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
