import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://utils.sbs";

export const dynamic = "force-static";

const BLOCKED_SCRAPERS = ["Bytespider", "meta-externalagent", "CCBot"];

const SEARCH_AND_ANSWER_AGENTS = [
  "Googlebot",
  "Bingbot",
  "msnbot",
  "Yahoo! Slurp",
  "Slurp",
  "Applebot",
  "DuckAssistBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-Web",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "Google-Extended",
  "Applebot-Extended",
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
