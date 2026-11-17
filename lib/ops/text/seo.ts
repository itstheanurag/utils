import { titleCase } from "./casing";
import type { TextOptions, TextOperation } from "./types";
import { escapeXml } from "./json";

function buildMetaTags(options: TextOptions, input: string): string {
  const title = String(options.title ?? input.split("\n")[0] ?? "");
  const description = String(
    options.description ?? options.desc ?? input.split("\n").slice(1).join(" "),
  );
  const url = String(options.url ?? "https://utils.sbs");
  const image = String(options.image ?? "https://utils.sbs/og-image.jpg");
  return `<title>${title}</title>\n<meta name="description" content="${description}" />\n<link rel="canonical" href="${url}" />\n\n<!-- Open Graph -->\n<meta property="og:type" content="website" />\n<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${description}" />\n<meta property="og:url" content="${url}" />\n<meta property="og:image" content="${image}" />\n\n<!-- X / Twitter -->\n<meta name="twitter:card" content="summary_large_image" />\n<meta name="twitter:title" content="${title}" />\n<meta name="twitter:description" content="${description}" />\n<meta name="twitter:image" content="${image}" />`;
}

function buildRobots(options: TextOptions, input: string): string {
  const sitemap = String(
    options.sitemap ??
      (input.trim()
        ? `${input.trim().replace(/\/$/, "")}/sitemap.xml`
        : "https://utils.sbs/sitemap.xml"),
  );
  const disallow = String(options.disallow ?? "/admin/\n/private/");
  return `User-agent: *\nAllow: /\n${disallow
    .split("\n")
    .filter(Boolean)
    .map((line) => `Disallow: ${line}`)
    .join("\n")}\n\nSitemap: ${sitemap}`;
}

function buildSitemap(input: string, options: TextOptions): string {
  const raw = input.trim() || String(options.urls ?? "");
  const urls = raw.split(/\s+/).filter((line) => /^https?:\/\//i.test(line));
  if (!urls.length) throw new Error("Add at least one URL (one per line).");
  const today = new Date().toISOString().slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url>\n    <loc>${escapeXml(url)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`).join("\n")}\n</urlset>`;
}

function buildSchema(options: TextOptions, input: string): string {
  const type = String(options.type ?? "Article");
  const name = String(options.title ?? input.split("\n")[0] ?? "Page title");
  const description = String(
    options.description ?? input.split("\n").slice(1).join(" ") ?? "",
  );
  const url = String(options.url ?? "https://utils.sbs");
  if (type === "FAQPage") {
    const lines = input
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const questions = lines.slice(0, 8).map((line) => ({
      "@type": "Question",
      name: line,
      acceptedAnswer: { "@type": "Answer", text: "Add your answer here." },
    }));
    return `<script type="application/ld+json">\n${JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: questions }, null, 2)}\n</script>`;
  }
  const data =
    type === "Product"
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          name,
          description,
          url,
          offers: {
            "@type": "Offer",
            price: "0.00",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
          },
        }
      : {
          "@context": "https://schema.org",
          "@type": type,
          headline: name,
          description,
          url,
          datePublished: new Date().toISOString().slice(0, 10),
          author: { "@type": "Person", name: "Author" },
        };
  return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n</script>`;
}

function buildOpenGraph(options: TextOptions, input: string): string {
  const title = String(options.title ?? input.split("\n")[0] ?? "");
  const description = String(
    options.description ?? input.split("\n").slice(1).join(" "),
  );
  const url = String(options.url ?? "https://utils.sbs");
  const image = String(options.image ?? "https://utils.sbs/og.jpg");
  return `<meta property="og:type" content="${String(options.type ?? "website")}" />\n<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${description}" />\n<meta property="og:url" content="${url}" />\n<meta property="og:image" content="${image}" />\n<meta property="og:site_name" content="${String(options.site ?? "Site name")}" />`;
}

function buildTwitterCard(options: TextOptions, input: string): string {
  const title = String(options.title ?? input.split("\n")[0] ?? "");
  const description = String(
    options.description ?? input.split("\n").slice(1).join(" "),
  );
  return `<meta name="twitter:card" content="${String(options.card ?? "summary_large_image")}" />\n<meta name="twitter:title" content="${title}" />\n<meta name="twitter:description" content="${description}" />\n<meta name="twitter:image" content="${String(options.image ?? "https://utils.sbs/card.jpg")}" />\n<meta name="twitter:site" content="${String(options.site ?? "@yourhandle")}" />`;
}

function buildUtm(options: TextOptions): string {
  const base = String(options.url ?? "https://utils.sbs");
  try {
    const url = new URL(base);
    const params: Array<[string, string]> = [
      ["utm_source", String(options.source ?? "")],
      ["utm_medium", String(options.medium ?? "")],
      ["utm_campaign", String(options.campaign ?? "")],
      ["utm_term", String(options.term ?? "")],
      ["utm_content", String(options.content ?? "")],
    ];
    for (const [key, value] of params)
      if (value.trim()) url.searchParams.set(key, value.trim());
    return url.toString();
  } catch {
    throw new Error("Enter a full URL including https://");
  }
}

function buildSerp(options: TextOptions, input: string): string {
  const title = String(
    options.title ?? input.split("\n")[0] ?? "Your page title",
  );
  const url = String(options.url ?? "https://utils.sbs/page");
  const description = String(
    options.description ?? input.split("\n").slice(1).join(" "),
  );
  return `┌─ Search result preview ─────────────────\n│ ${url.replace(/^https?:\/\//, "")}\n│ ${title}\n│ ${description}\n└────────────────────────────────────────\n\nTitle length: ${title.length} characters\nDescription length: ${description.length} characters`;
}

export const seoOperations = {
  "meta-tags": ({ options, text }) => {
    return buildMetaTags(options, text);
  },
  "seo-title": ({ text }) => {
    const subject = text.trim() || "Your page topic";
    return [
      `${titleCase(subject)}: A Practical Guide`,
      `${titleCase(subject)} — What to Know in 2026`,
      `How to Choose the Right ${titleCase(subject)}`,
      `${titleCase(subject)} Made Simple`,
      `The Honest Guide to ${titleCase(subject)}`,
    ]
      .map((title) => `${title}  [${title.length} chars]`)
      .join("\n");
  },
  "meta-description": ({ text }) => {
    const subject = text.trim() || "this topic";
    return [
      `A clear, practical guide to ${subject}. Learn what matters, avoid common mistakes, and get started with confidence.`,
      `Everything you need to know about ${subject}, explained without the fluff. Practical steps, examples and tips.`,
      `Looking for ${subject}? Compare approaches, understand the trade-offs and find the option that fits your needs.`,
    ]
      .map((desc) => `${desc}\n(${desc.length} characters)`)
      .join("\n\n");
  },
  robots: ({ options, text }) => {
    return buildRobots(options, text);
  },
  sitemap: ({ text, options }) => {
    return buildSitemap(text, options);
  },
  schema: ({ options, text }) => {
    return buildSchema(options, text);
  },
  "open-graph": ({ options, text }) => {
    return buildOpenGraph(options, text);
  },
  "twitter-card": ({ options, text }) => {
    return buildTwitterCard(options, text);
  },
  "serp-preview": ({ options, text }) => {
    return buildSerp(options, text);
  },
  headings: ({ text }) => {
    const lines = text.split(/\r?\n/);
    const headings = lines
      .map((line, index) => ({ line, index }))
      .filter(({ line }) => /^#{1,6}\s+/.test(line));
    if (!headings.length)
      return "No Markdown headings found. Add headings with #, ##, ### at the start of a line.";
    let lastLevel = 0;
    const issues: string[] = [];
    const tree = headings.map(({ line }) => {
      const match = line.match(/^(#{1,6})\s+(.*)$/);
      if (!match) return line;
      const level = match[1].length;
      if (lastLevel && level > lastLevel + 1)
        issues.push(
          `Skipped heading level before “${match[2]}” (H${lastLevel} → H${level}).`,
        );
      lastLevel = level;
      return `${"  ".repeat(level - 1)}H${level}: ${match[2]}`;
    });
    return `${tree.join("\n")}\n\n${issues.length ? `Issues:\n${issues.join("\n")}` : "Hierarchy looks good: no skipped levels."}`;
  },
  "alt-text": ({ text }) => {
    const raw = text.trim() || "image";
    const words = raw
      .replace(/\.[a-z0-9]+$/i, "")
      .replace(/[-_]+/g, " ")
      .replace(/\b(img|image|photo|final|copy|v\d+)\b/gi, "")
      .trim();
    return `Suggested alt text: ${words ? `A ${words} shown in context` : "Describe the image’s subject and purpose here"}.\n\nTips:\n• Describe what matters, not every pixel.\n• Keep it under ~125 characters.\n• Do not start with “image of”.\n• Use empty alt text for purely decorative images.`;
  },
  hreflang: ({ text }) => {
    const lines = text.split(/\r?\n/).filter(Boolean);
    const defaultUrl = lines[0] ?? "https://utils.sbs";
    const pairs =
      lines.length > 1
        ? lines
        : [
            `en ${defaultUrl}`,
            `es ${defaultUrl.replace(/\/?$/, "/es")}`,
            `fr ${defaultUrl.replace(/\/?$/, "/fr")}`,
          ];
    return pairs
      .map((line) => {
        const [lang, url] = line.trim().split(/\s+/);
        return `<link rel="alternate" hreflang="${lang}" href="${url}" />`;
      })
      .join("\n");
  },
  canonical: ({ options, text }) => {
    return `<link rel="canonical" href="${String(options.url ?? text.trim()) || "https://utils.sbs"}" />`;
  },
  utm: ({ options }) => {
    return buildUtm(options);
  },
  "faq-schema": ({ text }) => {
    const pairs = text
      .split(/\n\s*\n/)
      .map((block) => block.split(/\n/).filter(Boolean))
      .filter((block) => block.length >= 2);
    const questions = pairs.map(([question, ...answer]) => ({
      "@type": "Question",
      name: question.trim(),
      acceptedAnswer: { "@type": "Answer", text: answer.join(" ").trim() },
    }));
    return `<script type="application/ld+json">\n${JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: questions }, null, 2)}\n</script>`;
  },
  "title-check": ({ text }) => {
    const length = text.length;
    return `Title: ${text}\nCharacters: ${length}\nPixel estimate: ~${Math.round(length * 8.2)}px\n\n${length < 30 ? "Too short — add more context." : length > 60 ? "May truncate in search results; aim for ~50–60 characters." : "Good length for search snippets."}`;
  },
  "description-check": ({ text }) => {
    const length = text.length;
    return `Description: ${text}\nCharacters: ${length}\n\n${length < 120 ? "A little short — aim for 140–160 characters." : length > 160 ? "Likely to truncate — trim to about 155 characters." : "Good length for search snippets."}`;
  },
} satisfies Record<string, TextOperation>;
