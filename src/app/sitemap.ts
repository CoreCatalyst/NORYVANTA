import type { MetadataRoute } from "next";
import {
  getActiveJobs,
  getPublishedArticles,
  getPublishedPolicies,
  getPublishedServices,
  getPublishedTenders,
} from "@/lib/data";

import { getSiteUrl } from "@/lib/company-config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes = [
    "",
    "/about",
    "/services",
    "/services/web-mobile-development",
    "/solutions",
    "/solutions/data-analytics",
    "/solutions/ai-saas",
    "/tenders",
    "/insights",
    "/careers",
    "/company-profile",
    "/contact",
    "/quote",
    "/policies",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "/tenders" ? ("daily" as const) : ("weekly" as const),
    priority: route === "" ? 1.0 : 0.8,
  }));

  const [services, { tenders }, articles, jobs, policies] = await Promise.all([
    getPublishedServices(),
    getPublishedTenders(),
    getPublishedArticles(),
    getActiveJobs(),
    getPublishedPolicies(),
  ]);

  return [
    ...staticRoutes,
    ...services.map((s) => ({
      url: `${siteUrl}/services/${s.slug}`,
      lastModified: now,
      priority: 0.75,
    })),
    ...tenders.map((t) => ({
      url: `${siteUrl}/tenders/${t.slug}`,
      lastModified: new Date(t.publishedDate),
      priority: 0.7,
    })),
    ...articles.map((a) => ({
      url: `${siteUrl}/insights/${a.slug}`,
      lastModified: a.publishedAt ? new Date(a.publishedAt) : now,
      priority: 0.7,
    })),
    ...jobs.map((j) => ({
      url: `${siteUrl}/careers/${j.slug}`,
      lastModified: now,
      priority: 0.6,
    })),
    ...policies.map((p) => ({
      url: `${siteUrl}/policies/${p.slug}`,
      lastModified: now,
      priority: 0.4,
    })),
  ];
}
