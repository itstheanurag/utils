# Toolhaus

**584 browser-native tools across 29 categories.** No uploads, no accounts, no API keys.

A working shelf of utilities for images, PDFs, video, audio, subtitles, data, code, colour, finance, health, time, security, writing, web, math, random picks, QR codes, mockups and everyday odd jobs. Every tool runs locally in the browser.

## Run it

```bash
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
bun run build   # production build (all 584 tool pages pre-rendered)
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
  tools/page.tsx            searchable directory
  tools/[slug]/page.tsx     static tool page + workspace
  category/[slug]/page.tsx  category pages
  about/, privacy/          editorial pages
  sitemap.ts, robots.ts
components/
  tool-workspace.tsx        switches a tool to its UI engine
  workspace/*.tsx           text, image, pdf, audio, video, data, subtitle,
                            colour, calculator, generator, QR, mockup, special UIs
lib/
  registry.ts               single source of truth: 584 tools / 29 categories
  text-ops.ts               text transforms, encoders, JSON, SEO, writing
  image-ops.ts              canvas image pipeline
  pdf-ops.ts                pdf-lib + pdfjs operations
  audio-ops.ts              Web Audio + WAV encoder
  video-ops.ts              MediaRecorder, frames, GIF, metadata
  data-ops.ts               CSV parsing and conversion
  subtitle-ops.ts           SRT/VTT parsing and retiming
  color-ops.ts              colour conversions and CSS generators
  calc-*.ts                 math, finance, health, time calculators
  generator-ops.ts          names, passwords, lorem, random data
  qr-ops.ts                 QR and barcode generation
  mockup-ops.ts             device, social, print and packaging mockups
```

The registry maps each tool to a `ui` renderer and an `op` handler. Shared engines keep the site small and make adding tools a matter of adding a registry row plus, when needed, one operation.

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
- The `https://toolhaus.example` domain is a placeholder for metadata/sitemap; replace it when deploying.

## Verification

- TypeScript clean: `bunx tsc --noEmit`
- Production build: `bun run build`
- All 584 tool routes crawled in headless Chrome with zero page errors.
- Core pipelines tested: image compression, image→PDF, PDF merge, PDF→images/text, video frames/GIF, audio trim, data/JSON, subtitles, QR/barcode, mockups, hashing, AES, calculators, generators and special UIs.
