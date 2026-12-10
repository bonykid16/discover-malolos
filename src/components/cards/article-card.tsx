import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { formatDate } from "@/lib/format";
import type { Article } from "@/lib/types";

export function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-shadow hover:shadow-lift">
      <Photo photo={article.image} ratio="16/9" sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" />
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs text-muted">
          <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time> · {article.author}
        </p>
        <h3 className="mt-2 text-xl leading-snug text-teal">
          <Link href={`/articles/${article.slug}`} className="after:absolute after:inset-0">
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{article.excerpt}</p>
        <span className="mt-auto pt-4 text-xs font-semibold text-teal group-hover:underline">Read story</span>
      </div>
    </article>
  );
}
