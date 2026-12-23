import type { MetadataRoute } from "next";
import { getAllArticles } from "@/lib/articles";
import { legalPages } from "@/lib/legal";
import { LEGAL_READY, SITE_URL } from "@/lib/site";
import { SERVICES } from "@/content/services";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1.0 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/services`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/process`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/opportunity`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/insights`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.6 },
  ];

  const articleRoutes: MetadataRoute.Sitemap = getAllArticles().map((a) => ({
    url: `${SITE_URL}/insights/${a.slug}`,
    changeFrequency: "yearly",
    priority: 0.7,
  }));

  const serviceRoutes: MetadataRoute.Sitemap = SERVICES.map((s) => ({
    url: `${SITE_URL}/services/${s.id}`,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  const legalRoutes: MetadataRoute.Sitemap = LEGAL_READY
    ? legalPages().map((p) => ({ url: `${SITE_URL}/legal/${p.slug}`, changeFrequency: "yearly", priority: 0.3 }))
    : [];

  return [...staticRoutes, ...serviceRoutes, ...articleRoutes, ...legalRoutes];
}
