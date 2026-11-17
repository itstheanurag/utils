# lib structure

The `lib` folder is grouped by responsibility:

- `registry.ts` — the public API for tools, categories and search helpers.
  - `registry/types.ts` — shared `Tool`, `ToolCategory`, `Row` and `Extras` types.
  - `registry/categories.ts` — the 30 category definitions.
  - `registry/rows/` — one data file per category, combined by `rows/index.ts`.
- `utils.ts` — shared browser/file helpers used across the app.
- `og.tsx` — social image rendering.

## `ops/`

Tool engines and their input schemas. These files run the actual browser work:

- media: `image-ops` (public facade for `image/`), `video-ops`, `audio-ops`, `subtitle-ops`, `mockup-ops` (public facade for `mockup/`)
- documents: `pdf-ops`, `pdf-redact`
- data and text: `text-ops` (public facade for `text/`), `data-ops`, `color-ops`, `qr-ops`, `generator-ops`
- calculators: `calc*`, `calc-fields*`
- shared: `forms`, `export-*`, `font-ops`, `studio`, `fast-video-export`

See [ops/README.md](ops/README.md) for the operation module layout and extension conventions.

## `seo/`

Data and helpers for the comparison, alternatives and roundup pages:

- `seo-pages.ts` — small public API that re-exports page data plus lookup maps and helpers.
- `types.ts` — shared page, competitor and item types.
- `competitors/` — competitor records grouped by category (PDF, image, conversion, media).
- `comparisons/` — format comparisons grouped by category (image, data, media, documents, design).
- `alternatives/` — alternatives pages grouped by category.
- `best/` — roundups grouped by category (image, PDF, data, security, media, QR).
- `seo-canonical.ts` — duplicate-tool canonical map.
- `sitemap-data.ts` — sitemap builders.
- `content-dates.ts` — review dates used by metadata.

Add new records to the matching category file, then run `bun run seo:check`.

## `site/`

Site-wide configuration and presentation helpers:

- `category-theme.ts`, `tool-tint.ts`
- `recent-tools.ts`
- `studio-access.ts`, `studio-router.ts`
- `partners.ts`

## `content/`

Long-form editorial helpers:

- `tool-content.ts` — per-tool guide copy and related links
