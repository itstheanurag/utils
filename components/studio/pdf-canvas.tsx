"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  List,
  ListOrdered,
  Square,
  Trash2,
} from "lucide-react";
import { paintPdfOverlaysToCanvas } from "@/lib/ops/pdf/studio-renderer";
import {
  extractEditableTextBlocks,
  sampleBlockColorsFromCanvas,
} from "@/lib/ops/pdf/text-blocks";
import {
  annotationBounds,
  createStudioId,
  type PdfAnnotation,
  type PdfCropBox,
  type PdfDetectedTextBlock,
  type PdfDocumentSettings,
  type PdfFontFamily,
  type PdfPageItem,
  type PdfTextEditAnnotation,
  type PdfToolId,
} from "@/lib/ops/pdf/studio-types";
import { clamp, cn } from "@/lib/utils";

export type PdfDrawStyle = {
  color: string;
  fillColor: string;
  strokeWidth: number;
  fontSize: number;
  fontFamily: PdfFontFamily;
  bold: boolean;
  italic: boolean;
  opacity: number;
  defaultText: string;
};

type Props = {
  pdfProxy: PDFDocumentProxy | null;
  page: PdfPageItem;
  pageIndex: number;
  totalPages: number;
  zoom: number;
  tool: PdfToolId;
  style: PdfDrawStyle;
  settings: PdfDocumentSettings;
  selectedAnnId: string | null;
  activeStamp: { dataUrl: string; name: string; isSignature?: boolean } | null;
  onSelectAnn: (id: string | null) => void;
  onAddAnnotation: (ann: PdfAnnotation) => void;
  onUpdateAnnotation: (
    id: string,
    updater: (ann: PdfAnnotation) => PdfAnnotation,
    commit?: boolean,
  ) => void;
  onDeleteAnnotation: (id: string) => void;
  onUpdateCrop: (crop: PdfCropBox | undefined) => void;
  onSwitchToSelect?: () => void;
  onDetectedBlocks?: (blocks: PdfDetectedTextBlock[]) => void;
};

const DRAW_TOOLS = new Set<PdfToolId>([
  "text",
  "draw",
  "highlight",
  "arrow",
  "rect",
  "ellipse",
  "whiteout",
  "redact",
  "sign",
  "stamp",
]);

function hitTestAnnotation(ann: PdfAnnotation, x: number, y: number): boolean {
  const b = annotationBounds(ann);
  const pad = 0.012;
  return (
    x >= b.x - pad &&
    x <= b.x + b.width + pad &&
    y >= b.y - pad &&
    y <= b.y + b.height + pad
  );
}

function translateAnnotation(
  ann: PdfAnnotation,
  dx: number,
  dy: number,
): PdfAnnotation {
  switch (ann.kind) {
    case "draw":
      return {
        ...ann,
        points: ann.points.map((p) => ({
          x: clamp(p.x + dx, 0, 1),
          y: clamp(p.y + dy, 0, 1),
        })),
      };
    case "arrow":
    case "line":
      return {
        ...ann,
        x1: clamp(ann.x1 + dx, 0, 1),
        y1: clamp(ann.y1 + dy, 0, 1),
        x2: clamp(ann.x2 + dx, 0, 1),
        y2: clamp(ann.y2 + dy, 0, 1),
      };
    case "text":
      return {
        ...ann,
        x: clamp(ann.x + dx, 0, 0.95),
        y: clamp(ann.y + dy, 0, 0.95),
      };
    case "text-edit":
      return {
        ...ann,
        x: clamp(ann.x + dx, 0, 0.95),
        y: clamp(ann.y + dy, 0, 0.95),
      };
    case "highlight":
    case "rect":
    case "ellipse":
    case "whiteout":
    case "redact":
    case "table":
    case "image":
      return {
        ...ann,
        x: clamp(ann.x + dx, 0, 1 - ann.width),
        y: clamp(ann.y + dy, 0, 1 - ann.height),
      };
  }
}

export function PdfCanvas({
  pdfProxy,
  page,
  pageIndex,
  totalPages,
  zoom,
  tool,
  style,
  settings,
  selectedAnnId,
  activeStamp,
  onSelectAnn,
  onAddAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
  onUpdateCrop,
  onSwitchToSelect,
  onDetectedBlocks,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const baseCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const [viewerWidth, setViewerWidth] = useState(720);
  const [canvasSize, setCanvasSize] = useState({ width: 595, height: 842 });
  const [draft, setDraft] = useState<PdfAnnotation | null>(null);
  const [regionDraft, setRegionDraft] = useState<PdfCropBox | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [detectedBlocks, setDetectedBlocks] = useState<PdfDetectedTextBlock[]>([]);
  const [imageTick, setImageTick] = useState(0);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());

  const dragStateRef = useRef<
    | null
    | { mode: "create"; startX: number; startY: number; draft: PdfAnnotation }
    | { mode: "edit-region"; startX: number; startY: number; box: PdfCropBox }
    | { mode: "move"; id: string; lastX: number; lastY: number }
    | {
        mode: "resize";
        id: string;
        corner: "nw" | "ne" | "sw" | "se";
        startX: number;
        startY: number;
        orig: PdfAnnotation;
      }
    | {
        mode: "crop";
        handle: "move" | "nw" | "ne" | "sw" | "se";
        startX: number;
        startY: number;
        orig: PdfCropBox;
      }
  >(null);

  // Measure available container width
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 100) setViewerWidth(w);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Preload image/signature dataUrls for overlay rendering
  useEffect(() => {
    for (const ann of page.annotations) {
      if (ann.kind === "image" && !imageCacheRef.current.has(ann.dataUrl)) {
        const img = new Image();
        img.onload = () => setImageTick((t) => t + 1);
        img.src = ann.dataUrl;
        imageCacheRef.current.set(ann.dataUrl, img);
      }
    }
  }, [page.annotations]);

  // Render base PDF page onto baseCanvas
  useEffect(() => {
    let cancelled = false;
    let renderTask: { cancel?: () => void; promise: Promise<void> } | null = null;

    const run = async () => {
      const canvas = baseCanvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (page.sourceId === "blank" || !pdfProxy) {
        const bw = page.blankSize?.width ?? 595.28;
        const bh = page.blankSize?.height ?? 841.89;
        const swapped = page.rotation === 90 || page.rotation === 270;
        const naturalW = swapped ? bh : bw;
        const naturalH = swapped ? bw : bh;
        const fit = Math.min(1.4, Math.max(0.25, (viewerWidth - 64) / naturalW));
        const scale = clamp(fit * zoom, 0.25, 3);
        const cssW = Math.ceil(naturalW * scale);
        const cssH = Math.ceil(naturalH * scale);
        canvas.width = Math.ceil(cssW * dpr);
        canvas.height = Math.ceil(cssH * dpr);
        canvas.style.width = `${cssW}px`;
        canvas.style.height = `${cssH}px`;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        if (!cancelled) setCanvasSize({ width: cssW, height: cssH });
        return;
      }

      const pdfPage = await pdfProxy.getPage(page.sourcePageIndex + 1);
      if (cancelled) return;
      const totalRot = ((pdfPage.rotate || 0) + page.rotation) % 360;
      const base = pdfPage.getViewport({ scale: 1, rotation: totalRot });
      const fit = Math.min(1.4, Math.max(0.25, (viewerWidth - 64) / base.width));
      const cssScale = clamp(fit * zoom, 0.25, 3);
      const cssW = Math.ceil(base.width * cssScale);
      const cssH = Math.ceil(base.height * cssScale);
      const viewport = pdfPage.getViewport({
        scale: cssScale * dpr,
        rotation: totalRot,
      });

      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      renderTask = pdfPage.render({ canvas, canvasContext: ctx, viewport });
      await renderTask.promise;
      if (!cancelled) setCanvasSize({ width: cssW, height: cssH });
    };

    void run().catch(() => {
      // Ignore cancelled pdfjs renders during rapid zoom/page switching.
    });

    return () => {
      cancelled = true;
      renderTask?.cancel?.();
    };
  }, [pdfProxy, page.sourceId, page.sourcePageIndex, page.rotation, page.blankSize, zoom, viewerWidth]);

  // Extract editable PDF text blocks whenever the page or edit-text tool is active
  useEffect(() => {
    if (tool !== "edit-text" || page.sourceId === "blank" || !pdfProxy) {
      setDetectedBlocks([]);
      onDetectedBlocks?.([]);
      return;
    }
    let cancelled = false;
    const run = async () => {
      try {
        const pdfPage = await pdfProxy.getPage(page.sourcePageIndex + 1);
        if (cancelled) return;
        const blocks = await extractEditableTextBlocks(pdfPage, page.rotation);
        if (!cancelled) {
          setDetectedBlocks(blocks);
          onDetectedBlocks?.(blocks);
        }
      } catch {
        if (!cancelled) {
          setDetectedBlocks([]);
          onDetectedBlocks?.([]);
        }
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [tool, pdfProxy, page.sourceId, page.sourcePageIndex, page.rotation, onDetectedBlocks]);

  // Render live annotations + watermark + page numbers + header/footer onto overlayCanvas
  useEffect(() => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.ceil(canvasSize.width * dpr);
    canvas.height = Math.ceil(canvasSize.height * dpr);
    canvas.style.width = `${canvasSize.width}px`;
    canvas.style.height = `${canvasSize.height}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(dpr, dpr);

    const visibleAnnotations = editingTextId
      ? page.annotations.filter((a) => a.id !== editingTextId)
      : page.annotations;
    const effectivePage: PdfPageItem = draft
      ? { ...page, annotations: [...visibleAnnotations, draft] }
      : { ...page, annotations: visibleAnnotations };

    paintPdfOverlaysToCanvas(
      ctx,
      canvasSize.width,
      canvasSize.height,
      effectivePage,
      pageIndex,
      totalPages,
      settings,
      imageCacheRef.current,
    );
    ctx.restore();
  }, [page, pageIndex, totalPages, settings, draft, canvasSize, imageTick, editingTextId]);

  const selectedAnn = useMemo(
    () => page.annotations.find((a) => a.id === selectedAnnId) ?? null,
    [page.annotations, selectedAnnId],
  );
  const selectedBounds = selectedAnn ? annotationBounds(selectedAnn) : null;

  function toNorm(e: React.PointerEvent): { x: number; y: number } {
    const el = overlayCanvasRef.current;
    if (!el) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    return {
      x: clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1),
      y: clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0, 1),
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (e.button !== 0) return;
    const pt = toNorm(e);
    setEditingTextId(null);

    if (tool === "select") {
      // Hit-test topmost annotation first
      for (let i = page.annotations.length - 1; i >= 0; i--) {
        const ann = page.annotations[i];
        if (hitTestAnnotation(ann, pt.x, pt.y)) {
          onSelectAnn(ann.id);
          e.currentTarget.setPointerCapture(e.pointerId);
          dragStateRef.current = {
            mode: "move",
            id: ann.id,
            lastX: pt.x,
            lastY: pt.y,
          };
          return;
        }
      }
      onSelectAnn(null);
      return;
    }

    if (tool === "text") {
      // If clicking directly on an existing text box, edit it instead of stacking a new one
      for (let i = page.annotations.length - 1; i >= 0; i--) {
        const existing = page.annotations[i];
        if (existing.kind === "text" && hitTestAnnotation(existing, pt.x, pt.y)) {
          onSelectAnn(existing.id);
          setEditingTextId(existing.id);
          return;
        }
      }
      const x = clamp(pt.x, 0.04, 0.72);
      const y = clamp(pt.y, 0.03, 0.92);
      const width = clamp(1 - x - 0.06, 0.3, 0.84);
      const id = createStudioId();
      const ann: PdfAnnotation = {
        id,
        kind: "text",
        x,
        y,
        width,
        text: style.defaultText || "",
        fontSize: style.fontSize,
        color: style.color,
        fontFamily: style.fontFamily,
        bold: style.bold,
        italic: style.italic,
        opacity: style.opacity,
      };
      onAddAnnotation(ann);
      onSelectAnn(id);
      setEditingTextId(id);
      return;
    }

    if (tool === "sign" || tool === "stamp") {
      if (!activeStamp) return;
      const w = tool === "sign" ? 0.26 : 0.24;
      const h = tool === "sign" ? 0.09 : 0.09;
      const id = createStudioId();
      const ann: PdfAnnotation = {
        id,
        kind: "image",
        x: clamp(pt.x - w / 2, 0.02, 1 - w - 0.02),
        y: clamp(pt.y - h / 2, 0.02, 1 - h - 0.02),
        width: w,
        height: h,
        dataUrl: activeStamp.dataUrl,
        name: activeStamp.name,
        isSignature: activeStamp.isSignature,
        opacity: style.opacity,
      };
      onAddAnnotation(ann);
      onSelectAnn(id);
      onSwitchToSelect?.();
      return;
    }

    if (tool === "edit-text") {
      // Clicking outside detected blocks lets the user drag-select any image/slide region to edit in place
      onSelectAnn(null);
      e.currentTarget.setPointerCapture(e.pointerId);
      const box: PdfCropBox = { x: pt.x, y: pt.y, width: 0.005, height: 0.005 };
      setRegionDraft(box);
      dragStateRef.current = {
        mode: "edit-region",
        startX: pt.x,
        startY: pt.y,
        box,
      };
      return;
    }

    if (!DRAW_TOOLS.has(tool)) return;

    // Clicking outside the previously selected shape deselects it and starts a new shape
    onSelectAnn(null);
    e.currentTarget.setPointerCapture(e.pointerId);
    const id = createStudioId();
    let initial: PdfAnnotation;

    if (tool === "draw") {
      initial = {
        id,
        kind: "draw",
        points: [pt],
        color: style.color,
        strokeWidth: style.strokeWidth,
        opacity: style.opacity,
      };
    } else if (tool === "arrow") {
      initial = {
        id,
        kind: "arrow",
        x1: pt.x,
        y1: pt.y,
        x2: pt.x,
        y2: pt.y,
        color: style.color,
        strokeWidth: style.strokeWidth,
        opacity: style.opacity,
      };
    } else {
      initial = {
        id,
        kind: tool as "highlight" | "rect" | "ellipse" | "whiteout" | "redact",
        x: pt.x,
        y: pt.y,
        width: 0.005,
        height: 0.005,
        color:
          tool === "whiteout"
            ? "#ffffff"
            : tool === "redact"
              ? "#000000"
              : style.color,
        fillColor: style.fillColor,
        strokeWidth: style.strokeWidth,
        opacity: tool === "highlight" ? 0.35 : style.opacity,
      };
    }

    setDraft(initial);
    dragStateRef.current = {
      mode: "create",
      startX: pt.x,
      startY: pt.y,
      draft: initial,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const state = dragStateRef.current;
    if (!state) return;
    const pt = toNorm(e);

    if (state.mode === "move") {
      const dx = pt.x - state.lastX;
      const dy = pt.y - state.lastY;
      state.lastX = pt.x;
      state.lastY = pt.y;
      onUpdateAnnotation(
        state.id,
        (ann) => translateAnnotation(ann, dx, dy),
        false,
      );
      return;
    }

    if (state.mode === "edit-region") {
      const box: PdfCropBox = {
        x: Math.min(state.startX, pt.x),
        y: Math.min(state.startY, pt.y),
        width: Math.abs(pt.x - state.startX),
        height: Math.abs(pt.y - state.startY),
      };
      state.box = box;
      setRegionDraft(box);
      return;
    }

    if (state.mode === "create") {
      const cur = state.draft;
      let next: PdfAnnotation = cur;
      if (cur.kind === "draw") {
        next = { ...cur, points: [...cur.points, pt] };
      } else if (cur.kind === "arrow" || cur.kind === "line") {
        next = { ...cur, x2: pt.x, y2: pt.y };
      } else if (
        cur.kind === "highlight" ||
        cur.kind === "rect" ||
        cur.kind === "ellipse" ||
        cur.kind === "whiteout" ||
        cur.kind === "redact"
      ) {
        next = {
          ...cur,
          x: Math.min(state.startX, pt.x),
          y: Math.min(state.startY, pt.y),
          width: Math.abs(pt.x - state.startX),
          height: Math.abs(pt.y - state.startY),
        };
      }
      state.draft = next;
      setDraft(next);
    }
  }

  function handlePointerUp() {
    const state = dragStateRef.current;
    if (!state) return;
    dragStateRef.current = null;

    if (state.mode === "move") {
      onUpdateAnnotation(state.id, (ann) => ann, true);
      return;
    }

    if (state.mode === "edit-region") {
      const rawBox = state.box;
      setRegionDraft(null);
      // Support both drag-to-select a region AND simple click on image-only pages
      const isClick = rawBox.width <= 0.015 && rawBox.height <= 0.01;
      const box: PdfCropBox = isClick
        ? {
            x: clamp(state.startX, 0.02, 0.72),
            y: clamp(state.startY - 0.015, 0.02, 0.94),
            width: clamp(1 - state.startX - 0.06, 0.22, 0.36),
            height: 0.032,
          }
        : rawBox;
      if (box.width > 0.015 && box.height > 0.01) {
        const sampled = sampleBlockColorsFromCanvas(baseCanvasRef.current, box);
        const estFontSize = clamp(Math.round(box.height * 841.89 * 0.72), 8, 72);
        const id = createStudioId();
        const next: PdfTextEditAnnotation = {
          id,
          kind: "text-edit",
          blockKey: `region:${id}`,
          origX: box.x,
          origY: box.y,
          origWidth: box.width,
          origHeight: box.height,
          originalText: "",
          x: box.x,
          y: box.y,
          width: box.width,
          height: box.height,
          text: "",
          fontSize: estFontSize,
          color: sampled.textColor,
          bgColor: sampled.bgColor,
          fontFamily: style.fontFamily,
          bold: style.bold,
          italic: style.italic,
          opacity: 1,
        };
        onAddAnnotation(next);
        onSelectAnn(id);
        setEditingTextId(id);
      }
      return;
    }

    if (state.mode === "create") {
      const finalAnn = state.draft;
      setDraft(null);
      const b = annotationBounds(finalAnn);
      if (b.width > 0.008 || b.height > 0.008) {
        onAddAnnotation(finalAnn);
        onSelectAnn(finalAnn.id);
      }
    }
  }

  function handleDoubleClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const el = overlayCanvasRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    const y = clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0, 1);
    for (let i = page.annotations.length - 1; i >= 0; i--) {
      const ann = page.annotations[i];
      if (
        (ann.kind === "text" || ann.kind === "text-edit") &&
        hitTestAnnotation(ann, x, y)
      ) {
        onSelectAnn(ann.id);
        setEditingTextId(ann.id);
        return;
      }
    }
  }

  function handleClickDetectedBlock(block: PdfDetectedTextBlock) {
    const existing = page.annotations.find(
      (a): a is PdfTextEditAnnotation =>
        a.kind === "text-edit" && a.blockKey === block.key,
    );
    if (existing) {
      onSelectAnn(existing.id);
      setEditingTextId(existing.id);
      return;
    }
    const sampled = sampleBlockColorsFromCanvas(baseCanvasRef.current, block);
    const id = createStudioId();
    const next: PdfTextEditAnnotation = {
      id,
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
      text: block.text,
      fontSize: block.fontSize,
      color: sampled.textColor,
      bgColor: sampled.bgColor,
      fontFamily: block.fontFamily,
      bold: block.bold,
      italic: block.italic,
      opacity: 1,
    };
    onAddAnnotation(next);
    onSelectAnn(id);
    setEditingTextId(id);
  }

  // Direct move of currently selected annotation via its selection frame
  function startMoveSelected(e: React.PointerEvent) {
    if (!selectedAnn || e.button !== 0) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const pt = toNorm(e);
    dragStateRef.current = {
      mode: "move",
      id: selectedAnn.id,
      lastX: pt.x,
      lastY: pt.y,
    };
  }

  function moveSelected(e: React.PointerEvent) {
    const state = dragStateRef.current;
    if (!state || state.mode !== "move") return;
    e.stopPropagation();
    const pt = toNorm(e);
    const dx = pt.x - state.lastX;
    const dy = pt.y - state.lastY;
    state.lastX = pt.x;
    state.lastY = pt.y;
    onUpdateAnnotation(
      state.id,
      (ann) => translateAnnotation(ann, dx, dy),
      false,
    );
  }

  function endMoveSelected(e: React.PointerEvent) {
    const state = dragStateRef.current;
    if (!state || state.mode !== "move") return;
    e.stopPropagation();
    dragStateRef.current = null;
    onUpdateAnnotation(state.id, (ann) => ann, true);
  }

  // 4-corner resize handle pointer dragging for selected annotation
  function startResize(
    e: React.PointerEvent,
    corner: "nw" | "ne" | "sw" | "se",
  ) {
    if (!selectedAnn) return;
    e.stopPropagation();
    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);
    const pt = toNorm(e);
    dragStateRef.current = {
      mode: "resize",
      id: selectedAnn.id,
      corner,
      startX: pt.x,
      startY: pt.y,
      orig: selectedAnn,
    };
  }

  function moveResize(e: React.PointerEvent) {
    const state = dragStateRef.current;
    if (!state || state.mode !== "resize") return;
    e.stopPropagation();
    const pt = toNorm(e);
    const dx = pt.x - state.startX;
    const dy = pt.y - state.startY;
    const orig = state.orig;
    const corner = state.corner;

    onUpdateAnnotation(
      state.id,
      () => {
        if (orig.kind === "text") {
          if (corner === "nw" || corner === "sw") {
            const nx = clamp(orig.x + dx, 0, orig.x + orig.width - 0.08);
            return { ...orig, x: nx, width: orig.width + (orig.x - nx) };
          }
          return {
            ...orig,
            width: clamp(orig.width + dx, 0.08, 1 - orig.x),
          };
        }
        if (
          orig.kind === "image" ||
          orig.kind === "table" ||
          orig.kind === "rect" ||
          orig.kind === "ellipse" ||
          orig.kind === "highlight" ||
          orig.kind === "whiteout" ||
          orig.kind === "redact"
        ) {
          let x = orig.x;
          let y = orig.y;
          let width = orig.width;
          let height = orig.height;
          if (corner === "nw" || corner === "sw") {
            const nx = clamp(orig.x + dx, 0, orig.x + orig.width - 0.02);
            width = orig.width + (orig.x - nx);
            x = nx;
          } else {
            width = clamp(orig.width + dx, 0.02, 1 - orig.x);
          }
          if (corner === "nw" || corner === "ne") {
            const ny = clamp(orig.y + dy, 0, orig.y + orig.height - 0.015);
            height = orig.height + (orig.y - ny);
            y = ny;
          } else {
            height = clamp(orig.height + dy, 0.015, 1 - orig.y);
          }
          return { ...orig, x, y, width, height };
        }
        return orig;
      },
      false,
    );
  }

  function endResize(e: React.PointerEvent) {
    const state = dragStateRef.current;
    if (!state || state.mode !== "resize") return;
    e.stopPropagation();
    dragStateRef.current = null;
    onUpdateAnnotation(state.id, (ann) => ann, true);
  }

  // Crop box pointer dragging
  const activeCrop: PdfCropBox = page.crop ?? {
    x: 0.05,
    y: 0.05,
    width: 0.9,
    height: 0.9,
  };

  function startCropDrag(
    e: React.PointerEvent,
    handle: "move" | "nw" | "ne" | "sw" | "se",
  ) {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const pt = toNorm(e);
    dragStateRef.current = {
      mode: "crop",
      handle,
      startX: pt.x,
      startY: pt.y,
      orig: { ...activeCrop },
    };
  }

  function moveCropDrag(e: React.PointerEvent) {
    const state = dragStateRef.current;
    if (!state || state.mode !== "crop") return;
    e.stopPropagation();
    const pt = toNorm(e);
    const dx = pt.x - state.startX;
    const dy = pt.y - state.startY;
    const o = state.orig;
    let { x, y, width, height } = o;

    if (state.handle === "move") {
      x = clamp(o.x + dx, 0, 1 - o.width);
      y = clamp(o.y + dy, 0, 1 - o.height);
    } else if (state.handle === "nw") {
      const nx = clamp(o.x + dx, 0, o.x + o.width - 0.1);
      const ny = clamp(o.y + dy, 0, o.y + o.height - 0.1);
      width = o.width + (o.x - nx);
      height = o.height + (o.y - ny);
      x = nx;
      y = ny;
    } else if (state.handle === "ne") {
      const ny = clamp(o.y + dy, 0, o.y + o.height - 0.1);
      width = clamp(o.width + dx, 0.1, 1 - o.x);
      height = o.height + (o.y - ny);
      y = ny;
    } else if (state.handle === "sw") {
      const nx = clamp(o.x + dx, 0, o.x + o.width - 0.1);
      width = o.width + (o.x - nx);
      height = clamp(o.height + dy, 0.1, 1 - o.y);
      x = nx;
    } else if (state.handle === "se") {
      width = clamp(o.width + dx, 0.1, 1 - o.x);
      height = clamp(o.height + dy, 0.1, 1 - o.y);
    }

    onUpdateCrop({ x, y, width, height });
  }

  function endCropDrag(e: React.PointerEvent) {
    const state = dragStateRef.current;
    if (!state || state.mode !== "crop") return;
    e.stopPropagation();
    dragStateRef.current = null;
  }

  const editingAnn =
    editingTextId &&
    selectedAnn?.id === editingTextId &&
    (selectedAnn.kind === "text" || selectedAnn.kind === "text-edit")
      ? selectedAnn
      : null;

  const editedBlockKeys = useMemo(
    () =>
      new Set(
        page.annotations
          .filter((a): a is PdfTextEditAnnotation => a.kind === "text-edit")
          .map((a) => a.blockKey),
      ),
    [page.annotations],
  );

  return (
    <div
      ref={containerRef}
      className="relative min-h-0 flex-1 overflow-auto bg-paper-2/40 p-5"
    >
      <div
        className="relative mx-auto w-fit shadow-[0_18px_48px_-22px_rgba(28,24,19,0.45)]"
        style={{ width: canvasSize.width, height: canvasSize.height }}
      >
        <canvas
          ref={baseCanvasRef}
          className="block max-w-none bg-white"
          aria-label={`PDF page ${pageIndex + 1}`}
        />

        <canvas
          ref={overlayCanvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onDoubleClick={handleDoubleClick}
          className={cn(
            "absolute inset-0 block max-w-none touch-none",
            tool === "select"
              ? "cursor-default"
              : tool === "text"
                ? "cursor-text"
                : tool === "edit-text" || DRAW_TOOLS.has(tool)
                  ? "cursor-crosshair"
                  : "cursor-default",
          )}
        />

        {/* Drag-to-edit region preview box in Edit Text mode */}
        {regionDraft && (
          <div
            className="pointer-events-none absolute z-20 border-2 border-dashed border-brand bg-brand/10"
            style={{
              left: regionDraft.x * canvasSize.width,
              top: regionDraft.y * canvasSize.height,
              width: regionDraft.width * canvasSize.width,
              height: regionDraft.height * canvasSize.height,
            }}
          />
        )}

        {/* Selected annotation frame: hover to move, 4 corners to resize, click outside to draw new */}
        {selectedAnn && selectedBounds && tool !== "crop" && !editingAnn && (
          <div
            onPointerDown={startMoveSelected}
            onPointerMove={moveSelected}
            onPointerUp={endMoveSelected}
            onDoubleClick={(e) => {
              if (selectedAnn.kind === "text" || selectedAnn.kind === "text-edit") {
                e.stopPropagation();
                setEditingTextId(selectedAnn.id);
              }
            }}
            title="Drag to move · drag corners to resize"
            className="pointer-events-auto absolute z-20 cursor-move border border-dashed border-brand bg-brand/5 touch-none"
            style={{
              left: selectedBounds.x * canvasSize.width - 3,
              top: selectedBounds.y * canvasSize.height - 3,
              width: selectedBounds.width * canvasSize.width + 6,
              height: selectedBounds.height * canvasSize.height + 6,
            }}
          >
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onDeleteAnnotation(selectedAnn.id);
              }}
              aria-label="Delete annotation"
              className="pointer-events-auto absolute -top-3 -right-3 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white bg-ink text-paper shadow hover:bg-coral"
            >
              <Trash2 className="h-3 w-3" />
            </button>

            {selectedAnn.kind !== "draw" &&
              selectedAnn.kind !== "arrow" &&
              selectedAnn.kind !== "line" &&
              selectedAnn.kind !== "text-edit" &&
              (["nw", "ne", "sw", "se"] as const).map((corner) => (
                <span
                  key={corner}
                  role="slider"
                  aria-label={`Resize annotation (${corner})`}
                  aria-valuenow={Math.round(selectedBounds.width * 100)}
                  tabIndex={0}
                  onPointerDown={(e) => startResize(e, corner)}
                  onPointerMove={moveResize}
                  onPointerUp={endResize}
                  className={cn(
                    "pointer-events-auto absolute h-3.5 w-3.5 rounded-full border-2 border-white bg-brand shadow",
                    corner === "nw" && "-top-1.5 -left-1.5 cursor-nwse-resize",
                    corner === "ne" && "-top-1.5 -right-1.5 cursor-nesw-resize",
                    corner === "sw" && "-bottom-1.5 -left-1.5 cursor-nesw-resize",
                    corner === "se" && "-right-1.5 -bottom-1.5 cursor-nwse-resize",
                  )}
                />
              ))}
          </div>
        )}

        {/* Clickable existing PDF text blocks in Edit Text mode */}
        {tool === "edit-text" && detectedBlocks.length > 0 && (
          <div className="pointer-events-none absolute inset-0 z-10">
            {detectedBlocks.map((block) => {
              const isEdited = editedBlockKeys.has(block.key);
              const isBeingEdited =
                editingAnn?.kind === "text-edit" &&
                editingAnn.blockKey === block.key;
              if (isBeingEdited) return null;
              return (
                <button
                  key={block.key}
                  type="button"
                  title={`Click to edit: "${block.text}"`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClickDetectedBlock(block);
                  }}
                  style={{
                    left: block.x * canvasSize.width - 2,
                    top: block.y * canvasSize.height - 2,
                    width: Math.max(18, block.width * canvasSize.width + 4),
                    height: Math.max(14, block.height * canvasSize.height + 4),
                  }}
                  className={cn(
                    "pointer-events-auto absolute cursor-text rounded-[2px] border border-dashed transition-colors",
                    isEdited
                      ? "border-emerald-600/70 bg-emerald-500/5 hover:bg-emerald-500/15"
                      : "border-brand/35 bg-transparent hover:border-brand hover:bg-brand/10",
                  )}
                />
              );
            })}
          </div>
        )}

        {/* Inline text box editor + floating mini formatting toolbar */}
        {editingAnn && (
          <div
            style={{
              left: editingAnn.x * canvasSize.width - 2,
              top: editingAnn.y * canvasSize.height - 2,
              width: Math.max(
                140,
                (editingAnn.kind === "text-edit"
                  ? Math.max(editingAnn.origWidth, editingAnn.width)
                  : editingAnn.width) * canvasSize.width,
              ),
            }}
            className="absolute z-30"
          >
            {/* Floating quick-format bar (keeps focus in textarea via onMouseDown preventDefault) */}
            <div
              onMouseDown={(e) => e.preventDefault()}
              className="mb-1.5 inline-flex flex-wrap items-center gap-1 rounded-lg border border-line bg-paper/95 px-1.5 py-1 text-[10px] shadow-lg backdrop-blur"
            >
              <button
                type="button"
                onClick={() =>
                  onUpdateAnnotation(
                    editingAnn.id,
                    (a) =>
                      a.kind === "text" || a.kind === "text-edit"
                        ? { ...a, fontSize: 28, bold: true }
                        : a,
                    false,
                  )
                }
                className="rounded px-1.5 py-0.5 font-semibold text-muted hover:bg-paper-2 hover:text-ink"
                title="Heading"
              >
                H1
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateAnnotation(
                    editingAnn.id,
                    (a) =>
                      a.kind === "text" || a.kind === "text-edit"
                        ? { ...a, fontSize: 16, bold: false }
                        : a,
                    false,
                  )
                }
                className="rounded px-1.5 py-0.5 text-muted hover:bg-paper-2 hover:text-ink"
                title="Body text"
              >
                Body
              </button>
              <span className="mx-0.5 h-3.5 w-px bg-line" />
              <button
                type="button"
                onClick={() =>
                  onUpdateAnnotation(
                    editingAnn.id,
                    (a) =>
                      a.kind === "text" || a.kind === "text-edit"
                        ? { ...a, fontSize: Math.max(8, a.fontSize - 2) }
                        : a,
                    false,
                  )
                }
                className="rounded px-1 py-0.5 font-mono text-muted hover:bg-paper-2 hover:text-ink"
                aria-label="Decrease font size"
              >
                −
              </button>
              <span className="min-w-[26px] text-center font-mono text-[10px] text-ink">
                {editingAnn.fontSize}
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateAnnotation(
                    editingAnn.id,
                    (a) =>
                      a.kind === "text" || a.kind === "text-edit"
                        ? { ...a, fontSize: Math.min(72, a.fontSize + 2) }
                        : a,
                    false,
                  )
                }
                className="rounded px-1 py-0.5 font-mono text-muted hover:bg-paper-2 hover:text-ink"
                aria-label="Increase font size"
              >
                +
              </button>
              <span className="mx-0.5 h-3.5 w-px bg-line" />
              <button
                type="button"
                onClick={() =>
                  onUpdateAnnotation(
                    editingAnn.id,
                    (a) =>
                      a.kind === "text" || a.kind === "text-edit"
                        ? { ...a, bold: !a.bold }
                        : a,
                    false,
                  )
                }
                className={cn(
                  "rounded px-1.5 py-0.5 font-bold",
                  editingAnn.bold
                    ? "bg-ink text-paper"
                    : "text-muted hover:bg-paper-2 hover:text-ink",
                )}
              >
                B
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateAnnotation(
                    editingAnn.id,
                    (a) =>
                      a.kind === "text" || a.kind === "text-edit"
                        ? { ...a, italic: !a.italic }
                        : a,
                    false,
                  )
                }
                className={cn(
                  "rounded px-1.5 py-0.5 italic",
                  editingAnn.italic
                    ? "bg-ink text-paper"
                    : "text-muted hover:bg-paper-2 hover:text-ink",
                )}
              >
                I
              </button>
              {editingAnn.kind === "text" && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAnnotation(
                        editingAnn.id,
                        (a) =>
                          a.kind === "text"
                            ? { ...a, underline: !a.underline }
                            : a,
                        false,
                      )
                    }
                    className={cn(
                      "rounded px-1.5 py-0.5 underline",
                      editingAnn.underline
                        ? "bg-ink text-paper"
                        : "text-muted hover:bg-paper-2 hover:text-ink",
                    )}
                    title="Underline"
                  >
                    U
                  </button>
                  <span className="mx-0.5 h-3.5 w-px bg-line" />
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
                        onUpdateAnnotation(
                          editingAnn.id,
                          (a) => (a.kind === "text" ? { ...a, align: al } : a),
                          false,
                        )
                      }
                      className={cn(
                        "rounded p-1",
                        (editingAnn.align ?? "left") === al
                          ? "bg-ink text-paper"
                          : "text-muted hover:bg-paper-2 hover:text-ink",
                      )}
                      aria-label={`Align ${al}`}
                    >
                      <Icon className="h-3 w-3" />
                    </button>
                  ))}
                  <span className="mx-0.5 h-3.5 w-px bg-line" />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAnnotation(
                        editingAnn.id,
                        (a) =>
                          a.kind === "text"
                            ? {
                                ...a,
                                listStyle:
                                  a.listStyle === "bullet" ? "none" : "bullet",
                              }
                            : a,
                        false,
                      )
                    }
                    className={cn(
                      "rounded p-1",
                      editingAnn.listStyle === "bullet"
                        ? "bg-ink text-paper"
                        : "text-muted hover:bg-paper-2 hover:text-ink",
                    )}
                    title="Bullet list"
                    aria-label="Bullet list"
                  >
                    <List className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAnnotation(
                        editingAnn.id,
                        (a) =>
                          a.kind === "text"
                            ? {
                                ...a,
                                listStyle:
                                  a.listStyle === "numbered"
                                    ? "none"
                                    : "numbered",
                              }
                            : a,
                        false,
                      )
                    }
                    className={cn(
                      "rounded p-1",
                      editingAnn.listStyle === "numbered"
                        ? "bg-ink text-paper"
                        : "text-muted hover:bg-paper-2 hover:text-ink",
                    )}
                    title="Numbered list"
                    aria-label="Numbered list"
                  >
                    <ListOrdered className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateAnnotation(
                        editingAnn.id,
                        (a) =>
                          a.kind === "text"
                            ? a.bgColor && a.bgColor !== "transparent"
                              ? {
                                  ...a,
                                  bgColor: "transparent",
                                  borderColor: "transparent",
                                }
                              : {
                                  ...a,
                                  bgColor: "#f8f4ec",
                                  borderColor: "#d6cfc2",
                                }
                            : a,
                        false,
                      )
                    }
                    className={cn(
                      "rounded p-1",
                      editingAnn.bgColor && editingAnn.bgColor !== "transparent"
                        ? "bg-ink text-paper"
                        : "text-muted hover:bg-paper-2 hover:text-ink",
                    )}
                    title="Callout box"
                    aria-label="Callout box"
                  >
                    <Square className="h-3 w-3" />
                  </button>
                </>
              )}
              <span className="mx-0.5 h-3.5 w-px bg-line" />
              {["#1c1813", "#dc2626", "#2563eb", "#15803d"].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() =>
                    onUpdateAnnotation(
                      editingAnn.id,
                      (a) =>
                        a.kind === "text" || a.kind === "text-edit"
                          ? { ...a, color: c }
                          : a,
                      false,
                    )
                  }
                  className={cn(
                    "h-3.5 w-3.5 rounded-full border",
                    editingAnn.color === c ? "scale-110 border-ink" : "border-line",
                  )}
                  style={{ backgroundColor: c }}
                  aria-label={`Text color ${c}`}
                />
              ))}
              <button
                type="button"
                onClick={() => {
                  setEditingTextId(null);
                  onDeleteAnnotation(editingAnn.id);
                }}
                className="ml-0.5 rounded p-0.5 text-muted hover:text-coral"
                aria-label="Delete text"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>

            <textarea
              autoFocus
              value={editingAnn.text}
              onFocus={(e) => {
                e.currentTarget.style.height = "auto";
                e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
              }}
              onChange={(e) => {
                e.currentTarget.style.height = "auto";
                e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
                onUpdateAnnotation(
                  editingAnn.id,
                  (ann) =>
                    ann.kind === "text" || ann.kind === "text-edit"
                      ? { ...ann, text: e.target.value }
                      : ann,
                  false,
                );
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.currentTarget.blur();
                } else if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  editingAnn.kind === "text-edit"
                ) {
                  e.preventDefault();
                  e.currentTarget.blur();
                }
              }}
              onBlur={() => {
                if (editingAnn.kind === "text" && !editingAnn.text.trim()) {
                  onDeleteAnnotation(editingAnn.id);
                } else {
                  onUpdateAnnotation(editingAnn.id, (ann) => ann, true);
                }
                setEditingTextId(null);
              }}
              style={{
                fontSize: Math.max(
                  10,
                  editingAnn.fontSize * (canvasSize.height / 841.89),
                ),
                fontFamily:
                  editingAnn.fontFamily === "times"
                    ? "Georgia, 'Times New Roman', serif"
                    : editingAnn.fontFamily === "courier"
                      ? "ui-monospace, 'Courier New', monospace"
                      : "ui-sans-serif, system-ui, Helvetica, Arial, sans-serif",
                fontWeight: editingAnn.bold ? 700 : 400,
                fontStyle: editingAnn.italic ? "italic" : "normal",
                textDecoration:
                  editingAnn.kind === "text" && editingAnn.underline
                    ? "underline"
                    : "none",
                textAlign:
                  editingAnn.kind === "text"
                    ? (editingAnn.align ?? "left")
                    : "left",
                lineHeight:
                  editingAnn.kind === "text"
                    ? (editingAnn.lineHeight ?? 1.35)
                    : 1.25,
                color: editingAnn.color,
                backgroundColor:
                  editingAnn.kind === "text-edit"
                    ? editingAnn.bgColor || "#ffffff"
                    : editingAnn.bgColor && editingAnn.bgColor !== "transparent"
                      ? editingAnn.bgColor
                      : "rgba(255,255,255,0.92)",
              }}
              placeholder={
                editingAnn.kind === "text-edit"
                  ? "Type replacement text (or leave blank to erase)"
                  : "Start typing…"
              }
              rows={1}
              className="block w-full resize-none overflow-hidden rounded-[3px] border border-brand/70 px-1.5 py-0.5 leading-snug shadow-sm outline-none"
            />
          </div>
        )}

        {/* Interactive Crop overlay */}
        {tool === "crop" && (
          <div className="pointer-events-none absolute inset-0">
            <div
              className="pointer-events-auto absolute cursor-move border-2 border-brand shadow-[0_0_0_9999px_rgba(20,21,15,0.45)]"
              style={{
                left: `${activeCrop.x * 100}%`,
                top: `${activeCrop.y * 100}%`,
                width: `${activeCrop.width * 100}%`,
                height: `${activeCrop.height * 100}%`,
              }}
              onPointerDown={(e) => startCropDrag(e, "move")}
              onPointerMove={moveCropDrag}
              onPointerUp={endCropDrag}
            >
              {(["nw", "ne", "sw", "se"] as const).map((corner) => (
                <span
                  key={corner}
                  onPointerDown={(e) => startCropDrag(e, corner)}
                  onPointerMove={moveCropDrag}
                  onPointerUp={endCropDrag}
                  className={cn(
                    "absolute h-3.5 w-3.5 rounded-full border-2 border-white bg-brand shadow",
                    corner === "nw" && "-top-1.5 -left-1.5 cursor-nwse-resize",
                    corner === "ne" && "-top-1.5 -right-1.5 cursor-nesw-resize",
                    corner === "sw" && "-bottom-1.5 -left-1.5 cursor-nesw-resize",
                    corner === "se" && "-right-1.5 -bottom-1.5 cursor-nwse-resize",
                  )}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
