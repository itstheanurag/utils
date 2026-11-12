"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Download,
  FilePen,
  FileText,
  Printer,
  ScrollText,
} from "lucide-react";
import { marked } from "marked";
import { StudioPanel, StudioShell } from "@/components/studio/studio-shell";
import { copyText, downloadBlob } from "@/lib/utils";
import type { StudioExportSelection } from "@/lib/ops/export-options";

type PageSize = "a4" | "letter";

type DocConfig = {
  title: string;
  author: string;
  markdown: string;
  pageSize: PageSize;
  margin: number;
  fontSize: number;
  lineHeight: number;
  template: string;
};

const STORAGE_KEY = "utils:document-studio-v1";

const TEMPLATES: Array<{ id: string; name: string; markdown: string }> = [
  {
    id: "blank",
    name: "Blank document",
    markdown: `# Untitled document

Start writing here. Use Markdown headings, lists, tables and quotes.

## Section

- A clear point
- Another point
- A next step
`,
  },
  {
    id: "resume",
    name: "Resume",
    markdown: `# Alex Morgan

**Product designer** · Lisbon, Portugal  
alex@example.com · yoursite.com

## Profile

Product designer with 7 years of experience building calm, useful interfaces for early-stage teams.

## Experience

### Senior Product Designer — Northwind
*2022 — Present*

- Led the redesign of the core onboarding flow, improving activation by 18%.
- Built the first design system and documented components for engineering.
- Mentored two designers and ran weekly critique.

### Product Designer — Fieldkit
*2019 — 2022*

- Designed mobile workflows used by 40,000+ field workers.
- Partnered with research to cut task time by a third.

## Skills

Design systems, prototyping, user research, accessibility, front-end collaboration.

## Education

**BA Interaction Design** — University of Porto
`,
  },
  {
    id: "invoice",
    name: "Invoice",
    markdown: `# Invoice

**Invoice number:** INV-2026-014  
**Date:** 9 November 2026  
**Due:** 23 November 2026

---

**From**  
Your Studio  
hello@yourstudio.com

**Bill to**  
Northwind Ltd  
accounts@northwind.co

## Work

| Item | Quantity | Rate | Amount |
| --- | ---: | ---: | ---: |
| Product design sprint | 5 days | $900 | $4,500 |
| Design system audit | 2 days | $900 | $1,800 |
| Prototype handoff | 1 day | $900 | $900 |

**Subtotal:** $7,200  
**Tax (0%):** $0  
**Total due:** $7,200

---

Payment within 14 days. Thank you.
`,
  },
  {
    id: "letter",
    name: "Letter",
    markdown: `# Your Name

9 November 2026

Dear Alex,

Thank you for taking the time to talk through the project. I enjoyed the conversation and the clarity of the brief.

I have outlined a short plan below:

1. Audit the current flow and identify friction.
2. Prototype two directions for the key screen.
3. Test with five users and summarise the findings.
4. Hand off the chosen direction with notes and components.

If this sounds right, I can start on Monday and share the first update by the end of the week.

Best,

Your Name  
hello@example.com
`,
  },
  {
    id: "onepager",
    name: "One-pager",
    markdown: `# Small tools, bigger jobs.

A local-first workspace for the file tasks that sit between "quick utility" and "open a desktop app".

## The problem

Most everyday file work is split across uploads, accounts and tabs. That adds friction and turns private files into someone else's data.

## The approach

- Focus on one job per studio
- Keep processing in the browser
- Make exports ready to use
- Avoid accounts unless they add real value

## What is included

| Studio | Job |
| --- | --- |
| PDF | Merge, split, sign, convert |
| Image | Crop, resize, convert |
| Audio | Trim, clean, export |
| Data | Clean, generate, chart |
| Code | Write and export images |

## Next step

Open a studio and start with one file. Nothing is uploaded.
`,
  },
];

const STARTER: DocConfig = {
  title: "Untitled document",
  author: "utils.sbs",
  markdown: TEMPLATES[0].markdown,
  pageSize: "a4",
  margin: 56,
  fontSize: 12,
  lineHeight: 1.6,
  template: "blank",
};

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "document"
  );
}

function safeHtml(markdown: string) {
  const html = marked.parse(markdown, { async: false }) as string;
  return html.replace(/<script[\s\S]*?<\/script>/gi, "");
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function printDocument(config: DocConfig, html: string) {
  const page =
    config.pageSize === "a4"
      ? { width: "210mm", height: "297mm" }
      : { width: "8.5in", height: "11in" };
  const win = window.open("", "_blank");
  if (!win) return false;
  win.document.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(config.title || "Document")}</title>
<style>
  @page { size: ${config.pageSize === "a4" ? "A4" : "Letter"}; margin: 0; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: #fff;
    color: #1c1813;
    font-family: "Instrument Sans", system-ui, -apple-system, sans-serif;
  }
  .page {
    width: ${page.width};
    min-height: ${page.height};
    padding: ${config.margin}px;
    margin: 0 auto;
  }
  h1, h2, h3 { line-height: 1.15; margin: 0 0 0.5em; }
  h1 { font-size: ${config.fontSize * 2.2}px; letter-spacing: -0.03em; }
  h2 { font-size: ${config.fontSize * 1.45}px; margin-top: 1.4em; }
  h3 { font-size: ${config.fontSize * 1.1}px; margin-top: 1em; }
  p, li, td, th {
    font-size: ${config.fontSize}px;
    line-height: ${config.lineHeight};
  }
  p { margin: 0 0 0.8em; }
  ul, ol { margin: 0 0 0.9em; padding-left: 1.3em; }
  hr { border: 0; border-top: 1px solid #ddd; margin: 1.4em 0; }
  table { width: 100%; border-collapse: collapse; margin: 1em 0; }
  th, td { border-bottom: 1px solid #e7e1d8; padding: 0.45em 0.3em; text-align: left; }
  blockquote { margin: 1em 0; padding-left: 1em; border-left: 3px solid #c2410c; color: #746c61; }
  code { font-family: ui-monospace, monospace; font-size: 0.9em; background: #f4ede4; padding: 0.1em 0.25em; }
  a { color: #c2410c; }
  @media print { body { print-color-adjust: exact; } }
</style>
</head>
<body><main class="page">${html}</main></body>
</html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 400);
  return true;
}

export function DocumentStudio({ variant = "page" }: { variant?: "embedded" | "page" }) {
  const [config, setConfig] = useState<DocConfig>(STARTER);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [hydrated, setHydrated] = useState(false);

  const html = useMemo(() => safeHtml(config.markdown), [config.markdown]);
  const words = useMemo(
    () => config.markdown.trim().split(/\s+/).filter(Boolean).length,
    [config.markdown],
  );
  const readingTime = Math.max(1, Math.round(words / 220));

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<DocConfig>;
        setConfig((current) => ({ ...current, ...parsed }));
      }
    } catch {
      // Ignore invalid stored documents.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Storage may be unavailable.
    }
  }, [config, hydrated]);

  function update(patch: Partial<DocConfig>) {
    setConfig((current) => ({ ...current, ...patch }));
  }

  function applyTemplate(id: string) {
    const template = TEMPLATES.find((item) => item.id === id);
    if (!template) return;
    update({
      template: id,
      markdown: template.markdown,
      title: template.name,
    });
    setNotice(`${template.name} loaded.`);
  }

  function exportHtml() {
    const document = `<!doctype html>
<html><head><meta charset="utf-8" />
<title>${escapeHtml(config.title)}</title>
<style>
body { margin: 0; background: #f4ede4; color: #1c1813; font-family: "Instrument Sans", system-ui, sans-serif; }
.page { max-width: 820px; margin: 40px auto; background: #fff; padding: ${config.margin}px; box-shadow: 0 20px 50px rgba(0,0,0,.08); }
h1,h2,h3 { line-height: 1.15; }
h1 { font-size: ${config.fontSize * 2.2}px; letter-spacing: -.03em; }
h2 { font-size: ${config.fontSize * 1.45}px; margin-top: 1.4em; }
h3 { font-size: ${config.fontSize * 1.1}px; }
p,li,td,th { font-size: ${config.fontSize}px; line-height: ${config.lineHeight}; }
table { width: 100%; border-collapse: collapse; }
th,td { border-bottom: 1px solid #e7e1d8; padding: .45em .3em; text-align: left; }
blockquote { border-left: 3px solid #c2410c; padding-left: 1em; color: #746c61; }
</style></head>
<body><main class="page">${html}</main></body></html>`;
    downloadBlob(
      new Blob([document], { type: "text/html;charset=utf-8" }),
      `${slugify(config.title)}.html`,
    );
    setNotice("HTML exported.");
  }

  function downloadMarkdown() {
    downloadBlob(
      new Blob([config.markdown], { type: "text/markdown" }),
      `${slugify(config.title)}.md`,
    );
    setNotice("Markdown exported.");
  }

  async function exportWithOptions(selection: StudioExportSelection) {
    if (selection.format === "pdf") {
      printPdf();
      return;
    }
    if (selection.format === "html") {
      exportHtml();
      return;
    }
    downloadMarkdown();
  }

  async function copyMarkdown() {
    const ok = await copyText(config.markdown);
    setCopied(ok ? "markdown" : "");
    setNotice(ok ? "Markdown copied." : "Clipboard unavailable.");
    setTimeout(() => setCopied(""), 1600);
  }

  function printPdf() {
    const opened = printDocument(config, html);
    if (!opened) {
      setError("The print window was blocked. Allow pop-ups for this site.");
      return;
    }
    setError("");
    setNotice("Print dialog opened — choose Save as PDF.");
  }

  const inspector = (
    <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      <StudioPanel eyebrow="Document" title="Details">
        <label className="block text-[10px] font-medium text-ink/70">
          Title
          <input
            value={config.title}
            onChange={(event) => update({ title: event.target.value })}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 text-[11px] outline-none focus:border-ink/40"
          />
        </label>
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          Author
          <input
            value={config.author}
            onChange={(event) => update({ author: event.target.value })}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 text-[11px] outline-none focus:border-ink/40"
          />
        </label>
      </StudioPanel>

      <StudioPanel eyebrow="Page" title="Layout">
        <label className="block text-[10px] font-medium text-ink/70">
          Paper size
          <select
            value={config.pageSize}
            onChange={(event) =>
              update({ pageSize: event.target.value as PageSize })
            }
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
          >
            <option value="a4">A4</option>
            <option value="letter">US Letter</option>
          </select>
        </label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <label className="block text-[10px] font-medium text-ink/70">
            Margin · {config.margin}px
            <input
              type="range"
              min={24}
              max={120}
              value={config.margin}
              onChange={(event) =>
                update({ margin: Number(event.target.value) })
              }
              className="mt-1 w-full"
            />
          </label>
          <label className="block text-[10px] font-medium text-ink/70">
            Size · {config.fontSize}px
            <input
              type="range"
              min={9}
              max={18}
              value={config.fontSize}
              onChange={(event) =>
                update({ fontSize: Number(event.target.value) })
              }
              className="mt-1 w-full"
            />
          </label>
        </div>
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          Line height · {config.lineHeight.toFixed(2)}
          <input
            type="range"
            min={1.2}
            max={2.2}
            step={0.05}
            value={config.lineHeight}
            onChange={(event) =>
              update({ lineHeight: Number(event.target.value) })
            }
            className="mt-1 w-full"
          />
        </label>
      </StudioPanel>

      <StudioPanel eyebrow="Markdown" title="Source">
        <div className="grid gap-2">
          <button
            type="button"
            onClick={() => void copyMarkdown()}
            className="inline-flex h-8 items-center justify-between rounded-lg border border-line bg-card px-3 text-[10px] text-muted hover:text-ink"
          >
            <span className="inline-flex items-center gap-1.5">
              {copied === "markdown" ? (
                <Check className="h-3 w-3" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              Copy Markdown
            </span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadBlob(
                new Blob([config.markdown], { type: "text/markdown" }),
                `${slugify(config.title)}.md`,
              )
            }
            className="inline-flex h-8 items-center justify-between rounded-lg border border-line bg-card px-3 text-[10px] text-muted hover:text-ink"
          >
            <span className="inline-flex items-center gap-1.5">
              <Download className="h-3 w-3" /> Download .md
            </span>
          </button>
        </div>
      </StudioPanel>

      <StudioPanel eyebrow="Export" title="PDF and HTML">
        <button
          type="button"
          onClick={printPdf}
          className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-ink text-[10px] font-medium text-paper hover:bg-ink-soft"
        >
          <Printer className="h-3 w-3 text-lime" /> Print / Save as PDF
        </button>
        <button
          type="button"
          onClick={exportHtml}
          className="mt-2 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
        >
          <FileText className="h-3 w-3" /> Download HTML
        </button>
        <p className="mt-2 text-[9px] leading-relaxed text-muted/70">
          PDF export uses the browser print dialog, so layout and fonts stay in
          your browser. Choose “Save as PDF”.
        </p>
        {(notice || error) && (
          <p
            className={
              "mt-2 text-[10px] " + (error ? "text-coral" : "text-muted")
            }
          >
            {error || notice}
          </p>
        )}
      </StudioPanel>
    </div>
  );

  const stage = (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted">
          <FilePen className="h-3 w-3" /> {config.title || "Untitled document"}
        </span>
        <span className="font-mono text-[9px] text-muted">
          {words} words · {readingTime} min read
        </span>
      </div>
      <div className="grid min-h-0 flex-1 lg:grid-cols-2">
        <div className="flex min-h-0 flex-col border-b border-line lg:border-b-0 lg:border-r">
          <div className="border-b border-line bg-paper/40 px-3 py-1.5">
            <span className="mono-label text-[8px] text-muted/60">
              Markdown
            </span>
          </div>
          <textarea
            value={config.markdown}
            onChange={(event) => update({ markdown: event.target.value })}
            spellCheck={false}
            className="min-h-[300px] flex-1 resize-none bg-card px-4 py-3 font-mono text-[11px] leading-relaxed outline-none"
            aria-label="Markdown editor"
          />
        </div>
        <div className="min-h-0 overflow-auto bg-paper-2/30 p-4">
          <div
            className="mx-auto max-w-[720px] rounded-sm bg-white p-10 shadow-[0_18px_50px_-30px_rgba(20,21,15,0.45)]"
            style={{
              fontSize: config.fontSize,
              lineHeight: config.lineHeight,
            }}
          >
            <div
              className="doc-preview"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        </div>
      </div>
    </div>
  );

  const rail = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-dashed border-ink/20 px-3 py-2.5">
        <span className="mono-label text-[9px] text-muted/60">Templates</span>
      </div>
      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-2.5">
        {TEMPLATES.map((template) => (
          <button
            key={template.id}
            type="button"
            onClick={() => applyTemplate(template.id)}
            className={
              "flex w-full items-center gap-1.5 rounded-lg border px-2 py-2 text-left text-[10px] transition " +
              (config.template === template.id
                ? "border-ink bg-ink text-paper"
                : "border-line bg-card text-muted hover:border-ink/40 hover:text-ink")
            }
          >
            <ScrollText className="h-3 w-3 shrink-0" />
            <span className="truncate">{template.name}</span>
          </button>
        ))}
        <div className="pt-2">
          <p className="mono-label px-1 pb-1 text-[8px] text-muted/50">
            Stats
          </p>
          <div className="rounded-lg border border-line bg-paper/40 p-2.5 font-mono text-[9px] text-muted">
            <p>{config.markdown.length} characters</p>
            <p>{words} words</p>
            <p>{config.markdown.split("\n").length} lines</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <StudioShell
      label="Document studio"
      hint="Write Markdown, preview pages and export PDF or HTML — locally."
      variant={variant}
      asset={{
        name: config.title || "Untitled document",
        detail: `${words} words · ${config.pageSize.toUpperCase()}`,
      }}
      exportConfig={{
        title: "Export document",
        description: "Choose PDF, HTML or Markdown.",
        formats: [
          { id: "pdf", label: "PDF", detail: "Print layout" },
          { id: "html", label: "HTML", detail: "Web page" },
          { id: "md", label: "Markdown", detail: "Source" },
        ],
        defaultFormat: "pdf",
      }}
      onExport={exportWithOptions}
      onClear={() => {
        setConfig(STARTER);
        setNotice("");
        setError("");
      }}
      rail={rail}
      stage={stage}
      inspector={inspector}
    />
  );
}
