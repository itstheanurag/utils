"use client";

import { useEffect, useRef, useState } from "react";
import {
  Circle,
  Download,
  Droplets,
  Eraser,
  Eye,
  Grid2x2,
  Paintbrush,
  Smile,
  Square,
  SquareDashed,
  Trash2,
  Undo2,
} from "lucide-react";
import { FileDrop, RunButton, StatusLine } from "../../shared/ui";
import {
  applyRedactionsToCanvas,
  hitTestRegion,
  isValidRegion,
  normaliseRect,
  redactImage,
  type Point,
  type RedactionRegion,
  type RedactionShape,
  type RedactionStyle,
} from "@/lib/ops/image/redact";
import type { ImageOutput } from "@/lib/ops/image-ops";
import { cn, downloadBlob, formatBytes, loadImage } from "@/lib/utils";

type ToolMode = RedactionShape | "eraser";
type ExportFormat = "png" | "jpeg" | "webp";

const SOLID_SWATCHES = ["#000000", "#18181b", "#ffffff", "#dc2626"];
const EMOJI_PRESETS = [
  "😎",
  "🙂",
  "😶",
  "🫣",
  "🤫",
  "🤡",
  "🐶",
  "🐱",
  "⭐",
  "❤️",
  "🔥",
  "💪",
];

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function ImageRedactorTool({
  initialFile,
  hideUpload = false,
  onResult,
}: {
  initialFile?: File;
  hideUpload?: boolean;
  onResult?: (output: ImageOutput) => void;
} = {}) {
  const [file, setFile] = useState<File | null>(initialFile ?? null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [mode, setMode] = useState<ToolMode>("rect");
  const [style, setStyle] = useState<RedactionStyle>("solid");
  const [color, setColor] = useState("#000000");
  const [emoji, setEmoji] = useState("😎");
  const [strength, setStrength] = useState(55);
  const [brushSize, setBrushSize] = useState(0.045);
  const [regions, setRegions] = useState<RedactionRegion[]>([]);
  const [draft, setDraft] = useState<RedactionRegion | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const [format, setFormat] = useState<ExportFormat>("png");
  const [quality, setQuality] = useState(0.92);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ImageOutput | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragStartRef = useRef<Point | null>(null);
  const activeBrushRef = useRef<Point[]>([]);

  useEffect(() => {
    if (initialFile) setFile(initialFile);
  }, [initialFile]);

  useEffect(() => {
    return () => {
      if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
    };
  }, [result]);

  useEffect(() => {
    if (!file) {
      setImage(null);
      setRegions([]);
      setDraft(null);
      setResult(null);
      return;
    }
    let cancelled = false;
    setError("");
    setRegions([]);
    setDraft(null);
    setResult(null);

    loadImage(file)
      .then((loaded) => {
        if (!cancelled) setImage(loaded);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [file]);

  useEffect(() => {
    if (!image || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const maxPreview = 1400;
    const scale = Math.min(
      1,
      maxPreview / Math.max(image.naturalWidth, image.naturalHeight, 1),
    );
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

    const toRender = showOriginal ? [] : draft ? [...regions, draft] : regions;
    applyRedactionsToCanvas(image, canvas, toRender);
  }, [image, regions, draft, showOriginal]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        if (regions.length === 0) return;
        event.preventDefault();
        setRegions((prev) => prev.slice(0, -1));
        setResult(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [regions.length]);

  function pointFromEvent(event: React.PointerEvent<HTMLCanvasElement>): Point {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    };
  }

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!image || working || showOriginal) return;
    event.preventDefault();
    const point = pointFromEvent(event);

    if (mode === "eraser") {
      const idx = [...regions]
        .reverse()
        .findIndex((region) => hitTestRegion(region, point));
      if (idx !== -1) {
        const targetIndex = regions.length - 1 - idx;
        setRegions((prev) => prev.filter((_, i) => i !== targetIndex));
        setResult(null);
      }
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);

    if (mode === "brush") {
      activeBrushRef.current = [point];
      setDraft({
        id: "draft",
        shape: "brush",
        style,
        color,
        strength,
        brushSize,
        points: [point],
      });
      return;
    }

    dragStartRef.current = point;
    setDraft({
      id: "draft",
      shape: mode,
      style,
      color,
      strength,
      emoji,
      x: point.x,
      y: point.y,
      width: 0,
      height: 0,
    });
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!image || showOriginal) return;
    if (mode === "brush" && activeBrushRef.current.length > 0) {
      const point = pointFromEvent(event);
      const last = activeBrushRef.current[activeBrushRef.current.length - 1];
      const dx = point.x - last.x;
      const dy = point.y - last.y;
      if (dx * dx + dy * dy < 0.00002) return;
      activeBrushRef.current = [...activeBrushRef.current, point];
      setDraft({
        id: "draft",
        shape: "brush",
        style,
        color,
        strength,
        brushSize,
        points: activeBrushRef.current,
      });
      return;
    }

    if (!dragStartRef.current || (mode !== "rect" && mode !== "ellipse"))
      return;
    const rect = normaliseRect(dragStartRef.current, pointFromEvent(event));
    setDraft({
      id: "draft",
      shape: mode,
      style,
      color,
      strength,
      emoji,
      ...rect,
    });
  }

  function finishStroke(event?: React.PointerEvent<HTMLCanvasElement>) {
    if (mode === "brush" && activeBrushRef.current.length > 0) {
      const points = activeBrushRef.current;
      activeBrushRef.current = [];
      setDraft(null);
      const next: RedactionRegion = {
        id: makeId(),
        shape: "brush",
        style,
        color,
        strength,
        brushSize,
        points,
      };
      if (isValidRegion(next)) {
        setRegions((prev) => [...prev, next]);
        setResult(null);
      }
      return;
    }

    if (!dragStartRef.current || (mode !== "rect" && mode !== "ellipse")) {
      setDraft(null);
      return;
    }

    const startPoint = dragStartRef.current;
    const endPoint = event ? pointFromEvent(event) : startPoint;
    let rect = event
      ? normaliseRect(startPoint, endPoint)
      : draft && draft.shape !== "brush"
        ? {
            x: draft.x,
            y: draft.y,
            width: draft.width,
            height: draft.height,
          }
        : null;

    dragStartRef.current = null;
    setDraft(null);
    if (!rect) return;

    // Allow quick click/tap to stamp an emoji directly onto a face.
    if (style === "emoji" && rect.width < 0.01 && rect.height < 0.01 && image) {
      const aspect = image.naturalWidth / Math.max(image.naturalHeight, 1);
      const stampH = 0.12;
      const stampW = stampH / Math.max(aspect, 0.25);
      const halfW = Math.min(0.45, stampW / 2);
      const halfH = Math.min(0.45, stampH / 2);
      rect = {
        x: Math.max(0, Math.min(1 - halfW * 2, endPoint.x - halfW)),
        y: Math.max(0, Math.min(1 - halfH * 2, endPoint.y - halfH)),
        width: halfW * 2,
        height: halfH * 2,
      };
    }

    const next: RedactionRegion = {
      id: makeId(),
      shape: mode,
      style,
      color,
      strength,
      emoji,
      ...rect,
    };
    if (isValidRegion(next)) {
      setRegions((prev) => [...prev, next]);
      setResult(null);
    }
  }

  async function handleExport() {
    if (!file || !image) return;
    if (!regions.length) {
      setError("Draw at least one redaction region first.");
      return;
    }
    setWorking(true);
    setError("");
    try {
      const output = await redactImage(file, regions, { format, quality });
      setResult(output);
      onResult?.(output);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="space-y-4">
      {!hideUpload && (
        <FileDrop
          files={file ? [file] : []}
          onFiles={(files) => {
            setFile(files[0] ?? null);
          }}
          accept="image/*"
          label="Drop an image to redact"
          hint="PNG, JPG, WebP or GIF · nothing is uploaded"
        />
      )}

      {file && image && (
        <div className="space-y-3">
          {/* Controls bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-line bg-card p-2.5">
            {/* Shape / mode */}
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: "rect", label: "Box", icon: Square },
                  { id: "ellipse", label: "Oval", icon: Circle },
                  { id: "brush", label: "Brush", icon: Paintbrush },
                  { id: "eraser", label: "Erase", icon: Eraser },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMode(item.id);
                    if (item.id === "brush" && style === "emoji") {
                      setStyle("solid");
                    }
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition",
                    mode === item.id
                      ? "bg-ink text-paper"
                      : "text-muted hover:bg-paper hover:text-ink",
                  )}
                >
                  <item.icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              ))}
            </div>

            {/* Style */}
            <div className="flex flex-wrap items-center gap-1 border-line sm:border-l sm:pl-2.5">
              {(
                [
                  { id: "solid", label: "Solid", icon: SquareDashed },
                  { id: "blur", label: "Blur", icon: Droplets },
                  { id: "pixelate", label: "Pixelate", icon: Grid2x2 },
                  { id: "emoji", label: "Emoji", icon: Smile },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setStyle(item.id);
                    if (mode === "eraser") setMode("rect");
                    if (item.id === "emoji" && mode === "brush") {
                      setMode("ellipse");
                    }
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition",
                    style === item.id
                      ? "bg-lime text-ink"
                      : "text-muted hover:bg-paper hover:text-ink",
                  )}
                >
                  <item.icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              ))}
            </div>

            {/* Undo / Clear / Compare */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setRegions((prev) => prev.slice(0, -1));
                  setResult(null);
                }}
                disabled={!regions.length}
                title="Undo (Ctrl/Cmd+Z)"
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-[11px] text-ink transition hover:border-ink/30 disabled:opacity-40"
              >
                <Undo2 className="h-3.5 w-3.5" /> Undo
              </button>
              <button
                type="button"
                onClick={() => {
                  setRegions([]);
                  setResult(null);
                }}
                disabled={!regions.length}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-[11px] text-ink transition hover:border-coral/40 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear
              </button>
              <button
                type="button"
                onPointerDown={() => setShowOriginal(true)}
                onPointerUp={() => setShowOriginal(false)}
                onPointerLeave={() => setShowOriginal(false)}
                onClick={() => setShowOriginal((v) => !v)}
                disabled={!regions.length}
                title="Toggle original image"
                className={cn(
                  "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] transition disabled:opacity-40",
                  showOriginal
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-paper text-ink hover:border-ink/30",
                )}
              >
                <Eye className="h-3.5 w-3.5" />
                {showOriginal ? "Original" : "Compare"}
              </button>
            </div>
          </div>

          {/* Contextual style / brush settings */}
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-paper/70 px-3 py-2 text-[11px]">
            {style === "emoji" ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-muted">
                  Emoji
                </span>
                {EMOJI_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setEmoji(preset)}
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-md border text-sm transition",
                      emoji === preset
                        ? "scale-110 border-ink bg-lime/60"
                        : "border-line bg-card hover:border-ink/30",
                    )}
                  >
                    {preset}
                  </button>
                ))}
                <input
                  type="text"
                  aria-label="Custom emoji"
                  value={emoji}
                  maxLength={8}
                  onChange={(e) => setEmoji(e.target.value)}
                  className="ml-1 h-6 w-14 rounded-md border border-line bg-card px-1.5 text-center text-sm"
                />
              </div>
            ) : style === "solid" ? (
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  Fill
                </span>
                <div className="flex items-center gap-1.5">
                  {SOLID_SWATCHES.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      aria-label={`Color ${swatch}`}
                      onClick={() => setColor(swatch)}
                      className={cn(
                        "h-5 w-5 rounded-full border transition",
                        color.toLowerCase() === swatch
                          ? "scale-110 border-ink ring-2 ring-lime"
                          : "border-line",
                      )}
                      style={{ backgroundColor: swatch }}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label="Custom redaction color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="h-5 w-6 cursor-pointer rounded border border-line bg-transparent p-0"
                  />
                </div>
              </div>
            ) : (
              <label className="flex items-center gap-2.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  {style === "blur" ? "Blur strength" : "Block size"}
                </span>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={strength}
                  onChange={(e) => setStrength(Number(e.target.value))}
                  className="w-28 accent-ink"
                />
                <span className="w-7 font-mono text-[10px] text-muted">
                  {strength}%
                </span>
              </label>
            )}

            {mode === "brush" && (
              <label className="flex items-center gap-2.5 border-line sm:border-l sm:pl-4">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  Brush size
                </span>
                <input
                  type="range"
                  min={15}
                  max={120}
                  value={Math.round(brushSize * 1000)}
                  onChange={(e) => setBrushSize(Number(e.target.value) / 1000)}
                  className="w-24 accent-ink"
                />
              </label>
            )}

            <span className="ml-auto font-mono text-[10px] text-muted">
              {mode === "eraser"
                ? "Click any redaction to remove it"
                : style === "emoji"
                  ? "Tap or drag over a face to place an emoji"
                  : "Drag on the image to redact"}
            </span>
          </div>

          {/* Interactive canvas stage */}
          <div className="checkerboard flex items-center justify-center overflow-hidden rounded-xl border border-line bg-paper p-2 sm:p-3">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              className={cn(
                "max-h-[58vh] w-auto max-w-full touch-none rounded shadow-sm",
                mode === "eraser" ? "cursor-pointer" : "cursor-crosshair",
              )}
            />
          </div>

          {/* Export footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-card px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              <span className="font-mono text-[10px] text-muted">
                {image.naturalWidth}×{image.naturalHeight} · {regions.length}{" "}
                redaction{regions.length === 1 ? "" : "s"} · EXIF stripped
              </span>
              <div className="flex items-center gap-1 rounded-lg border border-line bg-paper p-0.5">
                {(["png", "jpeg", "webp"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFormat(fmt)}
                    className={cn(
                      "rounded-md px-2 py-0.5 font-mono text-[10px] uppercase transition",
                      format === fmt
                        ? "bg-ink text-paper"
                        : "text-muted hover:text-ink",
                    )}
                  >
                    {fmt === "jpeg" ? "jpg" : fmt}
                  </button>
                ))}
              </div>
              {format !== "png" && (
                <label className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-muted">
                    Quality {Math.round(quality * 100)}%
                  </span>
                  <input
                    type="range"
                    min={40}
                    max={100}
                    value={Math.round(quality * 100)}
                    onChange={(e) => setQuality(Number(e.target.value) / 100)}
                    className="w-20 accent-ink"
                  />
                </label>
              )}
            </div>

            <div className="flex items-center gap-2">
              <RunButton
                loading={working}
                disabled={!regions.length}
                onClick={handleExport}
              >
                Apply & Export
              </RunButton>
              {result?.blob && (
                <button
                  type="button"
                  onClick={() =>
                    result.blob &&
                    downloadBlob(
                      result.blob,
                      result.filename ?? "redacted-image.png",
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-lime px-3.5 py-2 text-[11px] font-medium text-ink transition hover:bg-lime/80"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download ({formatBytes(result.blob.size)})
                </button>
              )}
            </div>
          </div>

          <StatusLine error={error} />
        </div>
      )}
    </div>
  );
}
