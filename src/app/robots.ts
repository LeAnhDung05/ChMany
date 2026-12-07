import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/learn",
          "/learn/german",
          "/learn/chinese",
          "/courses",
          "/lessons/lesson_de_hello",
          "/lessons/lesson_zh_pinyin",
          "/learning-resources",
          "/pricing",
          "/about",
          "/features",
          "/contact",
          "/privacy",
          "/terms",
        ],
        disallow: [
          "/admin/",
          "/api/",
          "/exam-attempts/",
          "/profile",
          "/progress",
          "/dashboard",
          "/learning-loop",
          "/onboarding",
        ],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
