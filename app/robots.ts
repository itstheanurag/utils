import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

export const dynamic = "force-static";

const BLOCKED_SCRAPERS = [
  "Bytespider",
  "meta-externalagent",
  "CCBot",
  "Google-Extended",
  "Applebot-Extended",
  "GPTBot",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
];

const SEARCH_AND_ANSWER_AGENTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: SEARCH_AND_ANSWER_AGENTS, allow: "/" },
      { userAgent: BLOCKED_SCRAPERS, disallow: "/" },
    ],
    sitemap: `${BASE}/sitemap.xml`,
    host: BASE,
  };
}
