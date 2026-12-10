import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { DetailSkeleton, Prose } from "@/components/ui/detail";
import { Photo } from "@/components/ui/photo";
import { getArticleBySlug, getArticles, toStaticParams } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { notFoundMetadata, pageMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  return toStaticParams(await getArticles());
}

export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticleBySlug(slug);
  if (!a) return notFoundMetadata;
  return pageMetadata({ title: a.title, description: a.excerpt, path: `/articles/${a.slug}`, image: a.image, type: "article" });
}

/**
 * Params are read inside Suspense so every link to this route shares one
 * prefetched shell (instant navigation); the detail streams in after.
 */
export default function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ArticleContent params={params} />
    </Suspense>
  );
}

async function ArticleContent({ params }: { params: PageProps<"/articles/[slug]">["params"] }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  return (
    <article className="container-page py-12 lg:py-16">
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ label: "City Stories", href: "/articles" }, { label: article.title }]} />
        <h1 className="mt-6 text-4xl leading-tight text-teal sm:text-5xl">{article.title}</h1>
        <p className="mt-4 text-sm text-muted">
          By {article.author} · <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
        </p>
      </div>
      {article.image ? (
        <Photo photo={article.image} ratio="16/9" sizes="(min-width: 1024px) 64rem, 100vw" preload showCredit className="mx-auto mt-10 max-w-5xl rounded-2xl" />
      ) : null}
      <div className="mx-auto mt-10 max-w-3xl">
        <p className="text-xl leading-relaxed text-charcoal">{article.excerpt}</p>
        <Prose paragraphs={article.content} className="mt-8" />
        <Link href="/articles" className="mt-12 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-teal hover:underline">
          <ArrowLeft aria-hidden className="size-4" /> All stories
        </Link>
      </div>
    </article>
  );
}
