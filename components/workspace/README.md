# Workspace components

This folder is split by responsibility so studio and tool code stays easy to find.

## `studios/`

Full-page workspaces with their own editing state and export flow.

- `media/` — image, screenshot, audio, video, capture, mockup, subtitle
- `design/` — presentation, social, design, print, whiteboard, code
- `documents/` — PDF, document, ebook
- `data/` — data, API, SEO, batch

## `tools/`

Single-operation tool UIs. These are rendered on `/tools/[slug]` and inside the
category workbench.

- `media/` — image, crop, resize, mockup, audio, video, subtitle
- `documents/` — PDF
- `data/` — data, calculators, generators, QR
- `text/` — text and colour tools
- `special/` — dispatcher plus crypto, time and utility tools

## `shared/`

UI primitives used by both studios and tools:

- `ui.tsx`
- `themed-select.tsx`

## Import rules

- Use the `@/components/workspace/...` alias for imports from outside this folder.
- Use relative imports only between files in the same group.
- Import shared primitives as `../../shared/ui` from grouped tool folders.
- Keep studio-specific helpers inside the studio file unless they are reused by
  more than one studio.
