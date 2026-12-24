import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { InsightsExplorer } from "@/components/insights/insights-explorer";
import { Badge } from "@/components/ui/badge";
import { getPublishedArticles } from "@/lib/data";

export const metadata: Metadata = {
  title: "Insights & Knowledge Centre",
  description:
    "Articles, technology news, tutorials, case studies, and engineering perspectives on AI trends, software development, digital transformation, and business automation.",
};

export const dynamic = "force-dynamic";

export default async function InsightsPage() {
  const articles = await getPublishedArticles();

  return (
    <div className="bg-white">
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <Breadcrumbs items={[{ label: "Insights" }]} />
          <div className="max-w-3xl space-y-3">
            <Badge variant="teal">Knowledge Centre</Badge>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#123653]">
              Insights, Tutorials & Industry Perspectives
            </h1>
            <p className="text-base sm:text-lg text-[#52606F]">
              Practical writing on AI adoption, resilient software architecture, data analytics,
              cloud operations, and business automation.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-16">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <InsightsExplorer articles={articles} />
        </div>
      </section>
    </div>
  );
}
