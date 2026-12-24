"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Search } from "lucide-react";
import type { ArticleDTO } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { formatDate, humanizeEnum } from "@/lib/utils";

const CATEGORIES = [
  { value: "all", label: "All Topics" },
  { value: "AI_TRENDS", label: "AI Trends" },
  { value: "SOFTWARE_DEVELOPMENT", label: "Software Development" },
  { value: "TECHNOLOGY_INNOVATION", label: "Technology Innovation" },
  { value: "DIGITAL_TRANSFORMATION", label: "Digital Transformation" },
  { value: "BUSINESS_AUTOMATION", label: "Business Automation" },
  { value: "TUTORIAL", label: "Tutorials" },
  { value: "CASE_STUDY", label: "Case Studies" },
];

export function InsightsExplorer({ articles }: { articles: ArticleDTO[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const filtered = useMemo(() => {
    return articles.filter((a) => {
      if (category !== "all" && a.category !== category) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${a.title} ${a.excerpt} ${a.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [articles, query, category]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setCategory(c.value)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                category === c.value
                  ? "border-[#123653] bg-[#123653] text-white"
                  : "border-[#E5EAF0] bg-white text-[#52606F] hover:border-[#123653]/35 hover:text-[#123653]"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7785]"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search insights..."
            aria-label="Search articles"
            className="pl-9 h-10"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F5F8FA] p-12 text-center">
          <p className="text-base font-bold text-[#123653]">No articles match your filter</p>
          <p className="text-sm text-[#52606F] mt-1">Try another topic or clear the search query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((article) => (
            <article
              key={article.slug}
              className="flex h-full flex-col rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-[0_1px_2px_rgba(18,54,83,0.03)] transition-all hover:border-[#1597A8]/45 hover:shadow-[0_14px_28px_-14px_rgba(18,54,83,0.12)]"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <Badge variant="teal">{humanizeEnum(article.category)}</Badge>
                {article.isDemo && <Badge variant="neutral">Sample</Badge>}
              </div>
              <h2 className="text-xl font-bold text-[#123653] leading-snug">
                <Link
                  href={`/insights/${article.slug}`}
                  className="hover:text-[#0E7886] transition-colors"
                >
                  {article.title}
                </Link>
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#52606F] flex-1">
                {article.excerpt}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {article.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-[#F5F8FA] px-2 py-0.5 text-[11px] font-medium text-[#52606F]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[#E5EAF0] pt-4 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#52606F]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {article.readTimeMins} min · {formatDate(article.publishedAt)}
                </span>
                <Link
                  href={`/insights/${article.slug}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#0E7886] hover:text-[#123653]"
                >
                  Read <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
