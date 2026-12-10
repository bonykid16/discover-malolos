import { BookOpen } from "lucide-react";
import { ArticleCard } from "@/components/cards/article-card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getArticles } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "City Stories",
  description: "Articles and features about the people, places and history of Malolos City.",
  path: "/articles",
});

export default async function ArticlesPage() {
  const articles = await getArticles();
  return (
    <>
      <PageHeader
        eyebrow="City Stories"
        title="Articles & Features"
        description="Stories about the people, places and history of Malolos."
        crumbs={[{ label: "City Stories" }]}
      />
      <div className="container-page py-14 lg:py-20">
        {articles.length > 0 ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <li key={a.id}>
                <ArticleCard article={a} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={BookOpen} title="No stories published yet">
            Features and articles will appear here once they are published.
          </EmptyState>
        )}
      </div>
    </>
  );
}
