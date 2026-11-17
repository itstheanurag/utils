"use client";

import { useMemo, useState } from "react";
import {
  Check,
  CircleAlert,
  Copy,
  Download,
  FileJson2,
  Search,
  Sparkles,
} from "lucide-react";
import { StudioPanel, StudioShell } from "@/components/studio/studio-shell";
import { copyText, downloadBlob } from "@/lib/utils";
import type { StudioExportSelection } from "@/lib/ops/export-options";

type SchemaType = "Article" | "Product" | "FAQPage" | "Organization";

type SeoConfig = {
  keyword: string;
  title: string;
  description: string;
  url: string;
  site: string;
  author: string;
  image: string;
  schemaType: SchemaType;
  price: string;
  brand: string;
};

const STARTER: SeoConfig = {
  keyword: "browser pdf editor",
  title: "Browser PDF Editor — Edit PDFs Without Uploading",
  description:
    "Edit, merge, split, sign and export PDFs entirely in your browser. No uploads, no accounts and no waiting.",
  url: "https://utils.sbs/studio/pdf",
  site: "utils.sbs",
  author: "utils.sbs",
  image: "https://utils.sbs/opengraph-image",
  schemaType: "Article",
  price: "0",
  brand: "utils.sbs",
};

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "page"
  );
}

function sentence(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

export function SeoStudio({
  variant = "page",
}: {
  variant?: "embedded" | "page";
}) {
  const [config, setConfig] = useState<SeoConfig>(STARTER);
  const [copied, setCopied] = useState("");
  const [notice, setNotice] = useState("");

  function update(patch: Partial<SeoConfig>) {
    setConfig((current) => ({ ...current, ...patch }));
  }

  const checks = useMemo(() => {
    const title = config.title.trim();
    const description = config.description.trim();
    const keyword = config.keyword.trim().toLowerCase();
    return [
      {
        label: "Title is 30–60 characters",
        pass: title.length >= 30 && title.length <= 60,
        detail: `${title.length} characters`,
      },
      {
        label: "Description is 120–160 characters",
        pass: description.length >= 120 && description.length <= 160,
        detail: `${description.length} characters`,
      },
      {
        label: "Keyword appears in the title",
        pass: Boolean(keyword) && title.toLowerCase().includes(keyword),
        detail: keyword ? `“${config.keyword}”` : "No keyword",
      },
      {
        label: "Keyword appears in the description",
        pass: Boolean(keyword) && description.toLowerCase().includes(keyword),
        detail: keyword ? "Checked" : "No keyword",
      },
      {
        label: "Canonical URL is set",
        pass: /^https?:\/\//i.test(config.url),
        detail: config.url || "Missing",
      },
      {
        label: "Social image is set",
        pass: /^https?:\/\//i.test(config.image),
        detail: config.image || "Missing",
      },
    ];
  }, [config]);

  const score = Math.round(
    (checks.filter((check) => check.pass).length / checks.length) * 100,
  );

  const schema = useMemo(() => {
    const base = {
      "@context": "https://schema.org",
      "@type": config.schemaType,
      name: config.title || "Untitled page",
      headline: config.title || "Untitled page",
      description: config.description,
      url: config.url,
      image: config.image ? [config.image] : undefined,
    };
    if (config.schemaType === "Article") {
      return {
        ...base,
        author: { "@type": "Person", name: config.author || config.site },
        publisher: { "@type": "Organization", name: config.site },
        datePublished: new Date().toISOString().slice(0, 10),
      };
    }
    if (config.schemaType === "Product") {
      return {
        ...base,
        brand: { "@type": "Brand", name: config.brand || config.site },
        offers: {
          "@type": "Offer",
          price: config.price || "0",
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          url: config.url,
        },
      };
    }
    if (config.schemaType === "FAQPage") {
      const topic = config.keyword || "this topic";
      return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: `What is ${topic}?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `${config.title || topic} explains what it is, who it is for and how to get started.`,
            },
          },
          {
            "@type": "Question",
            name: `Does ${topic} work in the browser?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. The workflow runs locally in a modern browser without uploading your files.",
            },
          },
          {
            "@type": "Question",
            name: `Is ${topic} free?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: "The core workflow is available without an account.",
            },
          },
        ],
      };
    }
    return {
      ...base,
      logo: config.image,
      sameAs: [config.url],
    };
  }, [config]);

  const schemaText = JSON.stringify(schema, null, 2);

  const metaTags = `<title>${config.title}</title>
<meta name="description" content="${config.description.replace(/"/g, "&quot;")}" />
<link rel="canonical" href="${config.url}" />
<meta property="og:type" content="website" />
<meta property="og:title" content="${config.title.replace(/"/g, "&quot;")}" />
<meta property="og:description" content="${config.description.replace(/"/g, "&quot;")}" />
<meta property="og:url" content="${config.url}" />
<meta property="og:image" content="${config.image}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${config.title.replace(/"/g, "&quot;")}" />
<meta name="twitter:description" content="${config.description.replace(/"/g, "&quot;")}" />
<meta name="twitter:image" content="${config.image}" />
<script type="application/ld+json">
${schemaText}
</script>`;

  const brief = useMemo(() => {
    const topic = config.keyword || "the topic";
    const title = config.title || `A practical guide to ${topic}`;
    return `# ${title}

## Search intent
Explain what ${topic} is, who it helps and the outcome someone gets.

## Suggested outline
1. What ${topic} means
2. Why it matters right now
3. The common problems people run into
4. A step-by-step workflow
5. How to check the result
6. Frequently asked questions

## Draft intro
${config.description || `${topic} is easier when the workflow stays in one place.`}

## Key points to cover
- A clear definition of ${topic}
- Who this is for and when to use it
- Local-first and privacy benefits
- Common mistakes and how to avoid them
- A short checklist for getting started

## FAQ ideas
- What is ${topic}?
- Does ${topic} work in the browser?
- Is ${topic} free?
- What should I check before exporting?
- How does this compare with a desktop workflow?

## Internal links to add
- Link to the relevant studio or tool
- Link to a related guide
- Link to the category page

## Title options
- ${title}
- ${topic.slice(0, 1).toUpperCase() + topic.slice(1)}: a practical guide
- How to use ${topic} without uploading files
`;
  }, [config]);

  async function exportWithOptions(selection: StudioExportSelection) {
    if (selection.format === "meta") {
      downloadBlob(
        new Blob([metaTags], { type: "text/html;charset=utf-8" }),
        `${slugify(config.keyword)}-meta.html`,
      );
      setNotice("Meta tags exported.");
      return;
    }
    if (selection.format === "brief") {
      downloadBlob(
        new Blob([brief], { type: "text/markdown;charset=utf-8" }),
        `${slugify(config.keyword)}-brief.md`,
      );
      setNotice("Content brief exported.");
      return;
    }
    downloadBlob(
      new Blob([schemaText], { type: "application/ld+json" }),
      `${slugify(config.keyword)}-schema.json`,
    );
    setNotice("JSON-LD exported.");
  }

  async function copy(value: string, label: string) {
    const ok = await copyText(value);
    setCopied(ok ? label : "");
    setNotice(ok ? `${label} copied.` : "Clipboard unavailable.");
    setTimeout(() => setCopied(""), 1600);
  }

  const inspector = (
    <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      <StudioPanel eyebrow="Page" title="Metadata">
        <label className="block text-[10px] font-medium text-ink/70">
          Target keyword
          <input
            value={config.keyword}
            onChange={(event) => update({ keyword: event.target.value })}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 text-[11px] outline-none focus:border-ink/40"
          />
        </label>
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          Title · {config.title.length}
          <input
            value={config.title}
            onChange={(event) => update({ title: event.target.value })}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 text-[11px] outline-none focus:border-ink/40"
          />
        </label>
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          Description · {config.description.length}
          <textarea
            value={config.description}
            onChange={(event) => update({ description: event.target.value })}
            rows={4}
            className="mt-1 w-full resize-y rounded-lg border border-line bg-card px-2.5 py-2 text-[11px] outline-none focus:border-ink/40"
          />
        </label>
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          Canonical URL
          <input
            value={config.url}
            onChange={(event) => update({ url: event.target.value })}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 font-mono text-[10px] outline-none focus:border-ink/40"
          />
        </label>
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          Social image URL
          <input
            value={config.image}
            onChange={(event) => update({ image: event.target.value })}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 font-mono text-[10px] outline-none focus:border-ink/40"
          />
        </label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <label className="block text-[10px] font-medium text-ink/70">
            Site name
            <input
              value={config.site}
              onChange={(event) => update({ site: event.target.value })}
              className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
            />
          </label>
          <label className="block text-[10px] font-medium text-ink/70">
            Author
            <input
              value={config.author}
              onChange={(event) => update({ author: event.target.value })}
              className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
            />
          </label>
        </div>
      </StudioPanel>

      <StudioPanel eyebrow="Structured data" title="Schema">
        <select
          value={config.schemaType}
          onChange={(event) =>
            update({ schemaType: event.target.value as SchemaType })
          }
          className="h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
        >
          <option value="Article">Article</option>
          <option value="Product">Product</option>
          <option value="FAQPage">FAQ page</option>
          <option value="Organization">Organization</option>
        </select>
        {config.schemaType === "Product" && (
          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className="block text-[10px] font-medium text-ink/70">
              Price
              <input
                value={config.price}
                onChange={(event) => update({ price: event.target.value })}
                className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
              />
            </label>
            <label className="block text-[10px] font-medium text-ink/70">
              Brand
              <input
                value={config.brand}
                onChange={(event) => update({ brand: event.target.value })}
                className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
              />
            </label>
          </div>
        )}
        <button
          type="button"
          onClick={() => void copy(schemaText, "JSON-LD")}
          className="mt-2 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
        >
          {copied === "JSON-LD" ? (
            <Check className="h-3 w-3" />
          ) : (
            <Copy className="h-3 w-3" />
          )}
          Copy JSON-LD
        </button>
      </StudioPanel>

      <StudioPanel eyebrow="Export" title="Assets">
        <div className="grid gap-2">
          <button
            type="button"
            onClick={() => void copy(metaTags, "Meta tags")}
            className="inline-flex h-8 items-center justify-between rounded-lg border border-line bg-card px-3 text-[10px] text-muted hover:text-ink"
          >
            <span className="inline-flex items-center gap-1.5">
              {copied === "Meta tags" ? (
                <Check className="h-3 w-3" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              Copy meta tags
            </span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadBlob(
                new Blob([schemaText], { type: "application/ld+json" }),
                `${slugify(config.keyword)}-schema.json`,
              )
            }
            className="inline-flex h-8 items-center justify-between rounded-lg border border-line bg-card px-3 text-[10px] text-muted hover:text-ink"
          >
            <span className="inline-flex items-center gap-1.5">
              <FileJson2 className="h-3 w-3" /> Download JSON-LD
            </span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadBlob(
                new Blob([brief], { type: "text/markdown" }),
                `${slugify(config.keyword)}-brief.md`,
              )
            }
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-ink text-[10px] font-medium text-paper hover:bg-ink-soft"
          >
            <Download className="h-3 w-3 text-lime" /> Download content brief
          </button>
        </div>
        {(notice || "") && (
          <p className="mt-2 text-[10px] text-muted">{notice}</p>
        )}
      </StudioPanel>
    </div>
  );

  const stage = (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card">
      <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-2">
        <span className="font-mono text-[10px] text-muted">
          SEO score · {score}/100
        </span>
        <span
          className={
            "rounded-full px-2 py-0.5 font-mono text-[9px] " +
            (score >= 80
              ? "bg-lime/70 text-ink"
              : score >= 50
                ? "bg-sand text-ink"
                : "bg-coral/15 text-coral")
          }
        >
          {score >= 80 ? "Ready" : score >= 50 ? "Improve" : "Needs work"}
        </span>
      </div>
      <div className="min-h-0 flex-1 space-y-3 overflow-auto p-3">
        <div className="rounded-2xl border border-ink/10 bg-card p-4">
          <p className="mono-label text-muted/70">Search preview</p>
          <div className="mt-3 rounded-xl border border-line bg-white p-3">
            <p className="truncate text-[11px] text-[#3c4043]">
              {config.url || "https://utils.sbs"}
            </p>
            <p className="mt-1 text-[18px] leading-snug text-[#1a0dab]">
              {config.title || "Page title"}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#4d5156]">
              {config.description || "Page description"}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-card p-4">
          <div className="flex items-center justify-between">
            <p className="mono-label text-muted/70">Checklist</p>
            <span className="font-mono text-[9px] text-muted">
              {checks.filter((check) => check.pass).length}/{checks.length}
            </span>
          </div>
          <div className="mt-2 space-y-1.5">
            {checks.map((check) => (
              <div
                key={check.label}
                className="flex items-center justify-between gap-2 rounded-lg border border-line bg-paper/40 px-2 py-1.5"
              >
                <span className="flex min-w-0 items-center gap-1.5 text-[10px]">
                  {check.pass ? (
                    <Check className="h-3 w-3 shrink-0 text-lime-deep" />
                  ) : (
                    <CircleAlert className="h-3 w-3 shrink-0 text-coral" />
                  )}
                  <span className="truncate">{check.label}</span>
                </span>
                <span className="shrink-0 font-mono text-[8px] text-muted">
                  {check.detail}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-card p-4">
          <div className="flex items-center justify-between">
            <p className="mono-label text-muted/70">Content brief</p>
            <Sparkles className="h-3 w-3 text-muted/50" />
          </div>
          <pre className="mt-2 max-h-[320px] overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-paper/40 p-3 font-sans text-[10px] leading-relaxed text-muted">
            {brief}
          </pre>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-card p-4">
          <p className="mono-label text-muted/70">JSON-LD</p>
          <pre className="mt-2 max-h-[240px] overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-[#111318] p-3 font-mono text-[9px] leading-relaxed text-[#e8e6e3]">
            {schemaText}
          </pre>
        </div>
      </div>
    </div>
  );

  const rail = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-dashed border-ink/20 px-3 py-2.5">
        <span className="mono-label text-[9px] text-muted/60">SEO</span>
      </div>
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5">
        <div className="rounded-xl border border-line bg-card p-3 text-center">
          <p className="text-3xl font-medium tracking-[-0.04em]">{score}</p>
          <p className="mt-0.5 font-mono text-[8px] uppercase text-muted/60">
            SEO score
          </p>
        </div>
        <a
          href={config.url || "#"}
          target="_blank"
          rel="noreferrer"
          className="flex w-full items-center gap-1.5 rounded-lg border border-line bg-card px-2 py-2 text-left text-[10px] text-muted hover:text-ink"
        >
          <Search className="h-3 w-3" /> Open page
        </a>
        <div className="rounded-lg border border-line bg-paper/40 p-2.5 text-[9px] leading-relaxed text-muted">
          Scores and briefs are suggestions, not guarantees. Search engines use
          many signals beyond metadata.
        </div>
      </div>
    </div>
  );

  return (
    <StudioShell
      label="SEO studio"
      hint="Draft metadata, schema and content briefs — locally."
      variant={variant}
      asset={{
        name: config.keyword || "SEO draft",
        detail: `${score}/100 · ${config.schemaType}`,
      }}
      exportConfig={{
        title: "Export SEO assets",
        description: "Choose JSON-LD, meta tags or the content brief.",
        formats: [
          { id: "jsonld", label: "JSON-LD", detail: "Schema" },
          { id: "meta", label: "Meta tags", detail: "HTML" },
          { id: "brief", label: "Brief", detail: "Markdown" },
        ],
        defaultFormat: "jsonld",
      }}
      onExport={exportWithOptions}
      onClear={() => {
        setConfig(STARTER);
        setNotice("");
      }}
      rail={rail}
      stage={stage}
      inspector={inspector}
    />
  );
}
