"use client";

import { useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Check,
  Code2,
  Combine,
  Copy,
  Download,
  FilePlus2,
  FileText,
  ImagePlus,
  Layers,
  List,
  ListOrdered,
  Minus,
  Plus,
  RotateCw,
  Scissors,
  Table2,
  Trash2,
  Upload,
} from "lucide-react";
import { StudioHint, StudioPanel } from "./studio-shell";
import { PdfSignaturePad } from "./pdf-signature-pad";
import { StudioColorPicker } from "./studio-color-picker";
import type { PdfDrawStyle } from "./pdf-canvas";
import { createStampDataUrl } from "@/lib/ops/pdf/studio-renderer";
import {
  PAGE_SIZE_POINTS,
  PRESET_STAMPS,
  type PdfAnnotation,
  type PdfCropBox,
  type PdfDocumentSettings,
  type PdfFontFamily,
  type PdfFormFieldInfo,
  type PdfPageItem,
  type PdfPageNumberFormat,
  type PdfPageNumberPosition,
  type PdfPageSizePreset,
  type PdfSourceDocument,
  type PdfToolId,
} from "@/lib/ops/pdf/studio-types";
import { cn, formatBytes } from "@/lib/utils";

const SWATCHES = [
  "#1c1813",
  "#dc2626",
  "#ea580c",
  "#ca8a04",
  "#16a34a",
  "#2563eb",
  "#7c3aed",
  "#ffffff",
];

const HIGHLIGHT_SWATCHES = [
  "#facc15",
  "#4ade80",
  "#38bdf8",
  "#f472b6",
  "#fb923c",
];

const TOOL_COPY: Record<
  PdfToolId,
  { group: string; title: string; description: string; tip: string }
> = {
  select: {
    group: "Annotate",
    title: "Select & arrange",
    description:
      "Click any annotation on the page to move, resize, edit or delete it.",
    tip: "Double-click any text annotation on the page to edit its text inline.",
  },
  "edit-text": {
    group: "Annotate",
    title: "Edit PDF text",
    description:
      "Click any highlighted text line — or drag a box over text on image/scanned pages to replace it in place.",
    tip: "Background and ink colours are sampled automatically. Clear a line to erase it completely.",
  },
  text: {
    group: "Annotate",
    title: "Add text",
    description:
      "Click anywhere on the page to place a text box, then type directly on the page.",
    tip: "Text is exported as crisp selectable PDF vector text.",
  },
  draw: {
    group: "Annotate",
    title: "Freehand ink",
    description: "Draw directly on the page with mouse, trackpad or stylus.",
    tip: "Use Undo (Ctrl/⌘+Z) anytime to step back.",
  },
  highlight: {
    group: "Annotate",
    title: "Highlight",
    description: "Drag across passages to add translucent marker highlights.",
    tip: "Highlights preserve full legibility of the text underneath.",
  },
  arrow: {
    group: "Annotate",
    title: "Arrow callout",
    description: "Drag from start to target to draw a directional arrow.",
    tip: "Switch to Select to reposition arrows after drawing.",
  },
  rect: {
    group: "Annotate",
    title: "Rectangle",
    description: "Drag on the page to frame a section or call out an area.",
    tip: "Set a fill colour to create callout boxes or badges.",
  },
  ellipse: {
    group: "Annotate",
    title: "Ellipse",
    description: "Drag to circle or highlight details on the page.",
    tip: "Works great with a red or brand stroke for review markups.",
  },
  stamp: {
    group: "Annotate",
    title: "Stamps & images",
    description:
      "Pick a preset stamp, make your own, or upload a logo, then click the page to place it.",
    tip: "After placing, drag the corner handle to resize cleanly.",
  },
  sign: {
    group: "Sign & Redact",
    title: "Sign document",
    description:
      "Draw, type or upload a signature, then click anywhere on the page to place it.",
    tip: "Signatures are embedded directly into the exported PDF.",
  },
  whiteout: {
    group: "Sign & Redact",
    title: "Whiteout",
    description:
      "Drag a clean white patch over typos or unwanted markings, then add text on top.",
    tip: "For sensitive data, use Redact instead — Whiteout only covers visually.",
  },
  redact: {
    group: "Sign & Redact",
    title: "Permanent redact",
    description:
      "Drag black redaction boxes over sensitive information.",
    tip: "Pages with redactions are automatically flattened on export so hidden text cannot be copied.",
  },
  organize: {
    group: "Pages",
    title: "Organize pages",
    description:
      "Reorder, rotate, duplicate, delete, insert blank pages or merge additional PDFs.",
    tip: "You can also reorder, rotate and delete directly from the bottom page strip.",
  },
  crop: {
    group: "Pages",
    title: "Crop pages",
    description:
      "Drag the crop frame on the canvas to trim margins on this page or every page.",
    tip: "Cropping adjusts the PDF crop box cleanly without re-encoding.",
  },
  resize: {
    group: "Pages",
    title: "Resize pages",
    description:
      "Scale every page onto a standard paper size without clipping content.",
    tip: "Content is centred automatically when resizing.",
  },
  watermark: {
    group: "Document",
    title: "Watermark",
    description:
      "Stamp diagonal text across every page with live preview on the canvas.",
    tip: "Keep opacity around 12–20% so the document stays readable.",
  },
  "page-numbers": {
    group: "Document",
    title: "Page numbers",
    description:
      "Automatically number every page with live preview on the canvas.",
    tip: "Set Start at to 2 if your cover page is separate.",
  },
  "header-footer": {
    group: "Document",
    title: "Header & footer",
    description:
      "Add running headers and footers across every page of the document.",
    tip: "Left, centre and right slots can be combined freely.",
  },
  metadata: {
    group: "Document",
    title: "Document metadata",
    description:
      "Edit the embedded PDF title, author, subject and search keywords.",
    tip: "Metadata appears in browser tabs, Finder, and search engines.",
  },
  forms: {
    group: "Document",
    title: "Form fields",
    description:
      "Inspect and fill interactive PDF form fields directly in the studio.",
    tip: "Enable Flatten forms to lock filled values permanently on export.",
  },
  split: {
    group: "Inspect & Create",
    title: "Split & extract",
    description:
      "Extract selected pages into a new PDF or split the document into a ZIP archive.",
    tip: "Select pages using the checkboxes in the bottom page strip.",
  },
  "to-text": {
    group: "Inspect & Create",
    title: "Extract text",
    description: "Pull selectable text from every page in the current order.",
    tip: "Scanned PDFs without an embedded text layer will return empty text.",
  },
  inspect: {
    group: "Inspect & Create",
    title: "Inspect & encode",
    description:
      "Review document dimensions, metadata, edit counts and export Base64.",
    tip: "Use the top-right Export PDF button for PDF, PNG, JPEG, or Split exports.",
  },
  create: {
    group: "Inspect & Create",
    title: "Create a PDF",
    description:
      "Build a new PDF from blank pages, images, plain text or Base64 and open it right here.",
    tip: "Newly created PDFs open directly on the studio canvas for further editing.",
  },
};

type Props = {
  tool: PdfToolId;
  hasDoc: boolean;
  pages: PdfPageItem[];
  activeIndex: number;
  selectedIds: Set<string>;
  sources: PdfSourceDocument[];
  settings: PdfDocumentSettings;
  style: PdfDrawStyle;
  selectedAnn: PdfAnnotation | null;
  activeStamp: { dataUrl: string; name: string; isSignature?: boolean } | null;
  forms: PdfFormFieldInfo[];
  docInfo: {
    creator: string;
    producer: string;
    totalBytes: number;
    pageSizes: Array<{ width: number; height: number }>;
  };
  extractedText: string;
  extractingText: boolean;
  busy: boolean;
  onStyleChange: (patch: Partial<PdfDrawStyle>) => void;
  onSettingsChange: (updater: (s: PdfDocumentSettings) => PdfDocumentSettings) => void;
  onUpdateSelectedAnn: (updater: (ann: PdfAnnotation) => PdfAnnotation) => void;
  onDeleteSelectedAnn: () => void;
  onClearPageAnnotations: (kind?: PdfAnnotation["kind"]) => void;
  onClearAllRedactions: () => void;
  onSelectStamp: (stamp: { dataUrl: string; name: string; isSignature?: boolean }) => void;
  onRotateSelected: () => void;
  onDuplicateCurrent: () => void;
  onDeleteSelected: () => void;
  onInsertBlank: () => void;
  onReverseOrder: () => void;
  onMergePdf: () => void;
  onUpdateCrop: (crop: PdfCropBox | undefined) => void;
  onApplyCropAll: () => void;
  onExtractSelected: () => void;
  onSplitRanges: (ranges: string) => void;
  onSplitAllZip: () => void;
  onExtractText: () => void;
  onCopyBase64: () => void;
  onCreateBlank: () => void;
  onCreateFromImages: (files: File[]) => void;
  onCreateFromText: (text: string, fontSize: number) => void;
  onCreateFromBase64: (b64: string) => void;
  detectedBlocksCount?: number;
  onFindReplacePage?: (find: string, replace: string) => number;
  onRevertTextEdit?: (id: string) => void;
  onSelectAnn?: (id: string) => void;
  onInsertBlock?: (kind: "heading" | "callout" | "bullets" | "table" | "divider") => void;
};

export function PdfInspector(props: Props) {
  const {
    tool,
    hasDoc,
    pages,
    activeIndex,
    selectedIds,
    sources,
    settings,
    style,
    selectedAnn,
    activeStamp,
    forms,
    docInfo,
    extractedText,
    extractingText,
    busy,
  } = props;

  const [customStamp, setCustomStamp] = useState("VERIFIED");
  const [customStampColor, setCustomStampColor] = useState("#15803d");
  const [splitRangeInput, setSplitRangeInput] = useState("1-2, 3-4");
  const [createTab, setCreateTab] = useState<"blank" | "images" | "text" | "base64">("blank");
  const [createText, setCreateText] = useState("");
  const [createFontSize, setCreateFontSize] = useState(12);
  const [createBase64, setCreateBase64] = useState("");
  const [findQuery, setFindQuery] = useState("");
  const [replaceQuery, setReplaceQuery] = useState("");
  const [copiedNotice, setCopiedNotice] = useState("");
  const stampUploadRef = useRef<HTMLInputElement>(null);
  const imagesUploadRef = useRef<HTMLInputElement>(null);

  const copy = TOOL_COPY[tool] ?? TOOL_COPY.select;
  const activePage = pages[activeIndex];
  const totalAnnotations = pages.reduce((acc, p) => acc + p.annotations.length, 0);
  const totalRedactions = pages.reduce(
    (acc, p) => acc + p.annotations.filter((a) => a.kind === "redact").length,
    0,
  );
  const pageRedactions =
    activePage?.annotations.filter((a) => a.kind === "redact").length ?? 0;

  function flashNotice(msg: string) {
    setCopiedNotice(msg);
    setTimeout(() => setCopiedNotice(""), 2200);
  }

  function handleStampImageUpload(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        props.onSelectStamp({ dataUrl: reader.result, name: file.name });
      }
    };
    reader.readAsDataURL(file);
  }

  const showCreatePanel = tool === "create" || !hasDoc;

  return (
    <StudioPanel
      eyebrow={showCreatePanel && !hasDoc ? "Get started" : copy.group}
      title={showCreatePanel && !hasDoc ? "Open or create a PDF" : copy.title}
      description={
        showCreatePanel && !hasDoc
          ? "Drop a PDF on the canvas, or build a fresh document from scratch right here."
          : copy.description
      }
    >
      {/* CREATE PANEL (available anytime or when empty) */}
      {showCreatePanel && (
        <div className="space-y-3">
          <div className="grid grid-cols-4 gap-1 rounded-lg border border-line bg-paper p-1">
            {(
              [
                { id: "blank", label: "Blank" },
                { id: "images", label: "Images" },
                { id: "text", label: "Text" },
                { id: "base64", label: "Base64" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCreateTab(tab.id)}
                className={cn(
                  "rounded-md py-1.5 text-[10px] font-medium transition",
                  createTab === tab.id
                    ? "bg-ink text-paper"
                    : "text-muted hover:text-ink",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {createTab === "blank" && (
            <button
              type="button"
              disabled={busy}
              onClick={props.onCreateBlank}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-ink px-3 py-2.5 text-xs font-medium text-paper hover:bg-ink-soft"
            >
              <FilePlus2 className="h-3.5 w-3.5 text-lime" /> Create blank A4 PDF
            </button>
          )}

          {createTab === "images" && (
            <div>
              <input
                ref={imagesUploadRef}
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={(e) => {
                  const list = Array.from(e.target.files ?? []);
                  if (list.length) props.onCreateFromImages(list);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => imagesUploadRef.current?.click()}
                className="flex w-full flex-col items-center gap-1.5 rounded-xl border border-dashed border-line bg-paper/60 px-4 py-6 text-center text-[11px] text-muted hover:border-ink/40 hover:text-ink"
              >
                <ImagePlus className="h-4 w-4" />
                <span>Select JPG, PNG or WebP images</span>
                <span className="text-[10px] text-muted/70">
                  Combines into a multi-page PDF
                </span>
              </button>
            </div>
          )}

          {createTab === "text" && (
            <div className="space-y-2">
              <textarea
                rows={6}
                value={createText}
                onChange={(e) => setCreateText(e.target.value)}
                placeholder="Write or paste text to paginate into a PDF…"
                className="w-full rounded-lg border border-line bg-paper p-2.5 text-xs text-ink outline-none focus:border-ink/40"
              />
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-muted">Font size</span>
                <input
                  type="number"
                  min={8}
                  max={28}
                  value={createFontSize}
                  onChange={(e) => setCreateFontSize(Number(e.target.value) || 12)}
                  className="w-16 rounded-md border border-line bg-paper px-2 py-1 text-right font-mono text-xs"
                />
              </div>
              <button
                type="button"
                disabled={busy || !createText.trim()}
                onClick={() => props.onCreateFromText(createText, createFontSize)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-ink px-3 py-2 text-xs font-medium text-paper hover:bg-ink-soft"
              >
                <FileText className="h-3.5 w-3.5 text-lime" /> Build PDF from text
              </button>
            </div>
          )}

          {createTab === "base64" && (
            <div className="space-y-2">
              <textarea
                rows={5}
                value={createBase64}
                onChange={(e) => setCreateBase64(e.target.value)}
                placeholder="data:application/pdf;base64,JVBERi0xLjQ…"
                className="w-full rounded-lg border border-line bg-paper p-2.5 font-mono text-[11px] text-ink outline-none focus:border-ink/40"
              />
              <button
                type="button"
                disabled={busy || !createBase64.trim()}
                onClick={() => props.onCreateFromBase64(createBase64)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-ink px-3 py-2 text-xs font-medium text-paper hover:bg-ink-soft"
              >
                <Code2 className="h-3.5 w-3.5 text-lime" /> Decode & open PDF
              </button>
            </div>
          )}
        </div>
      )}

      {/* DIRECT EDIT PDF TEXT */}
      {hasDoc && tool === "edit-text" && activePage && (
        <div className="space-y-3">
          <div className="rounded-xl border border-line bg-paper/60 p-3">
            <div className="flex items-end gap-1.5">
              <span className="serif text-3xl leading-none">
                {props.detectedBlocksCount ?? 0}
              </span>
              <span className="pb-0.5 font-mono text-[10px] text-muted">
                editable lines on page {activeIndex + 1}
              </span>
            </div>
            {(props.detectedBlocksCount ?? 0) === 0 && (
              <p className="mt-1.5 text-[10px] leading-relaxed text-muted">
                This page is image-based (no embedded text layer).{" "}
                <strong className="font-medium text-ink">
                  Drag a box over any text
                </strong>{" "}
                on the page to auto-match its background and replace it in place.
              </p>
            )}
          </div>

          {/* Find & Replace on current page */}
          {props.onFindReplacePage && (props.detectedBlocksCount ?? 0) > 0 && (
            <div className="space-y-2 rounded-xl border border-line bg-paper/50 p-2.5">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                Find &amp; replace on page
              </p>
              <input
                type="text"
                value={findQuery}
                onChange={(e) => setFindQuery(e.target.value)}
                placeholder="Find text…"
                className="w-full rounded-lg border border-line bg-card px-2.5 py-1.5 text-xs outline-none focus:border-ink/40"
              />
              <input
                type="text"
                value={replaceQuery}
                onChange={(e) => setReplaceQuery(e.target.value)}
                placeholder="Replace with…"
                className="w-full rounded-lg border border-line bg-card px-2.5 py-1.5 text-xs outline-none focus:border-ink/40"
              />
              <button
                type="button"
                disabled={!findQuery.trim()}
                onClick={() => {
                  const count = props.onFindReplacePage?.(
                    findQuery,
                    replaceQuery,
                  );
                  flashNotice(
                    count
                      ? `Replaced in ${count} line${count === 1 ? "" : "s"}.`
                      : "No matches found on this page.",
                  );
                }}
                className="w-full rounded-lg bg-ink py-1.5 text-[11px] font-medium text-paper hover:bg-ink-soft"
              >
                Replace on page
              </button>
            </div>
          )}

          {/* Selected text-edit fine tuning */}
          {selectedAnn?.kind === "text-edit" && (
            <div className="space-y-2.5 rounded-xl border border-brand/40 bg-brand-soft/30 p-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-brand">
                  Editing line
                </span>
                <button
                  type="button"
                  onClick={() => props.onRevertTextEdit?.(selectedAnn.id)}
                  className="rounded-md px-1.5 py-0.5 text-[10px] text-coral hover:bg-coral/10"
                >
                  Restore original
                </button>
              </div>
              <textarea
                rows={2}
                value={selectedAnn.text}
                onChange={(e) =>
                  props.onUpdateSelectedAnn((ann) =>
                    ann.kind === "text-edit"
                      ? { ...ann, text: e.target.value }
                      : ann,
                  )
                }
                placeholder="Leave blank to erase original text"
                className="w-full rounded-lg border border-line bg-card p-2 text-xs text-ink outline-none focus:border-ink/40"
              />
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="text-muted">Size</span>
                <input
                  type="range"
                  min={6}
                  max={64}
                  step={0.5}
                  value={selectedAnn.fontSize}
                  onChange={(e) =>
                    props.onUpdateSelectedAnn((ann) =>
                      ann.kind === "text-edit"
                        ? { ...ann, fontSize: Number(e.target.value) }
                        : ann,
                    )
                  }
                  className="flex-1 accent-brand"
                />
                <span className="w-10 text-right font-mono text-[10px]">
                  {selectedAnn.fontSize}pt
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {(["helvetica", "times", "courier"] as PdfFontFamily[]).map(
                  (fam) => (
                    <button
                      key={fam}
                      type="button"
                      onClick={() =>
                        props.onUpdateSelectedAnn((ann) =>
                          ann.kind === "text-edit"
                            ? { ...ann, fontFamily: fam }
                            : ann,
                        )
                      }
                      className={cn(
                        "rounded-lg border py-1 text-[10px] capitalize",
                        selectedAnn.fontFamily === fam
                          ? "border-ink bg-ink text-paper"
                          : "border-line bg-card text-muted hover:text-ink",
                      )}
                    >
                      {fam}
                    </button>
                  ),
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    props.onUpdateSelectedAnn((ann) =>
                      ann.kind === "text-edit" ? { ...ann, bold: !ann.bold } : ann,
                    )
                  }
                  className={cn(
                    "flex-1 rounded-lg border py-1 text-xs font-bold",
                    selectedAnn.bold
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-card text-muted",
                  )}
                >
                  B
                </button>
                <button
                  type="button"
                  onClick={() =>
                    props.onUpdateSelectedAnn((ann) =>
                      ann.kind === "text-edit"
                        ? { ...ann, italic: !ann.italic }
                        : ann,
                    )
                  }
                  className={cn(
                    "flex-1 rounded-lg border py-1 text-xs italic",
                    selectedAnn.italic
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-card text-muted",
                  )}
                >
                  I
                </button>
                <div className="flex items-center gap-1 rounded-lg border border-line bg-card px-1.5 py-0.5 text-[10px] text-muted">
                  <span>Text</span>
                  <StudioColorPicker
                    label="Text colour"
                    value={selectedAnn.color}
                    onChange={(hex) =>
                      props.onUpdateSelectedAnn((ann) =>
                        ann.kind === "text-edit" ? { ...ann, color: hex } : ann,
                      )
                    }
                  />
                </div>
                <div className="flex items-center gap-1 rounded-lg border border-line bg-card px-1.5 py-0.5 text-[10px] text-muted">
                  <span>Bg</span>
                  <StudioColorPicker
                    label="Background colour"
                    value={selectedAnn.bgColor}
                    onChange={(hex) =>
                      props.onUpdateSelectedAnn((ann) =>
                        ann.kind === "text-edit" ? { ...ann, bgColor: hex } : ann,
                      )
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {/* List of text edits on this page */}
          {(() => {
            const edits = activePage.annotations.filter(
              (a) => a.kind === "text-edit",
            );
            if (!edits.length) return null;
            return (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                    Page edits ({edits.length})
                  </p>
                  <button
                    type="button"
                    onClick={() => props.onClearPageAnnotations("text-edit")}
                    className="text-[10px] text-coral hover:underline"
                  >
                    Revert all
                  </button>
                </div>
                <ul className="max-h-[180px] space-y-1 overflow-y-auto pr-0.5">
                  {edits.map((ed) => (
                    <li
                      key={ed.id}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-lg border px-2 py-1.5 text-[10px]",
                        selectedAnn?.id === ed.id
                          ? "border-brand bg-brand-soft/40"
                          : "border-line bg-paper/40",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => props.onSelectAnn?.(ed.id)}
                        className="min-w-0 flex-1 truncate text-left text-ink"
                      >
                        {ed.text || (
                          <span className="italic text-muted">(erased)</span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => props.onRevertTextEdit?.(ed.id)}
                        className="shrink-0 text-muted hover:text-coral"
                        aria-label="Restore original text"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })()}
        </div>
      )}

      {/* ANNOTATE / DRAW STYLE CONTROLS */}
      {hasDoc &&
        (tool === "select" ||
          tool === "text" ||
          tool === "draw" ||
          tool === "highlight" ||
          tool === "arrow" ||
          tool === "rect" ||
          tool === "ellipse") && (
          <div className="space-y-4">
            {selectedAnn && (
              <div className="space-y-2.5 rounded-xl border border-brand/40 bg-brand-soft/30 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-brand">
                    Selected {selectedAnn.kind}
                  </span>
                  <button
                    type="button"
                    onClick={props.onDeleteSelectedAnn}
                    className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] text-coral hover:bg-coral/10"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>

                {selectedAnn.kind === "text" && (
                  <>
                    <textarea
                      rows={3}
                      value={selectedAnn.text}
                      onChange={(e) =>
                        props.onUpdateSelectedAnn((ann) =>
                          ann.kind === "text"
                            ? { ...ann, text: e.target.value }
                            : ann,
                        )
                      }
                      className="w-full rounded-lg border border-line bg-card p-2 text-xs text-ink outline-none focus:border-ink/40"
                    />
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-muted">Size</span>
                      <input
                        type="range"
                        min={8}
                        max={72}
                        value={selectedAnn.fontSize}
                        onChange={(e) =>
                          props.onUpdateSelectedAnn((ann) =>
                            ann.kind === "text"
                              ? { ...ann, fontSize: Number(e.target.value) }
                              : ann,
                          )
                        }
                        className="flex-1 accent-brand"
                      />
                      <span className="w-9 text-right font-mono text-[10px]">
                        {selectedAnn.fontSize}pt
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {(["helvetica", "times", "courier"] as PdfFontFamily[]).map(
                        (fam) => (
                          <button
                            key={fam}
                            type="button"
                            onClick={() =>
                              props.onUpdateSelectedAnn((ann) =>
                                ann.kind === "text"
                                  ? { ...ann, fontFamily: fam }
                                  : ann,
                              )
                            }
                            className={cn(
                              "rounded-lg border py-1 text-[10px] capitalize",
                              selectedAnn.fontFamily === fam
                                ? "border-ink bg-ink text-paper"
                                : "border-line bg-card text-muted hover:text-ink",
                            )}
                          >
                            {fam}
                          </button>
                        ),
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          props.onUpdateSelectedAnn((ann) =>
                            ann.kind === "text" ? { ...ann, bold: !ann.bold } : ann,
                          )
                        }
                        className={cn(
                          "flex-1 rounded-lg border py-1 text-xs font-bold",
                          selectedAnn.bold
                            ? "border-ink bg-ink text-paper"
                            : "border-line bg-card text-muted",
                        )}
                      >
                        B
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          props.onUpdateSelectedAnn((ann) =>
                            ann.kind === "text"
                              ? { ...ann, italic: !ann.italic }
                              : ann,
                          )
                        }
                        className={cn(
                          "flex-1 rounded-lg border py-1 text-xs italic",
                          selectedAnn.italic
                            ? "border-ink bg-ink text-paper"
                            : "border-line bg-card text-muted",
                        )}
                      >
                        I
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          props.onUpdateSelectedAnn((ann) =>
                            ann.kind === "text"
                              ? { ...ann, underline: !ann.underline }
                              : ann,
                          )
                        }
                        className={cn(
                          "flex-1 rounded-lg border py-1 text-xs underline",
                          selectedAnn.underline
                            ? "border-ink bg-ink text-paper"
                            : "border-line bg-card text-muted",
                        )}
                      >
                        U
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      {(
                        [
                          ["left", AlignLeft],
                          ["center", AlignCenter],
                          ["right", AlignRight],
                        ] as const
                      ).map(([al, Icon]) => (
                        <button
                          key={al}
                          type="button"
                          onClick={() =>
                            props.onUpdateSelectedAnn((ann) =>
                              ann.kind === "text" ? { ...ann, align: al } : ann,
                            )
                          }
                          aria-label={`Align ${al}`}
                          className={cn(
                            "flex flex-1 items-center justify-center rounded-lg border py-1.5",
                            (selectedAnn.align ?? "left") === al
                              ? "border-ink bg-ink text-paper"
                              : "border-line bg-card text-muted hover:text-ink",
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          props.onUpdateSelectedAnn((ann) =>
                            ann.kind === "text"
                              ? {
                                  ...ann,
                                  listStyle:
                                    ann.listStyle === "bullet" ? "none" : "bullet",
                                }
                              : ann,
                          )
                        }
                        aria-label="Bullet list"
                        className={cn(
                          "flex flex-1 items-center justify-center rounded-lg border py-1.5",
                          selectedAnn.listStyle === "bullet"
                            ? "border-ink bg-ink text-paper"
                            : "border-line bg-card text-muted hover:text-ink",
                        )}
                      >
                        <List className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          props.onUpdateSelectedAnn((ann) =>
                            ann.kind === "text"
                              ? {
                                  ...ann,
                                  listStyle:
                                    ann.listStyle === "numbered"
                                      ? "none"
                                      : "numbered",
                                }
                              : ann,
                          )
                        }
                        aria-label="Numbered list"
                        className={cn(
                          "flex flex-1 items-center justify-center rounded-lg border py-1.5",
                          selectedAnn.listStyle === "numbered"
                            ? "border-ink bg-ink text-paper"
                            : "border-line bg-card text-muted hover:text-ink",
                        )}
                      >
                        <ListOrdered className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="text-muted">Spacing</span>
                      <div className="flex gap-1">
                        {[1.15, 1.35, 1.6, 2].map((lh) => (
                          <button
                            key={lh}
                            type="button"
                            onClick={() =>
                              props.onUpdateSelectedAnn((ann) =>
                                ann.kind === "text"
                                  ? { ...ann, lineHeight: lh }
                                  : ann,
                              )
                            }
                            className={cn(
                              "rounded border px-1.5 py-0.5 font-mono",
                              (selectedAnn.lineHeight ?? 1.35) === lh
                                ? "border-ink bg-ink text-paper"
                                : "border-line bg-card text-muted",
                            )}
                          >
                            {lh}×
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="text-muted">Callout box</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            props.onUpdateSelectedAnn((ann) =>
                              ann.kind === "text"
                                ? ann.bgColor && ann.bgColor !== "transparent"
                                  ? {
                                      ...ann,
                                      bgColor: "transparent",
                                      borderColor: "transparent",
                                    }
                                  : {
                                      ...ann,
                                      bgColor: "#f8f4ec",
                                      borderColor: "#d6cfc2",
                                    }
                                : ann,
                            )
                          }
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 text-[10px]",
                            selectedAnn.bgColor &&
                              selectedAnn.bgColor !== "transparent"
                              ? "border-ink bg-ink text-paper"
                              : "border-line bg-card text-muted",
                          )}
                        >
                          {selectedAnn.bgColor &&
                          selectedAnn.bgColor !== "transparent"
                            ? "On"
                            : "Off"}
                        </button>
                        {selectedAnn.bgColor &&
                          selectedAnn.bgColor !== "transparent" && (
                            <StudioColorPicker
                              label="Callout fill colour"
                              value={selectedAnn.bgColor}
                              onChange={(hex) =>
                                props.onUpdateSelectedAnn((ann) =>
                                  ann.kind === "text"
                                    ? { ...ann, bgColor: hex }
                                    : ann,
                                )
                              }
                            />
                          )}
                      </div>
                    </div>
                  </>
                )}

                {selectedAnn.kind === "table" && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-[10px]">
                      <label className="flex items-center gap-1.5 text-muted">
                        <input
                          type="checkbox"
                          checked={selectedAnn.headerRow}
                          onChange={(e) =>
                            props.onUpdateSelectedAnn((ann) =>
                              ann.kind === "table"
                                ? { ...ann, headerRow: e.target.checked }
                                : ann,
                            )
                          }
                          className="accent-brand"
                        />
                        Header row
                      </label>
                      <StudioColorPicker
                        label="Header colour"
                        value={selectedAnn.headerBg}
                        onChange={(hex) =>
                          props.onUpdateSelectedAnn((ann) =>
                            ann.kind === "table"
                              ? { ...ann, headerBg: hex }
                              : ann,
                          )
                        }
                      />
                    </div>

                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          props.onUpdateSelectedAnn((ann) => {
                            if (ann.kind !== "table") return ann;
                            const cols = ann.rows[0]?.length || 3;
                            return {
                              ...ann,
                              rows: [...ann.rows, Array(cols).fill("")],
                            };
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-[10px] hover:bg-paper-2"
                      >
                        <Plus className="h-3 w-3" /> Row
                      </button>
                      <button
                        type="button"
                        disabled={selectedAnn.rows.length <= 1}
                        onClick={() =>
                          props.onUpdateSelectedAnn((ann) =>
                            ann.kind === "table" && ann.rows.length > 1
                              ? { ...ann, rows: ann.rows.slice(0, -1) }
                              : ann,
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-[10px] text-muted hover:text-ink"
                      >
                        <Minus className="h-3 w-3" /> Row
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          props.onUpdateSelectedAnn((ann) =>
                            ann.kind === "table"
                              ? {
                                  ...ann,
                                  rows: ann.rows.map((r, ri) => [
                                    ...r,
                                    ri === 0 ? `Col ${r.length + 1}` : "",
                                  ]),
                                }
                              : ann,
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-[10px] hover:bg-paper-2"
                      >
                        <Plus className="h-3 w-3" /> Col
                      </button>
                      <button
                        type="button"
                        disabled={(selectedAnn.rows[0]?.length ?? 1) <= 1}
                        onClick={() =>
                          props.onUpdateSelectedAnn((ann) =>
                            ann.kind === "table" && (ann.rows[0]?.length ?? 1) > 1
                              ? {
                                  ...ann,
                                  rows: ann.rows.map((r) => r.slice(0, -1)),
                                }
                              : ann,
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-[10px] text-muted hover:text-ink"
                      >
                        <Minus className="h-3 w-3" /> Col
                      </button>
                    </div>

                    <div className="max-h-[200px] space-y-1 overflow-auto">
                      {selectedAnn.rows.map((row, rIdx) => (
                        <div key={rIdx} className="flex gap-1">
                          {row.map((cell, cIdx) => (
                            <input
                              key={cIdx}
                              type="text"
                              value={cell}
                              onChange={(e) =>
                                props.onUpdateSelectedAnn((ann) => {
                                  if (ann.kind !== "table") return ann;
                                  const nextRows = ann.rows.map((r, ri) =>
                                    ri === rIdx
                                      ? r.map((v, ci) =>
                                          ci === cIdx ? e.target.value : v,
                                        )
                                      : r,
                                  );
                                  return { ...ann, rows: nextRows };
                                })
                              }
                              className={cn(
                                "min-w-0 flex-1 rounded border border-line bg-card px-1.5 py-1 text-[10px] outline-none focus:border-brand",
                                selectedAnn.headerRow && rIdx === 0 && "font-semibold",
                              )}
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {"color" in selectedAnn && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(selectedAnn.kind === "highlight"
                      ? HIGHLIGHT_SWATCHES
                      : SWATCHES
                    ).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() =>
                          props.onUpdateSelectedAnn((ann) =>
                            "color" in ann ? { ...ann, color: c } : ann,
                          )
                        }
                        className={cn(
                          "h-5 w-5 rounded-full border",
                          selectedAnn.color === c
                            ? "scale-110 border-ink ring-2 ring-brand/40"
                            : "border-line",
                        )}
                        style={{ backgroundColor: c }}
                        aria-label={`Color ${c}`}
                      />
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-muted">Opacity</span>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={selectedAnn.opacity}
                    onChange={(e) =>
                      props.onUpdateSelectedAnn((ann) => ({
                        ...ann,
                        opacity: Number(e.target.value),
                      }))
                    }
                    className="flex-1 accent-brand"
                  />
                  <span className="w-9 text-right font-mono text-[10px]">
                    {Math.round(selectedAnn.opacity * 100)}%
                  </span>
                </div>
              </div>
            )}

            {tool !== "select" && (
              <div className="space-y-3">
                <div>
                  <p className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                    Colour
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(tool === "highlight" ? HIGHLIGHT_SWATCHES : SWATCHES).map(
                      (c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => props.onStyleChange({ color: c })}
                          className={cn(
                            "h-6 w-6 rounded-full border transition",
                            style.color === c
                              ? "scale-110 border-ink ring-2 ring-brand/40"
                              : "border-line",
                          )}
                          style={{ backgroundColor: c }}
                          aria-label={`Set colour ${c}`}
                        />
                      ),
                    )}
                    <StudioColorPicker
                      label="Custom colour"
                      value={style.color}
                      onChange={(hex) => props.onStyleChange({ color: hex })}
                    />
                  </div>
                </div>

                {tool === "text" && (
                  <>
                    {props.onInsertBlock && (
                      <div>
                        <p className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                          Insert block
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => props.onInsertBlock?.("heading")}
                            className="rounded-lg border border-line bg-card px-2 py-1.5 text-left text-[10px] font-semibold text-ink hover:border-ink/40"
                          >
                            Heading
                          </button>
                          <button
                            type="button"
                            onClick={() => props.onInsertBlock?.("bullets")}
                            className="flex items-center gap-1 rounded-lg border border-line bg-card px-2 py-1.5 text-[10px] text-ink hover:border-ink/40"
                          >
                            <List className="h-3 w-3 text-muted" /> Bullet list
                          </button>
                          <button
                            type="button"
                            onClick={() => props.onInsertBlock?.("callout")}
                            className="rounded-lg border border-line bg-paper px-2 py-1.5 text-left text-[10px] text-ink hover:border-ink/40"
                          >
                            Callout box
                          </button>
                          <button
                            type="button"
                            onClick={() => props.onInsertBlock?.("table")}
                            className="flex items-center gap-1 rounded-lg border border-line bg-card px-2 py-1.5 text-[10px] text-ink hover:border-ink/40"
                          >
                            <Table2 className="h-3 w-3 text-muted" /> Table 3×3
                          </button>
                          <button
                            type="button"
                            onClick={() => props.onInsertBlock?.("divider")}
                            className="col-span-2 flex items-center justify-center gap-1 rounded-lg border border-line bg-card px-2 py-1.5 text-[10px] text-muted hover:border-ink/40 hover:text-ink"
                          >
                            <Minus className="h-3 w-3" /> Horizontal divider
                          </button>
                        </div>
                      </div>
                    )}
                    <div>
                      <p className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                        Quick style
                      </p>
                      <div className="grid grid-cols-3 gap-1">
                        {[
                          { label: "Heading", size: 28, bold: true },
                          { label: "Subhead", size: 20, bold: true },
                          { label: "Body", size: 14, bold: false },
                        ].map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() =>
                              props.onStyleChange({
                                fontSize: preset.size,
                                bold: preset.bold,
                              })
                            }
                            className={cn(
                              "rounded-lg border py-1.5 text-[10px] transition",
                              style.fontSize === preset.size &&
                                style.bold === preset.bold
                                ? "border-ink bg-ink text-paper"
                                : "border-line bg-card text-muted hover:text-ink",
                            )}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-muted">Font size</span>
                      <input
                        type="range"
                        min={8}
                        max={64}
                        value={style.fontSize}
                        onChange={(e) =>
                          props.onStyleChange({ fontSize: Number(e.target.value) })
                        }
                        className="flex-1 accent-brand"
                      />
                      <span className="w-9 text-right font-mono text-[10px]">
                        {style.fontSize}pt
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {(["helvetica", "times", "courier"] as PdfFontFamily[]).map(
                        (fam) => (
                          <button
                            key={fam}
                            type="button"
                            onClick={() => props.onStyleChange({ fontFamily: fam })}
                            className={cn(
                              "rounded-lg border py-1.5 text-[10px] capitalize",
                              style.fontFamily === fam
                                ? "border-ink bg-ink text-paper"
                                : "border-line bg-card text-muted hover:text-ink",
                            )}
                          >
                            {fam}
                          </button>
                        ),
                      )}
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => props.onStyleChange({ bold: !style.bold })}
                        className={cn(
                          "flex-1 rounded-lg border py-1.5 text-xs font-bold",
                          style.bold
                            ? "border-ink bg-ink text-paper"
                            : "border-line bg-card text-muted",
                        )}
                      >
                        B
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          props.onStyleChange({ italic: !style.italic })
                        }
                        className={cn(
                          "flex-1 rounded-lg border py-1.5 text-xs italic",
                          style.italic
                            ? "border-ink bg-ink text-paper"
                            : "border-line bg-card text-muted",
                        )}
                      >
                        I
                      </button>
                    </div>
                  </>
                )}

                {(tool === "draw" ||
                  tool === "arrow" ||
                  tool === "rect" ||
                  tool === "ellipse") && (
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-muted">Stroke</span>
                    <input
                      type="range"
                      min={1}
                      max={14}
                      value={style.strokeWidth}
                      onChange={(e) =>
                        props.onStyleChange({ strokeWidth: Number(e.target.value) })
                      }
                      className="flex-1 accent-brand"
                    />
                    <span className="w-8 text-right font-mono text-[10px]">
                      {style.strokeWidth}px
                    </span>
                  </div>
                )}

                {(tool === "rect" || tool === "ellipse") && (
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-muted">Fill shape</span>
                    <button
                      type="button"
                      onClick={() =>
                        props.onStyleChange({
                          fillColor:
                            style.fillColor === "transparent"
                              ? "#fef08a"
                              : "transparent",
                        })
                      }
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-[10px]",
                        style.fillColor !== "transparent"
                          ? "border-ink bg-ink text-paper"
                          : "border-line bg-card text-muted",
                      )}
                    >
                      {style.fillColor !== "transparent" ? "Filled" : "None"}
                    </button>
                  </div>
                )}
              </div>
            )}

            {activePage && activePage.annotations.length > 0 && (
              <button
                type="button"
                onClick={() => props.onClearPageAnnotations()}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-card py-2 text-[11px] text-muted hover:border-coral/40 hover:text-coral"
              >
                <Trash2 className="h-3 w-3" /> Clear {activePage.annotations.length}{" "}
                mark{activePage.annotations.length === 1 ? "" : "s"} on page{" "}
                {activeIndex + 1}
              </button>
            )}
          </div>
        )}

      {/* STAMPS & IMAGES */}
      {hasDoc && tool === "stamp" && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1.5">
            {PRESET_STAMPS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  props.onSelectStamp({
                    dataUrl: createStampDataUrl(preset.label, preset.color),
                    name: preset.label,
                  })
                }
                className="rounded-lg border px-2 py-2 font-mono text-[10px] font-bold tracking-wider transition hover:bg-paper-2"
                style={{ borderColor: preset.color, color: preset.color }}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="space-y-2 rounded-xl border border-line bg-paper/50 p-2.5">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
              Custom stamp
            </p>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={customStamp}
                onChange={(e) => setCustomStamp(e.target.value)}
                className="min-w-0 flex-1 rounded-lg border border-line bg-card px-2 py-1 text-xs"
              />
              <StudioColorPicker
                label="Custom stamp colour"
                value={customStampColor}
                onChange={setCustomStampColor}
              />
            </div>
            <button
              type="button"
              disabled={!customStamp.trim()}
              onClick={() =>
                props.onSelectStamp({
                  dataUrl: createStampDataUrl(customStamp, customStampColor),
                  name: customStamp,
                })
              }
              className="w-full rounded-lg bg-ink py-1.5 text-[11px] font-medium text-paper hover:bg-ink-soft"
            >
              Prepare custom stamp
            </button>
          </div>

          <div>
            <input
              ref={stampUploadRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                handleStampImageUpload(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => stampUploadRef.current?.click()}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-line bg-paper/60 py-2.5 text-[11px] text-muted hover:border-ink/40 hover:text-ink"
            >
              <Upload className="h-3.5 w-3.5" /> Upload image or logo
            </button>
          </div>

          {activeStamp && !activeStamp.isSignature && (
            <div className="rounded-xl border border-brand/40 bg-brand-soft/40 p-2.5">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-brand">
                Ready — click page to place
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeStamp.dataUrl}
                alt={activeStamp.name}
                className="mt-1.5 max-h-14 w-auto max-w-full rounded bg-white p-1 object-contain"
              />
            </div>
          )}
        </div>
      )}

      {/* SIGNATURE */}
      {hasDoc && tool === "sign" && (
        <PdfSignaturePad
          activeSignature={activeStamp?.isSignature ? activeStamp.dataUrl : null}
          onSelectSignature={(dataUrl, name) =>
            props.onSelectStamp({ dataUrl, name, isSignature: true })
          }
        />
      )}

      {/* WHITEOUT & REDACT */}
      {hasDoc && (tool === "whiteout" || tool === "redact") && (
        <div className="space-y-3">
          <div className="rounded-xl border border-line bg-paper/60 p-3">
            <div className="flex items-end gap-1.5">
              <span className="serif text-4xl leading-none">
                {tool === "redact" ? totalRedactions : activePage?.annotations.filter((a) => a.kind === "whiteout").length ?? 0}
              </span>
              <span className="pb-1 font-mono text-[10px] text-muted">
                {tool === "redact" ? "redactions in doc" : "whiteout boxes on page"}
              </span>
            </div>
            {tool === "redact" && (
              <p className="mt-1 font-mono text-[10px] text-muted">
                {pageRedactions} on page {activeIndex + 1}
              </p>
            )}
          </div>

          {tool === "redact" && totalRedactions > 0 && (
            <div className="flex flex-col gap-1.5">
              {pageRedactions > 0 && (
                <button
                  type="button"
                  onClick={() => props.onClearPageAnnotations("redact")}
                  className="rounded-lg border border-line bg-card py-2 text-[11px] text-muted hover:text-ink"
                >
                  Clear page {activeIndex + 1} redactions
                </button>
              )}
              <button
                type="button"
                onClick={props.onClearAllRedactions}
                className="rounded-lg border border-line bg-card py-2 text-[11px] text-coral hover:bg-coral/5"
              >
                Clear all redactions
              </button>
            </div>
          )}
        </div>
      )}

      {/* ORGANIZE PAGES */}
      {hasDoc && tool === "organize" && (
        <div className="space-y-3">
          <div className="rounded-xl border border-line bg-paper/60 p-3">
            <div className="flex items-end gap-1.5">
              <span className="serif text-4xl leading-none">
                {selectedIds.size || pages.length}
              </span>
              <span className="pb-1 font-mono text-[10px] text-muted">
                {selectedIds.size ? "selected" : "total pages"}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={props.onRotateSelected}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-line bg-card py-2 text-[11px] text-ink hover:bg-paper-2"
            >
              <RotateCw className="h-3.5 w-3.5" /> Rotate 90°
            </button>
            <button
              type="button"
              onClick={props.onDuplicateCurrent}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-line bg-card py-2 text-[11px] text-ink hover:bg-paper-2"
            >
              <Copy className="h-3.5 w-3.5" /> Duplicate
            </button>
            <button
              type="button"
              onClick={props.onInsertBlank}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-line bg-card py-2 text-[11px] text-ink hover:bg-paper-2"
            >
              <FilePlus2 className="h-3.5 w-3.5" /> Blank page
            </button>
            <button
              type="button"
              onClick={props.onMergePdf}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-line bg-card py-2 text-[11px] text-ink hover:bg-paper-2"
            >
              <Combine className="h-3.5 w-3.5" /> Merge PDF
            </button>
            <button
              type="button"
              onClick={props.onReverseOrder}
              disabled={pages.length < 2}
              className="rounded-lg border border-line bg-card py-2 text-[11px] text-muted hover:text-ink"
            >
              Reverse order
            </button>
            <button
              type="button"
              onClick={props.onDeleteSelected}
              disabled={pages.length <= 1}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-line bg-card py-2 text-[11px] text-coral hover:bg-coral/5"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          </div>

          {sources.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                Loaded sources ({sources.length})
              </p>
              <ul className="space-y-1">
                {sources.map((src) => (
                  <li
                    key={src.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-line bg-paper/40 px-2.5 py-1.5 text-[10px]"
                  >
                    <span className="truncate font-medium text-ink">
                      {src.name}
                    </span>
                    <span className="shrink-0 font-mono text-muted">
                      {src.pageCount}p
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* CROP */}
      {hasDoc && tool === "crop" && activePage && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
            {[
              { label: "Left", val: Math.round((activePage.crop?.x ?? 0) * 100) },
              { label: "Top", val: Math.round((activePage.crop?.y ?? 0) * 100) },
              {
                label: "Width",
                val: Math.round((activePage.crop?.width ?? 1) * 100),
              },
              {
                label: "Height",
                val: Math.round((activePage.crop?.height ?? 1) * 100),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-line bg-paper/50 p-2"
              >
                <span className="text-[9px] uppercase text-muted">
                  {item.label}
                </span>
                <p className="mt-0.5 text-xs text-ink">{item.val}%</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[0, 5, 10, 15].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() =>
                  props.onUpdateCrop(
                    pct === 0
                      ? undefined
                      : {
                          x: pct / 100,
                          y: pct / 100,
                          width: 1 - (pct * 2) / 100,
                          height: 1 - (pct * 2) / 100,
                        },
                  )
                }
                className="rounded-full border border-line bg-card px-2.5 py-1 text-[10px] text-muted hover:border-ink/40 hover:text-ink"
              >
                {pct === 0 ? "Full page" : `${pct}% trim`}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={props.onApplyCropAll}
              disabled={!activePage.crop}
              className="rounded-lg bg-ink py-2 text-[11px] font-medium text-paper hover:bg-ink-soft"
            >
              Apply crop to all {pages.length} pages
            </button>
            <button
              type="button"
              onClick={() => props.onUpdateCrop(undefined)}
              disabled={!activePage.crop}
              className="rounded-lg border border-line bg-card py-2 text-[11px] text-muted hover:text-ink"
            >
              Reset page crop
            </button>
          </div>
        </div>
      )}

      {/* RESIZE */}
      {hasDoc && tool === "resize" && (
        <div className="space-y-2">
          {(
            [
              { id: "original", label: "Original size", sub: "Keep source dimensions" },
              { id: "a4", label: "A4", sub: PAGE_SIZE_POINTS.a4.label },
              { id: "letter", label: "US Letter", sub: PAGE_SIZE_POINTS.letter.label },
              { id: "legal", label: "US Legal", sub: PAGE_SIZE_POINTS.legal.label },
            ] as Array<{ id: PdfPageSizePreset; label: string; sub: string }>
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() =>
                props.onSettingsChange((s) => ({ ...s, pageSize: opt.id }))
              }
              className={cn(
                "flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition",
                settings.pageSize === opt.id
                  ? "border-brand bg-brand-soft/40 text-ink"
                  : "border-line bg-card text-muted hover:border-ink/30",
              )}
            >
              <div>
                <p className="text-xs font-medium text-ink">{opt.label}</p>
                <p className="text-[10px] text-muted">{opt.sub}</p>
              </div>
              {settings.pageSize === opt.id && (
                <Check className="h-3.5 w-3.5 text-brand" />
              )}
            </button>
          ))}
        </div>
      )}

      {/* WATERMARK */}
      {hasDoc && tool === "watermark" && (
        <div className="space-y-3">
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-paper/50 px-3 py-2.5">
            <span className="text-xs font-medium">Enable watermark</span>
            <input
              type="checkbox"
              checked={settings.watermark.enabled}
              onChange={(e) =>
                props.onSettingsChange((s) => ({
                  ...s,
                  watermark: { ...s.watermark, enabled: e.target.checked },
                }))
              }
              className="h-4 w-4 accent-brand"
            />
          </label>

          <input
            type="text"
            value={settings.watermark.text}
            onChange={(e) =>
              props.onSettingsChange((s) => ({
                ...s,
                watermark: { ...s.watermark, text: e.target.value, enabled: true },
              }))
            }
            placeholder="CONFIDENTIAL"
            className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-xs outline-none focus:border-ink/40"
          />

          <div className="space-y-2 text-[11px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted">Opacity</span>
              <input
                type="range"
                min={0.04}
                max={0.6}
                step={0.02}
                value={settings.watermark.opacity}
                onChange={(e) =>
                  props.onSettingsChange((s) => ({
                    ...s,
                    watermark: { ...s.watermark, opacity: Number(e.target.value) },
                  }))
                }
                className="flex-1 accent-brand"
              />
              <span className="w-9 text-right font-mono text-[10px]">
                {Math.round(settings.watermark.opacity * 100)}%
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-muted">Size</span>
              <input
                type="range"
                min={18}
                max={140}
                value={settings.watermark.size}
                onChange={(e) =>
                  props.onSettingsChange((s) => ({
                    ...s,
                    watermark: { ...s.watermark, size: Number(e.target.value) },
                  }))
                }
                className="flex-1 accent-brand"
              />
              <span className="w-9 text-right font-mono text-[10px]">
                {settings.watermark.size}pt
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-muted">Angle</span>
              <input
                type="range"
                min={-60}
                max={60}
                value={settings.watermark.angle}
                onChange={(e) =>
                  props.onSettingsChange((s) => ({
                    ...s,
                    watermark: { ...s.watermark, angle: Number(e.target.value) },
                  }))
                }
                className="flex-1 accent-brand"
              />
              <span className="w-9 text-right font-mono text-[10px]">
                {settings.watermark.angle}°
              </span>
            </div>
          </div>
        </div>
      )}

      {/* PAGE NUMBERS */}
      {hasDoc && tool === "page-numbers" && (
        <div className="space-y-3">
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-paper/50 px-3 py-2.5">
            <span className="text-xs font-medium">Show page numbers</span>
            <input
              type="checkbox"
              checked={settings.pageNumbers.enabled}
              onChange={(e) =>
                props.onSettingsChange((s) => ({
                  ...s,
                  pageNumbers: { ...s.pageNumbers, enabled: e.target.checked },
                }))
              }
              className="h-4 w-4 accent-brand"
            />
          </label>

          <div>
            <p className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
              Position
            </p>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  ["top-left", "Top L"],
                  ["top-center", "Top C"],
                  ["top-right", "Top R"],
                  ["bottom-left", "Bot L"],
                  ["bottom-center", "Bot C"],
                  ["bottom-right", "Bot R"],
                ] as Array<[PdfPageNumberPosition, string]>
              ).map(([pos, label]) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() =>
                    props.onSettingsChange((s) => ({
                      ...s,
                      pageNumbers: { ...s.pageNumbers, position: pos, enabled: true },
                    }))
                  }
                  className={cn(
                    "rounded-lg border py-1.5 text-[10px]",
                    settings.pageNumbers.position === pos
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-card text-muted hover:text-ink",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1">
            {(
              [
                ["number", "1"],
                ["of-total", "1 / N"],
                ["page-n", "Page 1"],
              ] as Array<[PdfPageNumberFormat, string]>
            ).map(([fmt, label]) => (
              <button
                key={fmt}
                type="button"
                onClick={() =>
                  props.onSettingsChange((s) => ({
                    ...s,
                    pageNumbers: { ...s.pageNumbers, format: fmt, enabled: true },
                  }))
                }
                className={cn(
                  "rounded-lg border py-1.5 text-[10px]",
                  settings.pageNumbers.format === fmt
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-card text-muted hover:text-ink",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <label className="space-y-1">
              <span className="text-muted">Start at</span>
              <input
                type="number"
                min={1}
                value={settings.pageNumbers.start}
                onChange={(e) =>
                  props.onSettingsChange((s) => ({
                    ...s,
                    pageNumbers: {
                      ...s.pageNumbers,
                      start: Math.max(1, Number(e.target.value) || 1),
                    },
                  }))
                }
                className="w-full rounded-lg border border-line bg-paper px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="space-y-1">
              <span className="text-muted">Size (pt)</span>
              <input
                type="number"
                min={6}
                max={28}
                value={settings.pageNumbers.size}
                onChange={(e) =>
                  props.onSettingsChange((s) => ({
                    ...s,
                    pageNumbers: {
                      ...s.pageNumbers,
                      size: Math.max(6, Number(e.target.value) || 11),
                    },
                  }))
                }
                className="w-full rounded-lg border border-line bg-paper px-2.5 py-1.5 font-mono text-xs"
              />
            </label>
          </div>
        </div>
      )}

      {/* HEADER & FOOTER */}
      {hasDoc && tool === "header-footer" && (
        <div className="space-y-2.5">
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-paper/50 px-3 py-2.5">
            <span className="text-xs font-medium">Enable header & footer</span>
            <input
              type="checkbox"
              checked={settings.headerFooter.enabled}
              onChange={(e) =>
                props.onSettingsChange((s) => ({
                  ...s,
                  headerFooter: { ...s.headerFooter, enabled: e.target.checked },
                }))
              }
              className="h-4 w-4 accent-brand"
            />
          </label>

          {(
            [
              ["headerLeft", "Header left"],
              ["headerCenter", "Header centre"],
              ["headerRight", "Header right"],
              ["footerLeft", "Footer left"],
              ["footerCenter", "Footer centre"],
              ["footerRight", "Footer right"],
            ] as const
          ).map(([key, label]) => (
            <input
              key={key}
              type="text"
              value={settings.headerFooter[key]}
              onChange={(e) =>
                props.onSettingsChange((s) => ({
                  ...s,
                  headerFooter: {
                    ...s.headerFooter,
                    [key]: e.target.value,
                    enabled: true,
                  },
                }))
              }
              placeholder={label}
              className="w-full rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs outline-none focus:border-ink/40"
            />
          ))}
        </div>
      )}

      {/* METADATA */}
      {hasDoc && tool === "metadata" && (
        <div className="space-y-2.5">
          {(
            [
              ["title", "Title"],
              ["author", "Author"],
              ["subject", "Subject"],
              ["keywords", "Keywords (comma separated)"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block space-y-1">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                {label}
              </span>
              <input
                type="text"
                value={settings.metadata[key]}
                onChange={(e) =>
                  props.onSettingsChange((s) => ({
                    ...s,
                    metadata: { ...s.metadata, [key]: e.target.value },
                  }))
                }
                className="w-full rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs outline-none focus:border-ink/40"
              />
            </label>
          ))}
        </div>
      )}

      {/* FORM FIELDS */}
      {hasDoc && tool === "forms" && (
        <div className="space-y-3">
          {forms.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line bg-paper/40 p-4 text-center text-[11px] text-muted">
              No interactive AcroForm fields were found in this PDF. You can still
              use the Text and Signature tools to fill any flat form!
            </p>
          ) : (
            <>
              <div className="max-h-[300px] space-y-2.5 overflow-y-auto pr-1">
                {forms.map((field) => {
                  const val =
                    settings.formValues[field.name] !== undefined
                      ? settings.formValues[field.name]
                      : field.value;
                  return (
                    <div
                      key={field.name}
                      className="rounded-lg border border-line bg-paper/50 p-2.5"
                    >
                      <p className="mb-1 truncate font-mono text-[10px] text-muted">
                        {field.name}
                      </p>
                      {field.type === "checkbox" ? (
                        <label className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={Boolean(val)}
                            onChange={(e) =>
                              props.onSettingsChange((s) => ({
                                ...s,
                                formValues: {
                                  ...s.formValues,
                                  [field.name]: e.target.checked,
                                },
                              }))
                            }
                            className="h-4 w-4 accent-brand"
                          />
                          <span>{val ? "Checked" : "Unchecked"}</span>
                        </label>
                      ) : field.options && field.options.length > 0 ? (
                        <select
                          value={String(val ?? "")}
                          onChange={(e) =>
                            props.onSettingsChange((s) => ({
                              ...s,
                              formValues: {
                                ...s.formValues,
                                [field.name]: e.target.value,
                              },
                            }))
                          }
                          className="w-full rounded-md border border-line bg-card px-2 py-1 text-xs"
                        >
                          <option value="">Select…</option>
                          {field.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={String(val ?? "")}
                          onChange={(e) =>
                            props.onSettingsChange((s) => ({
                              ...s,
                              formValues: {
                                ...s.formValues,
                                [field.name]: e.target.value,
                              },
                            }))
                          }
                          className="w-full rounded-md border border-line bg-card px-2 py-1 text-xs outline-none focus:border-ink/40"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-line bg-paper/50 px-3 py-2 text-xs">
                <span>Flatten form fields on export</span>
                <input
                  type="checkbox"
                  checked={settings.flattenForms}
                  onChange={(e) =>
                    props.onSettingsChange((s) => ({
                      ...s,
                      flattenForms: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-brand"
                />
              </label>
            </>
          )}
        </div>
      )}

      {/* SPLIT & EXTRACT */}
      {hasDoc && tool === "split" && (
        <div className="space-y-3">
          <button
            type="button"
            disabled={busy || selectedIds.size === 0}
            onClick={props.onExtractSelected}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-ink px-3 py-2 text-xs font-medium text-paper hover:bg-ink-soft"
          >
            <Scissors className="h-3.5 w-3.5 text-lime" /> Extract{" "}
            {selectedIds.size || 0} selected page
            {selectedIds.size === 1 ? "" : "s"}
          </button>

          <div className="space-y-2 rounded-xl border border-line bg-paper/50 p-3">
            <label className="block font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
              Split by ranges (comma separated)
            </label>
            <input
              type="text"
              value={splitRangeInput}
              onChange={(e) => setSplitRangeInput(e.target.value)}
              placeholder="1-2, 3-5"
              className="w-full rounded-lg border border-line bg-card px-2.5 py-1.5 font-mono text-xs"
            />
            <button
              type="button"
              disabled={busy || !splitRangeInput.trim()}
              onClick={() => props.onSplitRanges(splitRangeInput)}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-card py-2 text-[11px] font-medium text-ink hover:bg-paper-2"
            >
              <Download className="h-3.5 w-3.5" /> Download split ZIP
            </button>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={props.onSplitAllZip}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-card py-2 text-[11px] text-muted hover:text-ink"
          >
            <Layers className="h-3.5 w-3.5" /> Explode every page to ZIP ({pages.length}{" "}
            PDFs)
          </button>
        </div>
      )}

      {/* EXTRACT TEXT */}
      {hasDoc && tool === "to-text" && (
        <div className="space-y-3">
          <button
            type="button"
            disabled={extractingText}
            onClick={props.onExtractText}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-ink px-3 py-2 text-xs font-medium text-paper hover:bg-ink-soft"
          >
            <FileText className="h-3.5 w-3.5 text-lime" />
            {extractingText ? "Extracting text…" : "Extract all text"}
          </button>

          {extractedText && (
            <>
              <textarea
                readOnly
                rows={10}
                value={extractedText}
                className="w-full rounded-lg border border-line bg-paper p-2.5 font-mono text-[11px] leading-relaxed text-ink"
              />
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(extractedText);
                  flashNotice("Copied extracted text.");
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-card py-2 text-[11px] text-ink hover:bg-paper-2"
              >
                <Copy className="h-3.5 w-3.5" /> Copy text
              </button>
            </>
          )}
        </div>
      )}

      {/* INSPECT */}
      {hasDoc && tool === "inspect" && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
            <div className="rounded-lg border border-line bg-paper/50 p-2.5">
              <p className="text-[9px] uppercase text-muted">Pages</p>
              <p className="mt-1 text-xs text-ink">{pages.length}</p>
            </div>
            <div className="rounded-lg border border-line bg-paper/50 p-2.5">
              <p className="text-[9px] uppercase text-muted">Source size</p>
              <p className="mt-1 text-xs text-ink">
                {formatBytes(docInfo.totalBytes)}
              </p>
            </div>
            <div className="rounded-lg border border-line bg-paper/50 p-2.5">
              <p className="text-[9px] uppercase text-muted">Annotations</p>
              <p className="mt-1 text-xs text-ink">{totalAnnotations}</p>
            </div>
            <div className="rounded-lg border border-line bg-paper/50 p-2.5">
              <p className="text-[9px] uppercase text-muted">Redactions</p>
              <p className="mt-1 text-xs text-ink">{totalRedactions}</p>
            </div>
          </div>

          {docInfo.pageSizes[0] && (
            <div className="rounded-lg border border-line bg-paper/50 p-2.5 font-mono text-[10px] text-muted">
              Page 1 size: {docInfo.pageSizes[0].width} ×{" "}
              {docInfo.pageSizes[0].height} pt
              {docInfo.creator && (
                <p className="mt-1 truncate">Creator: {docInfo.creator}</p>
              )}
              {docInfo.producer && (
                <p className="mt-0.5 truncate">Producer: {docInfo.producer}</p>
              )}
            </div>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => {
              props.onCopyBase64();
              flashNotice("Encoded current PDF to Base64.");
            }}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-card py-2 text-[11px] text-ink hover:bg-paper-2"
          >
            <Code2 className="h-3.5 w-3.5" /> Copy PDF as Base64
          </button>
        </div>
      )}

      {copiedNotice && (
        <p className="mt-3 rounded-lg border border-brand/30 bg-brand-soft/40 px-3 py-1.5 text-[11px] text-brand">
          {copiedNotice}
        </p>
      )}

      <div className="mt-4">
        <StudioHint>{copy.tip}</StudioHint>
      </div>
    </StudioPanel>
  );
}
