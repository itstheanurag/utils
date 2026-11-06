"use client";

import { useEffect, useRef, useState } from "react";
import {
  Archive,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Code2,
  Combine,
  Expand,
  FilePlus2,
  FileText,
  Hash,
  Images,
  ListOrdered,
  PenTool,
  RotateCw,
  Scissors,
  Stamp,
  Trash2,
  Zap,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import { pdfFields, processPdf, type PdfOutput } from "@/lib/pdf-ops";
import { defaultValues } from "@/lib/forms";
import { FileDrop, FieldInput, RunButton, StatusLine } from "@/components/workspace/ui";
import { ActionRail, type StudioAction } from "@/components/studio/action-rail";
import {
  StudioHint,
  StudioPanel,
  StudioShell,
} from "@/components/studio/studio-shell";
import { StudioOutputCard } from "@/components/studio/studio-output";
import { cn, formatBytes } from "@/lib/utils";

type Values = Record<string, string | number | boolean>;
type Thumb = { page: number; url: string };

const ACTIONS: StudioAction[] = [
  { id: "reorder", label: "Reorder", group: "Organize", icon: ArrowUpDown, hint: "Move pages" },
  { id: "rotate", label: "Rotate", group: "Organize", icon: RotateCw, hint: "Turn pages" },
  { id: "delete", label: "Delete", group: "Organize", icon: Trash2, hint: "Remove pages" },
  { id: "extract", label: "Extract", group: "Organize", icon: Scissors, hint: "Keep selected pages" },
  { id: "split", label: "Split", group: "Organize", icon: Combine, hint: "Split into parts" },
  { id: "split-zip", label: "Split to ZIP", group: "Organize", icon: Archive, hint: "One PDF per page" },
  { id: "watermark", label: "Watermark", group: "Enhance", icon: Stamp, hint: "Burn in text" },
  { id: "page-numbers", label: "Page numbers", group: "Enhance", icon: Hash, hint: "Number the pages" },
  { id: "metadata", label: "Metadata", group: "Enhance", icon: FileText, hint: "Title and author" },
  { id: "sign", label: "Sign", group: "Enhance", icon: PenTool, hint: "Place a signature" },
  { id: "blank", label: "Blank page", group: "Enhance", icon: FilePlus2, hint: "Append pages" },
  { id: "to-images", label: "To images", group: "Convert", icon: Images, hint: "ZIP of PNGs" },
  { id: "to-text", label: "To text", group: "Convert", icon: FileText, hint: "Extract selectable text" },
  { id: "compress", label: "Compress", group: "Convert", icon: Zap, hint: "Optimise structure" },
  { id: "resize", label: "Resize", group: "Convert", icon: Expand, hint: "A4, Letter or fit" },
  { id: "page-count", label: "Inspect", group: "Export", icon: ListOrdered, hint: "Page count and metadata" },
  { id: "to-base64", label: "Base64", group: "Export", icon: Code2, hint: "Data URI" },
  { id: "merge", label: "Merge", group: "Create", icon: Combine, hint: "Add more PDFs" },
];

const ACTION_DETAILS: Record<
  string,
  { title: string; description: string; run: string; tip: string }
> = {
  reorder: {
    title: "Reorder the pages",
    description: "Use the arrows on each page to move it earlier or later, then export the new order.",
    run: "Save page order",
    tip: "Every page must appear exactly once. Reset restores the original order.",
  },
  rotate: {
    title: "Rotate pages",
    description: "Turn all pages, or select pages on the canvas and rotate only those.",
    run: "Rotate PDF",
    tip: "Rotation is applied on top of any existing page rotation.",
  },
  delete: {
    title: "Delete pages",
    description: "Select the pages to remove on the canvas, then export the trimmed PDF.",
    run: "Delete pages",
    tip: "You cannot delete every page. Clear the selection to use the range field instead.",
  },
  extract: {
    title: "Keep only some pages",
    description: "Select pages on the canvas to build a new PDF with just those pages.",
    run: "Extract pages",
    tip: "The page order follows the order you select, not the original order.",
  },
  split: {
    title: "Split into parts",
    description: "Split by page ranges. Select pages to split them into one part per selection.",
    run: "Split PDF",
    tip: "Each comma-separated range becomes its own PDF inside a ZIP.",
  },
  "split-zip": {
    title: "Explode every page",
    description: "Turn every page into its own PDF and bundle the results as a ZIP.",
    run: "Split every page",
    tip: "Useful for separating scanned documents or forms.",
  },
  watermark: {
    title: "Stamp a watermark",
    description: "Add diagonal text to every page with size, opacity and angle controls.",
    run: "Add watermark",
    tip: "The watermark is baked into the PDF content, not added as a layer.",
  },
  "page-numbers": {
    title: "Number the pages",
    description: "Stamp sequential page numbers with a chosen position and starting value.",
    run: "Add page numbers",
    tip: "The start value lets a cover page stay unnumbered.",
  },
  metadata: {
    title: "Edit document metadata",
    description: "Change the title, author, subject and keywords stored in the PDF.",
    run: "Save metadata",
    tip: "Metadata is visible to search engines and document readers.",
  },
  sign: {
    title: "Place a signature",
    description: "Add a signature image to the last page, or choose another page and position.",
    run: "Sign PDF",
    tip: "Use a transparent PNG signature for the cleanest result.",
  },
  blank: {
    title: "Append blank pages",
    description: "Add one or more blank pages that match the last page size.",
    run: "Add blank pages",
    tip: "Useful for notes, printing spreads or inserting scanned pages later.",
  },
  "to-images": {
    title: "Render pages as images",
    description: "Export every page as a PNG and download them together as a ZIP.",
    run: "Render pages",
    tip: "A higher render scale gives sharper images and a larger archive.",
  },
  "to-text": {
    title: "Extract the text",
    description: "Pull selectable text from every page.",
    run: "Extract text",
    tip: "Scanned PDFs without a text layer will produce empty pages.",
  },
  compress: {
    title: "Optimise the PDF",
    description: "Re-save the document with object streams to reduce its size.",
    run: "Compress PDF",
    tip: "Files that are already optimised may not shrink much.",
  },
  resize: {
    title: "Resize the pages",
    description: "Scale every page onto A4, US Letter, or keep its current size.",
    run: "Resize pages",
    tip: "Content is centred on the new page and never cropped.",
  },
  "page-count": {
    title: "Inspect the document",
    description: "Read the page count, file size and embedded document metadata.",
    run: "Inspect PDF",
    tip: "This is read-only. The PDF is not modified.",
  },
  "to-base64": {
    title: "Encode as Base64",
    description: "Turn the PDF into a Base64 data URI for APIs or embedding.",
    run: "Encode PDF",
    tip: "Base64 is larger than the binary file. Copy it as text.",
  },
  merge: {
    title: "Merge PDFs",
    description: "Add more PDFs and combine everything into one document, in order.",
    run: "Merge PDFs",
    tip: "The loaded PDF is first; added files follow in the order you drop them.",
  },
};

function rangesFromPages(pages: number[]): string {
  if (!pages.length) return "";
  const sorted = [...pages].sort((a, b) => a - b);
  const parts: string[] = [];
  let start = sorted[0];
  let previous = sorted[0];
  for (let index = 1; index < sorted.length; index++) {
    const page = sorted[index];
    if (page !== previous + 1) {
      parts.push(start === previous ? String(start) : `${start}-${previous}`);
      start = page;
    }
    previous = page;
  }
  parts.push(start === previous ? String(start) : `${start}-${previous}`);
  return parts.join(", ");
}

export function PdfStudio({
  tool,
  variant = "embedded",
}: {
  tool: Tool;
  variant?: "embedded" | "page";
}) {
  const initialAction = ACTIONS.some((item) => item.id === tool.op)
    ? tool.op
    : "reorder";
  const [action, setAction] = useState(initialAction);
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [pages, setPages] = useState<Thumb[]>([]);
  const [pagesLoading, setPagesLoading] = useState(false);
  const [truncated, setTruncated] = useState(false);
  const [order, setOrder] = useState<number[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [extras, setExtras] = useState<File[]>([]);
  const [values, setValues] = useState<Record<string, Values>>({});
  const [result, setResult] = useState<PdfOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPageCount(0);
    setPages([]);
    setTruncated(false);
    setOrder([]);
    setSelected(new Set());
    setExtras([]);
    setValues({});
    setResult(null);
    setError("");
    if (!file) return;

    let cancelled = false;
    const run = async () => {
      setPagesLoading(true);
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const doc = await pdfjs.getDocument({
          data: new Uint8Array(await file.arrayBuffer()),
        }).promise;
        if (cancelled) return;
        setPageCount(doc.numPages);
        setOrder(Array.from({ length: doc.numPages }, (_, index) => index + 1));
        const limit = Math.min(doc.numPages, 40);
        const thumbs: Thumb[] = [];
        for (let page = 1; page <= limit; page++) {
          if (cancelled) return;
          const pdfPage = await doc.getPage(page);
          const base = pdfPage.getViewport({ scale: 1 });
          const viewport = pdfPage.getViewport({ scale: 150 / base.width });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Canvas unavailable.");
          await pdfPage.render({
            canvas,
            canvasContext: context,
            viewport,
          }).promise;
          thumbs.push({ page, url: canvas.toDataURL("image/jpeg", 0.72) });
          setPages([...thumbs]);
        }
        if (doc.numPages > limit) setTruncated(true);
      } catch (err) {
        if (!cancelled) setError((err as Error).message);
      } finally {
        if (!cancelled) setPagesLoading(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [file]);

  const fields = pdfFields[action] ?? [];
  const activeValues: Values = {
    ...defaultValues(fields),
    ...(values[action] ?? {}),
  };
  const details = ACTION_DETAILS[action] ?? ACTION_DETAILS.reorder;
  const selectedPages = [...selected].sort((a, b) => a - b);
  const selectionRange = rangesFromPages(selectedPages);
  const thumbByPage = new Map<number, string>(
    pages.map((item) => [item.page, item.url]),
  );
  const naturalOrder = Array.from({ length: pageCount }, (_, index) => index + 1);
  const displayOrder = action === "reorder" ? order : naturalOrder;
  const supportsExtras = action === "merge" || action === "sign";
  const canRun =
    Boolean(file) &&
    (action === "merge" ? extras.length > 0 : true) &&
    (action === "sign" ? extras.length > 0 : true);

  function setValue(key: string, value: string | number | boolean) {
    setValues((current) => ({
      ...current,
      [action]: { ...(current[action] ?? {}), [key]: value },
    }));
  }

  function chooseFile(next: File | undefined) {
    if (!next) return;
    if (next.type !== "application/pdf" && !/\.pdf$/i.test(next.name)) {
      setError("Choose a PDF file.");
      return;
    }
    setError("");
    setFile(next);
  }

  function togglePage(page: number) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(page)) next.delete(page);
      else next.add(page);
      return next;
    });
  }

  function movePage(page: number, direction: -1 | 1) {
    setOrder((current) => {
      const index = current.indexOf(page);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function run() {
    if (!file) return;
    setError("");
    setLoading(true);
    try {
      const options: Record<string, string | number | boolean | undefined> = {
        ...activeValues,
      };
      if (action === "reorder") {
        options.order = order.join(",");
      } else if (
        ["rotate", "extract", "delete", "split"].includes(action) &&
        selectedPages.length > 0
      ) {
        if (action === "rotate") options.pages = selectionRange;
        else options.ranges = selectionRange;
      }
      const files =
        action === "merge" || action === "sign"
          ? [file, ...extras]
          : [file];
      const output = await processPdf(action, files, options);
      setResult(output);
    } catch (err) {
      setResult(null);
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function useAsSource(blob: Blob, filename: string) {
    setFile(
      new File([blob], filename, {
        type: "application/pdf",
        lastModified: Date.now(),
      }),
    );
  }

  const detail = file
    ? `${pageCount ? `${pageCount} pages · ` : ""}${formatBytes(file.size)}`
    : undefined;

  const stage = !file ? (
    <div
      className={cn(
        "rounded-2xl border border-ink/10 bg-card p-4 sm:p-5",
        variant === "page" && "flex h-full min-h-[520px] flex-col justify-center",
      )}
    >
      <FileDrop
        files={[]}
        onFiles={(next) => chooseFile(next[0])}
        accept="application/pdf"
        label="Drop a PDF to open the studio"
        hint="PDF files only · nothing is uploaded"
      />
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {[
          { icon: ArrowUpDown, title: "Organize", copy: "Reorder, rotate, extract, delete or split." },
          { icon: Stamp, title: "Enhance", copy: "Watermark, number, sign or edit metadata." },
          { icon: Images, title: "Convert", copy: "Images, text, compressed PDFs and Base64." },
        ].map((item) => (
          <div key={item.title} className="rounded-xl border border-line bg-paper/50 p-3">
            <item.icon className="h-3.5 w-3.5 text-muted" />
            <p className="mt-2 text-[11px] font-medium">{item.title}</p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-muted">{item.copy}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted/70">
        Load once · page canvas · export
      </p>
    </div>
  ) : (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-ink/10 bg-card",
        variant === "page" && "flex h-full min-h-[520px] flex-col",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
        <span className="mono-label text-muted">Page canvas</span>
        <span className="font-mono text-[10px] text-muted">
          {pageCount ? `${pageCount} pages` : "Reading PDF…"}
          {selectedPages.length > 0
            ? ` · ${selectedPages.length} selected`
            : ""}
        </span>
      </div>

      <div
        className={cn(
          "overflow-auto bg-paper/40 p-3",
          variant === "page" ? "flex-1" : "max-h-[560px]",
        )}
      >
        {pagesLoading && pages.length === 0 && (
          <div className="flex min-h-[260px] items-center justify-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              Rendering page previews…
            </p>
          </div>
        )}
        {displayOrder.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
            {displayOrder.map((page) => {
              const thumb = thumbByPage.get(page);
              const isSelected = selected.has(page);
              return (
                <div
                  key={page}
                  className={
                    "group relative overflow-hidden rounded-xl border bg-card transition " +
                    (isSelected
                      ? "border-lime shadow-[0_0_0_1px_var(--color-lime)]"
                      : "border-line hover:border-ink/30")
                  }
                >
                  <button
                    type="button"
                    onClick={() => togglePage(page)}
                    className="block w-full bg-white p-1.5"
                    aria-pressed={isSelected}
                    aria-label={`Page ${page}`}
                  >
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumb}
                        alt={`Page ${page}`}
                        className="mx-auto max-h-[190px] w-auto max-w-full object-contain shadow-sm"
                      />
                    ) : (
                      <div className="flex h-[190px] items-center justify-center text-center">
                        <span className="font-mono text-[10px] text-ink/40">
                          Page {page}
                        </span>
                      </div>
                    )}
                  </button>
                  <div className="flex items-center justify-between gap-2 border-t border-line px-2 py-1.5">
                    <span className="font-mono text-[9px] text-muted">
                      Page {page}
                    </span>
                    {action === "reorder" && (
                      <span className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => movePage(page, -1)}
                          className="rounded p-0.5 text-muted hover:bg-paper-2 hover:text-ink"
                          aria-label={`Move page ${page} earlier`}
                        >
                          <ChevronUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => movePage(page, 1)}
                          className="rounded p-0.5 text-muted hover:bg-paper-2 hover:text-ink"
                          aria-label={`Move page ${page} later`}
                        >
                          <ChevronDown className="h-3 w-3" />
                        </button>
                      </span>
                    )}
                  </div>
                  {isSelected && (
                    <span className="absolute left-2 top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-lime px-1 font-mono text-[9px] font-bold text-ink">
                      ✓
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {truncated && (
          <p className="mt-3 rounded-lg border border-line bg-card px-3 py-2 text-[10px] leading-relaxed text-muted">
            Showing the first 40 pages as previews. All {pageCount} pages are
            still available to the actions and export.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-line px-3 py-2.5">
        <button
          type="button"
          onClick={() =>
            setSelected(new Set(naturalOrder))
          }
          className="rounded-full border border-line bg-card px-2.5 py-1 text-[10px] text-muted transition hover:border-ink/30 hover:text-ink"
        >
          Select all
        </button>
        <button
          type="button"
          onClick={() => setSelected(new Set())}
          className="rounded-full border border-line bg-card px-2.5 py-1 text-[10px] text-muted transition hover:border-ink/30 hover:text-ink"
        >
          Clear
        </button>
        <span className="ml-auto text-[10px] text-muted">
          Click a page to select it.
        </span>
      </div>
    </div>
  );

  const selectionSummary =
    pageCount > 0 ? (
      <div className="rounded-xl border border-line bg-paper/50 p-3">
        <div className="flex items-end gap-1.5">
          <span className="serif text-4xl leading-none tracking-[-0.03em]">
            {selectedPages.length || pageCount}
          </span>
          <span className="pb-1 font-mono text-[10px] text-muted">
            {selectedPages.length ? "selected" : "pages"}
          </span>
        </div>
        <p className="mt-1.5 font-mono text-[10px] text-muted">
          {selectedPages.length
            ? selectionRange
            : `all ${pageCount} pages`}
        </p>
        {selectedPages.length > 0 && (
          <p className="mt-1 text-[10px] leading-relaxed text-muted">
            Page selection overrides the range field for rotate, extract,
            delete and split.
          </p>
        )}
      </div>
    ) : null;

  const reorderControls =
    action === "reorder" ? (
      <div className="rounded-xl border border-line bg-paper/50 p-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
          Current order
        </p>
        <p className="mt-1.5 break-words font-mono text-[11px] text-ink">
          {order.join(", ")}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setOrder((current) => [...current].reverse())}
            className="rounded-full border border-line bg-card px-2.5 py-1 text-[10px] text-muted transition hover:border-ink/30 hover:text-ink"
          >
            Reverse
          </button>
          <button
            type="button"
            onClick={() =>
              setOrder(Array.from({ length: pageCount }, (_, index) => index + 1))
            }
            className="rounded-full border border-line bg-card px-2.5 py-1 text-[10px] text-muted transition hover:border-ink/30 hover:text-ink"
          >
            Reset order
          </button>
        </div>
      </div>
    ) : null;

  const extrasPicker = supportsExtras ? (
    <div className="mt-3">
      <FileDrop
        files={extras}
        onFiles={setExtras}
        accept={action === "merge" ? "application/pdf" : "image/*"}
        multiple={action === "merge"}
        compact
        label={
          action === "merge"
            ? "Add more PDFs to merge"
            : "Drop a signature image"
        }
        hint={
          action === "merge"
            ? "added after the loaded PDF"
            : "transparent PNG works best"
        }
      />
      {extras.length === 0 && (
        <p className="mt-2 text-[10px] leading-relaxed text-muted">
          {action === "merge"
            ? "Add at least one more PDF before merging."
            : "Add a signature image before signing."}
        </p>
      )}
    </div>
  ) : null;

  const inspector = (
    <StudioPanel
      eyebrow={ACTIONS.find((item) => item.id === action)?.group ?? "Organize"}
      title={details.title}
      description={details.description}
    >
      {!file ? (
        <div className="flex min-h-[140px] flex-col items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper/40 p-4 text-center">
          <FileText className="h-5 w-5 text-muted/60" />
          <p className="mt-2 text-[11px] text-muted">
            Load a PDF to unlock this action.
          </p>
        </div>
      ) : (
        <>
          {selectionSummary}
          {reorderControls}

          {fields.length > 0 && (
            <div className="mt-3 grid gap-3">
              {fields.map((field) => (
                <FieldInput
                  key={field.key}
                  field={field}
                  value={activeValues[field.key]}
                  onChange={(value) => setValue(field.key, value)}
                />
              ))}
            </div>
          )}

          {extrasPicker}

          <div className="mt-4">
            <RunButton onClick={() => void run()} loading={loading} disabled={!canRun}>
              {details.run}
            </RunButton>
          </div>
          <div className="mt-2">
            <StatusLine
              loading={loading}
              error={error}
              success={result ? "Finished locally in this tab." : undefined}
            />
          </div>
          <div className="mt-2">
            <StudioHint>{details.tip}</StudioHint>
          </div>
        </>
      )}
    </StudioPanel>
  );

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="sr-only"
        onChange={(event) => {
          chooseFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <StudioShell
        label="PDF studio"
        actionLabel={ACTIONS.find((item) => item.id === action)?.label}
        hint="Load a PDF once — every page action works on the same document."
        variant={variant}
        asset={file ? { name: file.name, detail } : null}
        onReplace={() => inputRef.current?.click()}
        onClear={() => {
          setFile(null);
          setResult(null);
        }}
        rail={
          <ActionRail
            actions={ACTIONS}
            active={action}
            onSelect={(id) => {
              setAction(id);
              setError("");
            }}
          />
        }
        stage={stage}
        inspector={inspector}
        output={
          <StudioOutputCard
            output={result}
            onUseAsSource={(blob, filename) => useAsSource(blob, filename)}
          />
        }
      />
    </>
  );
}
