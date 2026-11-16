"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Crop,
  Download,
  Image as ImageIcon,
  Maximize2,
  MousePointer2,
  RotateCcw,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import { processImage, type ImageOutput } from "@/lib/ops/image-ops";
import { FileDrop, RunButton, StatusLine } from "../../shared/ui";
import { clamp, cn, downloadBlob, formatBytes, loadImage } from "@/lib/utils";

type Rect = { x: number; y: number; w: number; h: number };
type Handle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

const MIN = 24;
const MAX_STAGE_HEIGHT = 420;

const RATIOS: Array<{ label: string; ratio: number | null }> = [
  { label: "Free", ratio: null },
  { label: "Original", ratio: 0 },
  { label: "1:1", ratio: 1 },
  { label: "4:3", ratio: 4 / 3 },
  { label: "3:2", ratio: 3 / 2 },
  { label: "16:9", ratio: 16 / 9 },
  { label: "21:9", ratio: 21 / 9 },
  { label: "9:16", ratio: 9 / 16 },
  { label: "3:4", ratio: 3 / 4 },
  { label: "2:3", ratio: 2 / 3 },
  { label: "4:5", ratio: 4 / 5 },
  { label: "5:4", ratio: 5 / 4 },
];

const HANDLES: Array<{ id: Handle; className: string; cursor: string }> = [
  { id: "nw", className: "-left-1.5 -top-1.5", cursor: "cursor-nwse-resize" },
  {
    id: "n",
    className: "-top-1.5 left-1/2 -translate-x-1/2",
    cursor: "cursor-ns-resize",
  },
  { id: "ne", className: "-right-1.5 -top-1.5", cursor: "cursor-nesw-resize" },
  {
    id: "e",
    className: "-right-1.5 top-1/2 -translate-y-1/2",
    cursor: "cursor-ew-resize",
  },
  {
    id: "se",
    className: "-bottom-1.5 -right-1.5",
    cursor: "cursor-nwse-resize",
  },
  {
    id: "s",
    className: "-bottom-1.5 left-1/2 -translate-x-1/2",
    cursor: "cursor-ns-resize",
  },
  {
    id: "sw",
    className: "-bottom-1.5 -left-1.5",
    cursor: "cursor-nesw-resize",
  },
  {
    id: "w",
    className: "-left-1.5 top-1/2 -translate-y-1/2",
    cursor: "cursor-ew-resize",
  },
];

function clampRect(rect: Rect, width: number, height: number): Rect {
  const w = clamp(rect.w, MIN, width);
  const h = clamp(rect.h, MIN, height);
  return {
    x: clamp(rect.x, 0, width - w),
    y: clamp(rect.y, 0, height - h),
    w,
    h,
  };
}

function freeResize(
  start: Rect,
  handle: Handle,
  dx: number,
  dy: number,
  width: number,
  height: number,
): Rect {
  let left = start.x;
  let top = start.y;
  let right = start.x + start.w;
  let bottom = start.y + start.h;
  if (handle.includes("w")) left = clamp(start.x + dx, 0, right - MIN);
  if (handle.includes("e"))
    right = clamp(start.x + start.w + dx, left + MIN, width);
  if (handle.includes("n")) top = clamp(start.y + dy, 0, bottom - MIN);
  if (handle.includes("s"))
    bottom = clamp(start.y + start.h + dy, top + MIN, height);
  return { x: left, y: top, w: right - left, h: bottom - top };
}

function aspectResize(
  start: Rect,
  handle: Handle,
  px: number,
  py: number,
  width: number,
  height: number,
  ratio: number,
): Rect {
  const west = handle.includes("w");
  const north = handle.includes("n");
  const ax = west ? start.x + start.w : start.x;
  const ay = north ? start.y + start.h : start.y;
  const maxW = west ? ax : width - ax;
  const maxH = north ? ay : height - ay;

  if (handle === "e" || handle === "w") {
    const cy = start.y + start.h / 2;
    let w = clamp(west ? ax - px : px - ax, MIN, Math.max(MIN, maxW));
    let h = w / ratio;
    const availableH = Math.max(MIN, 2 * Math.min(cy, height - cy));
    if (h > availableH) {
      h = availableH;
      w = h * ratio;
    }
    return {
      x: clamp(west ? ax - w : ax, 0, width - w),
      y: clamp(cy - h / 2, 0, height - h),
      w,
      h,
    };
  }

  if (handle === "n" || handle === "s") {
    const cx = start.x + start.w / 2;
    let h = clamp(north ? ay - py : py - ay, MIN, Math.max(MIN, maxH));
    let w = h * ratio;
    const availableW = Math.max(MIN, 2 * Math.min(cx, width - cx));
    if (w > availableW) {
      w = availableW;
      h = w / ratio;
    }
    return {
      x: clamp(cx - w / 2, 0, width - w),
      y: clamp(north ? ay - h : ay, 0, height - h),
      w,
      h,
    };
  }

  let w = clamp(west ? ax - px : px - ax, MIN, Math.max(MIN, maxW));
  let h = clamp(north ? ay - py : py - ay, MIN, Math.max(MIN, maxH));
  if (w / h > ratio) h = w / ratio;
  else w = h * ratio;

  if (w > maxW) {
    w = maxW;
    h = w / ratio;
  }
  if (h > maxH) {
    h = maxH;
    w = h * ratio;
  }

  return {
    x: clamp(west ? ax - w : ax, 0, width - w),
    y: clamp(north ? ay - h : ay, 0, height - h),
    w,
    h,
  };
}

function newSelection(
  anchor: { x: number; y: number },
  point: { x: number; y: number },
  width: number,
  height: number,
  ratio: number | null,
): Rect {
  let w = Math.abs(point.x - anchor.x);
  let h = Math.abs(point.y - anchor.y);
  if (ratio) {
    if (w / Math.max(h, 1) > ratio) h = w / ratio;
    else w = h * ratio;
    if (w > width) {
      w = width;
      h = w / ratio;
    }
    if (h > height) {
      h = height;
      w = h * ratio;
    }
  }
  w = clamp(w, MIN, width);
  h = clamp(h, MIN, height);
  const x = point.x < anchor.x ? anchor.x - w : anchor.x;
  const y = point.y < anchor.y ? anchor.y - h : anchor.y;
  return clampRect({ x, y, w, h }, width, height);
}

function fitRatio(
  rect: Rect,
  ratio: number,
  width: number,
  height: number,
): Rect {
  let w = rect.w;
  let h = w / ratio;
  if (h > rect.h) {
    h = rect.h;
    w = h * ratio;
  }
  if (w > width) {
    w = width;
    h = w / ratio;
  }
  if (h > height) {
    h = height;
    w = h * ratio;
  }
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  return {
    x: clamp(cx - w / 2, 0, width - w),
    y: clamp(cy - h / 2, 0, height - h),
    w,
    h,
  };
}

type Drag = {
  kind: "move" | "resize" | "new";
  handle?: Handle;
  start: Rect;
  anchor: { x: number; y: number };
  ratio: number | null;
  moved: boolean;
};

export function ImageCropTool({
  tool,
  initialFile,
  hideUpload = false,
  onResult,
}: {
  tool: Tool;
  initialFile?: File | null;
  hideUpload?: boolean;
  onResult?: (result: ImageOutput | null) => void;
}) {
  const [file, setFile] = useState<File | null>(initialFile ?? null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [preview, setPreview] = useState("");
  const [crop, setCrop] = useState<Rect | null>(null);
  const [ratio, setRatio] = useState<number | null>(null);
  const [result, setResult] = useState<ImageOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [format, setFormat] = useState<"png" | "jpeg" | "webp">("png");

  useEffect(() => {
    if (initialFile) setFile(initialFile);
  }, [initialFile]);

  useEffect(() => {
    onResult?.(result);
  }, [result, onResult]);

  const stageRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const [stageWidth, setStageWidth] = useState(0);

  useEffect(() => {
    const element = measureRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setStageWidth(entry.contentRect.width);
    });
    observer.observe(element);
    setStageWidth(element.getBoundingClientRect().width);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!file) {
      setImage(null);
      setCrop(null);
      return;
    }
    let cancelled = false;
    loadImage(file)
      .then((loaded) => {
        if (cancelled) return;
        setImage(loaded);
        setCrop({
          x: 0,
          y: 0,
          w: loaded.naturalWidth,
          h: loaded.naturalHeight,
        });
        setRatio(null);
        setResult(null);
        setError("");
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [file]);

  const naturalW = image?.naturalWidth ?? 0;
  const naturalH = image?.naturalHeight ?? 0;
  const scale =
    stageWidth > 0 && naturalW > 0
      ? Math.min(stageWidth / naturalW, MAX_STAGE_HEIGHT / naturalH)
      : 0;
  const displayW = naturalW * scale;
  const displayH = naturalH * scale;

  function point(event: React.PointerEvent) {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || !scale) return { x: 0, y: 0 };
    return {
      x: clamp((event.clientX - rect.left) / scale, 0, naturalW),
      y: clamp((event.clientY - rect.top) / scale, 0, naturalH),
    };
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!image || !crop) return;
    const p = point(event);
    const target = event.target as HTMLElement;
    const handle = target.dataset.handle as Handle | undefined;
    const inside =
      p.x >= crop.x &&
      p.x <= crop.x + crop.w &&
      p.y >= crop.y &&
      p.y <= crop.y + crop.h;

    const drag: Drag = {
      kind: handle ? "resize" : inside ? "move" : "new",
      handle,
      start: crop,
      anchor: p,
      ratio,
      moved: false,
    };
    dragRef.current = drag;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || !image) return;
    const p = point(event);
    if (
      Math.abs(p.x - drag.anchor.x) > 0.5 ||
      Math.abs(p.y - drag.anchor.y) > 0.5
    )
      drag.moved = true;

    if (drag.kind === "move") {
      setCrop({
        x: clamp(
          drag.start.x + (p.x - drag.anchor.x),
          0,
          naturalW - drag.start.w,
        ),
        y: clamp(
          drag.start.y + (p.y - drag.anchor.y),
          0,
          naturalH - drag.start.h,
        ),
        w: drag.start.w,
        h: drag.start.h,
      });
      return;
    }

    if (drag.kind === "resize" && drag.handle) {
      setCrop(
        drag.ratio
          ? aspectResize(
              drag.start,
              drag.handle,
              p.x,
              p.y,
              naturalW,
              naturalH,
              drag.ratio,
            )
          : freeResize(
              drag.start,
              drag.handle,
              p.x - drag.anchor.x,
              p.y - drag.anchor.y,
              naturalW,
              naturalH,
            ),
      );
      return;
    }

    setCrop(newSelection(drag.anchor, p, naturalW, naturalH, drag.ratio));
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    if (!drag) return;
    if (drag.kind === "new" && !drag.moved) setCrop(drag.start);
    else
      setCrop((current) =>
        current && (current.w < MIN * 2 || current.h < MIN * 2)
          ? drag.start
          : current,
      );
  }

  function chooseRatio(next: number | null) {
    const effective = next === 0 ? naturalW / naturalH : next;
    setRatio(effective);
    if (!crop || !image || !effective) return;
    setCrop(fitRatio(crop, effective, naturalW, naturalH));
  }

  function reset() {
    if (!image) return;
    setRatio(null);
    setCrop({ x: 0, y: 0, w: naturalW, h: naturalH });
    setResult(null);
    setError("");
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!crop) return;
    const step = event.shiftKey ? 10 : 1;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    setCrop({
      ...crop,
      x: clamp(crop.x + move[0], 0, naturalW - crop.w),
      y: clamp(crop.y + move[1], 0, naturalH - crop.h),
    });
  }

  async function run() {
    if (!file || !crop) return;
    setError("");
    setLoading(true);
    try {
      const output = await processImage("crop", [file], {
        x: Math.round(crop.x),
        y: Math.round(crop.y),
        width: Math.round(crop.w),
        height: Math.round(crop.h),
        aspect: "free",
        format,
        quality: 0.92,
      });
      setResult(output);
    } catch (err) {
      setResult(null);
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
      <div className="space-y-3">
        {!hideUpload && (
          <FileDrop
            files={file ? [file] : []}
            onFiles={(next) => {
              setFile(next[0] ?? null);
              setResult(null);
              setError("");
            }}
            accept="image/*"
            label="Drop an image to crop"
            hint="PNG, JPG, WebP, GIF"
            compact={Boolean(file)}
            hideDropZone={Boolean(file)}
          />
        )}

        <div className="overflow-hidden rounded-2xl border border-ink/10 bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
            <span className="mono-label text-muted">Crop canvas</span>
            <div className="flex items-center gap-2 font-mono text-[10px] text-muted">
              {naturalW > 0 && (
                <span>
                  Source {naturalW} × {naturalH}
                </span>
              )}
              {crop && (
                <span className="rounded-full bg-lime/70 px-2 py-0.5 text-ink">
                  {Math.round(crop.w)} × {Math.round(crop.h)}
                </span>
              )}
            </div>
          </div>

          {file && image && crop && (
            <div className="flex flex-wrap items-center gap-1.5 border-b border-line px-3 py-2.5">
              <span className="mr-1 inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                <Maximize2 className="h-3 w-3" /> Ratio
              </span>
              {RATIOS.map((item) => {
                const value =
                  item.ratio === null
                    ? null
                    : item.ratio === 0
                      ? naturalW / naturalH
                      : item.ratio;
                const active =
                  value === null
                    ? ratio === null
                    : ratio !== null && Math.abs(ratio - value) < 0.0001;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => chooseRatio(item.ratio)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[10px] font-medium transition",
                      active
                        ? "border-ink bg-ink text-paper"
                        : "border-line bg-card text-muted hover:border-ink/30 hover:text-ink",
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={reset}
                className="ml-auto inline-flex items-center gap-1 rounded-full border border-line bg-card px-2.5 py-1 text-[10px] text-muted transition hover:border-ink/30 hover:text-ink"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>
          )}

          <div
            ref={measureRef}
            className="checkerboard relative flex min-h-[320px] items-center justify-center p-4 sm:p-6"
          >
            {!file && (
              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-ink/10 bg-card">
                  <Crop className="h-5 w-5 text-muted" />
                </div>
                <p className="mt-3 text-xs text-muted">
                  Load an image and drag a box over the part you want.
                </p>
              </div>
            )}

            {file && image && crop && (
              <div
                ref={stageRef}
                tabIndex={0}
                role="application"
                aria-label="Crop area. Drag to draw a selection, drag inside to move it, drag handles to resize. Arrow keys nudge."
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                onKeyDown={onKeyDown}
                className="relative touch-none select-none focus-visible:ring-2 focus-visible:ring-ink/30"
                style={{ width: displayW, height: displayH }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview}
                  alt="Image to crop"
                  draggable={false}
                  className="pointer-events-none block h-full w-full select-none"
                />

                <div
                  data-selection
                  className="absolute cursor-move border border-lime shadow-[0_0_0_9999px_rgba(20,21,15,0.58)]"
                  style={{
                    left: crop.x * scale,
                    top: crop.y * scale,
                    width: crop.w * scale,
                    height: crop.h * scale,
                  }}
                >
                  <div className="pointer-events-none absolute inset-0">
                    <span className="absolute left-1/3 top-0 h-full w-px bg-white/40" />
                    <span className="absolute left-2/3 top-0 h-full w-px bg-white/40" />
                    <span className="absolute left-0 top-1/3 h-px w-full bg-white/40" />
                    <span className="absolute left-0 top-2/3 h-px w-full bg-white/40" />
                  </div>

                  {HANDLES.map((handle) => (
                    <span
                      key={handle.id}
                      data-handle={handle.id}
                      className={cn(
                        "absolute h-3 w-3 touch-none rounded-[3px] border border-ink bg-lime shadow-sm",
                        handle.className,
                        handle.cursor,
                      )}
                    />
                  ))}

                  <span className="pointer-events-none absolute -top-7 left-0 whitespace-nowrap rounded bg-ink px-1.5 py-0.5 font-mono text-[9px] text-paper">
                    {Math.round(crop.w)} × {Math.round(crop.h)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {file && image && (
            <div className="border-t border-line px-3 py-2.5">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] leading-relaxed text-muted">
                <span className="inline-flex items-center gap-1">
                  <MousePointer2 className="h-3 w-3" /> Drag inside to move
                </span>
                <span>Drag a handle to resize</span>
                <span>Drag outside to redraw</span>
                <span className="ml-auto font-mono">
                  {crop
                    ? `x ${Math.round(crop.x)} · y ${Math.round(crop.y)}`
                    : "No selection"}
                </span>
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div className="rounded-2xl border border-ink/10 bg-card p-4">
          <p className="mono-label text-muted">Selection</p>
          {crop && image ? (
            <>
              <div className="mt-3 flex items-end gap-1.5">
                <span className="serif text-4xl leading-none tracking-[-0.03em]">
                  {Math.round(crop.w)}
                </span>
                <span className="pb-1 text-muted">×</span>
                <span className="serif text-4xl leading-none tracking-[-0.03em]">
                  {Math.round(crop.h)}
                </span>
                <span className="pb-1 font-mono text-[10px] text-muted">
                  px
                </span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line/60">
                <div
                  className="h-full rounded-full bg-lime-deep transition-[width]"
                  style={{
                    width: `${Math.round(
                      ((crop.w * crop.h) / (naturalW * naturalH)) * 100,
                    )}%`,
                  }}
                />
              </div>
              <p className="mt-1.5 text-[10px] text-muted">
                {Math.round(((crop.w * crop.h) / (naturalW * naturalH)) * 100)}%
                of the original image
              </p>

              <div className="mt-4 border-t border-line pt-3">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                  Output format
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(["png", "jpeg", "webp"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setFormat(option)}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase transition",
                        format === option
                          ? "border-ink bg-ink text-paper"
                          : "border-line bg-card text-muted hover:border-ink/30 hover:text-ink",
                      )}
                    >
                      {option === "jpeg" ? "JPG" : option}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <RunButton
                  onClick={() => void run()}
                  loading={loading}
                  disabled={!file || !crop}
                >
                  <Crop className="h-4 w-4" /> Crop image
                </RunButton>
              </div>
              <StatusLine
                loading={loading}
                error={error}
                success={result ? "Crop exported locally." : undefined}
              />
            </>
          ) : (
            <div className="mt-4 flex min-h-[130px] flex-col items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper/40 p-4 text-center">
              <ImageIcon className="h-5 w-5 text-muted/60" />
              <p className="mt-2 text-[11px] text-muted">
                Your crop dimensions will appear here.
              </p>
            </div>
          )}
        </div>

        {result?.blob && result.previewUrl && (
          <div className="overflow-hidden rounded-2xl border border-ink/10 bg-card">
            <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-2">
              <span className="mono-label text-muted">Cropped result</span>
              {result.meta && (
                <span className="rounded-full bg-lime/70 px-2 py-0.5 font-mono text-[9px]">
                  {result.meta}
                </span>
              )}
            </div>
            <div className="checkerboard flex max-h-[300px] items-center justify-center overflow-auto p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={result.previewUrl}
                alt="Cropped image"
                className="max-h-[270px] w-auto max-w-full rounded-lg shadow-sm"
              />
            </div>
            <div className="flex items-center gap-2 border-t border-line p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium">
                  {result.filename ?? "cropped.png"}
                </p>
                <p className="font-mono text-[10px] text-muted">
                  {formatBytes(result.blob.size)} · ready to download
                </p>
              </div>
              <button
                onClick={() =>
                  result.blob &&
                  downloadBlob(result.blob, result.filename ?? "cropped.png")
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft"
              >
                <Download className="h-3.5 w-3.5" /> Save
              </button>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-line bg-paper/50 p-4">
          <p className="mono-label text-muted">How it works</p>
          <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-muted">
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-lime-deep" />
              Everything is canvas-based — your image never leaves this tab.
            </li>
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-lime-deep" />
              Use the arrow keys for fine nudges; hold Shift for 10 px steps.
            </li>
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-lime-deep" />
              Ratio presets snap the selection, then you can still drag freely.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
