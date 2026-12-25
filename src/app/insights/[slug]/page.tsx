import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { SafeMarkdown } from "@/components/shared/safe-markdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getArticleBySlug } from "@/lib/data";
import { formatDate, humanizeEnum } from "@/lib/utils";
import { safeJsonLd } from "@/lib/api-error";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Article Not Found" };
  return { title: article.title, description: article.excerpt };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt || undefined,
    author: { "@type": "Organization", name: article.authorLabel },
  };

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Breadcrumbs
            items={[
              { label: "Insights", href: "/insights" },
              { label: article.title },
            ]}
          />
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge variant="teal">{humanizeEnum(article.category)}</Badge>
            {article.isDemo && <Badge variant="neutral">Sample Editorial Content</Badge>}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#123653] leading-tight">
            {article.title}
          </h1>
          <p className="mt-3 text-base text-[#52606F]">{article.excerpt}</p>
          <div className="mt-5 flex flex-wrap items-center gap-5 text-xs font-medium text-[#52606F]">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-[#0E7886]" aria-hidden="true" />
              {article.authorLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#0E7886]" aria-hidden="true" />
              {formatDate(article.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#0E7886]" aria-hidden="true" />
              {article.readTimeMins} min read
            </span>
          </div>
        </div>
      </section>

      <article className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
        <SafeMarkdown content={article.content} />
        <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-[#E5EAF0] pt-6">
          {article.tags.map((t) => (
            <Badge key={t} variant="neutral">
              #{t}
            </Badge>
          ))}
        </div>
        <div className="mt-8">
          <Button asChild variant="outline">
            <Link href="/insights">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Insights
            </Link>
          </Button>
        </div>
      </article>
    </div>
  );
}
