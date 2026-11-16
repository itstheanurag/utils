"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Circle,
  Download,
  FileText,
  Minus,
  MousePointer2,
  Plus,
  Square,
  StickyNote,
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

const BOARD_W = 2000;
const BOARD_H = 1200;
const STORAGE_KEY = "utils:whiteboard-studio-v1";

type Tool = "select" | "note" | "rect" | "ellipse" | "arrow" | "text";
type BoardElementType = "note" | "rect" | "ellipse" | "arrow" | "text";

type BoardElement = {
  id: string;
  type: BoardElementType;
  x: number;
  y: number;
  w: number;
  h: number;
  text?: string;
  fill: string;
  color: string;
  fontSize: number;
};

type Board = {
  title: string;
  background: string;
  elements: BoardElement[];
};

const BACKGROUNDS = [
  { id: "paper", name: "Paper", color: "#fbf8f3", grid: "#e7e1d8" },
  { id: "cream", name: "Cream", color: "#fff8ea", grid: "#efe2ca" },
  { id: "mint", name: "Mint", color: "#eef8f2", grid: "#d8ecdf" },
  { id: "sky", name: "Sky", color: "#eef8ff", grid: "#d6eaf6" },
  { id: "ink", name: "Ink", color: "#15171c", grid: "#252932" },
];

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function starterBoard(): Board {
  return {
    title: "Untitled board",
    background: "paper",
    elements: [
      {
        id: "starter-note-1",
        type: "note",
        x: 260,
        y: 220,
        w: 280,
        h: 200,
        text: "Start with the problem",
        fill: "#fde68a",
        color: "#1c1813",
        fontSize: 26,
      },
      {
        id: "starter-note-2",
        type: "note",
        x: 620,
        y: 360,
        w: 280,
        h: 200,
        text: "Sketch two directions",
        fill: "#bfdbfe",
        color: "#1c1813",
        fontSize: 26,
      },
      {
        id: "starter-arrow-1",
        type: "arrow",
        x: 520,
        y: 300,
        w: 160,
        h: 80,
        fill: "#c2410c",
        color: "#c2410c",
        fontSize: 16,
      },
      {
        id: "starter-text-1",
        type: "text",
        x: 260,
        y: 120,
        w: 700,
        h: 60,
        text: "A simple plan",
        fill: "transparent",
        color: "#1c1813",
        fontSize: 42,
      },
    ],
  };
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  fontSize: number,
  color: string,
  weight = 500,
) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${fontSize}px "Instrument Sans", system-ui, sans-serif`;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  lines.forEach((value, index) => {
    ctx.fillText(value, x, y + index * fontSize * 1.3);
  });
}

function renderBoard(board: Board, renderScale = 1, includeBackground = true) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(BOARD_W * renderScale);
  canvas.height = Math.round(BOARD_H * renderScale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable.");
  ctx.scale(renderScale, renderScale);
  if (includeBackground) {
    const background =
      BACKGROUNDS.find((item) => item.id === board.background) ??
      BACKGROUNDS[0];
    ctx.fillStyle = background.color;
    ctx.fillRect(0, 0, BOARD_W, BOARD_H);
  }

  for (const element of board.elements) {
    ctx.save();
    if (element.type === "note") {
      ctx.save();
      ctx.shadowColor = "rgba(20,20,20,0.16)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = element.fill;
      roundedRect(ctx, element.x, element.y, element.w, element.h, 8);
      ctx.fill();
      ctx.restore();
      drawText(
        ctx,
        element.text ?? "",
        element.x + 22,
        element.y + 24,
        element.w - 44,
        element.fontSize,
        element.color,
      );
    } else if (element.type === "rect") {
      ctx.fillStyle = element.fill;
      roundedRect(ctx, element.x, element.y, element.w, element.h, 12);
      ctx.fill();
      if (element.text) {
        drawText(
          ctx,
          element.text,
          element.x + 16,
          element.y + 16,
          element.w - 32,
          element.fontSize,
          element.color,
        );
      }
    } else if (element.type === "ellipse") {
      ctx.fillStyle = element.fill;
      ctx.beginPath();
      ctx.ellipse(
        element.x + element.w / 2,
        element.y + element.h / 2,
        element.w / 2,
        element.h / 2,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      if (element.text) {
        drawText(
          ctx,
          element.text,
          element.x + element.w * 0.14,
          element.y + element.h * 0.24,
          element.w * 0.72,
          element.fontSize,
          element.color,
          500,
        );
      }
    } else if (element.type === "arrow") {
      const x1 = element.x + 10;
      const y1 = element.y + element.h - 10;
      const x2 = element.x + element.w - 14;
      const y2 = element.y + 10;
      ctx.strokeStyle = element.color;
      ctx.fillStyle = element.color;
      ctx.lineWidth = Math.max(3, element.fontSize * 0.22);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const head = Math.max(12, element.fontSize * 0.75);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(
        x2 - head * Math.cos(angle - Math.PI / 6),
        y2 - head * Math.sin(angle - Math.PI / 6),
      );
      ctx.lineTo(
        x2 - head * Math.cos(angle + Math.PI / 6),
        y2 - head * Math.sin(angle + Math.PI / 6),
      );
      ctx.closePath();
      ctx.fill();
    } else if (element.type === "text") {
      drawText(
        ctx,
        element.text ?? "",
        element.x,
        element.y,
        element.w,
        element.fontSize,
        element.color,
      );
    }
    ctx.restore();
  }
  return { canvas, width: BOARD_W, height: BOARD_H };
}

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "board"
  );
}

export function WhiteboardStudio({
  variant = "page",
}: {
  variant?: "embedded" | "page";
}) {
  const [board, setBoard] = useState<Board>(() => starterBoard());
  const [tool, setTool] = useState<Tool>("select");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(0.5);
  const [preview, setPreview] = useState("");
  const [exportResolution, setExportResolution] =
    useState<ExportResolution>("2");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);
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

  const selected =
    board.elements.find((element) => element.id === selectedId) ?? null;
  const background =
    BACKGROUNDS.find((item) => item.id === board.background) ?? BACKGROUNDS[0];

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Board;
        if (parsed.elements) setBoard(parsed);
      }
    } catch {
      // Ignore invalid stored boards.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
    } catch {
      // Storage may be unavailable.
    }
  }, [board, hydrated]);

  useEffect(() => {
    try {
      const rendered = renderBoard(board, 0.5, true);
      setPreview(rendered.canvas.toDataURL("image/png"));
    } catch (err) {
      setError((err as Error).message);
    }
  }, [board]);

  function updateElement(id: string, patch: Partial<BoardElement>) {
    setBoard((current) => ({
      ...current,
      elements: current.elements.map((element) =>
        element.id === id ? { ...element, ...patch } : element,
      ),
    }));
  }

  function addElement(type: Tool) {
    if (type === "select") return;
    const elementType = (
      type === "rect" ||
      type === "ellipse" ||
      type === "arrow" ||
      type === "text"
        ? type
        : "note"
    ) as BoardElementType;
    const element: BoardElement = {
      id: makeId(),
      type: elementType,
      x: BOARD_W / 2 - 140 + board.elements.length * 12,
      y: BOARD_H / 2 - 100 + board.elements.length * 8,
      w: elementType === "text" ? 420 : 280,
      h: elementType === "text" ? 70 : 200,
      text:
        elementType === "note"
          ? "New note"
          : elementType === "text"
            ? "New text"
            : elementType === "arrow"
              ? ""
              : "Label",
      fill:
        elementType === "note"
          ? "#fde68a"
          : elementType === "arrow"
            ? "#c2410c"
            : elementType === "text"
              ? "transparent"
              : "#d8f36b",
      color: elementType === "arrow" ? "#c2410c" : "#1c1813",
      fontSize: elementType === "text" ? 36 : elementType === "note" ? 26 : 20,
    };
    setBoard((current) => ({
      ...current,
      elements: [...current.elements, element],
    }));
    setSelectedId(element.id);
    setTool("select");
  }

  function deleteSelected() {
    if (!selectedId) return;
    setBoard((current) => ({
      ...current,
      elements: current.elements.filter((element) => element.id !== selectedId),
    }));
    setSelectedId(null);
  }

  function moveLayer(direction: -1 | 1) {
    if (!selectedId) return;
    setBoard((current) => {
      const index = current.elements.findIndex(
        (element) => element.id === selectedId,
      );
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.elements.length)
        return current;
      const elements = [...current.elements];
      [elements[index], elements[target]] = [elements[target], elements[index]];
      return { ...current, elements };
    });
  }

  function beginDrag(
    event: React.PointerEvent,
    element: BoardElement,
    mode: "move" | "resize",
  ) {
    if (!boardRef.current) return;
    event.stopPropagation();
    event.preventDefault();
    setSelectedId(element.id);
    const rect = boardRef.current.getBoundingClientRect();
    const toX = (clientX: number) =>
      ((clientX - rect.left) / rect.width) * BOARD_W;
    const toY = (clientY: number) =>
      ((clientY - rect.top) / rect.height) * BOARD_H;
    const startX = toX(event.clientX);
    const startY = toY(event.clientY);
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
      const dx = toX(moveEvent.clientX) - startX;
      const dy = toY(moveEvent.clientY) - startY;
      if (drag.mode === "move") {
        updateElement(drag.id, {
          x: Math.round(Math.max(0, Math.min(BOARD_W - drag.w, drag.x + dx))),
          y: Math.round(Math.max(0, Math.min(BOARD_H - drag.h, drag.y + dy))),
        });
      } else {
        updateElement(drag.id, {
          w: Math.round(Math.max(40, Math.min(BOARD_W - drag.x, drag.w + dx))),
          h: Math.round(Math.max(30, Math.min(BOARD_H - drag.y, drag.h + dy))),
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

  async function exportPng() {
    try {
      const base = renderBoard(board, 1, true);
      const resolved = resolveBrowserExportScale(
        exportResolution,
        base.width,
        base.height,
      );
      const rendered = renderBoard(board, resolved.scale, true);
      const blob = await new Promise<Blob>((resolve, reject) =>
        rendered.canvas.toBlob(
          (value) =>
            value ? resolve(value) : reject(new Error("Export failed.")),
          "image/png",
        ),
      );
      downloadBlob(blob, `${slugify(board.title)}-board.png`);
      setNotice(
        `PNG exported at ${resolved.width}×${resolved.height}${
          resolved.reduced ? " (browser limit)" : ""
        }.`,
      );
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function exportPdf() {
    try {
      const rendered = renderBoard(board, 1.5, true);
      const { PDFDocument } = await import("pdf-lib");
      const pdf = await PDFDocument.create();
      const png = await pdf.embedPng(rendered.canvas.toDataURL("image/png"));
      const page = pdf.addPage([BOARD_W, BOARD_H]);
      page.drawImage(png, { x: 0, y: 0, width: BOARD_W, height: BOARD_H });
      const bytes = await pdf.save();
      downloadBlob(
        new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }),
        `${slugify(board.title)}-board.pdf`,
      );
      setNotice("PDF exported.");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const tools: Array<{ id: Tool; label: string; icon: typeof MousePointer2 }> =
    [
      { id: "select", label: "Select", icon: MousePointer2 },
      { id: "note", label: "Note", icon: StickyNote },
      { id: "rect", label: "Box", icon: Square },
      { id: "ellipse", label: "Circle", icon: Circle },
      { id: "arrow", label: "Arrow", icon: ArrowUpRight },
      { id: "text", label: "Text", icon: TypeIcon },
    ];

  async function exportWithOptions(selection: StudioExportSelection) {
    if (selection.format === "pdf") {
      await exportPdf();
      return;
    }
    const base = renderBoard(board, 1, true);
    const resolved = resolveBrowserExportScale(
      selection.size as ExportResolution,
      base.width,
      base.height,
    );
    const rendered = renderBoard(board, resolved.scale, true);
    const format = selection.format as CanvasExportFormat;
    const blob = await canvasToBlob(
      rendered.canvas,
      format,
      Number(selection.quality) || 0.92,
    );
    downloadBlob(
      blob,
      `${slugify(board.title)}-board.${canvasExtension(format)}`,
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
          title="Style"
          actions={
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => moveLayer(1)}
                className="rounded border border-line bg-card p-1 text-muted hover:text-ink"
                aria-label="Bring forward"
              >
                <Plus className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => moveLayer(-1)}
                className="rounded border border-line bg-card p-1 text-muted hover:text-ink"
                aria-label="Send backward"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={deleteSelected}
                className="rounded border border-line bg-card p-1 text-muted hover:text-ink"
                aria-label="Delete element"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          }
        >
          {(selected.type === "note" ||
            selected.type === "rect" ||
            selected.type === "text" ||
            selected.type === "ellipse") && (
            <label className="block text-[10px] font-medium text-ink/70">
              Text
              <textarea
                value={selected.text ?? ""}
                onChange={(event) =>
                  updateElement(selected.id, { text: event.target.value })
                }
                rows={4}
                className="mt-1 w-full resize-y rounded-lg border border-line bg-card px-2.5 py-2 text-[11px] outline-none"
              />
            </label>
          )}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className="block text-[10px] font-medium text-ink/70">
              Fill
              <input
                type="color"
                value={
                  selected.fill === "transparent" ? "#ffffff" : selected.fill
                }
                onChange={(event) =>
                  updateElement(selected.id, { fill: event.target.value })
                }
                className="mt-1 h-8 w-full rounded border border-line bg-card"
              />
            </label>
            <label className="block text-[10px] font-medium text-ink/70">
              Text
              <input
                type="color"
                value={selected.color}
                onChange={(event) =>
                  updateElement(selected.id, { color: event.target.value })
                }
                className="mt-1 h-8 w-full rounded border border-line bg-card"
              />
            </label>
          </div>
          <label className="mt-2 block text-[10px] font-medium text-ink/70">
            Font size · {selected.fontSize}px
            <input
              type="range"
              min={12}
              max={64}
              value={selected.fontSize}
              onChange={(event) =>
                updateElement(selected.id, {
                  fontSize: Number(event.target.value),
                })
              }
              className="mt-1 w-full"
            />
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2">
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
                  value={Math.round(value as number)}
                  onChange={(event) =>
                    updateElement(selected.id, {
                      [key as string]: Math.max(
                        0,
                        Number(event.target.value) || 0,
                      ),
                    })
                  }
                  className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
                />
              </label>
            ))}
          </div>
        </StudioPanel>
      ) : (
        <StudioPanel eyebrow="Board" title="Canvas">
          <label className="block text-[10px] font-medium text-ink/70">
            Board name
            <input
              value={board.title}
              onChange={(event) =>
                setBoard((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 text-[11px] outline-none"
            />
          </label>
          <p className="mt-3 text-[10px] font-medium text-ink/70">Background</p>
          <div className="mt-1.5 grid grid-cols-5 gap-1.5">
            {BACKGROUNDS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setBoard((current) => ({
                    ...current,
                    background: item.id,
                  }))
                }
                aria-label={item.name}
                className={
                  "h-8 rounded-lg border " +
                  (board.background === item.id
                    ? "border-ink ring-1 ring-ink"
                    : "border-line")
                }
                style={{ background: item.color }}
              />
            ))}
          </div>
          <p className="mt-2 text-[9px] leading-relaxed text-muted">
            Select an element to edit it. Drag from the corner to resize.
          </p>
        </StudioPanel>
      )}

      <StudioPanel eyebrow="Export" title="Board image">
        <label className="block text-[10px] font-medium text-ink/70">
          Resolution
          <select
            value={exportResolution}
            onChange={(event) =>
              setExportResolution(event.target.value as ExportResolution)
            }
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
          >
            {EXPORT_RESOLUTIONS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label} · {item.detail}
              </option>
            ))}
          </select>
        </label>
        <p className="mt-1 font-mono text-[9px] text-muted">
          {resolutionSizeLabel(exportResolution, BOARD_W, BOARD_H)}
        </p>
        <div className="mt-3 grid gap-2">
          <button
            type="button"
            onClick={() => void exportPng()}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-ink text-[10px] font-medium text-paper hover:bg-ink-soft"
          >
            <Download className="h-3 w-3 text-lime" /> Export PNG
          </button>
          <button
            type="button"
            onClick={() => void exportPdf()}
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
          >
            <FileText className="h-3 w-3" /> Export PDF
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
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1">
          {tools.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === "select") setTool("select");
                  else addElement(item.id);
                }}
                className={
                  "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] " +
                  (tool === item.id
                    ? "bg-ink text-paper"
                    : "border border-line bg-card text-muted hover:text-ink")
                }
              >
                <Icon className="h-3 w-3" /> {item.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((value) => Math.max(0.25, value - 0.1))}
            className="rounded border border-line bg-card p-1 text-muted hover:text-ink"
            aria-label="Zoom out"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="w-10 text-center font-mono text-[9px] text-muted">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((value) => Math.min(1.5, value + 0.1))}
            className="rounded border border-line bg-card p-1 text-muted hover:text-ink"
            aria-label="Zoom in"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-auto bg-paper-2/30 p-4">
        <div
          className="relative mx-auto"
          style={{
            width: BOARD_W * zoom,
            height: BOARD_H * zoom,
          }}
          onClick={() => setSelectedId(null)}
        >
          <div
            ref={boardRef}
            className="absolute left-0 top-0 origin-top-left shadow-[0_24px_60px_-36px_rgba(20,21,15,0.5)]"
            style={{
              width: BOARD_W,
              height: BOARD_H,
              transform: `scale(${zoom})`,
              background: background.color,
              backgroundImage: `linear-gradient(${background.grid} 1px, transparent 1px), linear-gradient(90deg, ${background.grid} 1px, transparent 1px)`,
              backgroundSize: "40px 40px",
            }}
          >
            {board.elements.map((element) => (
              <div
                key={element.id}
                onPointerDown={(event) => beginDrag(event, element, "move")}
                className={
                  selectedId === element.id
                    ? "outline outline-2 outline-offset-2 outline-brand"
                    : ""
                }
                style={{
                  position: "absolute",
                  left: element.x,
                  top: element.y,
                  width: element.w,
                  height: element.h,
                  cursor: "move",
                }}
              >
                <BoardElementView element={element} />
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
      </div>
    </div>
  );

  const rail = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-dashed border-ink/20 px-3 py-2.5">
        <span className="mono-label text-[9px] text-muted/60">Board</span>
      </div>
      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-2.5">
        <div className="rounded-lg border border-line bg-card p-2.5">
          <p className="truncate text-[10px] font-medium">{board.title}</p>
          <p className="mt-0.5 font-mono text-[9px] text-muted">
            {board.elements.length} elements
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setBoard(starterBoard());
            setSelectedId(null);
            setNotice("Board reset.");
          }}
          className="flex w-full items-center gap-1.5 rounded-lg border border-line bg-card px-2 py-2 text-left text-[10px] text-muted hover:text-ink"
        >
          <X className="h-3 w-3" /> Reset board
        </button>
        <div className="rounded-lg border border-line bg-paper/40 p-2.5 text-[9px] leading-relaxed text-muted">
          Notes, boxes, arrows and text. Drag to move, use the corner handle to
          resize. Everything stays local.
        </div>
      </div>
    </div>
  );

  return (
    <StudioShell
      label="Whiteboard studio"
      hint="Sketch notes, flows and ideas on a local canvas."
      variant={variant}
      asset={{
        name: board.title || "Untitled board",
        detail: `${board.elements.length} elements`,
      }}
      exportConfig={{
        title: "Export board",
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
        setBoard(starterBoard());
        setSelectedId(null);
        setNotice("");
        setError("");
      }}
      rail={rail}
      stage={stage}
      inspector={inspector}
    />
  );
}

function BoardElementView({ element }: { element: BoardElement }) {
  if (element.type === "note") {
    return (
      <div
        className="h-full w-full rounded-lg p-4 shadow-md"
        style={{ background: element.fill }}
      >
        <p
          className="whitespace-pre-wrap leading-snug"
          style={{ color: element.color, fontSize: element.fontSize }}
        >
          {element.text}
        </p>
      </div>
    );
  }
  if (element.type === "rect") {
    return (
      <div
        className="flex h-full w-full items-start rounded-xl p-3"
        style={{ background: element.fill }}
      >
        <p
          className="whitespace-pre-wrap leading-snug"
          style={{ color: element.color, fontSize: element.fontSize }}
        >
          {element.text}
        </p>
      </div>
    );
  }
  if (element.type === "ellipse") {
    return (
      <div
        className="flex h-full w-full items-center justify-center rounded-full p-4 text-center"
        style={{ background: element.fill }}
      >
        <p
          className="whitespace-pre-wrap leading-snug"
          style={{ color: element.color, fontSize: element.fontSize }}
        >
          {element.text}
        </p>
      </div>
    );
  }
  if (element.type === "arrow") {
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
        <defs>
          <marker
            id={`arrow-${element.id}`}
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="4"
            orient="auto"
          >
            <path d="M0,0 L8,4 L0,8 z" fill={element.color} />
          </marker>
        </defs>
        <line
          x1="4"
          y1="92"
          x2="90"
          y2="10"
          stroke={element.color}
          strokeWidth={Math.max(2, element.fontSize * 0.2)}
          strokeLinecap="round"
          markerEnd={`url(#arrow-${element.id})`}
        />
      </svg>
    );
  }
  return (
    <p
      className="whitespace-pre-wrap leading-snug"
      style={{
        color: element.color,
        fontSize: element.fontSize,
        fontWeight: 500,
      }}
    >
      {element.text}
    </p>
  );
}
