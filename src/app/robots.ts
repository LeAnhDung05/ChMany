import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/learn", "/courses", "/vocabulary", "/grammar", "/exams", "/pricing", "/about", "/features", "/contact", "/privacy", "/terms"],
        disallow: ["/admin/", "/api/", "/exam-attempts/", "/profile", "/progress", "/dashboard"],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
