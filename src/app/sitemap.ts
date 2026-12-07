import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  // Include ONLY genuinely public HTTP 200 URLs (avoid auth-gated 307 redirects for crawlers).
  const routes = [
    "",
    "/learn",
    "/learn/german",
    "/learn/chinese",
    "/courses",
    "/lessons/lesson_de_hello",
    "/lessons/lesson_zh_pinyin",
    "/learning-resources",
    "/pricing",
    "/features",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
  ];

  return routes.map((route) => ({
    url: `${siteConfig.url}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route.startsWith("/learn") || route === "/courses" ? 0.8 : 0.6,
  }));
}
