"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Circle,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Layers,
  Play,
  Plus,
  Square,
  Trash2,
  Type as TypeIcon,
  X,
} from "lucide-react";
import { StudioPanel, StudioShell } from "@/components/studio/studio-shell";
import {
  EXPORT_RESOLUTIONS,
  resolutionSizeLabel,
  resolveBrowserExportScale,
  type ExportResolution,
} from "@/lib/ops/export-scale";
import {
  canvasExtension,
  canvasToBlob,
  type CanvasExportFormat,
} from "@/lib/ops/export-canvas";
import {
  EXPORT_QUALITIES,
  IMAGE_EXPORT_FORMATS,
  IMAGE_EXPORT_SIZES,
  type StudioExportSelection,
} from "@/lib/ops/export-options";
import { downloadBlob } from "@/lib/utils";

const SLIDE_W = 1280;
const SLIDE_H = 720;
const STORAGE_KEY = "utils:presentation-deck";

type Background = { id: string; name: string; colors: [string, string] };

const BACKGROUNDS: Background[] = [
  { id: "paper", name: "Paper", colors: ["#fbf8f3", "#f4ede4"] },
  { id: "ink", name: "Ink", colors: ["#1c1813", "#2f2820"] },
  { id: "brand", name: "Brand", colors: ["#c2410c", "#ea580c"] },
  { id: "mint", name: "Mint", colors: ["#e9f7f2", "#d9f5e8"] },
  { id: "sky", name: "Sky", colors: ["#eaf7ff", "#bfe9ff"] },
  { id: "lilac", name: "Lilac", colors: ["#f2ecff", "#e0d4ff"] },
  { id: "sand", name: "Sand", colors: ["#fdeccd", "#f7d8a1"] },
  { id: "night", name: "Night", colors: ["#111827", "#1e1b4b"] },
];

type ElementType = "text" | "shape" | "image";

type SlideElement = {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  w: number;
  h: number;
  text?: string;
  src?: string;
  fill: string;
  color: string;
  fontSize: number;
  fontWeight: number;
  align: "left" | "center" | "right";
  shape: "rect" | "ellipse";
};

type Slide = {
  id: string;
  background: string;
  elements: SlideElement[];
  notes: string;
};

type Deck = {
  title: string;
  slides: Slide[];
  exportResolution: ExportResolution;
};

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function backgroundCss(backgroundId: string) {
  const item =
    BACKGROUNDS.find((bg) => bg.id === backgroundId) ?? BACKGROUNDS[0];
  return `linear-gradient(135deg, ${item.colors[0]}, ${item.colors[1]})`;
}

function newText(overrides: Partial<SlideElement> = {}): SlideElement {
  return {
    id: makeId(),
    type: "text",
    x: 140,
    y: 180,
    w: 680,
    h: 150,
    text: "Use the inspector to edit this text.",
    fill: "transparent",
    color: "#1c1813",
    fontSize: 52,
    fontWeight: 500,
    align: "left",
    shape: "rect",
    ...overrides,
  };
}

function starterDeck(): Deck {
  return {
    title: "Untitled deck",
    exportResolution: "2",
    slides: [
      {
        id: makeId(),
        background: "brand",
        notes: "A cover slide. Add your title and subtitle in the inspector.",
        elements: [
          newText({
            x: 96,
            y: 210,
            w: 900,
            h: 120,
            text: "Your next big idea",
            color: "#ffffff",
            fontSize: 82,
            fontWeight: 500,
          }),
          newText({
            x: 100,
            y: 340,
            w: 780,
            h: 80,
            text: "A short, clear subtitle goes here.",
            color: "rgba(255,255,255,0.72)",
            fontSize: 30,
            fontWeight: 400,
          }),
        ],
      },
      {
        id: makeId(),
        background: "paper",
        notes: "Use this slide for a simple list or statement.",
        elements: [
          newText({
            x: 96,
            y: 100,
            w: 900,
            h: 80,
            text: "A simple slide",
            color: "#1c1813",
            fontSize: 56,
            fontWeight: 500,
          }),
          newText({
            x: 100,
            y: 230,
            w: 860,
            h: 280,
            text: "Add text, images and shapes from the toolbar. Drag elements to move them, or use the inspector for exact placement.",
            color: "#746c61",
            fontSize: 26,
            fontWeight: 400,
          }),
        ],
      },
    ],
  };
}

function elementStyle(element: SlideElement): React.CSSProperties {
  return {
    position: "absolute",
    left: element.x,
    top: element.y,
    width: element.w,
    height: element.h,
    color: element.color,
    background: element.type === "shape" ? element.fill : "transparent",
    borderRadius:
      element.type === "shape" && element.shape === "ellipse" ? 9999 : 0,
    fontSize: element.fontSize,
    fontWeight: element.fontWeight,
    textAlign: element.align,
    lineHeight: 1.25,
    whiteSpace: "pre-wrap",
    overflow: "hidden",
    display: "flex",
    alignItems: element.type === "text" ? "flex-start" : "center",
    justifyContent: "center",
    cursor: "move",
    userSelect: "none",
  };
}

function SlidePreview({
  slide,
  width,
  selected,
  onClick,
}: {
  slide: Slide;
  width: number;
  selected: boolean;
  onClick: () => void;
}) {
  const height = (width * SLIDE_H) / SLIDE_W;
  const scale = width / SLIDE_W;
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "group relative block overflow-hidden border text-left transition " +
        (selected
          ? "border-ink ring-1 ring-ink"
          : "border-line hover:border-ink/40")
      }
      style={{ width, height }}
      aria-label="Open slide"
    >
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{
          width: SLIDE_W,
          height: SLIDE_H,
          transform: `scale(${scale})`,
          background: backgroundCss(slide.background),
        }}
      >
        {slide.elements.map((element) => (
          <div key={element.id} style={elementStyle(element)}>
            {element.type === "text" ? (
              element.text
            ) : element.type === "image" && element.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={element.src}
                alt=""
                className="h-full w-full object-cover"
                draggable={false}
              />
            ) : null}
          </div>
        ))}
      </div>
    </button>
  );
}

export function PresentationStudio({
  variant = "page",
}: {
  variant?: "embedded" | "page";
}) {
  const [deck, setDeck] = useState<Deck>(() => starterDeck());
  const [activeSlideId, setActiveSlideId] = useState<string>("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stageSize, setStageSize] = useState({ w: 900, h: 520 });
  const [presenting, setPresenting] = useState(false);
  const [presentIndex, setPresentIndex] = useState(0);
  const [presentScale, setPresentScale] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const slideRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<{
    id: string;
    mode: "move" | "resize";
    startX: number;
    startY: number;
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);

  const activeSlide =
    deck.slides.find((slide) => slide.id === activeSlideId) ?? deck.slides[0];
  const selected =
    activeSlide?.elements.find((item) => item.id === selectedId) ?? null;
  const activeIndex = deck.slides.findIndex(
    (slide) => slide.id === activeSlide?.id,
  );
  const scale = Math.min(stageSize.w / SLIDE_W, stageSize.h / SLIDE_H, 1);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Deck;
        if (parsed.slides?.length) {
          setDeck({
            ...parsed,
            exportResolution: parsed.exportResolution ?? "2",
          });
          setActiveSlideId(parsed.slides[0].id);
          return;
        }
      }
    } catch {
      // ignore invalid stored decks
    }
    const initial = starterDeck();
    setDeck(initial);
    setActiveSlideId(initial.slides[0].id);
  }, []);

  useEffect(() => {
    if (!deck.slides.length) return;
    if (!deck.slides.some((slide) => slide.id === activeSlideId)) {
      setActiveSlideId(deck.slides[0].id);
    }
  }, [deck.slides, activeSlideId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(deck));
    } catch {
      // Storage can fill up with image-heavy decks.
    }
  }, [deck]);

  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0 && rect.height > 0) {
        setStageSize({ w: rect.width, h: rect.height });
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!presenting) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPresenting(false);
      if (event.key === "ArrowRight" || event.key === " ")
        setPresentIndex((index) => Math.min(deck.slides.length - 1, index + 1));
      if (event.key === "ArrowLeft")
        setPresentIndex((index) => Math.max(0, index - 1));
    };
    window.addEventListener("keydown", onKey);
    const resize = () =>
      setPresentScale(
        Math.min(
          (window.innerWidth - 64) / SLIDE_W,
          (window.innerHeight - 64) / SLIDE_H,
        ),
      );
    resize();
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", resize);
    };
  }, [presenting, deck.slides.length]);

  function updateSlide(slideId: string, updater: (slide: Slide) => Slide) {
    setDeck((current) => ({
      ...current,
      slides: current.slides.map((slide) =>
        slide.id === slideId ? updater(slide) : slide,
      ),
    }));
  }

  function updateElement(elementId: string, patch: Partial<SlideElement>) {
    if (!activeSlide) return;
    updateSlide(activeSlide.id, (slide) => ({
      ...slide,
      elements: slide.elements.map((element) =>
        element.id === elementId ? { ...element, ...patch } : element,
      ),
    }));
  }

  function addElement(element: SlideElement) {
    if (!activeSlide) return;
    updateSlide(activeSlide.id, (slide) => ({
      ...slide,
      elements: [...slide.elements, element],
    }));
    setSelectedId(element.id);
  }

  function addText() {
    addElement(newText());
  }

  function addShape(shape: "rect" | "ellipse") {
    addElement({
      id: makeId(),
      type: "shape",
      x: 220,
      y: 240,
      w: 300,
      h: 200,
      fill: "#c2410c",
      color: "#ffffff",
      fontSize: 20,
      fontWeight: 500,
      align: "center",
      shape,
    });
  }

  function addImage(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result);
      const image = new Image();
      image.onload = () => {
        const ratio = Math.min(520 / image.width, 360 / image.height);
        const w = Math.round(image.width * ratio);
        const h = Math.round(image.height * ratio);
        addElement({
          id: makeId(),
          type: "image",
          x: Math.round((SLIDE_W - w) / 2),
          y: Math.round((SLIDE_H - h) / 2),
          w,
          h,
          src,
          fill: "transparent",
          color: "#1c1813",
          fontSize: 16,
          fontWeight: 400,
          align: "left",
          shape: "rect",
        });
      };
      image.src = src;
    };
    reader.readAsDataURL(file);
  }

  function beginDrag(
    event: React.PointerEvent,
    element: SlideElement,
    mode: "move" | "resize",
  ) {
    if (!slideRef.current) return;
    event.stopPropagation();
    event.preventDefault();
    setSelectedId(element.id);
    const rect = slideRef.current.getBoundingClientRect();
    const toSlideX = (clientX: number) =>
      ((clientX - rect.left) / rect.width) * SLIDE_W;
    const toSlideY = (clientY: number) =>
      ((clientY - rect.top) / rect.height) * SLIDE_H;
    const startX = toSlideX(event.clientX);
    const startY = toSlideY(event.clientY);
    dragRef.current = {
      id: element.id,
      mode,
      startX,
      startY,
      x: element.x,
      y: element.y,
      w: element.w,
      h: element.h,
    };

    const onMove = (moveEvent: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const dx = toSlideX(moveEvent.clientX) - startX;
      const dy = toSlideY(moveEvent.clientY) - startY;
      if (drag.mode === "move") {
        updateElement(drag.id, {
          x: Math.round(Math.max(0, Math.min(SLIDE_W - drag.w, drag.x + dx))),
          y: Math.round(Math.max(0, Math.min(SLIDE_H - drag.h, drag.y + dy))),
        });
      } else {
        updateElement(drag.id, {
          w: Math.round(Math.max(40, Math.min(SLIDE_W - drag.x, drag.w + dx))),
          h: Math.round(Math.max(30, Math.min(SLIDE_H - drag.y, drag.h + dy))),
        });
      }
    };
    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp, { once: true });
  }

  function addSlide() {
    const slide: Slide = {
      id: makeId(),
      background: "paper",
      elements: [],
      notes: "",
    };
    setDeck((current) => ({ ...current, slides: [...current.slides, slide] }));
    setActiveSlideId(slide.id);
    setSelectedId(null);
  }

  function duplicateSlide() {
    if (!activeSlide) return;
    const copy: Slide = {
      ...activeSlide,
      id: makeId(),
      elements: activeSlide.elements.map((element) => ({
        ...element,
        id: makeId(),
      })),
    };
    setDeck((current) => {
      const index = current.slides.findIndex(
        (slide) => slide.id === activeSlide.id,
      );
      const slides = [...current.slides];
      slides.splice(index + 1, 0, copy);
      return { ...current, slides };
    });
    setActiveSlideId(copy.id);
    setSelectedId(null);
  }

  function deleteSlide() {
    if (deck.slides.length <= 1 || !activeSlide) return;
    const index = deck.slides.findIndex((slide) => slide.id === activeSlide.id);
    const next = deck.slides[index + 1] ?? deck.slides[index - 1];
    setDeck((current) => ({
      ...current,
      slides: current.slides.filter((slide) => slide.id !== activeSlide.id),
    }));
    setActiveSlideId(next.id);
    setSelectedId(null);
  }

  function moveSlide(slideId: string, direction: -1 | 1) {
    setDeck((current) => {
      const index = current.slides.findIndex((slide) => slide.id === slideId);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.slides.length)
        return current;
      const slides = [...current.slides];
      [slides[index], slides[target]] = [slides[target], slides[index]];
      return { ...current, slides };
    });
  }

  function removeElement() {
    if (!activeSlide || !selected) return;
    updateSlide(activeSlide.id, (slide) => ({
      ...slide,
      elements: slide.elements.filter((element) => element.id !== selected.id),
    }));
    setSelectedId(null);
  }

  function moveLayer(direction: -1 | 1) {
    if (!activeSlide || !selected) return;
    updateSlide(activeSlide.id, (slide) => {
      const index = slide.elements.findIndex(
        (element) => element.id === selected.id,
      );
      const target = index + direction;
      if (target < 0 || target >= slide.elements.length) return slide;
      const elements = [...slide.elements];
      [elements[index], elements[target]] = [elements[target], elements[index]];
      return { ...slide, elements };
    });
  }

  function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = src;
    });
  }

  async function renderSlide(
    slide: Slide,
    renderScale = 1,
  ): Promise<HTMLCanvasElement> {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(SLIDE_W * renderScale);
    canvas.height = Math.round(SLIDE_H * renderScale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable.");
    const background =
      BACKGROUNDS.find((item) => item.id === slide.background) ??
      BACKGROUNDS[0];
    const gradient = ctx.createLinearGradient(
      0,
      0,
      canvas.width,
      canvas.height,
    );
    gradient.addColorStop(0, background.colors[0]);
    gradient.addColorStop(1, background.colors[1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const element of slide.elements) {
      ctx.save();
      const x = element.x * renderScale;
      const y = element.y * renderScale;
      const w = element.w * renderScale;
      const h = element.h * renderScale;
      if (element.type === "shape") {
        ctx.fillStyle = element.fill;
        if (element.shape === "ellipse") {
          ctx.beginPath();
          ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(x, y, w, h);
        }
      } else if (element.type === "image" && element.src) {
        const image = await loadImage(element.src);
        const ratio = Math.max(w / image.width, h / image.height);
        const sourceW = w / ratio;
        const sourceH = h / ratio;
        ctx.drawImage(
          image,
          (image.width - sourceW) / 2,
          (image.height - sourceH) / 2,
          sourceW,
          sourceH,
          x,
          y,
          w,
          h,
        );
      } else if (element.type === "text" && element.text) {
        const size = element.fontSize * renderScale;
        ctx.font = `${element.fontWeight} ${size}px "Instrument Sans", sans-serif`;
        ctx.fillStyle = element.color;
        ctx.textBaseline = "top";
        ctx.textAlign = element.align;
        const padding = 2 * renderScale;
        const maxWidth = w - padding * 2;
        const words = element.text.split(/\s+/);
        const lines: string[] = [];
        let current = "";
        for (const word of words) {
          const test = current ? `${current} ${word}` : word;
          if (ctx.measureText(test).width > maxWidth && current) {
            lines.push(current);
            current = word;
          } else {
            current = test;
          }
        }
        if (current) lines.push(current);
        const lineHeight = size * 1.25;
        const textX =
          element.align === "center"
            ? x + w / 2
            : element.align === "right"
              ? x + w - padding
              : x + padding;
        lines
          .slice(0, Math.max(1, Math.floor(h / lineHeight)))
          .forEach((line, index) => {
            ctx.fillText(line, textX, y + padding + index * lineHeight);
          });
      }
      ctx.restore();
    }

    return canvas;
  }

  async function exportPng() {
    if (!activeSlide) return;
    setExporting(true);
    setError("");
    try {
      const resolved = resolveBrowserExportScale(
        deck.exportResolution,
        SLIDE_W,
        SLIDE_H,
      );
      const canvas = await renderSlide(activeSlide, resolved.scale);
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (value) =>
            value ? resolve(value) : reject(new Error("Export failed.")),
          "image/png",
        ),
      );
      downloadBlob(
        blob,
        `${deck.title.replace(/\s+/g, "-").toLowerCase()}-slide-${activeIndex + 1}.png`,
      );
      setNotice(
        `Slide exported at ${resolved.width}×${resolved.height}${
          resolved.reduced ? " (browser limit)" : ""
        }.`,
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setExporting(false);
    }
  }

  async function exportPdf() {
    setExporting(true);
    setError("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const pdf = await PDFDocument.create();
      for (const slide of deck.slides) {
        const canvas = await renderSlide(slide, 1.5);
        const png = await pdf.embedPng(canvas.toDataURL("image/png"));
        const page = pdf.addPage([SLIDE_W, SLIDE_H]);
        page.drawImage(png, { x: 0, y: 0, width: SLIDE_W, height: SLIDE_H });
      }
      const bytes = await pdf.save();
      downloadBlob(
        new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }),
        `${deck.title.replace(/\s+/g, "-").toLowerCase()}.pdf`,
      );
      setNotice("Deck exported as PDF.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setExporting(false);
    }
  }

  async function exportWithOptions(selection: StudioExportSelection) {
    if (selection.format === "pdf") {
      await exportPdf();
      return;
    }
    if (!activeSlide) throw new Error("No slide selected.");
    const resolved = resolveBrowserExportScale(
      selection.size as ExportResolution,
      SLIDE_W,
      SLIDE_H,
    );
    const canvas = await renderSlide(activeSlide, resolved.scale);
    const format = selection.format as CanvasExportFormat;
    const blob = await canvasToBlob(
      canvas,
      format,
      Number(selection.quality) || 0.92,
    );
    downloadBlob(
      blob,
      `${deck.title.replace(/\s+/g, "-").toLowerCase()}-slide-${activeIndex + 1}.${canvasExtension(format)}`,
    );
    setNotice(
      `Exported ${resolved.width}×${resolved.height} as ${format.toUpperCase()}.`,
    );
  }

  const inspector = (
    <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      {selected ? (
        <StudioPanel
          eyebrow={`${selected.type} element`}
          title="Element"
          actions={
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => moveLayer(1)}
                className="rounded border border-line bg-card p-1 text-muted hover:text-ink"
                aria-label="Bring forward"
              >
                <ArrowUp className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => moveLayer(-1)}
                className="rounded border border-line bg-card p-1 text-muted hover:text-ink"
                aria-label="Send backward"
              >
                <ArrowDown className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={removeElement}
                className="rounded border border-line bg-card p-1 text-muted hover:text-ink"
                aria-label="Delete element"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          }
        >
          {selected.type === "text" && (
            <div className="space-y-3">
              <label className="block text-[10px] font-medium text-ink/70">
                Text
                <textarea
                  value={selected.text ?? ""}
                  onChange={(event) =>
                    updateElement(selected.id, { text: event.target.value })
                  }
                  rows={4}
                  className="mt-1 w-full resize-y rounded-lg border border-line bg-card px-2.5 py-2 text-[12px] outline-none focus:border-ink/40"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block text-[10px] font-medium text-ink/70">
                  Size
                  <input
                    type="number"
                    value={selected.fontSize}
                    onChange={(event) =>
                      updateElement(selected.id, {
                        fontSize: Math.max(10, Number(event.target.value)),
                      })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
                  />
                </label>
                <label className="block text-[10px] font-medium text-ink/70">
                  Weight
                  <select
                    value={selected.fontWeight}
                    onChange={(event) =>
                      updateElement(selected.id, {
                        fontWeight: Number(event.target.value),
                      })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
                  >
                    <option value={400}>Regular</option>
                    <option value={500}>Medium</option>
                    <option value={600}>Semibold</option>
                    <option value={700}>Bold</option>
                  </select>
                </label>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-medium text-ink/70">
                  Align
                </span>
                <div className="flex gap-1">
                  {[
                    ["left", AlignLeft],
                    ["center", AlignCenter],
                    ["right", AlignRight],
                  ].map(([value, Icon]) => {
                    const AlignIcon = Icon as typeof AlignLeft;
                    return (
                      <button
                        key={value as string}
                        type="button"
                        onClick={() =>
                          updateElement(selected.id, {
                            align: value as SlideElement["align"],
                          })
                        }
                        className={
                          "rounded border p-1 " +
                          (selected.align === value
                            ? "border-ink bg-ink text-paper"
                            : "border-line bg-card text-muted")
                        }
                        aria-label={`Align ${value}`}
                      >
                        <AlignIcon className="h-3 w-3" />
                      </button>
                    );
                  })}
                </div>
              </div>
              <label className="flex items-center justify-between text-[10px] font-medium text-ink/70">
                Text colour
                <input
                  type="color"
                  value={selected.color}
                  onChange={(event) =>
                    updateElement(selected.id, { color: event.target.value })
                  }
                  className="h-7 w-9 rounded border border-line bg-card"
                />
              </label>
            </div>
          )}

          {selected.type === "shape" && (
            <div className="space-y-3">
              <label className="flex items-center justify-between text-[10px] font-medium text-ink/70">
                Fill colour
                <input
                  type="color"
                  value={selected.fill}
                  onChange={(event) =>
                    updateElement(selected.id, { fill: event.target.value })
                  }
                  className="h-7 w-9 rounded border border-line bg-card"
                />
              </label>
              <label className="block text-[10px] font-medium text-ink/70">
                Shape
                <select
                  value={selected.shape}
                  onChange={(event) =>
                    updateElement(selected.id, {
                      shape: event.target.value as SlideElement["shape"],
                    })
                  }
                  className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
                >
                  <option value="rect">Rectangle</option>
                  <option value="ellipse">Ellipse</option>
                </select>
              </label>
            </div>
          )}

          <div className="mt-3 grid grid-cols-2 gap-2">
            {[
              ["X", "x", selected.x],
              ["Y", "y", selected.y],
              ["Width", "w", selected.w],
              ["Height", "h", selected.h],
            ].map(([label, key, value]) => (
              <label
                key={key as string}
                className="block text-[10px] font-medium text-ink/70"
              >
                {label as string}
                <input
                  type="number"
                  value={value as number}
                  onChange={(event) =>
                    updateElement(selected.id, {
                      [key as string]: Math.max(0, Number(event.target.value)),
                    })
                  }
                  className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
                />
              </label>
            ))}
          </div>
        </StudioPanel>
      ) : (
        <StudioPanel eyebrow="Slide" title="Canvas">
          <label className="block text-[10px] font-medium text-ink/70">
            Background
            <div className="mt-1.5 grid grid-cols-4 gap-1.5">
              {BACKGROUNDS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    activeSlide &&
                    updateSlide(activeSlide.id, (slide) => ({
                      ...slide,
                      background: item.id,
                    }))
                  }
                  aria-label={item.name}
                  className={
                    "h-8 rounded-lg border " +
                    (activeSlide?.background === item.id
                      ? "border-ink ring-1 ring-ink"
                      : "border-line")
                  }
                  style={{ background: backgroundCss(item.id) }}
                />
              ))}
            </div>
          </label>
          <label className="mt-3 block text-[10px] font-medium text-ink/70">
            Speaker notes
            <textarea
              value={activeSlide?.notes ?? ""}
              onChange={(event) =>
                activeSlide &&
                updateSlide(activeSlide.id, (slide) => ({
                  ...slide,
                  notes: event.target.value,
                }))
              }
              rows={5}
              className="mt-1 w-full resize-y rounded-lg border border-line bg-card px-2.5 py-2 text-[12px] outline-none focus:border-ink/40"
            />
          </label>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={duplicateSlide}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
            >
              <Copy className="h-3 w-3" /> Duplicate slide
            </button>
            <button
              type="button"
              onClick={deleteSlide}
              disabled={deck.slides.length <= 1}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink disabled:opacity-40"
            >
              <Trash2 className="h-3 w-3" /> Delete slide
            </button>
          </div>
        </StudioPanel>
      )}

      <StudioPanel eyebrow="Deck" title="Presentation">
        <label className="block text-[10px] font-medium text-ink/70">
          Title
          <input
            value={deck.title}
            onChange={(event) =>
              setDeck((current) => ({ ...current, title: event.target.value }))
            }
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 text-[12px] outline-none focus:border-ink/40"
          />
        </label>
        <label className="mt-3 block text-[10px] font-medium text-ink/70">
          Export resolution
          <select
            value={deck.exportResolution}
            onChange={(event) =>
              setDeck((current) => ({
                ...current,
                exportResolution: event.target.value as ExportResolution,
              }))
            }
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
          >
            {EXPORT_RESOLUTIONS.map((resolution) => (
              <option key={resolution.id} value={resolution.id}>
                {resolution.label} · {resolution.detail}
              </option>
            ))}
          </select>
        </label>
        <p className="mt-1 font-mono text-[9px] text-muted">
          {resolutionSizeLabel(deck.exportResolution, SLIDE_W, SLIDE_H)} output
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setPresentIndex(Math.max(0, activeIndex));
              setPresenting(true);
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-ink px-3 text-[10px] font-medium text-paper hover:bg-ink-soft"
          >
            <Play className="h-3 w-3 text-lime" /> Present
          </button>
          <button
            type="button"
            onClick={() => void exportPng()}
            disabled={exporting}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-card px-3 text-[10px] font-medium text-muted hover:text-ink disabled:opacity-40"
          >
            <Download className="h-3 w-3" /> PNG
          </button>
          <button
            type="button"
            onClick={() => void exportPdf()}
            disabled={exporting}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-card px-3 text-[10px] font-medium text-muted hover:text-ink disabled:opacity-40"
          >
            <FileText className="h-3 w-3" /> PDF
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

  const slideStage = (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
        <span className="font-mono text-[10px] text-muted">
          Slide {activeIndex + 1} / {deck.slides.length}
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={addText}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-[10px] text-muted hover:text-ink"
          >
            <TypeIcon className="h-3 w-3" /> Text
          </button>
          <button
            type="button"
            onClick={() => addShape("rect")}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-[10px] text-muted hover:text-ink"
          >
            <Square className="h-3 w-3" /> Shape
          </button>
          <button
            type="button"
            onClick={() => addShape("ellipse")}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-[10px] text-muted hover:text-ink"
          >
            <Circle className="h-3 w-3" /> Ellipse
          </button>
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-[10px] text-muted hover:text-ink"
          >
            <ImageIcon className="h-3 w-3" /> Image
          </button>
          <button
            type="button"
            onClick={() => {
              setPresentIndex(Math.max(0, activeIndex));
              setPresenting(true);
            }}
            className="inline-flex items-center gap-1 rounded-md bg-ink px-2 py-1 text-[10px] text-paper hover:bg-ink-soft"
          >
            <Play className="h-3 w-3 text-lime" /> Present
          </button>
        </div>
      </div>
      <div
        ref={stageRef}
        className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-paper-2/30 p-4"
      >
        {activeSlide && (
          <div
            className="relative overflow-hidden shadow-[0_18px_42px_-24px_rgba(28,24,19,0.5)]"
            style={{ width: SLIDE_W * scale, height: SLIDE_H * scale }}
            onClick={() => setSelectedId(null)}
          >
            <div
              ref={slideRef}
              className="absolute left-0 top-0 origin-top-left"
              style={{
                width: SLIDE_W,
                height: SLIDE_H,
                transform: `scale(${scale})`,
                background: backgroundCss(activeSlide.background),
              }}
            >
              {activeSlide.elements.map((element) => (
                <div
                  key={element.id}
                  style={elementStyle(element)}
                  onPointerDown={(event) => beginDrag(event, element, "move")}
                  className={
                    selectedId === element.id
                      ? "outline outline-2 outline-offset-2 outline-brand"
                      : ""
                  }
                >
                  {element.type === "text" ? (
                    <span className="h-full w-full">{element.text}</span>
                  ) : element.type === "image" && element.src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={element.src}
                      alt=""
                      className="h-full w-full object-cover"
                      draggable={false}
                    />
                  ) : null}
                  {selectedId === element.id && (
                    <button
                      type="button"
                      onPointerDown={(event) =>
                        beginDrag(event, element, "resize")
                      }
                      className="absolute -bottom-1.5 -right-1.5 h-4 w-4 rounded-full border-2 border-white bg-ink"
                      aria-label="Resize element"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const rail = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b border-dashed border-ink/20 px-3 py-2.5">
        <span className="mono-label text-[9px] text-muted/60">Slides</span>
        <button
          type="button"
          onClick={addSlide}
          className="rounded border border-line bg-card p-1 text-muted hover:text-ink"
          aria-label="Add slide"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="hide-scrollbar min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
        {deck.slides.map((slide, index) => (
          <div key={slide.id} className="group relative">
            <span className="absolute -left-1 top-1 z-10 font-mono text-[9px] text-muted/60">
              {index + 1}
            </span>
            <SlidePreview
              slide={slide}
              width={150}
              selected={slide.id === activeSlide?.id}
              onClick={() => {
                setActiveSlideId(slide.id);
                setSelectedId(null);
              }}
            />
            <div className="mt-1 flex gap-1 opacity-0 transition group-hover:opacity-100">
              <button
                type="button"
                onClick={() => moveSlide(slide.id, -1)}
                disabled={index === 0}
                className="rounded border border-line bg-card p-0.5 text-muted disabled:opacity-30"
                aria-label="Move slide up"
              >
                <ChevronLeft className="h-3 w-3 rotate-90" />
              </button>
              <button
                type="button"
                onClick={() => moveSlide(slide.id, 1)}
                disabled={index === deck.slides.length - 1}
                className="rounded border border-line bg-card p-0.5 text-muted disabled:opacity-30"
                aria-label="Move slide down"
              >
                <ChevronRight className="h-3 w-3 rotate-90" />
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={addSlide}
          className="flex h-12 w-full items-center justify-center gap-1.5 rounded border border-dashed border-ink/20 text-[10px] text-muted hover:border-ink/40 hover:text-ink"
        >
          <Plus className="h-3 w-3" /> New slide
        </button>
      </div>
    </div>
  );

  return (
    <>
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) addImage(file);
          event.target.value = "";
        }}
      />
      <StudioShell
        label="Presentation studio"
        hint="Build, edit and present a deck — locally."
        variant={variant}
        asset={{
          name: deck.title || "Untitled deck",
          detail: `${deck.slides.length} slides`,
        }}
        exportConfig={{
          title: "Export slide",
          description: "Choose a file format, size and quality.",
          formats: IMAGE_EXPORT_FORMATS,
          sizes: IMAGE_EXPORT_SIZES,
          qualities: EXPORT_QUALITIES,
          defaultFormat: "png",
          defaultSize: "2",
          defaultQuality: "0.92",
        }}
        onExport={exportWithOptions}
        onClear={() => {
          const next = starterDeck();
          setDeck(next);
          setActiveSlideId(next.slides[0].id);
          setSelectedId(null);
          setNotice("");
          setError("");
        }}
        rail={rail}
        stage={slideStage}
        inspector={inspector}
      />

      {presenting && deck.slides[presentIndex] && (
        <div className="fixed inset-0 z-[200] flex flex-col bg-ink">
          <div className="flex items-center justify-between px-5 py-3 text-paper/70">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em]">
              {presentIndex + 1} / {deck.slides.length}
            </span>
            <button
              type="button"
              onClick={() => setPresenting(false)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1 text-[11px]"
            >
              <X className="h-3 w-3" /> Exit
            </button>
          </div>
          <div
            className="flex flex-1 items-center justify-center overflow-hidden p-4"
            onClick={() =>
              setPresentIndex((index) =>
                Math.min(deck.slides.length - 1, index + 1),
              )
            }
          >
            <div
              className="relative overflow-hidden"
              style={{
                width: SLIDE_W * presentScale,
                height: SLIDE_H * presentScale,
              }}
            >
              <div
                className="absolute left-0 top-0 origin-top-left"
                style={{
                  width: SLIDE_W,
                  height: SLIDE_H,
                  transform: `scale(${presentScale})`,
                  background: backgroundCss(
                    deck.slides[presentIndex].background,
                  ),
                }}
              >
                {deck.slides[presentIndex].elements.map((element) => (
                  <div key={element.id} style={elementStyle(element)}>
                    {element.type === "text" ? (
                      <span className="h-full w-full">{element.text}</span>
                    ) : element.type === "image" && element.src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={element.src}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="flex justify-center gap-2 pb-5">
            <button
              type="button"
              onClick={() => setPresentIndex((index) => Math.max(0, index - 1))}
              disabled={presentIndex === 0}
              className="rounded-full border border-white/20 p-2 text-paper disabled:opacity-30"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setPresentIndex((index) =>
                  Math.min(deck.slides.length - 1, index + 1),
                )
              }
              disabled={presentIndex >= deck.slides.length - 1}
              className="rounded-full border border-white/20 p-2 text-paper disabled:opacity-30"
              aria-label="Next slide"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
