import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/company-config";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/", "/client-portal"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
