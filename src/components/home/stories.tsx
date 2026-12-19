import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { photos } from "@/data/photos";
import { formatDate } from "@/lib/format";
import type { Article, Photo as PhotoType } from "@/lib/types";
import { FocusHeading, Words } from "@/components/ui/focus-heading";

type Story = { kicker: string; title: string; excerpt: string; href: string; photo: PhotoType | null };

/** Until articles are published, the section features the site's own guide pages. */
const guides: Story[] = [
  {
    kicker: "History",
    title: "To the Young Women of Malolos",
    excerpt:
      "In 1888 a group of Malolos women asked permission to open a school where they could learn Spanish, and José Rizal wrote them a celebrated letter. Their story opens our history of the town.",
    href: "/heritage",
    photo: photos["ancestral-house-pink"],
  },
  {
    kicker: "Food",
    title: "Kakanin and other things to eat",
    excerpt: "Rice cakes, local kitchens and where to look for them.",
    href: "/food",
    photo: photos.kakanin,
  },
  {
    kicker: "Parks",
    title: "Hardin ng Bayani at Sining",
    excerpt: "A shaded garden with a bandstand, between heritage sites.",
    href: "/explore/hardin-ng-bayani-at-sining",
    photo: photos["hardin-ng-bayani"],
  },
  {
    kicker: "Plan a day",
    title: "Things to do in Malolos",
    excerpt: "Heritage walks, museums, food stops and parks.",
    href: "/things-to-do",
    photo: photos["capitol-monument"],
  },
];

function fromArticle(a: Article): Story {
  return {
    kicker: `${formatDate(a.publishedAt)} · ${a.author}`,
    title: a.title,
    excerpt: a.excerpt,
    href: `/articles/${a.slug}`,
    photo: a.image,
  };
}

export function Stories({ articles }: { articles: Article[] }) {
  const items = articles.length > 0 ? articles.slice(0, 4).map(fromArticle) : guides;
  const [lead, ...rest] = items;
  const isArticles = articles.length > 0;

  return (
    <section aria-labelledby="stories-title" className="bg-paper py-20 lg:py-32">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b-2 border-teal pb-6">
          <div>
            <FocusHeading id="stories-title" className="text-4xl leading-[1.05] text-teal sm:text-5xl">
              <Words text={isArticles ? "Stories from Malolos." : "Read before you go."} />
            </FocusHeading>
          </div>
          {isArticles ? (
            <Link href="/articles" className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-teal">
              <span className="border-b border-teal/30 pb-0.5 group-hover:border-gold">All stories</span>
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          ) : null}
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-14">
          <article className="motion-reveal group relative lg:col-span-7">
            <Photo
              photo={lead.photo}
              ratio="3/2"
              sizes="(min-width: 1024px) 55vw, 92vw"
              imgClassName="transition-transform duration-700 group-hover:scale-[1.02]"
              showCredit
            />
            <p className="mt-7 font-serif text-base text-sepia">{lead.kicker}</p>
            <h3 className="mt-3 text-3xl leading-tight text-teal sm:text-4xl">
              <Link href={lead.href} className="after:absolute after:inset-0 group-hover:text-gold-deep">
                {lead.title}
              </Link>
            </h3>
            <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-charcoal/80">{lead.excerpt}</p>
          </article>

          <ul className="divide-y divide-charcoal/15 border-y border-charcoal/15 lg:col-span-5 lg:self-start">
            {rest.map((s) => (
              <li key={s.href} className="motion-reveal">
                <article className="group relative grid grid-cols-[1fr_7rem] items-center gap-5 py-6 sm:grid-cols-[1fr_9rem]">
                  <div>
                    <p className="font-serif text-sm text-sepia">{s.kicker}</p>
                    <h3 className="mt-2 text-xl leading-snug text-teal">
                      <Link href={s.href} className="after:absolute after:inset-0 group-hover:text-gold-deep">
                        {s.title}
                      </Link>
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-charcoal/70">{s.excerpt}</p>
                  </div>
                  <Photo photo={s.photo} ratio="1/1" sizes="144px" />
                </article>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
