"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import {
  ArrowUpDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Circle,
  Copy,
  Crop,
  Eraser,
  Expand,
  Eye,
  EyeOff,
  FilePlus2,
  FileText,
  Grid2x2,
  Hash,
  Highlighter,
  Info,
  ListChecks,
  Lock,
  Maximize2,
  MousePointer2,
  PanelTop,
  Pencil,
  PenTool,
  Plus,
  RotateCw,
  Scissors,
  ShieldAlert,
  Square,
  Stamp,
  Tag,
  Trash2,
  Type,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import type { StudioAction } from "@/components/studio/action-rail";
import { PdfWorkspace } from "@/components/studio/pdf-workspace";
import { PdfCanvas, type PdfDrawStyle } from "@/components/studio/pdf-canvas";
import { PdfPageStrip } from "@/components/studio/pdf-page-strip";
import { PdfInspector } from "@/components/studio/pdf-inspector";
import { StudioLanding } from "@/components/studio/studio-landing";
import { processPdf } from "@/lib/ops/pdf-ops";
import {
  buildVectorPdfBytes,
  createBlankPdfBytes,
  exportPdfStudioDocument,
  inspectPdfBytes,
  type PdfExportFormat,
} from "@/lib/ops/pdf/studio-renderer";
import {
  DEFAULT_PDF_SETTINGS,
  createStudioId,
  resolvePdfStudioTool,
  type PdfAnnotation,
  type PdfCropBox,
  type PdfDetectedTextBlock,
  type PdfDocumentSettings,
  type PdfFormFieldInfo,
  type PdfPageItem,
  type PdfRotation,
  type PdfSourceDocument,
  type PdfStudioSnapshot,
  type PdfTextEditAnnotation,
  type PdfToolId,
} from "@/lib/ops/pdf/studio-types";
import type { StudioExportSelection } from "@/lib/ops/export-options";
import { cn, downloadBlob, formatBytes } from "@/lib/utils";

const ACTIONS: StudioAction[] = [
  // Annotate
  { id: "edit-text", label: "Edit text", group: "Annotate", icon: Type, hint: "Click existing PDF text to edit in place" },
  { id: "select", label: "Select", group: "Annotate", icon: MousePointer2, hint: "Move, resize or edit marks" },
  { id: "text", label: "Add text", group: "Annotate", icon: FilePlus2, hint: "Place a new text box" },
  { id: "draw", label: "Draw", group: "Annotate", icon: Pencil, hint: "Freehand pen" },
  { id: "highlight", label: "Highlight", group: "Annotate", icon: Highlighter, hint: "Highlight passages" },
  { id: "arrow", label: "Arrow", group: "Annotate", icon: ArrowUpRight, hint: "Draw an arrow" },
  { id: "rect", label: "Rectangle", group: "Annotate", icon: Square, hint: "Draw a box" },
  { id: "ellipse", label: "Ellipse", group: "Annotate", icon: Circle, hint: "Draw an ellipse" },
  { id: "stamp", label: "Stamp / Img", group: "Annotate", icon: Stamp, hint: "Add stamp or image" },
  // Sign & Redact
  { id: "sign", label: "Sign", group: "Sign & Redact", icon: PenTool, hint: "Draw, type or upload signature" },
  { id: "whiteout", label: "Whiteout", group: "Sign & Redact", icon: Eraser, hint: "Cover mistakes cleanly" },
  { id: "redact", label: "Redact", group: "Sign & Redact", icon: ShieldAlert, hint: "Permanently black out" },
  // Pages
  { id: "organize", label: "Organize", group: "Pages", icon: ArrowUpDown, hint: "Reorder, rotate, merge, blank" },
  { id: "crop", label: "Crop", group: "Pages", icon: Crop, hint: "Trim page margins" },
  { id: "resize", label: "Resize", group: "Pages", icon: Expand, hint: "A4, Letter or Legal" },
  // Document
  { id: "watermark", label: "Watermark", group: "Document", icon: Stamp, hint: "Diagonal text watermark" },
  { id: "page-numbers", label: "Page numbers", group: "Document", icon: Hash, hint: "Number every page" },
  { id: "header-footer", label: "Header/Footer", group: "Document", icon: PanelTop, hint: "Running headers & footers" },
  { id: "metadata", label: "Metadata", group: "Document", icon: Tag, hint: "Title, author, keywords" },
  { id: "forms", label: "Form fields", group: "Document", icon: ListChecks, hint: "Inspect & fill forms" },
  // Inspect & Create
  { id: "split", label: "Split / Extract", group: "Inspect & Create", icon: Scissors, hint: "Extract or split to ZIP" },
  { id: "to-text", label: "Extract text", group: "Inspect & Create", icon: FileText, hint: "Copy selectable text" },
  { id: "inspect", label: "Inspect", group: "Inspect & Create", icon: Info, hint: "Document info & Base64" },
  { id: "create", label: "Create new", group: "Inspect & Create", icon: FilePlus2, hint: "Blank, images, text, Base64" },
];

const DEFAULT_STYLE: PdfDrawStyle = {
  color: "#1c1813",
  fillColor: "transparent",
  strokeWidth: 3,
  fontSize: 16,
  fontFamily: "helvetica",
  bold: false,
  italic: false,
  opacity: 1,
  defaultText: "",
};

function parseSplitRanges(input: string, pageCount: number): number[][] {
  const clean = input.trim();
  if (!clean) return [];
  return clean
    .split(",")
    .map((part) => {
      const token = part.trim();
      const rangeMatch = token.match(/^(\d+)\s*-\s*(\d+)$/);
      if (rangeMatch) {
        const start = Math.max(1, Number(rangeMatch[1]));
        const end = Math.min(pageCount, Number(rangeMatch[2]));
        const out: number[] = [];
        for (let p = start; p <= end; p++) out.push(p - 1);
        return out;
      }
      const single = Number(token);
      if (Number.isInteger(single) && single >= 1 && single <= pageCount) {
        return [single - 1];
      }
      return [];
    })
    .filter((arr) => arr.length > 0);
}

export function PdfStudio({
  tool,
  variant = "embedded",
}: {
  tool: Tool;
  variant?: "embedded" | "page";
}) {
  const [activeTool, setActiveTool] = useState<PdfToolId>(() =>
    resolvePdfStudioTool(tool.op),
  );
  const [sources, setSources] = useState<Map<string, PdfSourceDocument>>(
    () => new Map(),
  );
  const proxiesRef = useRef<Map<string, PDFDocumentProxy>>(new Map());
  const [proxyTick, setProxyTick] = useState(0);

  const [snapshot, setSnapshot] = useState<PdfStudioSnapshot>({
    pages: [],
    settings: { ...DEFAULT_PDF_SETTINGS },
  });
  const [past, setPast] = useState<PdfStudioSnapshot[]>([]);
  const [future, setFuture] = useState<PdfStudioSnapshot[]>([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [selectedAnnId, setSelectedAnnId] = useState<string | null>(null);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [zoom, setZoom] = useState(1);
  const [gridView, setGridView] = useState(false);
  const [style, setStyle] = useState<PdfDrawStyle>(DEFAULT_STYLE);
  const [activeStamp, setActiveStamp] = useState<{
    dataUrl: string;
    name: string;
    isSignature?: boolean;
  } | null>(null);

  const [forms, setForms] = useState<PdfFormFieldInfo[]>([]);
  const [docInfo, setDocInfo] = useState<{
    creator: string;
    producer: string;
    totalBytes: number;
    pageSizes: Array<{ width: number; height: number }>;
  }>({ creator: "", producer: "", totalBytes: 0, pageSizes: [] });

  const [extractedText, setExtractedText] = useState("");
  const [extractingText, setExtractingText] = useState(false);
  const [detectedBlocks, setDetectedBlocks] = useState<PdfDetectedTextBlock[]>([]);
  const [busy, setBusy] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [error, setError] = useState("");
  const [stageDragging, setStageDragging] = useState(false);
  const [passwordPrompt, setPasswordPrompt] = useState<{
    files: File[];
    mode: "replace" | "append";
    filename: string;
    incorrect: boolean;
  } | null>(null);
  const [unlockInput, setUnlockInput] = useState("");
  const [showUnlockPassword, setShowUnlockPassword] = useState(false);

  const replaceInputRef = useRef<HTMLInputElement>(null);
  const appendInputRef = useRef<HTMLInputElement>(null);

  const pages = snapshot.pages;
  const settings = snapshot.settings;
  const hasDoc = pages.length > 0;
  const safeIndex = Math.min(activeIndex, Math.max(0, pages.length - 1));
  const activePage = pages[safeIndex] ?? null;

  const activeProxy = useMemo(() => {
    void proxyTick;
    if (!activePage || activePage.sourceId === "blank") return null;
    return proxiesRef.current.get(activePage.sourceId) ?? null;
  }, [activePage, proxyTick]);

  const selectedAnn = useMemo(
    () =>
      activePage?.annotations.find((a) => a.id === selectedAnnId) ?? null,
    [activePage, selectedAnnId],
  );

  // Clean up pdfjs proxies on unmount
  useEffect(() => {
    const map = proxiesRef.current;
    return () => {
      for (const proxy of map.values()) {
        void proxy.cleanup();
      }
      map.clear();
    };
  }, []);

  // History helper: commit a new snapshot onto the undo stack
  const commit = useCallback(
    (updater: (prev: PdfStudioSnapshot) => PdfStudioSnapshot) => {
      setSnapshot((prev) => {
        const next = updater(prev);
        if (next === prev) return prev;
        setPast((p) => [...p.slice(-39), prev]);
        setFuture([]);
        return next;
      });
    },
    [],
  );

  const undo = useCallback(() => {
    setPast((p) => {
      if (!p.length) return p;
      const previous = p[p.length - 1];
      setSnapshot((cur) => {
        setFuture((f) => [cur, ...f.slice(0, 39)]);
        return previous;
      });
      setSelectedAnnId(null);
      return p.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setFuture((f) => {
      if (!f.length) return f;
      const next = f[0];
      setSnapshot((cur) => {
        setPast((p) => [...p.slice(-39), cur]);
        return next;
      });
      setSelectedAnnId(null);
      return f.slice(1);
    });
  }, []);

  // Keyboard shortcuts: Ctrl/⌘+Z, Ctrl/⌘+Shift+Z, Delete/Backspace for selected annotation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !isEditing) {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }

      if (
        (e.key === "Delete" || e.key === "Backspace") &&
        selectedAnnId &&
        !isEditing
      ) {
        e.preventDefault();
        commit((prev) => ({
          ...prev,
          pages: prev.pages.map((p, idx) =>
            idx === safeIndex
              ? {
                  ...p,
                  annotations: p.annotations.filter((a) => a.id !== selectedAnnId),
                }
              : p,
          ),
        }));
        setSelectedAnnId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo, selectedAnnId, safeIndex, commit]);

  // Render thumbnails asynchronously for a newly loaded source PDF
  const renderThumbnailsForSource = useCallback(
    async (sourceId: string, proxy: PDFDocumentProxy) => {
      const limit = Math.min(proxy.numPages, 48);
      for (let i = 0; i < limit; i++) {
        try {
          const pdfPage = await proxy.getPage(i + 1);
          const base = pdfPage.getViewport({ scale: 1 });
          const viewport = pdfPage.getViewport({ scale: 110 / base.width });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const ctx = canvas.getContext("2d");
          if (!ctx) continue;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await pdfPage.render({ canvas, canvasContext: ctx, viewport }).promise;
          const url = canvas.toDataURL("image/jpeg", 0.72);
          setThumbs((prev) => ({ ...prev, [`${sourceId}:${i}`]: url }));
        } catch {
          // Ignore individual thumbnail failure.
        }
      }
    },
    [],
  );

  // Load one or more PDF files (either replacing session or appending/merging)
  const loadPdfFiles = useCallback(
    async (
      fileList: FileList | File[] | null,
      mode: "replace" | "append",
      suppliedPassword?: string,
    ) => {
      const files = Array.from(fileList ?? []).filter(
        (f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name),
      );
      if (!files.length) {
        setError("Choose one or more PDF files.");
        return;
      }

      setBusy(true);
      setError("");
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        const nextSources =
          mode === "replace"
            ? new Map<string, PdfSourceDocument>()
            : new Map(sources);

        const newPages: PdfPageItem[] = [];
        let firstInspection: Awaited<ReturnType<typeof inspectPdfBytes>> | null =
          null;
        const collectedForms: PdfFormFieldInfo[] =
          mode === "replace" ? [] : [...forms];
        const openedProxies: Array<{ id: string; proxy: PDFDocumentProxy }> = [];

        for (const file of files) {
          const id = createStudioId();
          const bytes = new Uint8Array(await file.arrayBuffer());

          let proxy: PDFDocumentProxy;
          try {
            proxy = await pdfjs.getDocument({
              data: bytes.slice(),
              password: suppliedPassword,
            }).promise;
          } catch (openErr) {
            const pe = openErr as { name?: string; code?: number };
            if (pe?.name === "PasswordException") {
              // Clean up any proxies opened earlier in this batch before prompting
              for (const item of openedProxies) void item.proxy.cleanup();
              setPasswordPrompt({
                files,
                mode,
                filename: file.name,
                incorrect: pe.code === 2,
              });
              setUnlockInput("");
              setShowUnlockPassword(false);
              return;
            }
            throw openErr;
          }

          const wasProtected = Boolean(suppliedPassword);
          let inspection: Awaited<ReturnType<typeof inspectPdfBytes>>;
          try {
            inspection = await inspectPdfBytes(bytes);
          } catch {
            // Encrypted PDFs that pdf-lib cannot inspect directly: read metadata via unlocked pdfjs proxy
            const meta = await proxy.getMetadata().catch(() => null);
            const infoObj = (meta?.info ?? {}) as Record<string, string | undefined>;
            const firstPage = await proxy.getPage(1);
            const vp = firstPage.getViewport({ scale: 1 });
            inspection = {
              pageCount: proxy.numPages,
              metadata: {
                title: infoObj.Title ?? "",
                author: infoObj.Author ?? "",
                subject: infoObj.Subject ?? "",
                keywords: infoObj.Keywords ?? "",
              },
              creator: infoObj.Creator ?? "",
              producer: infoObj.Producer ?? "",
              forms: [],
              pageSizes: [{ width: Math.round(vp.width), height: Math.round(vp.height) }],
            };
          }

          if (!firstInspection) firstInspection = inspection;
          openedProxies.push({ id, proxy });

          const srcDoc: PdfSourceDocument = {
            id,
            name: file.name,
            file,
            bytes,
            pageCount: proxy.numPages,
            wasProtected,
            password: suppliedPassword,
          };
          nextSources.set(id, srcDoc);

          for (let i = 0; i < proxy.numPages; i++) {
            newPages.push({
              id: createStudioId(),
              sourceId: id,
              sourcePageIndex: i,
              rotation: 0,
              annotations: [],
            });
          }

          for (const f of inspection.forms) {
            if (!collectedForms.some((existing) => existing.name === f.name)) {
              collectedForms.push(f);
            }
          }
        }

        // All files succeeded: commit proxies and thumbnails
        if (mode === "replace") {
          for (const oldProxy of proxiesRef.current.values()) {
            void oldProxy.cleanup();
          }
          proxiesRef.current.clear();
          setThumbs({});
        }
        for (const item of openedProxies) {
          proxiesRef.current.set(item.id, item.proxy);
          void renderThumbnailsForSource(item.id, item.proxy);
        }

        setPasswordPrompt(null);
        setSources(nextSources);
        setProxyTick((t) => t + 1);
        setForms(collectedForms);

        const totalBytes = [...nextSources.values()].reduce(
          (sum, s) => sum + s.file.size,
          0,
        );

        if (mode === "replace" && firstInspection) {
          setDocInfo({
            creator: firstInspection.creator,
            producer: firstInspection.producer,
            totalBytes,
            pageSizes: firstInspection.pageSizes,
          });
          setSnapshot({
            pages: newPages,
            settings: {
              ...DEFAULT_PDF_SETTINGS,
              metadata: { ...firstInspection.metadata },
            },
          });
          setPast([]);
          setFuture([]);
          setActiveIndex(0);
          setSelectedIds(new Set());
          setSelectedAnnId(null);
          setExtractedText("");
          if (activeTool === "create") setActiveTool("select");
        } else {
          setDocInfo((prev) => ({
            ...prev,
            totalBytes,
          }));
          commit((prev) => ({
            ...prev,
            pages: [...prev.pages, ...newPages],
          }));
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not open that PDF.",
        );
      } finally {
        setBusy(false);
      }
    },
    [sources, forms, commit, renderThumbnailsForSource, activeTool],
  );

  function clearAll() {
    for (const proxy of proxiesRef.current.values()) {
      void proxy.cleanup();
    }
    proxiesRef.current.clear();
    setSources(new Map());
    setSnapshot({ pages: [], settings: { ...DEFAULT_PDF_SETTINGS } });
    setPast([]);
    setFuture([]);
    setThumbs({});
    setForms([]);
    setSelectedIds(new Set());
    setSelectedAnnId(null);
    setExtractedText("");
    setError("");
    setActiveIndex(0);
    setGridView(false);
  }

  // Page operations
  function movePage(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= pages.length) return;
    commit((prev) => {
      const next = [...prev.pages];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, pages: next };
    });
    if (activeIndex === index) setActiveIndex(target);
    else if (activeIndex === target) setActiveIndex(index);
  }

  function rotatePage(index: number) {
    commit((prev) => ({
      ...prev,
      pages: prev.pages.map((p, i) =>
        i === index
          ? { ...p, rotation: (((p.rotation + 90) % 360) as PdfRotation) }
          : p,
      ),
    }));
  }

  function rotateSelected() {
    const targets = selectedIds.size
      ? selectedIds
      : activePage
        ? new Set([activePage.id])
        : new Set<string>();
    commit((prev) => ({
      ...prev,
      pages: prev.pages.map((p) =>
        targets.has(p.id)
          ? { ...p, rotation: (((p.rotation + 90) % 360) as PdfRotation) }
          : p,
      ),
    }));
  }

  function duplicatePage(index: number) {
    const orig = pages[index];
    if (!orig) return;
    const copy: PdfPageItem = {
      ...orig,
      id: createStudioId(),
      annotations: orig.annotations.map((a) => ({ ...a, id: createStudioId() })),
    };
    commit((prev) => {
      const next = [...prev.pages];
      next.splice(index + 1, 0, copy);
      return { ...prev, pages: next };
    });
    setActiveIndex(index + 1);
  }

  function deletePage(index: number) {
    if (pages.length <= 1) return;
    const removed = pages[index];
    commit((prev) => ({
      ...prev,
      pages: prev.pages.filter((_, i) => i !== index),
    }));
    if (removed) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(removed.id);
        return next;
      });
    }
    setActiveIndex((cur) => Math.max(0, Math.min(cur, pages.length - 2)));
  }

  function deleteSelected() {
    if (pages.length <= 1) return;
    const targets = selectedIds.size
      ? selectedIds
      : activePage
        ? new Set([activePage.id])
        : new Set<string>();
    const remaining = pages.filter((p) => !targets.has(p.id));
    if (!remaining.length) {
      setError("You cannot delete every page.");
      return;
    }
    commit((prev) => ({
      ...prev,
      pages: prev.pages.filter((p) => !targets.has(p.id)),
    }));
    setSelectedIds(new Set());
    setActiveIndex(0);
  }

  function insertBlankPage(afterIndex = safeIndex) {
    const blank: PdfPageItem = {
      id: createStudioId(),
      sourceId: "blank",
      sourcePageIndex: 0,
      rotation: 0,
      blankSize: { width: 595.28, height: 841.89 },
      annotations: [],
    };
    commit((prev) => {
      const next = [...prev.pages];
      const pos = prev.pages.length ? afterIndex + 1 : 0;
      next.splice(pos, 0, blank);
      return { ...prev, pages: next };
    });
    setActiveIndex(pages.length ? afterIndex + 1 : 0);
  }

  function togglePageSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // Annotation handlers
  function addAnnotation(ann: PdfAnnotation) {
    commit((prev) => ({
      ...prev,
      pages: prev.pages.map((p, idx) =>
        idx === safeIndex ? { ...p, annotations: [...p.annotations, ann] } : p,
      ),
    }));
  }

  function updateAnnotation(
    id: string,
    updater: (ann: PdfAnnotation) => PdfAnnotation,
    commitHistory = true,
  ) {
    const apply = (prev: PdfStudioSnapshot): PdfStudioSnapshot => ({
      ...prev,
      pages: prev.pages.map((p, idx) =>
        idx === safeIndex
          ? {
              ...p,
              annotations: p.annotations.map((a) => (a.id === id ? updater(a) : a)),
            }
          : p,
      ),
    });
    if (commitHistory) commit(apply);
    else setSnapshot(apply);
  }

  function deleteAnnotation(id: string) {
    commit((prev) => ({
      ...prev,
      pages: prev.pages.map((p, idx) =>
        idx === safeIndex
          ? { ...p, annotations: p.annotations.filter((a) => a.id !== id) }
          : p,
      ),
    }));
    if (selectedAnnId === id) setSelectedAnnId(null);
  }

  function handleInsertBlock(
    kind: "heading" | "callout" | "bullets" | "table" | "divider",
  ) {
    const id = createStudioId();
    const offset = Math.min(0.55, 0.08 + (activePage?.annotations.length ?? 0) * 0.07);
    let ann: PdfAnnotation;

    if (kind === "heading") {
      ann = {
        id,
        kind: "text",
        x: 0.08,
        y: offset,
        width: 0.84,
        text: "Document Title",
        fontSize: 28,
        color: "#1c1813",
        fontFamily: "helvetica",
        bold: true,
        opacity: 1,
      };
    } else if (kind === "bullets") {
      ann = {
        id,
        kind: "text",
        x: 0.08,
        y: offset,
        width: 0.84,
        text: "First key point\nSecond key point\nThird key point",
        fontSize: 14,
        color: "#1c1813",
        fontFamily: "helvetica",
        listStyle: "bullet",
        lineHeight: 1.5,
        opacity: 1,
      };
    } else if (kind === "callout") {
      ann = {
        id,
        kind: "text",
        x: 0.08,
        y: offset,
        width: 0.84,
        text: "Key Note: Highlight important takeaways, summaries, or next steps here.",
        fontSize: 13,
        color: "#1c1813",
        fontFamily: "helvetica",
        bgColor: "#f8f4ec",
        borderColor: "#d6cfc2",
        lineHeight: 1.45,
        opacity: 1,
      };
    } else if (kind === "table") {
      ann = {
        id,
        kind: "table",
        x: 0.08,
        y: offset,
        width: 0.84,
        height: 0.18,
        rows: [
          ["Item", "Description", "Amount"],
          ["Design", "UI & layout", "$1,200"],
          ["Build", "Implementation", "$2,400"],
        ],
        headerRow: true,
        headerBg: "#1c1813",
        headerColor: "#ffffff",
        borderColor: "#cbd5e1",
        textColor: "#1c1813",
        fontSize: 11,
        opacity: 1,
      };
    } else {
      ann = {
        id,
        kind: "line",
        x1: 0.08,
        y1: offset,
        x2: 0.92,
        y2: offset,
        color: "#cbd5e1",
        strokeWidth: 1.5,
        opacity: 1,
      };
    }

    addAnnotation(ann);
    setSelectedAnnId(id);
  }

  function handleFindReplacePage(find: string, replace: string): number {
    if (!find || !activePage) return 0;
    let matchCount = 0;
    const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "gi");

    commit((prev) => ({
      ...prev,
      pages: prev.pages.map((p, idx) => {
        if (idx !== safeIndex) return p;
        const nextAnns = [...p.annotations];

        for (const block of detectedBlocks) {
          const existingIdx = nextAnns.findIndex(
            (a): a is PdfTextEditAnnotation =>
              a.kind === "text-edit" && a.blockKey === block.key,
          );
          const currentText =
            existingIdx >= 0
              ? (nextAnns[existingIdx] as PdfTextEditAnnotation).text
              : block.text;
          if (!regex.test(currentText)) continue;
          regex.lastIndex = 0;
          const replaced = currentText.replace(regex, replace);
          if (replaced === currentText) continue;
          matchCount++;

          if (existingIdx >= 0) {
            const existing = nextAnns[existingIdx] as PdfTextEditAnnotation;
            nextAnns[existingIdx] = { ...existing, text: replaced };
          } else {
            nextAnns.push({
              id: createStudioId(),
              kind: "text-edit",
              blockKey: block.key,
              origX: block.x,
              origY: block.y,
              origWidth: block.width,
              origHeight: block.height,
              originalText: block.text,
              x: block.x,
              y: block.y,
              width: block.width,
              height: block.height,
              text: replaced,
              fontSize: block.fontSize,
              color: "#1c1813",
              bgColor: "#ffffff",
              fontFamily: block.fontFamily,
              bold: block.bold,
              italic: block.italic,
              opacity: 1,
            });
          }
        }
        return { ...p, annotations: nextAnns };
      }),
    }));

    return matchCount;
  }

  function updateCrop(crop: PdfCropBox | undefined) {
    setSnapshot((prev) => ({
      ...prev,
      pages: prev.pages.map((p, idx) =>
        idx === safeIndex ? { ...p, crop } : p,
      ),
    }));
  }

  function applyCropAll() {
    if (!activePage?.crop) return;
    const crop = { ...activePage.crop };
    commit((prev) => ({
      ...prev,
      pages: prev.pages.map((p) => ({ ...p, crop: { ...crop } })),
    }));
  }

  // Export & Conversion actions
  const primaryFilename = useMemo(() => {
    const first = [...sources.values()][0];
    return first?.name ?? "document.pdf";
  }, [sources]);

  const protectedSource = useMemo(
    () => [...sources.values()].find((s) => s.wasProtected) ?? null,
    [sources],
  );

  async function handleStudioExport(selection: StudioExportSelection) {
    if (!hasDoc) throw new Error("Open or create a PDF first.");
    setBusy(true);
    setExportProgress(0);
    setError("");
    try {
      const format = (selection.format || "pdf") as PdfExportFormat;
      const scale = Number(selection.size) || 2;
      const quality = Number(selection.quality) || 0.92;
      const result = await exportPdfStudioDocument(snapshot, sources, {
        format,
        scale,
        quality,
        filename: primaryFilename,
        password: selection.password,
        proxies: proxiesRef.current,
        onProgress: setExportProgress,
      });
      downloadBlob(result.blob, result.filename);
    } finally {
      setBusy(false);
      setExportProgress(0);
    }
  }

  async function handleExtractSelected() {
    const indices = pages
      .map((p, idx) => (selectedIds.has(p.id) ? idx : -1))
      .filter((idx) => idx >= 0);
    if (!indices.length) return;
    setBusy(true);
    setError("");
    try {
      const res = await exportPdfStudioDocument(snapshot, sources, {
        format: "pdf",
        pageIndices: indices,
        filename: `${primaryFilename.replace(/\.pdf$/i, "")}-extracted.pdf`,
      });
      downloadBlob(res.blob, res.filename);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Extract failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSplitRanges(rangeText: string) {
    const ranges = parseSplitRanges(rangeText, pages.length);
    if (!ranges.length) {
      setError(`Enter valid ranges between 1 and ${pages.length}.`);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await exportPdfStudioDocument(snapshot, sources, {
        format: "split-zip",
        splitRanges: ranges,
        filename: primaryFilename,
      });
      downloadBlob(res.blob, res.filename);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Split failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSplitAllZip() {
    setBusy(true);
    setError("");
    try {
      const res = await exportPdfStudioDocument(snapshot, sources, {
        format: "split-zip",
        filename: primaryFilename,
      });
      downloadBlob(res.blob, res.filename);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Split failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleExtractText() {
    setExtractingText(true);
    setError("");
    try {
      const pageTexts: string[] = [];
      let totalChars = 0;

      for (let i = 0; i < pages.length; i++) {
        const pageItem = pages[i];
        const parts: string[] = [];

        if (pageItem.sourceId !== "blank") {
          const proxy = proxiesRef.current.get(pageItem.sourceId);
          if (proxy) {
            const pdfPage = await proxy.getPage(pageItem.sourcePageIndex + 1);
            const content = await pdfPage.getTextContent();
            const rawText = content.items
              .map((item) => {
                if (!("str" in item)) return "";
                return item.hasEOL ? `${item.str}\n` : item.str;
              })
              .join(" ")
              .replace(/ *\n */g, "\n")
              .replace(/[ \t]{2,}/g, " ")
              .trim();
            if (rawText) parts.push(rawText);
          }
        }

        // Also include user-added text, direct text edits, and table text
        for (const ann of pageItem.annotations) {
          if (ann.kind === "text" && ann.text.trim()) {
            parts.push(ann.text.trim());
          } else if (ann.kind === "text-edit" && ann.text.trim()) {
            parts.push(ann.text.trim());
          } else if (ann.kind === "table") {
            const rowsText = ann.rows
              .map((r) => r.join(" | ").trim())
              .filter(Boolean)
              .join("\n");
            if (rowsText) parts.push(rowsText);
          }
        }

        const joined = parts.join("\n").trim();
        totalChars += joined.length;
        pageTexts.push(
          `--- Page ${i + 1} ---\n${joined || "(No embedded text on this page)"}`,
        );
      }

      if (totalChars === 0) {
        setExtractedText(
          "No selectable text layer was found in this PDF.\n\nThis usually means the PDF pages are raster images (for example, NotebookLM slide exports or scanned documents) rather than embedded text.",
        );
      } else {
        setExtractedText(pageTexts.join("\n\n"));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Text extraction failed.");
    } finally {
      setExtractingText(false);
    }
  }

  async function handleCopyBase64() {
    setBusy(true);
    setError("");
    try {
      const bytes = await buildVectorPdfBytes(snapshot, sources);
      const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      await navigator.clipboard?.writeText(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Base64 encoding failed.");
    } finally {
      setBusy(false);
    }
  }

  // Create-from-scratch handlers (open directly into live studio!)
  async function handleCreateBlank() {
    const bytes = await createBlankPdfBytes();
    const file = new File([bytes as BlobPart], "blank-document.pdf", {
      type: "application/pdf",
    });
    await loadPdfFiles([file], "replace");
    setActiveTool("text");
    setStyle((s) => ({
      ...s,
      color: "#1c1813",
      fontSize: 16,
      bold: false,
      italic: false,
    }));
  }

  async function handleCreateFromImages(files: File[]) {
    setBusy(true);
    setError("");
    try {
      const out = await processPdf("images-to-pdf", files);
      if (out.blob) {
        const file = new File([out.blob], "images.pdf", {
          type: "application/pdf",
        });
        await loadPdfFiles([file], "replace");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not build PDF.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateFromText(text: string, fontSize: number) {
    setBusy(true);
    setError("");
    try {
      const out = await processPdf("text-to-pdf", [], { fontSize }, text);
      if (out.blob) {
        const file = new File([out.blob], "document.pdf", {
          type: "application/pdf",
        });
        await loadPdfFiles([file], "replace");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not build PDF.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateFromBase64(b64: string) {
    setBusy(true);
    setError("");
    try {
      const out = await processPdf("from-base64", [], {}, b64);
      if (out.blob) {
        const file = new File([out.blob], "decoded.pdf", {
          type: "application/pdf",
        });
        await loadPdfFiles([file], "replace");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid Base64 PDF.");
    } finally {
      setBusy(false);
    }
  }

  const assetDetail = hasDoc
    ? `${pages.length} page${pages.length === 1 ? "" : "s"}${docInfo.totalBytes ? ` · ${formatBytes(docInfo.totalBytes)}` : ""}`
    : undefined;

  const stage = !hasDoc ? (
    <div className="flex min-h-0 flex-1 flex-col p-3">
      <StudioLanding
        eyebrow="PDF studio"
        title="Start with a PDF"
        description="Annotate, sign, redact, organize, merge, crop and export — everything stays locally in this tab."
        accept="one or more PDFs"
        features={[
          {
            icon: PenTool,
            title: "Annotate & sign",
            copy: "Text, freehand ink, highlights, arrows, stamps and signatures.",
          },
          {
            icon: ShieldAlert,
            title: "Redact & forms",
            copy: "Permanent black-out redaction, whiteout and AcroForm filling.",
          },
          {
            icon: ArrowUpDown,
            title: "Organize & export",
            copy: "Reorder, rotate, crop, merge, split and export PDF or images.",
          },
        ]}
        icon={FileText}
        iconBadge={Plus}
        chooseLabel="Open PDF"
        onChoose={() => replaceInputRef.current?.click()}
        onDrop={(files) => void loadPdfFiles(files, "replace")}
        dragging={stageDragging}
        onDraggingChange={setStageDragging}
        secondary={
          <button
            type="button"
            onClick={() => void handleCreateBlank()}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-2 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
          >
            <FilePlus2 className="h-3.5 w-3.5" /> Start blank PDF
          </button>
        }
      />
    </div>
  ) : (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-card">
      {/* Top Canvas Toolbar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/70 px-3 py-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
            disabled={safeIndex <= 0}
            aria-label="Previous page"
            className="rounded-md border border-line bg-card p-1 text-muted hover:text-ink"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[54px] text-center font-mono text-[10px] text-ink">
            {safeIndex + 1} / {pages.length}
          </span>
          <button
            type="button"
            onClick={() =>
              setActiveIndex((i) => Math.min(pages.length - 1, i + 1))
            }
            disabled={safeIndex >= pages.length - 1}
            aria-label="Next page"
            className="rounded-md border border-line bg-card p-1 text-muted hover:text-ink"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          {selectedIds.size > 0 && (
            <span className="ml-1 rounded-full bg-lime px-2 py-0.5 font-mono text-[9px] font-medium text-ink">
              {selectedIds.size} selected
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => rotatePage(safeIndex)}
            title="Rotate current page 90°"
            className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-[10px] text-muted hover:text-ink"
          >
            <RotateCw className="h-3 w-3" /> Rotate
          </button>

          <button
            type="button"
            onClick={() => setGridView((v) => !v)}
            aria-pressed={gridView}
            className={cn(
              "inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] transition",
              gridView
                ? "border-ink bg-ink text-paper"
                : "border-line bg-card text-muted hover:text-ink",
            )}
          >
            <Grid2x2 className="h-3 w-3" /> Pages grid
          </button>

          <span className="mx-1 h-4 w-px bg-line" />

          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
            aria-label="Zoom out"
            className="rounded-md border border-line bg-card p-1 text-muted hover:text-ink"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="w-10 text-center font-mono text-[10px] text-muted">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
            aria-label="Zoom in"
            className="rounded-md border border-line bg-card p-1 text-muted hover:text-ink"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Fit page"
            className="rounded-md border border-line bg-card p-1 text-muted hover:text-ink"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="shrink-0 border-b border-coral/30 bg-coral/10 px-3 py-1.5 text-xs text-coral"
        >
          {error}
        </div>
      )}

      {/* Main Canvas OR All-Pages Grid View */}
      {gridView ? (
        <div className="min-h-0 flex-1 overflow-y-auto bg-paper-2/40 p-5">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {pages.map((p, idx) => {
              const thumbUrl =
                p.sourceId === "blank"
                  ? null
                  : thumbs[`${p.sourceId}:${p.sourcePageIndex}`];
              const isSelected = selectedIds.has(p.id);
              return (
                <div
                  key={p.id}
                  className={cn(
                    "group relative flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition",
                    idx === safeIndex
                      ? "border-brand ring-1 ring-brand/40"
                      : "border-line hover:border-ink/40",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveIndex(idx);
                      setGridView(false);
                    }}
                    className="flex h-[200px] items-center justify-center bg-paper-2/40 p-3"
                  >
                    {thumbUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={thumbUrl}
                        alt={`Page ${idx + 1}`}
                        style={{
                          transform: p.rotation
                            ? `rotate(${p.rotation}deg)`
                            : undefined,
                        }}
                        className="max-h-full max-w-full bg-white object-contain shadow"
                      />
                    ) : (
                      <span className="flex h-[150px] w-[110px] items-center justify-center border border-line bg-white font-mono text-[10px] text-muted">
                        Blank page
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePageSelect(p.id)}
                    aria-pressed={isSelected}
                    className={cn(
                      "absolute top-2 left-2 flex h-5 w-5 items-center justify-center rounded border text-[10px]",
                      isSelected
                        ? "border-ink bg-ink text-paper"
                        : "border-line bg-card/90 text-muted",
                    )}
                  >
                    {isSelected ? "✓" : ""}
                  </button>
                  <div className="flex items-center justify-between border-t border-line px-2.5 py-1.5">
                    <span className="font-mono text-[10px] text-muted">
                      Page {idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => movePage(idx, -1)}
                        className="rounded p-1 text-muted hover:text-ink"
                        aria-label="Move earlier"
                      >
                        <ChevronLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === pages.length - 1}
                        onClick={() => movePage(idx, 1)}
                        className="rounded p-1 text-muted hover:text-ink"
                        aria-label="Move later"
                      >
                        <ChevronRight className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => rotatePage(idx)}
                        className="rounded p-1 text-muted hover:text-ink"
                        aria-label="Rotate"
                      >
                        <RotateCw className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicatePage(idx)}
                        className="rounded p-1 text-muted hover:text-ink"
                        aria-label="Duplicate"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={pages.length <= 1}
                        onClick={() => deletePage(idx)}
                        className="rounded p-1 text-muted hover:text-coral"
                        aria-label="Delete"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        activePage && (
          <PdfCanvas
            pdfProxy={activeProxy}
            page={activePage}
            pageIndex={safeIndex}
            totalPages={pages.length}
            zoom={zoom}
            tool={activeTool}
            style={style}
            settings={settings}
            selectedAnnId={selectedAnnId}
            activeStamp={activeStamp}
            onSelectAnn={setSelectedAnnId}
            onAddAnnotation={addAnnotation}
            onUpdateAnnotation={updateAnnotation}
            onDeleteAnnotation={deleteAnnotation}
            onUpdateCrop={updateCrop}
            onSwitchToSelect={() => setActiveTool("select")}
            onDetectedBlocks={setDetectedBlocks}
          />
        )
      )}

      {/* Bottom Filmstrip (like Video Studio's VideoTimeline) */}
      <PdfPageStrip
        pages={pages}
        activeIndex={safeIndex}
        selectedIds={selectedIds}
        thumbs={thumbs}
        onSelectPage={(idx) => {
          setActiveIndex(idx);
          setSelectedAnnId(null);
        }}
        onToggleSelect={togglePageSelect}
        onMovePage={movePage}
        onRotatePage={rotatePage}
        onDuplicatePage={duplicatePage}
        onDeletePage={deletePage}
        onAddBlankPage={() => insertBlankPage(pages.length - 1)}
        onMergePdf={() => appendInputRef.current?.click()}
      />
    </div>
  );

  const inspector = (
    <PdfInspector
      tool={activeTool}
      hasDoc={hasDoc}
      pages={pages}
      activeIndex={safeIndex}
      selectedIds={selectedIds}
      sources={[...sources.values()]}
      settings={settings}
      style={style}
      selectedAnn={selectedAnn}
      activeStamp={activeStamp}
      forms={forms}
      docInfo={docInfo}
      extractedText={extractedText}
      extractingText={extractingText}
      busy={busy}
      onStyleChange={(patch) => setStyle((prev) => ({ ...prev, ...patch }))}
      onSettingsChange={(updater) =>
        commit((prev) => ({ ...prev, settings: updater(prev.settings) }))
      }
      onUpdateSelectedAnn={(updater) => {
        if (!selectedAnnId) return;
        updateAnnotation(selectedAnnId, updater, true);
      }}
      onDeleteSelectedAnn={() => {
        if (!selectedAnnId) return;
        deleteAnnotation(selectedAnnId);
      }}
      onClearPageAnnotations={(kind) => {
        commit((prev) => ({
          ...prev,
          pages: prev.pages.map((p, idx) =>
            idx === safeIndex
              ? {
                  ...p,
                  annotations: kind
                    ? p.annotations.filter((a) => a.kind !== kind)
                    : [],
                }
              : p,
          ),
        }));
        setSelectedAnnId(null);
      }}
      onClearAllRedactions={() => {
        commit((prev) => ({
          ...prev,
          pages: prev.pages.map((p) => ({
            ...p,
            annotations: p.annotations.filter((a) => a.kind !== "redact"),
          })),
        }));
      }}
      onSelectStamp={(stamp) => setActiveStamp(stamp)}
      onRotateSelected={rotateSelected}
      onDuplicateCurrent={() => duplicatePage(safeIndex)}
      onDeleteSelected={deleteSelected}
      onInsertBlank={() => insertBlankPage(safeIndex)}
      onReverseOrder={() =>
        commit((prev) => ({ ...prev, pages: [...prev.pages].reverse() }))
      }
      onMergePdf={() => appendInputRef.current?.click()}
      onUpdateCrop={updateCrop}
      onApplyCropAll={applyCropAll}
      onExtractSelected={() => void handleExtractSelected()}
      onSplitRanges={(ranges) => void handleSplitRanges(ranges)}
      onSplitAllZip={() => void handleSplitAllZip()}
      onExtractText={() => void handleExtractText()}
      onCopyBase64={() => void handleCopyBase64()}
      onCreateBlank={() => void handleCreateBlank()}
      onCreateFromImages={(files) => void handleCreateFromImages(files)}
      onCreateFromText={(text, size) => void handleCreateFromText(text, size)}
      onCreateFromBase64={(b64) => void handleCreateFromBase64(b64)}
      detectedBlocksCount={detectedBlocks.length}
      onFindReplacePage={handleFindReplacePage}
      onRevertTextEdit={deleteAnnotation}
      onSelectAnn={setSelectedAnnId}
      onInsertBlock={handleInsertBlock}
    />
  );

  return (
    <>
      <input
        ref={replaceInputRef}
        type="file"
        accept="application/pdf"
        multiple
        className="sr-only"
        onChange={(e) => {
          void loadPdfFiles(e.target.files, "replace");
          e.target.value = "";
        }}
      />
      <input
        ref={appendInputRef}
        type="file"
        accept="application/pdf"
        multiple
        className="sr-only"
        onChange={(e) => {
          void loadPdfFiles(e.target.files, "append");
          e.target.value = "";
        }}
      />

      <PdfWorkspace
        label="PDF studio"
        actionLabel={ACTIONS.find((a) => a.id === activeTool)?.label}
        variant={variant}
        busy={busy}
        exportProgress={exportProgress}
        canUndo={past.length > 0}
        canRedo={future.length > 0}
        onUndo={undo}
        onRedo={redo}
        onAddPdf={() => appendInputRef.current?.click()}
        onReplace={() => replaceInputRef.current?.click()}
        onClear={clearAll}
        asset={
          hasDoc ? { name: primaryFilename, detail: assetDetail } : null
        }
        actions={ACTIONS}
        active={activeTool}
        onSelect={(id) => {
          setActiveTool(id as PdfToolId);
          setError("");
          if (id === "highlight") {
            setStyle((s) => ({ ...s, color: "#facc15" }));
          } else if (id === "text") {
            setStyle((s) => ({
              ...s,
              color: s.color === "#facc15" ? "#1c1813" : s.color,
            }));
          } else if (id === "rect" || id === "ellipse" || id === "arrow") {
            setStyle((s) => ({
              ...s,
              color: s.color === "#facc15" ? "#dc2626" : s.color,
            }));
          }
        }}
        stage={stage}
        inspector={inspector}
        exportConfig={{
          title: "Export PDF",
          description:
            "Save your edited PDF with all annotations, signatures, page edits and overlays — or export pages as images, split PDFs or text.",
          formats: [
            { id: "pdf", label: "PDF", detail: "Vector edits & annotations" },
            {
              id: "pdf-compressed",
              label: "Compressed PDF",
              detail: "Optimised object streams",
            },
            {
              id: "pdf-flat",
              label: "Flattened PDF",
              detail: "Locks marks & redactions",
            },
            { id: "png-zip", label: "PNG pages", detail: "ZIP of lossless PNGs" },
            { id: "jpeg-zip", label: "JPEG pages", detail: "ZIP of smaller JPEGs" },
            { id: "split-zip", label: "Split PDFs", detail: "One PDF per page (ZIP)" },
            { id: "txt", label: "Plain text", detail: "Extracted .txt file" },
          ],
          sizes: [
            { id: "1", label: "1×", detail: "Screen (72 dpi)" },
            { id: "2", label: "2×", detail: "Sharp (144 dpi)" },
            { id: "3", label: "3×", detail: "Print (216 dpi)" },
          ],
          qualities: [
            { id: "0.75", label: "Smaller", value: 0.75 },
            { id: "0.9", label: "Balanced", value: 0.9 },
            { id: "0.96", label: "High", value: 0.96 },
          ],
          defaultFormat: "pdf",
          defaultSize: "2",
          defaultQuality: "0.9",
          supportsPassword: true,
          defaultProtected: Boolean(protectedSource),
          defaultPassword: protectedSource?.password ?? "",
        }}
        onExport={handleStudioExport}
      />

      {/* Password prompt modal when opening a protected PDF */}
      {passwordPrompt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdf-unlock-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!unlockInput) return;
              void loadPdfFiles(
                passwordPrompt.files,
                passwordPrompt.mode,
                unlockInput,
              );
            }}
            className="w-full max-w-md rounded-2xl border border-line bg-paper p-6 text-ink shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-ink/10 bg-lime/30 text-brand">
                <Lock size={18} />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand">
                  Protected PDF
                </p>
                <h2
                  id="pdf-unlock-title"
                  className="mt-0.5 font-serif text-2xl leading-tight"
                >
                  Enter password to unlock
                </h2>
                <p className="mt-1 truncate text-xs text-muted">
                  {passwordPrompt.filename}
                </p>
              </div>
            </div>

            <div className="relative mt-4">
              <input
                type={showUnlockPassword ? "text" : "password"}
                autoFocus
                value={unlockInput}
                onChange={(e) => setUnlockInput(e.target.value)}
                placeholder="PDF password"
                className="w-full rounded-xl border border-line bg-card py-2.5 pr-10 pl-3 text-sm text-ink outline-none focus:border-brand"
              />
              <button
                type="button"
                onClick={() => setShowUnlockPassword((v) => !v)}
                aria-label={showUnlockPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-muted hover:text-ink"
              >
                {showUnlockPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            {passwordPrompt.incorrect && (
              <p
                role="alert"
                className="mt-2 rounded-lg border border-coral/30 bg-coral/10 px-3 py-1.5 text-xs text-coral"
              >
                Incorrect password. Please try again.
              </p>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setPasswordPrompt(null);
                  setUnlockInput("");
                }}
                className="rounded-lg px-3 py-2 text-xs text-muted hover:bg-paper-2 hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!unlockInput || busy}
                className="depth-ink rounded-lg bg-ink px-4 py-2 text-xs font-medium text-paper hover:bg-ink-soft disabled:opacity-40"
              >
                {busy ? "Unlocking…" : "Unlock PDF"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
