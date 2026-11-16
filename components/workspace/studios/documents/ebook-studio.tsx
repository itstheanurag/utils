"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Plus,
  Printer,
  Trash2,
} from "lucide-react";
import { marked } from "marked";
import { StudioPanel, StudioShell } from "@/components/studio/studio-shell";
import { copyText, downloadBlob } from "@/lib/utils";
import type { StudioExportSelection } from "@/lib/ops/export-options";

type Chapter = { id: string; title: string; markdown: string };

type Book = {
  title: string;
  author: string;
  language: string;
  description: string;
  chapters: Chapter[];
};

const STORAGE_KEY = "utils:ebook-studio-v1";

const STARTER: Book = {
  title: "The Local-First Toolkit",
  author: "utils.sbs",
  language: "en",
  description:
    "A short guide to doing everyday file work in the browser without uploading anything.",
  chapters: [
    {
      id: makeId(),
      title: "Why local first",
      markdown: `The best utility is the one that gets out of the way.

When a tool uploads your file, you wait, you trust someone else's server, and you add another account to your life. None of that is necessary for most small jobs.

## The principles

- Process the file in the browser
- Keep the result ready to download
- Avoid accounts unless they add real value
- Make the interface explain itself

Local-first does not mean limited. It means the default path is private, fast and understandable.`,
    },
    {
      id: makeId(),
      title: "A studio for each job",
      markdown: `A studio is a focused workspace around one kind of work.

A converter asks for one file and returns one file. A studio keeps the source, the edit, the preview and the export in one place.

## What belongs in a studio

1. Import
2. Edit or transform
3. Inspect the result
4. Export in the format you need

That shape repeats across PDF, image, audio, data and code work.`,
    },
    {
      id: makeId(),
      title: "Export with confidence",
      markdown: `The export is the moment the work becomes useful.

Good exports keep the quality of the source, use sensible filenames and show the dimensions or format before the file is saved.

## A small checklist

- Is the format right for where this will be used?
- Is the resolution high enough?
- Are fonts and colours preserved?
- Does the filename make sense?

If the answer is yes, the tool has done its job.`,
    },
  ],
};

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "ebook"
  );
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function safeHtml(markdown: string) {
  return (marked.parse(markdown, { async: false }) as string).replace(
    /<script[\s\S]*?<\/script>/gi,
    "",
  );
}

function wordsOf(book: Book) {
  return book.chapters.reduce(
    (sum, chapter) =>
      sum + chapter.markdown.trim().split(/\s+/).filter(Boolean).length,
    0,
  );
}

function chapterXhtml(title: string, markdown: string) {
  return `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head><title>${escapeXml(title)}</title><link rel="stylesheet" href="style.css" /></head>
<body><section><h1>${escapeXml(title)}</h1>${safeHtml(markdown)}</section></body>
</html>`;
}

function printBook(book: Book) {
  const win = window.open("", "_blank");
  if (!win) return false;
  const chapters = book.chapters
    .map(
      (chapter) =>
        `<section><h1>${escapeXml(chapter.title)}</h1>${safeHtml(chapter.markdown)}</section>`,
    )
    .join("\n");
  win.document.write(`<!doctype html>
<html><head><meta charset="utf-8" /><title>${escapeXml(book.title)}</title>
<style>
@page { size: A5; margin: 18mm; }
body { font-family: Georgia, serif; color: #1c1813; line-height: 1.65; }
h1 { font-family: "Instrument Serif", Georgia, serif; font-size: 30px; line-height: 1.1; page-break-before: always; }
h1:first-of-type { page-break-before: avoid; }
h2 { font-size: 20px; margin-top: 1.4em; }
p, li { font-size: 12.5px; }
hr { border: 0; border-top: 1px solid #ddd; }
blockquote { border-left: 3px solid #c2410c; padding-left: 1em; color: #746c61; }
table { width: 100%; border-collapse: collapse; }
th, td { border-bottom: 1px solid #e7e1d8; padding: .4em; text-align: left; }
</style></head>
<body><h1>${escapeXml(book.title)}</h1><p><em>${escapeXml(book.author)}</em></p><p>${escapeXml(book.description)}</p>${chapters}</body></html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 400);
  return true;
}

export function EbookStudio({
  variant = "page",
}: {
  variant?: "embedded" | "page";
}) {
  const [book, setBook] = useState<Book>(STARTER);
  const [activeId, setActiveId] = useState(STARTER.chapters[0].id);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const active =
    book.chapters.find((chapter) => chapter.id === activeId) ??
    book.chapters[0];
  const activeIndex = book.chapters.findIndex(
    (chapter) => chapter.id === active?.id,
  );
  const html = useMemo(
    () => safeHtml(active?.markdown ?? ""),
    [active?.markdown],
  );
  const words = wordsOf(book);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Book;
        if (parsed.chapters?.length) {
          setBook(parsed);
          setActiveId(parsed.chapters[0].id);
        }
      }
    } catch {
      // Ignore invalid stored books.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(book));
    } catch {
      // Storage may be unavailable.
    }
  }, [book, hydrated]);

  function updateBook(patch: Partial<Book>) {
    setBook((current) => ({ ...current, ...patch }));
  }

  function updateChapter(id: string, patch: Partial<Chapter>) {
    setBook((current) => ({
      ...current,
      chapters: current.chapters.map((chapter) =>
        chapter.id === id ? { ...chapter, ...patch } : chapter,
      ),
    }));
  }

  function addChapter() {
    const chapter: Chapter = {
      id: makeId(),
      title: `Chapter ${book.chapters.length + 1}`,
      markdown: "Start writing this chapter…",
    };
    updateBook({ chapters: [...book.chapters, chapter] });
    setActiveId(chapter.id);
  }

  function deleteChapter(id: string) {
    if (book.chapters.length <= 1) return;
    const index = book.chapters.findIndex((chapter) => chapter.id === id);
    const next = book.chapters[index + 1] ?? book.chapters[index - 1];
    updateBook({
      chapters: book.chapters.filter((chapter) => chapter.id !== id),
    });
    if (activeId === id) setActiveId(next.id);
  }

  function moveChapter(id: string, direction: -1 | 1) {
    setBook((current) => {
      const index = current.chapters.findIndex((chapter) => chapter.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.chapters.length)
        return current;
      const chapters = [...current.chapters];
      [chapters[index], chapters[target]] = [chapters[target], chapters[index]];
      return { ...current, chapters };
    });
  }

  async function copyMarkdown() {
    if (!active) return;
    const ok = await copyText(active.markdown);
    setCopied(ok);
    setNotice(ok ? "Chapter copied." : "Clipboard unavailable.");
    setTimeout(() => setCopied(false), 1600);
  }

  function downloadHtml() {
    const document = `<!doctype html><html><head><meta charset="utf-8" /><title>${escapeXml(book.title)}</title>
<style>body{max-width:760px;margin:40px auto;padding:0 24px;font-family:Georgia,serif;color:#1c1813;line-height:1.65}h1{font-size:32px;line-height:1.15;margin-top:2em}p,li{font-size:15px}blockquote{border-left:3px solid #c2410c;padding-left:1em;color:#746c61}</style>
</head><body><h1>${escapeXml(book.title)}</h1><p><em>${escapeXml(book.author)}</em></p><p>${escapeXml(book.description)}</p>
${book.chapters.map((chapter) => `<section><h1>${escapeXml(chapter.title)}</h1>${safeHtml(chapter.markdown)}</section>`).join("\n")}
</body></html>`;
    downloadBlob(
      new Blob([document], { type: "text/html;charset=utf-8" }),
      `${slugify(book.title)}.html`,
    );
    setNotice("HTML exported.");
  }

  async function exportEpub() {
    setError("");
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      const uuid =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `urn:uuid:${Date.now()}`;
      const modified = new Date().toISOString().replace(/\.\d+Z$/, "Z");
      zip.file("mimetype", "application/epub+zip", { compression: "STORE" });
      zip.file(
        "META-INF/container.xml",
        `<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml" /></rootfiles>
</container>`,
      );
      const manifest = book.chapters
        .map(
          (_, index) =>
            `<item id="chapter${index + 1}" href="chapter-${index + 1}.xhtml" media-type="application/xhtml+xml" />`,
        )
        .join("\n    ");
      const spine = book.chapters
        .map((_, index) => `<itemref idref="chapter${index + 1}" />`)
        .join("\n    ");
      zip.file(
        "OEBPS/content.opf",
        `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="${escapeXml(book.language || "en")}">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">urn:uuid:${uuid}</dc:identifier>
    <dc:title>${escapeXml(book.title)}</dc:title>
    <dc:creator>${escapeXml(book.author)}</dc:creator>
    <dc:language>${escapeXml(book.language || "en")}</dc:language>
    <dc:description>${escapeXml(book.description)}</dc:description>
    <meta property="dcterms:modified">${modified}</meta>
  </metadata>
  <manifest>
    <item id="nav" href="toc.xhtml" media-type="application/xhtml+xml" properties="nav" />
    <item id="css" href="style.css" media-type="text/css" />
    ${manifest}
  </manifest>
  <spine>
    ${spine}
  </spine>
</package>`,
      );
      zip.file(
        "OEBPS/toc.xhtml",
        `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml"><head><title>Contents</title></head>
<body><nav epub:type="toc" xmlns:epub="http://www.idpf.org/2007/ops"><h1>Contents</h1><ol>
${book.chapters.map((chapter, index) => `<li><a href="chapter-${index + 1}.xhtml">${escapeXml(chapter.title)}</a></li>`).join("\n")}
</ol></nav></body></html>`,
      );
      zip.file(
        "OEBPS/style.css",
        `body { font-family: Georgia, serif; line-height: 1.65; margin: 5%; color: #1c1813; }
h1 { font-family: Georgia, serif; font-size: 1.7em; line-height: 1.15; }
h2 { font-size: 1.25em; margin-top: 1.4em; }
p, li { font-size: 1em; }
blockquote { border-left: 3px solid #c2410c; padding-left: 1em; color: #746c61; }
table { width: 100%; border-collapse: collapse; }
th, td { border-bottom: 1px solid #e7e1d8; padding: .4em; text-align: left; }`,
      );
      book.chapters.forEach((chapter, index) => {
        zip.file(
          `OEBPS/chapter-${index + 1}.xhtml`,
          chapterXhtml(chapter.title, chapter.markdown),
        );
      });
      const blob = await zip.generateAsync({
        type: "blob",
        mimeType: "application/epub+zip",
      });
      downloadBlob(blob, `${slugify(book.title)}.epub`);
      setNotice("EPUB exported.");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function exportWithOptions(selection: StudioExportSelection) {
    if (selection.format === "epub") {
      await exportEpub();
      return;
    }
    if (selection.format === "html") {
      downloadHtml();
      return;
    }
    const opened = printBook(book);
    if (!opened)
      throw new Error("The print window was blocked. Allow pop-ups.");
    setNotice("Print dialog opened — choose Save as PDF.");
  }

  const inspector = (
    <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      <StudioPanel eyebrow="Book" title="Metadata">
        <label className="block text-[10px] font-medium text-ink/70">
          Title
          <input
            value={book.title}
            onChange={(event) => updateBook({ title: event.target.value })}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 text-[11px] outline-none focus:border-ink/40"
          />
        </label>
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          Author
          <input
            value={book.author}
            onChange={(event) => updateBook({ author: event.target.value })}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 text-[11px] outline-none focus:border-ink/40"
          />
        </label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <label className="block text-[10px] font-medium text-ink/70">
            Language
            <input
              value={book.language}
              onChange={(event) => updateBook({ language: event.target.value })}
              className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
            />
          </label>
          <label className="block text-[10px] font-medium text-ink/70">
            Chapters
            <div className="mt-1 flex h-8 items-center rounded-lg border border-line bg-paper/40 px-2 font-mono text-[10px] text-muted">
              {book.chapters.length} · {words} words
            </div>
          </label>
        </div>
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          Description
          <textarea
            value={book.description}
            onChange={(event) =>
              updateBook({ description: event.target.value })
            }
            rows={4}
            className="mt-1 w-full resize-y rounded-lg border border-line bg-card px-2.5 py-2 text-[11px] outline-none focus:border-ink/40"
          />
        </label>
      </StudioPanel>

      {active && (
        <StudioPanel eyebrow="Chapter" title="Title">
          <input
            value={active.title}
            onChange={(event) =>
              updateChapter(active.id, { title: event.target.value })
            }
            className="h-8 w-full rounded-lg border border-line bg-card px-2.5 text-[11px] outline-none focus:border-ink/40"
          />
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => moveChapter(active.id, -1)}
              disabled={activeIndex === 0}
              className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink disabled:opacity-30"
            >
              <ChevronLeft className="h-3 w-3 rotate-90" /> Earlier
            </button>
            <button
              type="button"
              onClick={() => moveChapter(active.id, 1)}
              disabled={activeIndex === book.chapters.length - 1}
              className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink disabled:opacity-30"
            >
              Later <ChevronRight className="h-3 w-3 rotate-90" />
            </button>
            <button
              type="button"
              onClick={() => void copyMarkdown()}
              className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
            >
              {copied ? (
                <Check className="h-3 w-3" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              Copy
            </button>
            <button
              type="button"
              onClick={() => deleteChapter(active.id)}
              disabled={book.chapters.length <= 1}
              className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink disabled:opacity-30"
            >
              <Trash2 className="h-3 w-3" /> Delete
            </button>
          </div>
          <button
            type="button"
            onClick={addChapter}
            className="mt-2 inline-flex h-8 w-full items-center justify-center gap-1 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
          >
            <Plus className="h-3 w-3" /> Add chapter
          </button>
        </StudioPanel>
      )}

      <StudioPanel eyebrow="Export" title="Book files">
        <div className="grid gap-2">
          <button
            type="button"
            onClick={() => void exportEpub()}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-ink text-[10px] font-medium text-paper hover:bg-ink-soft"
          >
            <BookOpen className="h-3 w-3 text-lime" /> Export EPUB
          </button>
          <button
            type="button"
            onClick={() => {
              const opened = printBook(book);
              if (!opened) {
                setError("The print window was blocked. Allow pop-ups.");
                return;
              }
              setError("");
              setNotice("Print dialog opened — choose Save as PDF.");
            }}
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
          >
            <Printer className="h-3 w-3" /> Print / PDF
          </button>
          <button
            type="button"
            onClick={downloadHtml}
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
          >
            <FileText className="h-3 w-3" /> Download HTML
          </button>
        </div>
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
      <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-2">
        <span className="font-mono text-[10px] text-muted">
          {book.title} · {book.chapters.length} chapters
        </span>
        <span className="font-mono text-[9px] text-muted">{words} words</span>
      </div>
      <div className="grid min-h-0 flex-1 lg:grid-cols-2">
        <div className="flex min-h-0 flex-col border-b border-line lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between border-b border-line bg-paper/40 px-3 py-1.5">
            <span className="mono-label text-[8px] text-muted/60">
              {active?.title ?? "Chapter"}
            </span>
            <span className="font-mono text-[8px] text-muted/50">
              {active?.markdown.trim().split(/\s+/).filter(Boolean).length ?? 0}{" "}
              words
            </span>
          </div>
          <textarea
            value={active?.markdown ?? ""}
            onChange={(event) =>
              active &&
              updateChapter(active.id, { markdown: event.target.value })
            }
            spellCheck={false}
            aria-label="Chapter editor"
            className="min-h-[320px] flex-1 resize-none bg-card px-4 py-3 font-mono text-[11px] leading-relaxed outline-none"
          />
        </div>
        <div className="min-h-0 overflow-auto bg-paper-2/30 p-4">
          <div className="mx-auto max-w-[620px] rounded-sm bg-white p-8 shadow-[0_18px_50px_-30px_rgba(20,21,15,0.45)]">
            <p className="mono-label text-muted/50">{book.author}</p>
            <h2
              className="mt-2 text-2xl leading-tight tracking-[-0.03em]"
              style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
            >
              {active?.title}
            </h2>
            <div
              className="doc-preview mt-3 text-[13px] leading-relaxed"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        </div>
      </div>
    </div>
  );

  const rail = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b border-dashed border-ink/20 px-3 py-2.5">
        <span className="mono-label text-[9px] text-muted/60">Chapters</span>
        <button
          type="button"
          onClick={addChapter}
          className="rounded border border-line bg-card p-1 text-muted hover:text-ink"
          aria-label="Add chapter"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2.5">
        {book.chapters.map((chapter, index) => (
          <button
            key={chapter.id}
            type="button"
            onClick={() => setActiveId(chapter.id)}
            className={
              "w-full rounded-lg border px-2 py-2 text-left transition " +
              (chapter.id === active?.id
                ? "border-ink bg-ink text-paper"
                : "border-line bg-card text-muted hover:border-ink/40 hover:text-ink")
            }
          >
            <span className="flex items-center gap-1.5">
              <span className="font-mono text-[8px] opacity-50">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="truncate text-[10px]">{chapter.title}</span>
            </span>
          </button>
        ))}
        <div className="pt-2">
          <div className="rounded-lg border border-line bg-paper/40 p-2.5 text-[9px] leading-relaxed text-muted">
            EPUB includes a contents page, chapter files, metadata and a
            stylesheet. Everything is packed locally.
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <StudioShell
      label="Ebook studio"
      hint="Write chapters, organise a book and export EPUB, PDF or HTML — locally."
      variant={variant}
      asset={{
        name: book.title || "Untitled book",
        detail: `${book.chapters.length} chapters · ${words} words`,
      }}
      exportConfig={{
        title: "Export ebook",
        description: "Choose EPUB, PDF or HTML.",
        formats: [
          { id: "epub", label: "EPUB", detail: "Ebook" },
          { id: "pdf", label: "PDF", detail: "Print layout" },
          { id: "html", label: "HTML", detail: "Web page" },
        ],
        defaultFormat: "epub",
      }}
      onExport={exportWithOptions}
      onClear={() => {
        const next = {
          ...STARTER,
          chapters: STARTER.chapters.map((chapter) => ({
            ...chapter,
            id: makeId(),
          })),
        };
        setBook(next);
        setActiveId(next.chapters[0].id);
        setNotice("");
        setError("");
      }}
      rail={rail}
      stage={stage}
      inspector={inspector}
    />
  );
}
