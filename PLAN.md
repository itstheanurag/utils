# utils — build plan

## Goal

A fast, private, browser-only utility site with **600 tools across 30 categories**.
Every tool runs locally: no file uploads, no accounts, no API keys.

## Stack

- **Next.js 16** App Router, React 19, TypeScript
- **Tailwind CSS v4** with a custom warm-paper / ink / lime design system
- `pdf-lib`, `qrcode`, `jsbarcode`, `jszip`, `gifenc`, `marked`, browser Canvas / Web Audio / MediaRecorder
- Static generation for every tool page (SEO-friendly), client-side workspaces

## Information architecture

- `/` — landing page: hero search, popular tools, category atlas, privacy story
- `/tools` — searchable, filterable directory of all tools
- `/tools/[slug]` — tool workspace + how-it-works + related tools
- `/category/[slug]` — category landing page
- `/categories` — category index
- `/privacy` — privacy explainer
- `sitemap.xml`, `robots.txt`

## Visual direction

Editorial utility OS: warm bone background, near-black ink, acid-lime highlight, serif display type (Instrument Serif), clean sans UI (Instrument Sans), hairline borders, oversized numbers, subtle grid + dot textures. Avoid generic card-grid SaaS look; use catalog / index-card energy.

## Categories (30)

Image, Photo, Video, Audio, Subtitles, PDF, Documents, Business, Text, Coding, Data, JSON, Color & Design, SEO, Social, Generators, Converters, Calculators, Finance, Health, Time & Date, Security, Writing, Web & CSS, Math, Encoding, Random, QR & Barcode, Mockups, Utilities.

## Engine architecture

Two layers sit on top of the shared ops engines:

1. **Studio shell** (`components/studio/`) — asset-first media editors with an
   asset toolbar, grouped action rail, working canvas and contextual inspector.
   Image, photo, video and PDF tools share it; each media type supplies its own
   stage renderer and action list. Published as full-page routes under
   `/studio/images`, `/studio/video` and `/studio/pdf`, and also rendered at the
   matching media tool URLs.
2. **Tool registry** — maps each URL to a `ui` + `op` pair and, for media, an
   initial studio action.

A declarative registry maps each tool to a `ui` + `op` pair. Shared engines execute operations:

| UI         | Engine                          | Examples                                          |
| ---------- | ------------------------------- | ------------------------------------------------- |
| text       | `runTextOp`                     | case conversion, extraction, counters, markdown   |
| image      | canvas operations               | resize, crop, filter, convert, watermark, favicon |
| pdf        | pdf-lib                         | merge, split, rotate, watermark, metadata         |
| audio      | Web Audio + WAV encoder         | trim, reverse, speed, normalize, waveform         |
| video      | canvas + MediaRecorder + gifenc | trim, frame extraction, GIF, resize               |
| data       | CSV parser / serializer         | CSV↔JSON, dedupe, pivot, SQL                      |
| subtitle   | SRT/VTT parser                  | convert, shift, clean, split                      |
| color      | colour math                     | conversions, palettes, contrast                   |
| calculator | safe formulas + fields          | finance, health, math, time                       |
| generator  | seeded generators               | names, passwords, UUIDs, lorem                    |
| qr         | qrcode / JsBarcode              | QR, WiFi, barcode                                 |
| special    | dedicated components            | regex tester, timer, screen recorder              |

## Quality bar

- Every registry tool opens a real working workspace (no dead links).
- Shared output actions: copy, download, clear.
- Responsive; keyboard-accessible; reduced-motion support.
- Tool count surfaced from the registry, never hard-coded in UI.
- Build passes TypeScript and static generation.

## Execution phases

1. Scaffold, design tokens, fonts, layout shell
2. Tool registry with 600 tools / 30 categories
3. Core engines + workspaces
4. Landing, directory, category, tool pages, search
5. SEO metadata, sitemap, polish
6. Typecheck, production build, verify tool count & routes
