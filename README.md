# utils

**609 browser-native tools across 30 categories.** No uploads, no accounts, no API keys.

A working shelf of utilities for images, PDFs, video, audio, subtitles, data, code, colour, finance, health, time, security, writing, web, math, random picks, QR codes, mockups and everyday odd jobs. Every tool runs locally in the browser.

## Run it

```bash
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
bun run build   # production build (all 609 tool pages pre-rendered)
bun run start   # serve the production build
bun run count   # print the tool/category count from the registry
```

## Stack

- Next.js 16 App Router, React 19, TypeScript
- Tailwind CSS v4 with a custom warm-paper / ink / lime design system
- Canvas, Web Audio, Web Crypto, MediaRecorder, Web Speech and BarcodeDetector
- `pdf-lib`, `pdfjs-dist`, `qrcode`, `jsbarcode`, `jszip`, `gifenc`, `marked`, `turndown`, `yaml`, `diff`
- Fonts: Instrument Sans + Instrument Serif

## Architecture

```
app/
  page.tsx                  landing page
  categories/page.tsx       category index
  category/[slug]/page.tsx  category pages
  about/, privacy/          editorial pages
  sitemap.ts, robots.ts
components/
  tool-workspace.tsx        switches a tool to its UI engine
  studio/                   asset-first media studios
    studio-shell.tsx        header, stage, action rail, inspector, output
    action-rail.tsx         grouped actions for the loaded asset
    studio-output.tsx       shared preview / download / keep-editing card
  workspace/*.tsx           text, image, pdf, audio, video, data, subtitle,
                            colour, calculator, generator, QR, mockup, special UIs
lib/
  registry.ts               public API: tool list, categories, search helpers
  registry/
    types.ts                Tool, ToolCategory and Row types
    categories.ts           the 30 category definitions
    rows/                   one data file per category (image, pdf, data, …)
  utils.ts                  shared browser helpers
  og.tsx                    social image rendering
  ops/                      tool engines and input schemas
    text-ops.ts             text transforms, encoders, JSON, SEO, writing
    image-ops.ts            canvas image pipeline
    pdf-ops.ts              pdf-lib + pdfjs operations
    audio-ops.ts            Web Audio + WAV encoder
    video-ops.ts            MediaRecorder, frames, GIF, metadata
    data-ops.ts             CSV/TSV parsing, conversion, cleanup and pivots
    subtitle-ops.ts         SRT/VTT parsing and retiming
    color-ops.ts            colour conversions and CSS generators
    calc-*.ts               math, finance, health, time calculators
    generator-ops.ts        names, passwords, lorem, random data
    qr-ops.ts               QR and barcode generation
    mockup-ops.ts           device, social, print and packaging mockups
    forms.ts                shared field schemas
    studio.ts               studio output types and range operations
  seo/                      page data, sitemaps and canonical helpers
    seo-pages.ts            public API: arrays, lookup maps and helpers
    types.ts                shared SEO page types
    competitors/            competitor records by category
    comparisons/            format comparisons by category
    alternatives/           alternatives pages by category
    best/                   roundups by category
    seo-canonical.ts        duplicate-tool canonical map
    sitemap-data.ts         sitemap builders
    content-dates.ts        review dates used in metadata
  site/                     theme, recent tools and studio configuration
    category-theme.ts
    tool-tint.ts
    recent-tools.ts
    studio-access.ts
    studio-router.ts
    partners.ts
  content/
    tool-content.ts         per-tool guide copy and related links
```

The registry maps each tool to a `ui` renderer and an `op` handler. Shared engines keep the site small and make adding tools a matter of adding a registry row plus, when needed, one operation.

> **Current routing note:** the global `/tools` and `/studio` routes have been intentionally removed while those experiences are rebuilt as category-scoped pages on each category subdomain (for example `image.utils.sbs/tools` and `image.utils.sbs/studio`). The tool and studio engines remain in place for that work.

## Studios

Media tools are asset-first: one uploaded file stays on a stage and every action
in the rail works on that same source. `components/studio/studio-shell.tsx`
provides the shared frame (asset header, stage, grouped action rail, inspector,
output card) and `lib/ops/studio.ts` defines the shared output shape and the set of
range-aware operations.

The image/photo, video and PDF tools share that editor chrome: a full-page app
frame in the utils palette with an asset toolbar, a grouped action rail, a
large working canvas and a contextual inspector. The dedicated full-page editors
are being rebuilt for category subdomains, for example `image.utils.sbs/studio`
and `pdf.utils.sbs/studio`; category tool routes will render the same editor with
an action preselected, so one upload can be cropped, graded, trimmed, rotated or
converted without re-uploading. The PDF studio renders a page canvas with
click-to-select thumbnails and page-level actions.

Recorder, slideshow, collage, Base64-input and text-to-PDF tools still use their
dedicated creation UI because they do not start from an existing single asset.
The same shell is the intended home for audio and document editors next.

## Adding a tool

1. Add a row in `lib/registry.ts` under the right category.
2. Use an existing `ui` + `op` pair, or add a handler to the matching engine.
3. Run `bun run count` and `bun run build`.

## Privacy

Files are read with browser APIs and are never uploaded. There is no upload endpoint, no account system, and no analytics tied to tool input. See `/privacy`.

## Notes / limits

- Video recording/export uses MediaRecorder and is real-time; output is WebM.
- Audio exports WAV, not MP3.
- Some browser APIs (BarcodeDetector, SpeechRecognition) are browser-dependent.
- PDF rendering uses a worker copied from `pdfjs-dist` to `public/pdf.worker.min.mjs`.
- The production domain is `https://utils.sbs`; metadata, sitemap and robots default to it (override with `NEXT_PUBLIC_SITE_URL`).

## Verification

- TypeScript clean: `bunx tsc --noEmit`
- Production build: `bun run build`
- All 600 tool routes crawled in headless Chrome with zero page errors.
- Core pipelines tested: image compression, image→PDF, PDF merge, PDF→images/text, video frames/GIF, audio trim, data/JSON, subtitles, QR/barcode, mockups, hashing, AES, calculators, generators and special UIs.

## Formatting

Prettier is the project formatter. Run `bun run format` to format source and
project documentation, or `bun run format:check` to check without changing files.
The shared configuration uses two spaces, double quotes, semicolons, and an
80-character print width. Build output, vendored assets, and local agent files
are excluded in `.prettierignore`.

### Local background removal

Subject detection runs in a Web Worker. CPU-only browsers use
[U²-Netp](https://huggingface.co/BritishWerewolf/U-2-Netp) (Apache-2.0), GPU-enabled
browsers use [BiRefNet Lite 512](https://huggingface.co/shozebDev/birefnet-lite-512-onnx)
(MIT) with CPU fallback, and portrait mode uses
[MODNet](https://huggingface.co/Xenova/modnet) (Apache-2.0). Models download on first
use and are cached by the browser; image pixels are processed locally.

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before
opening a pull request, and follow our [Code of Conduct](CODE_OF_CONDUCT.md).
To report a security issue, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © 2026 Gaurav Kumar
