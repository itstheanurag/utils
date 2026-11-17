# Browser operations

Keep operation families together. A root entry point such as `text-ops.ts` or
`image-ops.ts` exposes the existing public API; its matching directory contains
the implementation. Callers do not need to change when a family is reorganized.

## Text operations

`text/index.ts` normalizes inputs and dispatches to operation maps. Each map owns
a related set of tools and their implementation helpers:

- `editing.ts`, `casing.ts`, `comparison.ts`: text transformations and diffs.
- `statistics.ts`, `writing.ts`: text analysis and writing helpers.
- `encoding.ts`, `security.ts`: encoders, checksums, redaction and inspection.
- `json.ts`, `markup.ts`, `developer.ts`, `css.ts`: structured text and code.
- `seo.ts`, `social.ts`, `business.ts`: domain-specific generators.
- `types.ts`: shared operation contracts without runtime dependencies.

Add a handler to the relevant operation map. Existing maps are already registered
in `index.ts`; a new domain map needs to be imported and included there. Unknown
operations continue to return the input. Aliases reference a shared handler.

## Image operations

`image/index.ts` loads the source and dispatches to grouped transforms:

- `fields.ts`: input schemas, separate from processing logic.
- `inspect.ts`, `export.ts`: reports, file conversion and packaged outputs.
- `composition.ts`, `resize.ts`, `geometry.ts`, `annotations.ts`: image edits.
- `background.ts`, `effects.ts`: background removal, filters and pixel effects.
- `canvas.ts`, `types.ts`: canvas primitives and shared contracts.
- `border.ts`, `filters.ts`, `polaroid.ts`, `flat-background.ts`: reusable
  renderers shared with studio previews where applicable.
- `remove-background.ts`, `remove-background.worker.ts`: the background-removal
  worker client and its inference implementation. Keep the worker URL relative
  to its client when moving them.

Add transforms to the matching operation map. The final effects renderer retains
the existing fallback behavior for operations without a dedicated transform.

## Mockup operations

`mockup/index.ts` keeps the public render dispatcher and export contract small.
Renderers own their geometry and draw into the shared output canvas:

- `fields.ts`, `types.ts`: input schemas and shared contracts.
- `browser.ts`, `phone.ts`, `laptop.ts`, `tablet.ts`, `monitor.ts`: device frames.
- `social.ts`, `youtube.ts`, `store.ts`: social posts and app-store scenes.
- `poster.ts`, `business-card.ts`, `billboard.ts`: print and display scenes.
- `apparel.ts`, `packaging.ts`: clothing, bags, books and boxes.
- `canvas.ts`, `colors.ts`, `text.ts`: shared drawing, colour and label helpers.

Keep single-renderer details private to that renderer. Export helpers only when
another scene needs them. New scene types need a schema in `fields.ts` and a
branch in the render dispatcher. Preserve the public `mockup-ops.ts` entry point.

## Boundaries and verification

Import the public facades for operation APIs. Import a specific renderer directly
when a preview needs it. Keep shared types independent of handlers, and avoid
making internal modules import their own public entry point.

Split by responsibility, rather than by an arbitrary line count. Keep a helper
beside its only caller; extract it when another domain genuinely shares it. Use
the same rendering code for preview and export.

Run `bun test lib/ops/text lib/ops/image lib/ops/mockup`,
`bun run format:check`, and `tsc --noEmit` after changes. A production build also
checks browser/worker bundling when image processing imports change.
