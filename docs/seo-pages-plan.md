# Programmatic SEO plan — comparison, alternatives and best-tool pages

**Branch:** `seo-pages` (created from `main`)
**Status:** Phase 0 implemented; Phase 1 in progress (2 reference pages live)
**Skills used:** `programmatic-seo`, `seo-competitor-pages` (installed in `.agents/skills/`)

### Phase 0 shipped

- Duplicate tool pages canonicalised (`lib/seo/seo-canonical.ts`), excluded from the sitemap, and removed from related-tool links, search results and catalogue links.
- `lastModified` now comes from real review dates (`lib/seo/content-dates.ts`), not `new Date()` per build.
- Sitemap split into `/site/sitemap.xml`, `/category/sitemap.xml`, `/tools/sitemap.xml` and the three SEO families, with `/sitemap.xml` as the index.
- `/compare`, `/alternatives` and `/best` hubs scaffolded with editorial copy, breadcrumb schema and an empty state. They stay `noindex` until they list at least one page.
- Data model and 8 competitor records seeded in `lib/seo/seo-pages.ts`.
- Validation script at `scripts/seo-check.ts` (`bun run seo:check`).
- Footer links to the new hubs render automatically once the families have pages.
- `/recent` was already `noindex`; confirmed.

### Phase 1 progress

Live and indexable (47 pages):

- **24 format comparisons:** the image, data, media, document and design sets, including `png-vs-jpg`, `webp-vs-png`, `webp-vs-jpg`, `avif-vs-webp`, `svg-vs-png`, `heic-vs-jpg`, `gif-vs-webp`, `ico-vs-png`, `json-vs-yaml`, `json-vs-xml`, `xml-vs-yaml`, `csv-vs-json`, `csv-vs-excel`, `csv-vs-tsv`, `markdown-vs-html`, `base64-vs-hex`, `srt-vs-vtt`, `mp3-vs-wav`, `mp4-vs-webm`, `mov-vs-mp4`, `pdf-vs-jpg`, `pdf-vs-docx`, `hex-vs-rgb`, `rgb-vs-cmyk`.
- **12 alternatives:** `tinypng`, `ilovepdf`, `smallpdf`, `adobe-acrobat-online`, `pdf24`, `squoosh`, `cloudconvert`, `freeconvert`, `photopea`, `kapwing`, `clideo`, `veed`.
- **11 best-tool roundups:** `free-image-compressors`, `free-image-converters`, `free-pdf-tools`, `free-json-formatters`, `free-csv-tools`, `free-csv-chart-makers`, `free-password-generators`, `free-video-trimmers`, `free-subtitle-converters`, `free-audio-converters`, `free-qr-code-generators`.

The CSV batch also added nine tools to the data shelf: `csv-to-jsonl`, `jsonl-to-csv`, `csv-pivot`, `csv-split-column`, `csv-search-replace`, `csv-rename-columns`, `csv-trim-whitespace`, `csv-head-tail` and `csv-chart`. They are cross-linked from the CSV guides.

All are server-rendered with `WebPage` + `Article` + `BreadcrumbList` + `FAQPage` JSON-LD; alternatives and roundups also emit `ItemList`. They are in the split sitemaps and `llms.txt`, and are linked from the relevant tool pages, category pages, hubs and footer. The three families also have generated Open Graph and Twitter images, and every category page now includes a local Tool Finder that searches that shelf. The `/compare`, `/alternatives` and `/best` hubs are indexable now that they list real pages.

To scale: add records to `lib/seo/seo-pages.ts`; the routes, sitemaps, hubs, footer links and tool-page cross-links update automatically. Run `bun run seo:check` before publishing each batch.

---

## 0. TL;DR

utils.sbs already has the hard part: 609 working tools across 30 categories, unique per-tool copy, category hubs, structured data, `sitemap.xml`, `robots.txt`, and an AI-readable `llms.txt`. What it does not have is **commercial-intent pages** — the pages people read _before_ they choose a tool.

We should add four page families, in this order:

| Family                 | URL                                  | Intent                             | Launch count | Why it fits utils.sbs                                                                               |
| ---------------------- | ------------------------------------ | ---------------------------------- | ------------ | --------------------------------------------------------------------------------------------------- |
| **Format comparisons** | `/compare/png-vs-jpg`                | “Which format should I use?”       | 12–38        | Each page maps directly to an existing converter/compressor. Factual, low-risk, genuinely useful.   |
| **Alternatives**       | `/alternatives/ilovepdf`             | “I want a different option than X” | 8–16         | utils.sbs is a credible free, no-upload replacement. We can be honest about competitors.            |
| **Best-tool roundups** | `/best/free-pdf-tools`               | “What is the best tool for X?”     | 6–12         | We have a real catalogue and a privacy differentiator; roundups become the category hub for buyers. |
| **Hub pages**          | `/compare`, `/alternatives`, `/best` | Browse / discovery                 | 3            | Crawl paths and internal-link distribution.                                                         |

**Do not** create an indexed page for every pair of utils tools (“Merge PDF vs Split PDF”). Those have no search demand and would be thin content. Tool-choosing comparisons belong _inside_ category pages as an interactive section, not as standalone URLs.

**Recommendation:** launch **26 pages** (12 compare + 8 alternatives + 6 best) after fixing the technical issues in §10, measure for 60–90 days, then expand only the families that earn impressions. Quality over count is the whole strategy here.

---

## 1. What the skills say (and how it applies)

From `programmatic-seo`:

- **Unique value per page** — not variable-swapped boilerplate.
- **Proprietary data wins** — our proprietary data is the tool registry, real browser testing and the privacy/local-processing angle.
- **Clean URL structure, subfolders over subdomains** — keep these pages on `utils.sbs/...`.
- **Genuine intent match** — build for the actual question behind the query.
- **Quality over quantity** — 26 great pages beat 2,600 thin ones.
- **No doorway pages, no duplicate content, no keyword stuffing.**

From `seo-competitor-pages`:

- Balanced feature matrices, verifiable claims, “as of” pricing dates, source links.
- Disclose affiliation (we are one of the options).
- Acknowledge competitor strengths; never fabricate ratings or reviews.
- Minimum ~1,500 words for comparison/alternatives pages, with schema and internal links.

**Conflict to resolve now:** the README says category pages are being rebuilt on subdomains such as `image.utils.sbs`. Google treats subdomains as separate sites. New SEO pages must stay on the main domain, and any tool content moved to a subdomain should canonicalise back to the main domain or be consolidated. **Do not put `/compare`, `/alternatives` or `/best` on subdomains.**

---

## 2. Current-state audit

### Working in our favour

- 600 server-rendered tool pages with `generateStaticParams`, `generateMetadata`, canonicals and OG/Twitter metadata.
- Strong per-tool JSON-LD: `WebApplication`, `WebPage`, `BreadcrumbList`, `HowTo`, `FAQPage`.
- Category pages with `CollectionPage` + `ItemList`, category-specific copy and FAQs.
- `sitemap.xml`, `robots.txt` (AI crawlers explicitly allowed), `llms.txt`, `llms-full.txt`.
- Editorial trust pages: `/methodology`, `/faq`, `/privacy`, `/contact`.
- Multiple OG image routes and a consistent design system.

### Gaps and risks to fix before scaling

1. **31 duplicate tool names.** Examples: `basic-calculator` / `basic-calculator-math`, `json-formatter` / `json-formatter-dev`, `srt-to-vtt` vs no duplicate but `url-encoder` / `url-encoder-dev`. These pairs target the same query and split internal links. This is keyword cannibalisation.
2. **Sitemap freshness is fake.** `lastModified: now` is applied to every URL on every build. Crawlers learn to ignore it. Use real content dates (tool registry version, page `verifiedAt`).
3. **One sitemap for everything.** At 600+ URLs it works, but splitting by page type makes diagnosis and indexation control much easier.
4. **Near-identical meta description pattern** on every tool (“… Free, no sign-up, and processed in your browser.”). Fine at 600, risky when new families arrive. Give comparison/alternatives pages hand-written meta.
5. **No commercial-intent layer.** Tool pages answer “how do I do X”. They do not answer “what should I use instead of X”, “X vs Y”, or “best X”. That is the gap this plan fills.
6. **`/recent` is client-state driven** and likely thin for crawlers — consider `noindex`.
7. **No comparison/alternatives/best links in navigation, footer, sitemap or `llms.txt` yet.**

---

## 3. Page-family strategy

### 3.1 Format comparison pages — start here

**Query pattern:** `png vs jpg`, `webp vs png`, `json vs yaml`, `srt vs vtt`.
**Why first:** real, steady search demand; factual content that can be genuinely differentiated per pair; every page ends at an existing utils tool; low legal/editorial risk.

Each page must answer:

- Quick verdict for the most common use case (above the fold).
- Side-by-side table: compression, transparency, animation, colour depth, browser/tool support, editing, typical file size, best for.
- “Choose A if…” / “Choose B if…” sections.
- How to convert between them with the relevant utils tool (link, not a duplicate tool UI).
- Where each format breaks (gotchas: JPG re-compression, WebP Safari versions, YAML indentation, SRT encoding).
- FAQ (3–5 real questions) and related comparisons.

**Launch set (12):**

| Slug           | Maps to tool                          |
| -------------- | ------------------------------------- |
| `png-vs-jpg`   | `image-converter`, `image-compressor` |
| `webp-vs-png`  | `image-converter`                     |
| `webp-vs-jpg`  | `image-converter`                     |
| `avif-vs-webp` | `image-converter`                     |
| `svg-vs-png`   | `image-converter`                     |
| `heic-vs-jpg`  | `image-converter`                     |
| `gif-vs-webp`  | `video-to-gif`, `image-converter`     |
| `pdf-vs-docx`  | `pdf-to-text`, `text-to-pdf`          |
| `pdf-vs-jpg`   | `pdf-to-images`                       |
| `mp4-vs-webm`  | `video-compressor`                    |
| `mp3-vs-wav`   | `audio-converter`                     |
| `json-vs-yaml` | `json-to-yaml-converter`              |

**Phase-2 pool (up to 38):** `flac-vs-mp3`, `aac-vs-mp3`, `ogg-vs-mp3`, `mov-vs-mp4`, `mkv-vs-mp4`, `gif-vs-mp4`, `tiff-vs-png`, `bmp-vs-png`, `ico-vs-png`, `heic-vs-png`, `pdf-a-vs-pdf`, `srt-vs-vtt`, `ass-vs-srt`, `json-vs-xml`, `csv-vs-json`, `csv-vs-excel`, `xml-vs-yaml`, `markdown-vs-html`, `html-vs-pdf`, `base64-vs-hex`, `utf8-vs-ascii`, `rgb-vs-cmyk`, `hsl-vs-rgb`, `hex-vs-rgb`, `pdf-vs-png`, `webp-vs-avif`, `wav-vs-flac`, `mp4-vs-mov`.

Do **not** publish a pair that has no meaningful difference or no matching tool.

### 3.2 Alternatives pages

**Query pattern:** `ilovepdf alternative`, `tiny png alternatives`, `free alternative to smallpdf`.
**Why:** high commercial intent, and our differentiator (free, no account, no upload) is exactly what people searching for alternatives want.

**Launch set (8):**

| Competitor           | Slug                                 | Our strongest replacement             |
| -------------------- | ------------------------------------ | ------------------------------------- |
| iLovePDF             | `/alternatives/ilovepdf`             | PDF tools + PDF studio                |
| Smallpdf             | `/alternatives/smallpdf`             | PDF tools + PDF studio                |
| Adobe Acrobat online | `/alternatives/adobe-acrobat-online` | PDF + document tools                  |
| TinyPNG              | `/alternatives/tinypng`              | `image-compressor`                    |
| Squoosh              | `/alternatives/squoosh`              | `image-compressor`, `image-converter` |
| CloudConvert         | `/alternatives/cloudconvert`         | converters + media tools              |
| Convertio            | `/alternatives/convertio`            | converters + media tools              |
| Photopea             | `/alternatives/photopea`             | photo tools + image studio            |

**Phase-2 pool:** `remove-bg`, `kapwing`, `clideo`, `veed`, `freeconvert`, `sejda`, `pdf24`, `iloveimg`, `jsonformatter-org`, `jsonlint`, `regex101`, `qrcode-monkey`, `coolors`, `wordcounter-net`, `charactercountonline`, `zamzar`, `online-convert`, `browserframe`, `shots-so`.

**Required structure (1,200–1,800 words):**

1. H1 “Free alternatives to {Competitor}” + last-reviewed date.
2. 80–120 word intro: what {Competitor} does well, why someone leaves, what to expect below. No trash talk.
3. “Quick pick” box: the best option for privacy, for batch work, for mobile, for developers.
4. Honest summary of {Competitor} (strengths + limits), with a source link.
5. 5–7 alternatives. Each: name, best for, pricing, account required?, uploads files?, pros (2), cons (2), link. Our tool is first but labelled as ours.
6. Feature matrix (free tier, account, file limits, upload/cloud processing, batch, API, platform, ads).
7. “How we evaluated” methodology + disclosure.
8. FAQ (4–6).
9. Related alternatives + relevant category hub.

**Rules:** every factual claim has a source URL and `lastVerified` date in the data file. Pricing gets “as of {Month Year}”. Never invent ratings, user counts or “#1” claims.

### 3.3 Best-tool roundups

**Query pattern:** `best free pdf tools`, `best image compressor`, `best online json formatter`.
**Why:** top-of-funnel category intent; can rank for years if kept fresh; internal-link goldmine.

**Launch set (6):**

| Slug                             | Includes                                                               |
| -------------------------------- | ---------------------------------------------------------------------- |
| `/best/free-pdf-tools`           | Merge, split, compress, sign, convert; utils PDF tools + 5 competitors |
| `/best/free-image-compressors`   | utils compressor + TinyPNG, Squoosh, iLoveIMG, etc.                    |
| `/best/free-json-formatters`     | utils formatter + JSON Formatter, JSONLint, etc.                       |
| `/best/free-video-trimmers`      | utils video trimmer + Kapwing, Clideo, etc.                            |
| `/best/free-qr-code-generators`  | utils QR tools + QR Code Monkey, etc.                                  |
| `/best/free-subtitle-converters` | utils SRT/VTT tools + 4 competitors                                    |

**Phase-2 pool:** `free-image-converters`, `free-audio-converters`, `free-csv-tools`, `free-seo-tools`, `free-password-generators`, `free-invoice-generators`, `free-color-palette-tools`, `free-mockup-generators`.

**Required structure (1,800–2,500 words):**

1. H1 + “Last updated {Month Year}” + one-sentence answer.
2. Scoring rubric published up front (privacy, price, speed, output quality, file limits, ease of use). Weight it.
3. At-a-glance ranked table.
4. 6–10 entries, each 150–250 words: what it is, best for, free-tier reality, privacy/processing, pros, cons, verdict.
5. “How we tested” — actual files, sizes, browsers, dates.
6. Who should pick what (3–4 personas).
7. FAQ + related roundups.

**Important:** a “best” page with no testing is a thin affiliate page. If we cannot test a competitor this month, say so and exclude it rather than guess.

### 3.4 “X vs Y” competitor pages — deliberate deferral

True `[A] vs [B]` competitor pages (e.g. “iLovePDF vs Smallpdf”) are high-competition, high-effort and would make us a review site rather than a tool site. They are also the easiest place to publish unfair or unverifiable claims.

**Rule:** do not build these until the alternatives/roundups prove traction. If we do, limit to 5 pages where utils.sbs is the _third_ option in a clearly labelled comparison, and only with verified testing. A weak “vs” page is worse than no page.

### 3.5 The anti-pattern: pairwise pages for our own tools

“Merge PDF vs Split PDF”, “Uppercase vs Lowercase”, “BMI vs BMR” are not real searches. Creating one URL per tool pair would produce hundreds of doorway-ish pages and dilute crawl budget.

**Instead:**

- Add a **“Which tool do I need?”** chooser module to each category page (client-side, no new URL).
- Add a **“Compare with a similar tool”** block on tool pages linking to the 2–3 genuinely adjacent tools (e.g. Compress ↔ Convert ↔ Resize).
- Use format comparisons (§3.1) as the comparison content that actually has search demand.

---

## 4. URL and information architecture

```
/compare                     hub: all format comparisons, grouped
/compare/[pair]              png-vs-jpg, json-vs-yaml, ...
/alternatives                hub: all alternatives pages, grouped by category
/alternatives/[competitor]   ilovepdf, tinypng, ...
/best                        hub: all roundups
/best/[slug]                 free-pdf-tools, free-image-compressors, ...
```

- Keep everything on the main `utils.sbs` domain, in subfolders.
- One canonical per page: `/compare/png-vs-jpg` etc. No trailing variants.
- Slugs are lower-case, hyphenated, no year in the URL. Put the year only in the title/H1 if useful; a URL that says `2026` ages badly.
- Breadcrumbs: Home → Compare / Alternatives / Best → page.
- Hubs are indexable and must contain unique intro copy, not just link lists.

### Internal-link graph

```
Home
 ├─ /tools ── /category/[slug] ── /tools/[slug]
 │                                    │
 │                                    ├─ "Compare formats" → /compare/[pair]
 │                                    ├─ "Alternatives"      → /alternatives/[competitor]
 │                                    └─ "Best in category"  → /best/[slug]
 ├─ /compare ────────── all format pairs
 ├─ /alternatives ───── all competitor pages
 └─ /best ───────────── all roundups
```

Every new page must be reachable within **two clicks** of the home page. Add `Compare`, `Alternatives`, `Best tools` to:

- `components/site-footer.tsx` bottom links (alongside All tools/Methodology/FAQ).
- `components/workbench-shell.tsx` footer links.
- The relevant category page (“Compare formats”, “Alternatives”, “Best tools”).
- Relevant tool pages (“Compare with…”, contextual only, not site-wide).

Cross-link related pages inside each family: `png-vs-jpg` ↔ `webp-vs-png` ↔ `/best/free-image-compressors` ↔ `/alternatives/tinypng`.

---

## 5. Data model (single source of truth)

Create `lib/seo/seo-pages.ts`. Content lives here, not in JSX, so pages are generated consistently and facts are auditable. Suggested shape:

```ts
export type Source = { label: string; url: string };

export type Competitor = {
  slug: string;
  name: string;
  url: string;
  categorySlugs: string[];
  pricing: "free" | "freemium" | "paid";
  freeTier: string; // e.g. "2 files/day, 10 MB"
  accountRequired: boolean;
  uploadsFiles: boolean; // cloud vs local processing
  batch: boolean;
  api: boolean;
  strengths: string[];
  limitations: string[];
  sources: Source[];
  lastVerified: string; // ISO date
};

export type FormatComparison = {
  slug: string; // "png-vs-jpg"
  a: { name: string; summary: string };
  b: { name: string; summary: string };
  verdict: string; // 60-100 word quick answer
  rows: { label: string; a: string; b: string }[];
  chooseA: string[];
  chooseB: string[];
  gotchas: string[];
  toolSlugs: string[]; // existing registry slugs
  faqs: { question: string; answer: string }[];
  related: string[];
  reviewed: string;
};

export type AlternativePage = {
  slug: string; // competitor slug
  competitor: Competitor;
  intro: string;
  quickPicks: { label: string; pick: string }[];
  alternatives: {
    name: string;
    href: string;
    ours?: boolean;
    bestFor: string;
    pricing: string;
    pros: string[];
    cons: string[];
  }[];
  matrix: { feature: string; values: (string | boolean)[] }[];
  evaluation: string;
  faqs: { question: string; answer: string }[];
  related: string[];
  reviewed: string;
};

export type BestPage = {
  slug: string;
  title: string;
  intro: string;
  rubric: { criterion: string; weight: string }[];
  items: {
    name: string;
    href: string;
    ours?: boolean;
    bestFor: string;
    pricing: string;
    pros: string[];
    cons: string[];
    verdict: string;
  }[];
  tested: string;
  faqs: { question: string; answer: string }[];
  related: string[];
  reviewed: string;
};
```

Add helpers:

```ts
export const formatComparisons: FormatComparison[] = [...];
export const competitors: Competitor[] = [...];
export const altPages = ...;   // derived from competitors
export const bestPages: BestPage[] = [...];
export const comparisonBySlug = new Map(...);
```

**Publishing gate:** a page is only exported if `reviewed` is set, every competitor has a `lastVerified` within 12 months, every `toolSlugs` entry exists in `lib/registry.ts`, and `alternatives.length >= 5` / `items.length >= 6`. Failing pages are either omitted from `generateStaticParams` and the sitemap, or shipped `noindex` until complete.

**Validation script** (`scripts/seo-check.mjs` or a `bun test`):

- Slugs unique and URL-safe.
- Every referenced tool exists.
- No empty verdict/intro/FAQ.
- No duplicate slugs across families.
- `reviewed` dates parse.
- Every competitor has ≥1 source URL.
- Warn when a page has fewer than the minimum alternatives/items.

This is what keeps programmatic pages from becoming thin at scale.

---

## 6. Page templates

Use the existing visual language (warm paper, ink, lime, serif display, hairline rules, oversized numbers). Do not introduce a new design system. Reuse elements from `app/(workbench)/tools/[slug]/page.tsx` (`GuideSection`) where possible, extracted into a shared `components/editorial/` set.

### 6.1 Format comparison template

```
H1: PNG vs JPG: which format should you use?
Breadcrumb · Last reviewed {date} · by utils.sbs editorial
Quick verdict (2-3 sentences) + [Compress an image] CTA
Comparison table (8-10 rows)
Choose PNG if...        Choose JPG if...
The technical difference (compression, transparency, colour, metadata)
What usually goes wrong (3-5 gotchas)
How to convert PNG to JPG (3 steps + tool link)
FAQ (3-5)
Related comparisons · Related tools · Category hub
```

Target 900–1,400 words. The table and the “choose if” lists must be visible on mobile without horizontal scroll (stack rows).

### 6.2 Alternatives template

```
H1: {N} free alternatives to {Competitor}
Last reviewed · affiliation disclosure
Intro: what {Competitor} is, what it does well, why people look elsewhere
Quick picks (privacy / batch / mobile / developers)
{Competitor} at a glance: strengths, limitations, pricing, source link
Alternatives (5-7 cards, ours clearly labelled)
Feature matrix
How we evaluated / what we did not test
FAQ
Related alternatives · Category hub
```

Target 1,200–1,800 words. No fake star ratings. No “#1” claims without a published rubric.

### 6.3 Best-tool template

```
H1: Best free {category} tools in {Year}
Last updated · one-sentence answer
How we rank (rubric + weights)
At-a-glance table (rank, tool, best for, price, privacy)
Entries 1-10 (150-250 words each)
What we tested (files, sizes, browsers, dates)
Which should you choose? (personas)
FAQ
Related roundups
```

Target 1,800–2,500 words. Refresh quarterly; update `reviewed`, not the URL.

### 6.4 Hub template

Each hub gets 150–250 words of unique orientation copy (what the set covers, how to choose, how often it is updated), grouped links with one-line descriptions, and a link back to `/tools` and the relevant categories. No bare link farms.

---

## 7. Structured data

Keep it accurate and minimal. Over-marking causes manual-action risk.

| Page              | JSON-LD                                                                                                                      |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Format comparison | `WebPage` + `BreadcrumbList` + `FAQPage` (only for visible FAQs) + `Article` with `author` (Organization) and `dateModified` |
| Alternatives      | `WebPage` + `BreadcrumbList` + `ItemList` of `SoftwareApplication` + `FAQPage`                                               |
| Best roundup      | `WebPage` + `BreadcrumbList` + `ItemList` + `FAQPage` + `Article`                                                            |
| Hubs              | `CollectionPage` + `BreadcrumbList` + `ItemList`                                                                             |

**Do not** add `AggregateRating` or `Review` unless we have a real, documented testing methodology and genuine ratings. Google’s review-snippet rules treat self-serving reviews harshly, and fake ratings are a fast route to a manual action. `SoftwareApplication` entries can include `offers` (price 0 or the competitor’s actual starting price) and `applicationCategory`.

FAQ rich results are now limited by Google, but `FAQPage` still helps entity understanding and AI search. Only mark up FAQs that are actually visible on the page.

---

## 8. Sitemap, indexation and AI search

### Sitemaps

Split with Next’s `generateSitemaps` into separate files:

- `/sitemap/tools.xml` (569 canonical tool pages)
- `/sitemap/categories.xml` (30)
- `/sitemap/compare.xml`
- `/sitemap/alternatives.xml`
- `/sitemap/best.xml`
- `/sitemap/pages.xml` (static/editorial)

The index stays at `/sitemap.xml`. This makes GSC diagnosis (“compare pages: 12 submitted, 9 indexed”) possible.

**Use real dates:** `reviewed`/`dateModified` from content, registry version for tools. Never `new Date()` for every URL.

### Indexation rules

- Index: all complete, reviewed family pages and hubs.
- `noindex, follow`: incomplete data, pages under the minimum item count, `/recent`, internal search results.
- Self-canonical on every page. No canonical chains.
- Never noindex a page that is linked from an indexable hub without removing the link too.

### AI search / GEO

- Update `app/llms.txt/route.ts` with sections for Compare, Alternatives and Best, including the direct URLs and one-line summaries.
- Update `app/llms-full.txt/route.ts` so each new page is listed with its verdict/description.
- Keep pages server-rendered with the answer in the first 100 words (AI engines cite extractable answers).
- Use clear headings, tables and “choose A if / choose B if” phrasing — these are highly quotable.
- Add `dateModified` and an editorial byline; AI engines increasingly favour attributable, fresh content.
- `robots.ts` already allows AI crawlers; keep it.

---

## 9. Content operations and quality gates

This is the part that decides whether the strategy works.

1. **Human-verified facts.** Every competitor claim gets a source URL and a verification date. Pricing changes; quarterly review is the minimum.
2. **Real testing.** For roundups, run the same 3 files (e.g. a 5 MB JPG, a 40-page PDF, a 30-second MP4) through each tool and record output size, quality and time. Put the results on the page.
3. **No auto-publish.** Generation can draft; a human approves. A page is publishable only when every field in the data model is filled and the validation script passes.
4. **Word-count floors** (from the skills): 900 compare, 1,200 alternatives, 1,800 best. Do not pad to hit them — add real detail or cut the page.
5. **Unique intro per page.** If two pages share a sentence beyond boilerplate, rewrite one.
6. **Disclosure.** “utils.sbs is one of the tools listed on this page.” Put it near the top of alternatives/roundups.
7. **Fairness.** Name competitor strengths. Do not misrepresent limits. Trademarks are used descriptively only; no logos without permission.
8. **Freshness.** `reviewed` date visible. Quarterly refresh for roundups and alternatives; annual for format comparisons unless the format changes.
9. **Pruning.** After 90 days, `noindex` and then redirect/remove any page with zero impressions and no internal links pointing to it. A smaller strong set beats a large weak one.

---

## 10. Technical SEO fixes to ship first

Do these before or alongside Phase 1:

1. **Resolve the 31 duplicate-name tool pairs.** Pick a canonical tool per topic. Redirect the duplicate to the canonical, or differentiate the duplicate substantially (different inputs/outputs) and cross-link them as “related”. Full list from the registry:
   `text-to-pdf`, `text-summarizer`, `split-text`, `json-formatter`, `json-minifier`, `json-validator`, `json-to-typescript`, `css-minifier`, `html-minifier`, `sql-formatter`, `url-encoder`, `url-decoder`, `json-to-yaml`, `html-beautifier`, `json-to-csv`, `css-filter-generator`, `basic-calculator`, `scientific-calculator`, `percentage-calculator`, `fraction-calculator`, `prime-factorization`, `slope-calculator`, `distance-calculator`, `midpoint-calculator`, `probability-calculator`, `permutation-combination`, `pomodoro-timer`, `stopwatch`, `countdown-timer`, `world-clock`, `qr-code-generator`.
2. **Fix sitemap `lastModified`** to use real dates.
3. **Split sitemaps** by page type (§8).
4. **Add `noindex` to `/recent`** unless it gets server-rendered unique content.
5. **Extract shared editorial components** (`GuideSection`, comparison table, FAQ block, breadcrumb) so all new pages are consistent.
6. **Add OG image routes** for `/compare/[pair]`, `/alternatives/[competitor]`, `/best/[slug]` using the existing `lib/og.tsx` helpers.
7. **Keep anything SEO-related on the main domain** — revisit the subdomain plan before shipping it.
8. **Measure Core Web Vitals** on the new templates (they are mostly text; keep them static, avoid client-only content for the verdict/table).

---

## 11. Phased rollout

### Phase 0 — foundations (1–2 days)

- Branch `seo-pages` (done).
- Fix duplicates decision + sitemap dates + sitemap split + `noindex /recent`.
- Add `lib/seo/seo-pages.ts` types, 8 competitors seeded, validation script.
- Add hubs `/compare`, `/alternatives`, `/best` with intro copy and links (can launch indexable with the first pages).
- Add footer/nav links.

### Phase 1 — first 26 pages (1–2 weeks of content work)

- 12 format comparisons.
- 8 alternatives.
- 6 best roundups.
- Schema, OG, internal links, sitemap entries, `llms.txt` update.
- Manual review of every page against §9.
- Submit sitemaps in Google Search Console and Bing Webmaster Tools; request indexing selectively (hubs + top 5 pages).

### Phase 2 — expand (weeks 3–6)

- Add 12–20 more comparisons and 4–6 alternatives/roundups **only if Phase 1 pages are indexing and earning impressions**.
- Add “Which tool do I need?” chooser to category pages.
- Add contextual “Compare formats / Alternatives / Best” modules to the top 20 tool pages.

### Phase 3 — review and prune (day 60–90)

- Review GSC by family: submitted vs indexed, impressions, clicks, average position.
- Rewrite titles/metas on pages with impressions but low CTR.
- Merge or prune zero-impression pages.
- Decide whether competitor “vs” pages are worth it.

Phase 3 tooling is now in place:

- `bun run seo:audit` checks titles, descriptions, internal links, competitor freshness, thin content and matrix shape, then writes `docs/seo-audit.md` and `docs/seo-refresh-queue.md`.
- `docs/seo-phase-3.md` is the weekly/first-setup/pruning runbook.
- Reversed comparison URLs (for example `/compare/jpg-vs-png`) permanently redirect to the canonical pair.
- Titles and descriptions are clamped to a consistent meta length.

The remaining Phase 3 work needs Search Console and Bing access: submit the sitemap index, then review indexation and performance after 60–90 days.

### Phase 4 — only if justified

- 5 verified competitor-vs-competitor pages with utils as a third option.
- Consider localized versions only if there is demand; do not machine-translate 500 pages.

---

## 12. Measurement

**Leading indicators (first 30 days):**

- Indexation rate per family (`indexed / submitted`) — target > 80% for complete pages.
- Impressions per family in GSC.
- Crawl status and any “Crawled — currently not indexed” clusters.

**Trailing indicators (60–120 days):**

- Clicks and average position for target patterns.
- CTR by template (compare vs alternatives vs best).
- Tool opens / sessions originating from SEO pages (Vercel Analytics or event tracking).
- Returning visitors and pages per session.

**Do not judge in two weeks.** New pages on a young domain can take 2–4 months to settle. The main early warning is “Discovered — currently not indexed” at scale, which usually means thin/duplicate content or crawl budget problems — fix quality, do not add more pages.

Targets for the first 90 days should be modest and quality-based: 20+ indexed pages, impressions for 30+ long-tail queries, and at least 3 pages ranking in the top 50. Traffic is a lagging result, not a launch KPI.

---

## 13. Risks and guardrails

| Risk                                   | Mitigation                                                                                                  |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Thin/duplicate programmatic pages      | Data completeness gate, word floors, manual review, 26-page launch.                                         |
| Competitor facts go stale or are wrong | `lastVerified` + sources, quarterly refresh, remove unverifiable claims.                                    |
| Legal / trademark complaints           | Descriptive use only, no logos, balanced tone, disclosure, no fake ratings.                                 |
| Cannibalising existing tool pages      | Comparisons target format/choice intent; tool pages target “how to do X”; cross-link rather than duplicate. |
| Split authority across subdomains      | Keep the new families on the main domain; consolidate.                                                      |
| Index bloat                            | Sitemap splits, noindex incomplete pages, prune after 90 days.                                              |
| AI-generated content signals           | Human verification, real testing, named editorial process, no mass auto-publish.                            |
| Expectation mismatch                   | These pages compound slowly; report leading indicators, not just traffic.                                   |

---

## 14. First pages to build (recommended order)

1. `/best/free-image-compressors` — biggest overlap between demand, our tool quality and the privacy angle.
2. `/alternatives/tinypng` — clear “free, no upload, no limit” replacement.
3. `/compare/png-vs-jpg` — evergreen search demand, simple truthful content.
4. `/best/free-pdf-tools` — highest commercial value category.
5. `/alternatives/ilovepdf` — high-intent competitor traffic.
6. `/compare/webp-vs-png` — modern format demand, maps to converter.
7. `/alternatives/smallpdf` — pairs with the PDF roundup.
8. `/best/free-json-formatters` — developer audience, easy to verify.
9. `/compare/json-vs-yaml` — developer long-tail, strong tool mapping.
10. `/best/free-subtitle-converters` — low competition, existing SRT/VTT tools.

Build these 10 first, review them honestly as a reader, and only then decide whether the template is worth scaling.

---

## 15. Decisions needed

1. **Scope for launch:** 26 pages (recommended) or a smaller 8–10 page pilot?
2. **Editorial owner:** who verifies competitor facts and signs off pages? The plan assumes a human reviewer.
3. **Subdomains:** confirm the new families stay on `utils.sbs` and that category subdomains will canonicalise/consolidate.
4. ~~**Duplicate tools:** approve redirect/consolidation for the 31 duplicate-name pairs, or choose “differentiate and keep”.~~ **Resolved in Phase 0:** duplicates remain reachable, canonicalise to the primary tool, and are excluded from the sitemap and internal links. Fully reversible if a pair is later differentiated.
5. **Affiliate/monetisation:** if roundups will carry affiliate links, disclose them and set the policy before publishing; it changes the trust requirements.

Once those are settled, Phase 0 can start immediately on this branch.
