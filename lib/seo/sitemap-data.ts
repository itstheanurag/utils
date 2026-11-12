import type { MetadataRoute } from "next";
import { categories, tools } from "@/lib/registry";
import { isDuplicateToolSlug } from "@/lib/seo/seo-canonical";
import {
  CATEGORIES_REVIEWED,
  PAGES_REVIEWED,
  SEO_PAGES_REVIEWED,
  TOOLS_REVIEWED,
  reviewedDate,
} from "@/lib/seo/content-dates";
import {
  alternativePages,
  bestPages,
  formatComparisons,
} from "@/lib/seo/seo-pages";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

export const SITEMAP_PATHS = [
  "/site/sitemap.xml",
  "/category/sitemap.xml",
  "/tools/sitemap.xml",
  "/compare/sitemap.xml",
  "/alternatives/sitemap.xml",
  "/best/sitemap.xml",
] as const;

export const SITEMAP_INDEX_PATH = "/sitemap.xml";

export function siteSitemap(): MetadataRoute.Sitemap {
  const pages = reviewedDate(PAGES_REVIEWED);
  const entries: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: pages, changeFrequency: "weekly", priority: 1 },
    {
      url: `${BASE}/tools`,
      lastModified: pages,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE}/methodology`,
      lastModified: pages,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE}/faq`,
      lastModified: pages,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE}/contact`,
      lastModified: pages,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${BASE}/privacy`,
      lastModified: pages,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${BASE}/llms.txt`,
      lastModified: pages,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${BASE}/llms-full.txt`,
      lastModified: pages,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  if (formatComparisons.length > 0) {
    entries.push({
      url: `${BASE}/compare`,
      lastModified: reviewedDate(SEO_PAGES_REVIEWED),
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }
  if (alternativePages.length > 0) {
    entries.push({
      url: `${BASE}/alternatives`,
      lastModified: reviewedDate(SEO_PAGES_REVIEWED),
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }
  if (bestPages.length > 0) {
    entries.push({
      url: `${BASE}/best`,
      lastModified: reviewedDate(SEO_PAGES_REVIEWED),
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  return entries;
}

export function categorySitemap(): MetadataRoute.Sitemap {
  const lastModified = reviewedDate(CATEGORIES_REVIEWED);
  return categories.map((category) => ({
    url: `${BASE}/category/${category.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.7,
  }));
}

export function toolSitemap(): MetadataRoute.Sitemap {
  const lastModified = reviewedDate(TOOLS_REVIEWED);
  return tools
    .filter((tool) => !isDuplicateToolSlug(tool.slug))
    .map((tool) => ({
      url: `${BASE}/tools/${tool.slug}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    }));
}

export function compareSitemap(): MetadataRoute.Sitemap {
  return formatComparisons.map((page) => ({
    url: `${BASE}/compare/${page.slug}`,
    lastModified: new Date(`${page.reviewed}T00:00:00.000Z`),
    changeFrequency: "yearly",
    priority: 0.6,
  }));
}

export function alternativesSitemap(): MetadataRoute.Sitemap {
  return alternativePages.map((page) => ({
    url: `${BASE}/alternatives/${page.slug}`,
    lastModified: new Date(`${page.reviewed}T00:00:00.000Z`),
    changeFrequency: "monthly",
    priority: 0.6,
  }));
}

export function bestSitemap(): MetadataRoute.Sitemap {
  return bestPages.map((page) => ({
    url: `${BASE}/best/${page.slug}`,
    lastModified: new Date(`${page.reviewed}T00:00:00.000Z`),
    changeFrequency: "monthly",
    priority: 0.7,
  }));
}
