"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import {
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  Combine,
  Expand,
  FilePlus2,
  FileText,
  Files,
  Hash,
  ImagePlus,
  Images,
  Layers,
  ListChecks,
  ListOrdered,
  Maximize2,
  PenTool,
  Plus,
  RotateCw,
  Scissors,
  Stamp,
  Trash2,
  Type,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import { pdfFields, processPdf, type PdfOutput } from "@/lib/ops/pdf-ops";
import { defaultValues } from "@/lib/ops/forms";
import {
  FileDrop,
  FieldInput,
  RunButton,
  StatusLine,
} from "@/components/workspace/shared/ui";
import type { StudioAction } from "@/components/studio/action-rail";
import { VisualStudioWorkspace } from "@/components/studio/visual-studio-workspace";
import { StudioLanding } from "@/components/studio/studio-landing";
import { StudioHint, StudioPanel } from "@/components/studio/studio-shell";
import { StudioOutputCard } from "@/components/studio/studio-output";
import type { StudioExportSelection } from "@/lib/ops/export-options";
import { cn, downloadBlob, formatBytes } from "@/lib/utils";

type Values = Record<string, string | number | boolean>;
type Thumb = { page: number; url: string };
type DocEntry = { id: string; file: File };

const CREATORS = new Set(["text-to-pdf", "images-to-pdf", "from-base64"]);
const SELECTION_ACTIONS = new Set(["rotate", "delete", "extract", "split"]);

const ACTIONS: StudioAction[] = [
  {
    id: "reorder",
    label: "Reorder",
    group: "Organize",
    icon: ArrowUpDown,
    hint: "Move pages",
  },
  {
    id: "rotate",
    label: "Rotate",
    group: "Organize",
    icon: RotateCw,
    hint: "Turn pages",
  },
  {
    id: "delete",
    label: "Delete",
    group: "Organize",
    icon: Trash2,
    hint: "Remove pages",
  },
  {
    id: "extract",
    label: "Extract",
    group: "Organize",
    icon: Scissors,
    hint: "Keep selected pages",
  },
  {
    id: "split",
    label: "Split",
    group: "Organize",
    icon: Combine,
    hint: "Split into parts",
  },
  {
    id: "split-zip",
    label: "Split to ZIP",
    group: "Organize",
    icon: Layers,
    hint: "One PDF per page",
  },
  {
    id: "text",
    label: "Add text",
    group: "Add",
    icon: Type,
    hint: "Place text on a page",
  },
  {
    id: "watermark",
    label: "Watermark",
    group: "Add",
    icon: Stamp,
    hint: "Burn in text",
  },
  {
    id: "page-numbers",
    label: "Page numbers",
    group: "Add",
    icon: Hash,
    hint: "Number the pages",
  },
  {
    id: "sign",
    label: "Sign",
    group: "Add",
    icon: PenTool,
    hint: "Place a signature",
  },
  {
    id: "blank",
    label: "Blank page",
    group: "Add",
    icon: FilePlus2,
    hint: "Append pages",
  },
  {
    id: "metadata",
    label: "Metadata",
    group: "Enhance",
    icon: FileText,
    hint: "Title and author",
  },
  {
    id: "forms",
    label: "Form fields",
    group: "Inspect",
    icon: ListChecks,
    hint: "Read form fields",
  },
  {
    id: "page-count",
    label: "Inspect",
    group: "Inspect",
    icon: ListOrdered,
    hint: "Page count and metadata",
  },
  {
    id: "to-images",
    label: "To images",
    group: "Convert",
    icon: Images,
    hint: "ZIP of PNGs",
  },
  {
    id: "to-text",
    label: "To text",
    group: "Convert",
    icon: FileText,
    hint: "Extract selectable text",
  },
  {
    id: "compress",
    label: "Compress",
    group: "Convert",
    icon: Zap,
    hint: "Optimise structure",
  },
  {
    id: "resize",
    label: "Resize",
    group: "Convert",
    icon: Expand,
    hint: "A4, Letter or fit",
  },
  {
    id: "to-base64",
    label: "Base64",
    group: "Export",
    icon: Code2,
    hint: "Data URI",
  },
  {
    id: "merge",
    label: "Merge PDFs",
    group: "Create",
    icon: Combine,
    hint: "Combine documents",
  },
  {
    id: "images-to-pdf",
    label: "Images to PDF",
    group: "Create",
    icon: ImagePlus,
    hint: "Build from images",
  },
  {
    id: "text-to-pdf",
    label: "Text to PDF",
    group: "Create",
    icon: FileText,
    hint: "Build from text",
  },
  {
    id: "from-base64",
    label: "From Base64",
    group: "Create",
    icon: Code2,
    hint: "Decode a PDF",
  },
];

const ACTION_DETAILS: Record<
  string,
  { title: string; description: string; run: string; tip: string }
> = {
  reorder: {
    title: "Reorder the pages",
    description:
      "Use the page rail on the right to move pages, then export the new order.",
    run: "Save page order",
    tip: "Every page must appear exactly once. Reset restores the original order.",
  },
  rotate: {
    title: "Rotate pages",
    description:
      "Rotate all pages, or select pages in the page rail and rotate only those.",
    run: "Rotate PDF",
    tip: "Rotation is applied on top of any existing page rotation.",
  },
  delete: {
    title: "Delete pages",
    description:
      "Select pages in the page rail to remove, then export the trimmed PDF.",
    run: "Delete pages",
    tip: "You cannot delete every page. Clear the selection to use the range field instead.",
  },
  extract: {
    title: "Keep only some pages",
    description:
      "Select pages in the rail to build a new PDF with just those pages.",
    run: "Extract pages",
    tip: "The page order follows the order you select, not the original order.",
  },
  split: {
    title: "Split into parts",
    description:
      "Split by page ranges. Select pages to split them into one part per selection.",
    run: "Split PDF",
    tip: "Each comma-separated range becomes its own PDF inside a ZIP.",
  },
  "split-zip": {
    title: "Explode every page",
    description:
      "Turn every page into its own PDF and bundle the results as a ZIP.",
    run: "Split every page",
    tip: "Useful for separating scanned documents or forms.",
  },
  text: {
    title: "Place text on the page",
    description:
      "Click the page to set the position, then choose the text, size and colour.",
    run: "Add text",
    tip: "Positions are measured from the bottom-left in PDF points.",
  },
  watermark: {
    title: "Stamp a watermark",
    description:
      "Add diagonal text to every page with size, opacity and angle controls.",
    run: "Add watermark",
    tip: "The watermark is baked into the PDF content, not added as a layer.",
  },
  "page-numbers": {
    title: "Number the pages",
    description:
      "Stamp sequential page numbers with a chosen position and starting value.",
    run: "Add page numbers",
    tip: "The start value lets a cover page stay unnumbered.",
  },
  metadata: {
    title: "Edit document metadata",
    description:
      "Change the title, author, subject and keywords stored in the PDF.",
    run: "Save metadata",
    tip: "Metadata is visible to search engines and document readers.",
  },
  sign: {
    title: "Place a signature",
    description: "Add a signature image, then click the page to place it.",
    run: "Sign PDF",
    tip: "Use a transparent PNG signature for the cleanest result.",
  },
  blank: {
    title: "Append blank pages",
    description: "Add one or more blank pages that match the last page size.",
    run: "Add blank pages",
    tip: "Useful for notes, printing spreads or inserting scanned pages later.",
  },
  forms: {
    title: "Inspect form fields",
    description:
      "Read the interactive form fields, their types and current values.",
    run: "Read form fields",
    tip: "This is read-only. Use a dedicated form tool to fill fields.",
  },
  "to-images": {
    title: "Render pages as images",
    description:
      "Export every page as a PNG and download them together as a ZIP.",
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
    description:
      "Scale every page onto A4, US Letter, or keep its current size.",
    run: "Resize pages",
    tip: "Content is centred on the new page and never cropped.",
  },
  "page-count": {
    title: "Inspect the document",
    description:
      "Read the page count, file size and embedded document metadata.",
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
    title: "Merge documents",
    description:
      "Combine every PDF in the document list into one file, in order.",
    run: "Merge PDFs",
    tip: "Documents are merged in the order shown in the document list.",
  },
  "images-to-pdf": {
    title: "Build a PDF from images",
    description: "Add one or more images and combine them into a single PDF.",
    run: "Create PDF",
    tip: "Images are added in order, one per page.",
  },
  "text-to-pdf": {
    title: "Build a PDF from text",
    description:
      "Write or paste text, choose the type size, and create a paginated PDF.",
    run: "Create PDF",
    tip: "Long text flows across pages automatically.",
  },
  "from-base64": {
    title: "Decode a Base64 PDF",
    description:
      "Paste a Base64 data URI or raw string and turn it back into a PDF.",
    run: "Decode PDF",
    tip: "Both raw Base64 and data:application/pdf strings are accepted.",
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

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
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
  const [docs, setDocs] = useState<DocEntry[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [thumbnails, setThumbnails] = useState<Thumb[]>([]);
  const [pagesLoading, setPagesLoading] = useState(false);
  const [truncated, setTruncated] = useState(false);
  const [stageDragging, setStageDragging] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [order, setOrder] = useState<number[]>([]);
  const [values, setValues] = useState<Record<string, Values>>({});
  const [signature, setSignature] = useState<File | null>(null);
  const [createFiles, setCreateFiles] = useState<File[]>([]);
  const [textInput, setTextInput] = useState("");
  const [result, setResult] = useState<PdfOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [viewerWidth, setViewerWidth] = useState(720);
  const [renderScale, setRenderScale] = useState(1);
  const [pageBase, setPageBase] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [marker, setMarker] = useState<{ x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);
  const docsInputRef = useRef<HTMLInputElement>(null);

  const activeDoc = docs.find((item) => item.id === activeId) ?? null;
  const isCreator = CREATORS.has(action);
  const fields = pdfFields[action] ?? [];
  const activeValues: Values = {
    ...defaultValues(fields),
    ...(values[action] ?? {}),
  };
  const details = ACTION_DETAILS[action] ?? ACTION_DETAILS.reorder;
  const selectedPages = [...selected].sort((a, b) => a - b);
  const selectionRange = rangesFromPages(selectedPages);
  const thumbnailByPage = new Map(
    thumbnails.map((item) => [item.page, item.url]),
  );
  const supportsSignature = action === "sign";
  const showMarker = action === "text" || action === "sign";

  useEffect(() => {
    const element = viewerRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width) setViewerWidth(width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!activeDoc) {
      setPdfDoc(null);
      setPageCount(0);
      setThumbnails([]);
      setOrder([]);
      setSelected(new Set());
      return;
    }

    let cancelled = false;
    let loaded: PDFDocumentProxy | null = null;
    setPagesLoading(true);
    setPdfDoc(null);
    setPageCount(0);
    setPageNumber(1);
    setThumbnails([]);
    setTruncated(false);
    setOrder([]);
    setSelected(new Set());
    setResult(null);
    setMarker(null);

    const run = async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const doc = await pdfjs.getDocument({
          data: new Uint8Array(await activeDoc.file.arrayBuffer()),
        }).promise;
        if (cancelled) {
          void doc.cleanup();
          return;
        }
        loaded = doc;
        setPdfDoc(doc);
        setPageCount(doc.numPages);
        setOrder(Array.from({ length: doc.numPages }, (_, index) => index + 1));

        const limit = Math.min(doc.numPages, 40);
        const items: Thumb[] = [];
        for (let page = 1; page <= limit; page++) {
          if (cancelled) return;
          const pdfPage = await doc.getPage(page);
          const base = pdfPage.getViewport({ scale: 1 });
          const viewport = pdfPage.getViewport({ scale: 120 / base.width });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Canvas unavailable.");
          await pdfPage.render({ canvas, canvasContext: context, viewport })
            .promise;
          items.push({ page, url: canvas.toDataURL("image/jpeg", 0.7) });
          setThumbnails([...items]);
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
      if (loaded) void loaded.cleanup();
    };
  }, [activeDoc?.id]);

  useEffect(() => {
    if (!pdfDoc) return;
    let cancelled = false;
    const run = async () => {
      const page = await pdfDoc.getPage(pageNumber);
      const base = page.getViewport({ scale: 1 });
      const fit = Math.min(1.5, Math.max(0.2, (viewerWidth - 72) / base.width));
      const scale = Math.max(0.2, Math.min(3, fit * zoom));
      const viewport = page.getViewport({ scale });
      if (cancelled) return;
      setRenderScale(scale);
      setPageBase({ width: base.width, height: base.height });
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      canvas.style.width = `${Math.ceil(viewport.width)}px`;
      canvas.style.height = `${Math.ceil(viewport.height)}px`;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable.");
      await page.render({ canvas, canvasContext: context, viewport }).promise;
    };
    void run().catch((err) => {
      if (!cancelled) setError((err as Error).message);
    });
    return () => {
      cancelled = true;
    };
  }, [pdfDoc, pageNumber, zoom, viewerWidth]);

  function setValue(key: string, value: string | number | boolean) {
    setValues((current) => ({
      ...current,
      [action]: { ...(current[action] ?? {}), [key]: value },
    }));
  }

  function addDocs(list: FileList | File[] | null) {
    const files = Array.from(list ?? []).filter(
      (file) => file.type === "application/pdf" || /\.pdf$/i.test(file.name),
    );
    if (!files.length) {
      setError("Choose one or more PDF files.");
      return;
    }
    const entries = files.map((file) => ({ id: makeId(), file }));
    setDocs((current) => [...current, ...entries]);
    setActiveId((current) => current ?? entries[0].id);
    setError("");
    setResult(null);
  }

  function removeDoc(id: string) {
    setDocs((current) => {
      const next = current.filter((item) => item.id !== id);
      if (id === activeId) {
        setActiveId(next[0]?.id ?? null);
        setPdfDoc(null);
      }
      return next;
    });
    setResult(null);
  }

  function clearAll() {
    setDocs([]);
    setActiveId(null);
    setSignature(null);
    setCreateFiles([]);
    setTextInput("");
    setResult(null);
    setError("");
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

  function handleCanvasClick(event: React.MouseEvent<HTMLCanvasElement>) {
    if (!pageBase || !showMarker) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * pageBase.width;
    const top = ((event.clientY - rect.top) / rect.height) * pageBase.height;
    const y = pageBase.height - top;
    setMarker({ x, y });
    setValues((current) => ({
      ...current,
      [action]: {
        ...(current[action] ?? {}),
        x: Math.round(x),
        y: Math.round(y),
        page: pageNumber,
      },
    }));
  }

  async function run() {
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const options: Record<string, string | number | boolean | undefined> = {
        ...activeValues,
      };

      if (action === "reorder") options.order = order.join(",");
      if (SELECTION_ACTIONS.has(action) && selectedPages.length > 0) {
        if (action === "rotate") options.pages = selectionRange;
        else options.ranges = selectionRange;
      }

      let output: PdfOutput;
      if (action === "text-to-pdf" || action === "from-base64") {
        output = await processPdf(action, [], options, textInput);
      } else if (action === "images-to-pdf") {
        output = await processPdf(action, createFiles, options);
      } else if (action === "merge") {
        output = await processPdf(
          "merge",
          docs.map((item) => item.file),
          options,
        );
      } else if (action === "sign") {
        if (!activeDoc || !signature)
          throw new Error("Load a PDF and add a signature image.");
        output = await processPdf("sign", [activeDoc.file, signature], options);
      } else {
        if (!activeDoc) throw new Error("Load a PDF first.");
        output = await processPdf(action, [activeDoc.file], options);
      }
      setResult(output);
    } catch (err) {
      setResult(null);
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function useAsSource(blob: Blob, filename: string) {
    const file = new File([blob], filename, {
      type: "application/pdf",
      lastModified: Date.now(),
    });
    const entry = { id: makeId(), file };
    setDocs([entry]);
    setActiveId(entry.id);
    setResult(null);
  }

  const canRun = (() => {
    if (action === "text-to-pdf" || action === "from-base64")
      return Boolean(textInput.trim());
    if (action === "images-to-pdf") return createFiles.length > 0;
    if (action === "merge") return docs.length > 1;
    if (action === "sign") return Boolean(activeDoc && signature);
    return Boolean(activeDoc);
  })();

  const activeLabel = activeDoc
    ? pageCount
      ? `${pageCount} pages · ${formatBytes(activeDoc.file.size)}`
      : formatBytes(activeDoc.file.size)
    : undefined;

  const documentPicker = (
    <button
      type="button"
      onClick={() => docsInputRef.current?.click()}
      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1 text-[10px] text-muted transition hover:border-ink/30 hover:text-ink"
    >
      <Plus className="h-3 w-3" /> Add PDFs
    </button>
  );

  const viewer = !activeDoc ? (
    <StudioLanding
      eyebrow="PDF studio"
      title="Start with a document"
      description="One or more PDFs. Reorder, annotate, merge, split and convert — nothing leaves this tab."
      accept="PDFs"
      features={[
        {
          icon: ArrowUpDown,
          title: "Organize",
          copy: "Reorder, rotate, extract, delete, split or merge.",
        },
        {
          icon: Stamp,
          title: "Enhance",
          copy: "Add text, watermark, page numbers, forms or signatures.",
        },
        {
          icon: Images,
          title: "Convert",
          copy: "Images, text, compressed PDFs and Base64.",
        },
      ]}
      icon={FileText}
      iconBadge={Plus}
      chooseLabel="Add PDFs"
      onChoose={() => docsInputRef.current?.click()}
      onDrop={(files) => addDocs(files)}
      dragging={stageDragging}
      onDraggingChange={setStageDragging}
      secondary={documentPicker}
    />
  ) : (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="mono-label text-muted">PDF</span>
          <span className="font-mono text-[10px] text-muted">
            {pageNumber} / {pageCount || "…"}
          </span>
          {selectedPages.length > 0 && (
            <span className="rounded-full bg-lime px-2 py-0.5 font-mono text-[9px] text-ink">
              {selectedPages.length} selected
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPageNumber((current) => Math.max(1, current - 1))}
            disabled={pageNumber <= 1}
            className="rounded-md border border-line bg-card p-1 text-muted transition hover:text-ink disabled:opacity-30"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() =>
              setPageNumber((current) => Math.min(pageCount, current + 1))
            }
            disabled={pageNumber >= pageCount}
            className="rounded-md border border-line bg-card p-1 text-muted transition hover:text-ink disabled:opacity-30"
            aria-label="Next page"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => togglePage(pageNumber)}
            className={cn(
              "rounded-md border px-2 py-1 text-[10px] transition",
              selected.has(pageNumber)
                ? "border-ink bg-ink text-paper"
                : "border-line bg-card text-muted hover:text-ink",
            )}
          >
            Select page
          </button>
          <span className="mx-1 h-4 w-px bg-line" />
          <button
            type="button"
            onClick={() => setZoom((current) => Math.max(0.5, current - 0.25))}
            className="rounded-md border border-line bg-card p-1 text-muted transition hover:text-ink"
            aria-label="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="w-9 text-center font-mono text-[9px] text-muted">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((current) => Math.min(3, current + 0.25))}
            className="rounded-md border border-line bg-card p-1 text-muted transition hover:text-ink"
            aria-label="Zoom in"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="rounded-md border border-line bg-card p-1 text-muted transition hover:text-ink"
            aria-label="Fit page"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <div
        ref={viewerRef}
        className="relative min-h-0 flex-1 overflow-auto bg-paper-2/30 p-4"
      >
        <div className="relative mx-auto w-fit">
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            className={cn(
              "block max-w-none bg-white shadow-[0_12px_32px_-18px_rgba(28,24,19,0.4)]",
              showMarker ? "cursor-crosshair" : "cursor-default",
            )}
            aria-label={`Page ${pageNumber}`}
          />
          {showMarker && marker && pageBase && (
            <span
              className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand ring-2 ring-white"
              style={{
                left: marker.x * renderScale,
                top: (pageBase.height - marker.y) * renderScale,
              }}
            />
          )}
        </div>
        {pagesLoading && (
          <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            Rendering PDF…
          </p>
        )}
      </div>
      {truncated && (
        <p className="border-t border-line px-3 py-1.5 text-[10px] text-muted">
          Showing the first 40 page thumbnails. All {pageCount} pages remain
          available to actions and export.
        </p>
      )}
    </div>
  );

  const creatorStage =
    action === "images-to-pdf" ? (
      <div className="flex h-full min-h-[520px] flex-col justify-center rounded-2xl border border-dashed border-ink/20 bg-card p-5">
        <FileDrop
          files={createFiles}
          onFiles={setCreateFiles}
          accept="image/*"
          multiple
          label="Drop images to build a PDF"
          hint="PNG, JPEG or WebP · one image per page"
        />
      </div>
    ) : (
      <div className="flex h-full min-h-[520px] flex-col rounded-2xl border border-dashed border-ink/20 bg-card p-5">
        <label className="text-[11px] font-medium text-ink/75">
          {action === "from-base64" ? "Base64 PDF string" : "Text content"}
        </label>
        <textarea
          value={textInput}
          onChange={(event) => setTextInput(event.target.value)}
          rows={18}
          placeholder={
            action === "from-base64"
              ? "data:application/pdf;base64,JVBERi0xLjQ…"
              : "Paste or write the text you want to turn into a PDF…"
          }
          className="mt-2 min-h-0 w-full flex-1 resize-none rounded-none border border-ink/15 bg-card px-4 py-3 font-mono text-[12px] leading-relaxed outline-none focus:border-ink/40"
        />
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
          {selectedPages.length ? selectionRange : `all ${pageCount} pages`}
        </p>
        {selectedPages.length > 0 && (
          <p className="mt-1 text-[10px] leading-relaxed text-muted">
            Selection overrides the range field for rotate, extract, delete and
            split.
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
              setOrder(
                Array.from({ length: pageCount }, (_, index) => index + 1),
              )
            }
            className="rounded-full border border-line bg-card px-2.5 py-1 text-[10px] text-muted transition hover:border-ink/30 hover:text-ink"
          >
            Reset order
          </button>
        </div>
      </div>
    ) : null;

  const signaturePicker = supportsSignature ? (
    <div className="mt-3">
      <FileDrop
        files={signature ? [signature] : []}
        onFiles={(files) => setSignature(files[0] ?? null)}
        accept="image/*"
        compact
        label="Drop a signature image"
        hint="transparent PNG works best"
      />
      <p className="mt-2 text-[10px] leading-relaxed text-muted">
        After adding the image, click the page to place it.
      </p>
    </div>
  ) : null;

  const inspector = (
    <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      <StudioPanel
        eyebrow={
          ACTIONS.find((item) => item.id === action)?.group ?? "Organize"
        }
        title={details.title}
        description={details.description}
      >
        {activeDoc && (
          <>
            {selectionSummary}
            {reorderControls}
          </>
        )}

        {fields.length > 0 &&
          action !== "reorder" &&
          (activeDoc || isCreator) && (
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

        {signaturePicker}

        {showMarker && activeDoc && (
          <p className="mt-3 rounded-lg border border-line bg-paper/60 px-3 py-2 text-[10px] leading-relaxed text-muted">
            Click anywhere on the page to set the placement. Current position:{" "}
            {Math.round(Number(activeValues.x ?? 0))},{" "}
            {Math.round(Number(activeValues.y ?? 0))} pt.
          </p>
        )}

        {isCreator && (
          <p className="mt-3 text-[10px] leading-relaxed text-muted">
            Use the large editor in the middle to provide the content, then run
            the action.
          </p>
        )}

        <div className="mt-4">
          <RunButton
            onClick={() => void run()}
            loading={loading}
            disabled={!canRun}
          >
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

        {result && (
          <div className="mt-3">
            <StudioOutputCard
              output={result}
              onUseAsSource={(blob, filename) => useAsSource(blob, filename)}
            />
          </div>
        )}
      </StudioPanel>
    </div>
  );

  const overview = (
    <div className="space-y-3">
      <StudioPanel
        eyebrow="Documents"
        title={
          docs.length
            ? `${docs.length} PDF${docs.length === 1 ? "" : "s"}`
            : "No documents"
        }
        actions={documentPicker}
      >
        {docs.length ? (
          <ul className="space-y-1.5">
            {docs.map((doc) => (
              <li key={doc.id}>
                <div
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-2.5 py-2 text-[11px]",
                    doc.id === activeId
                      ? "border-ink/20 bg-paper-2/60 text-ink"
                      : "border-line bg-card text-muted",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setActiveId(doc.id)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0" />
                    <span className="min-w-0 flex-1 truncate">
                      {doc.file.name}
                    </span>
                    <span className="shrink-0 font-mono text-[9px] text-muted/60">
                      {formatBytes(doc.file.size)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeDoc(doc.id)}
                    className="rounded p-0.5 text-muted/60 hover:text-ink"
                    aria-label={`Remove ${doc.file.name}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[11px] leading-relaxed text-muted">
            Add one or more PDFs to start. Use the merge action to combine them.
          </p>
        )}
      </StudioPanel>

      {pageCount > 0 && (
        <StudioPanel
          eyebrow="Pages"
          title={`${pageCount} page${pageCount === 1 ? "" : "s"}`}
        >
          <div className="grid max-h-[360px] grid-cols-2 gap-2 overflow-y-auto pr-1">
            {thumbnails.map((thumb) => {
              const isSelected = selected.has(thumb.page);
              return (
                <div
                  key={thumb.page}
                  className={cn(
                    "relative overflow-hidden rounded-lg border bg-card",
                    thumb.page === pageNumber ? "border-ink/40" : "border-line",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setPageNumber(thumb.page)}
                    className="block w-full bg-white p-1"
                    aria-label={`Open page ${thumb.page}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumb.url}
                      alt={`Page ${thumb.page}`}
                      className="mx-auto max-h-[120px] w-auto max-w-full object-contain"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePage(thumb.page)}
                    aria-pressed={isSelected}
                    className={cn(
                      "absolute left-1 top-1 flex h-5 w-5 items-center justify-center rounded border text-[9px]",
                      isSelected
                        ? "border-ink bg-ink text-paper"
                        : "border-line bg-card/90 text-muted",
                    )}
                    aria-label={`Select page ${thumb.page}`}
                  >
                    {isSelected ? "✓" : ""}
                  </button>
                  <div className="flex items-center justify-between border-t border-line px-1.5 py-1">
                    <span className="font-mono text-[9px] text-muted">
                      {thumb.page}
                    </span>
                    {action === "reorder" && (
                      <span className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => movePage(thumb.page, -1)}
                          className="rounded p-0.5 text-muted hover:text-ink"
                          aria-label={`Move page ${thumb.page} earlier`}
                        >
                          <ChevronUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => movePage(thumb.page, 1)}
                          className="rounded p-0.5 text-muted hover:text-ink"
                          aria-label={`Move page ${thumb.page} later`}
                        >
                          <ChevronDown className="h-3 w-3" />
                        </button>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {truncated && (
            <p className="mt-2 text-[10px] text-muted">
              Showing the first 40 page thumbnails.
            </p>
          )}
        </StudioPanel>
      )}
    </div>
  );

  const stage = isCreator ? creatorStage : viewer;

  return (
    <>
      <input
        ref={docsInputRef}
        type="file"
        accept="application/pdf"
        multiple
        className="sr-only"
        onChange={(event) => {
          addDocs(event.target.files);
          event.target.value = "";
        }}
      />
      <VisualStudioWorkspace
        medium="pdf"
        busy={loading}
        exportConfig={{
          title: "Export PDF",
          description: "Download the current PDF result.",
          formats: [{ id: "pdf", label: "PDF", detail: "Current result" }],
          defaultFormat: "pdf",
        }}
        onExport={async (_selection: StudioExportSelection) => {
          if (!result?.blob) {
            throw new Error("Run a PDF action before exporting.");
          }
          downloadBlob(result.blob, result.filename ?? "document.pdf");
        }}
        label="PDF studio"
        actionLabel={ACTIONS.find((item) => item.id === action)?.label}
        hint="Open one or more PDFs, edit pages, merge documents — locally."
        variant={variant}
        asset={
          activeDoc
            ? { name: activeDoc.file.name, detail: activeLabel }
            : docs.length
              ? {
                  name: `${docs.length} PDFs loaded`,
                  detail: "Select a document",
                }
              : null
        }
        onClear={clearAll}
        actions={ACTIONS}
        active={action}
        onSelect={(id) => {
          setAction(id);
          setError("");
          setResult(null);
          setMarker(null);
        }}
        stage={stage}
        inspector={inspector}
        overview={overview}
      />
    </>
  );
}
