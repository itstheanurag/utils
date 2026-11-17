"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Download,
  Expand,
  Image as ImageIcon,
  Lock,
  LockOpen,
  RotateCcw,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import { processImage, type ImageOutput } from "@/lib/ops/image-ops";
import { FileDrop, RunButton, StatusLine } from "../../shared/ui";
import { clamp, cn, downloadBlob, formatBytes, loadImage } from "@/lib/utils";

type Handle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

const MIN = 16;
const MAX = 8192;
const MAX_STAGE_HEIGHT = 420;
const PERCENTAGES = [25, 50, 75, 100, 150, 200];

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

type Drag = {
  handle: Handle;
  startW: number;
  startH: number;
};

export function ImageResizeTool({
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
  const [target, setTarget] = useState({ w: 0, h: 0 });
  const [locked, setLocked] = useState(true);
  const [result, setResult] = useState<ImageOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
      return;
    }
    let cancelled = false;
    loadImage(file)
      .then((loaded) => {
        if (cancelled) return;
        setImage(loaded);
        setTarget({ w: loaded.naturalWidth, h: loaded.naturalHeight });
        setLocked(true);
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
  const originalRatio = naturalW > 0 ? naturalW / naturalH : 1;
  const scale =
    stageWidth > 0 && naturalW > 0
      ? Math.min(stageWidth / naturalW, MAX_STAGE_HEIGHT / naturalH)
      : 0;
  const displayW = naturalW * scale;
  const displayH = naturalH * scale;
  const frameW = target.w * scale;
  const frameH = target.h * scale;
  const percent = naturalW ? Math.round((target.w / naturalW) * 100) : 100;

  function point(event: React.PointerEvent) {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || !scale) return { x: 0, y: 0 };
    return {
      x: (event.clientX - rect.left) / scale,
      y: (event.clientY - rect.top) / scale,
    };
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!image) return;
    const targetElement = event.target as HTMLElement;
    const handle = targetElement.dataset.handle as Handle | undefined;
    if (!handle) return;
    dragRef.current = { handle, startW: target.w, startH: target.h };
    measureRef.current?.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || !image) return;
    const p = point(event);
    const cx = naturalW / 2;
    const cy = naturalH / 2;
    const horizontal = drag.handle.includes("e") || drag.handle.includes("w");
    const vertical = drag.handle.includes("n") || drag.handle.includes("s");
    const ratio = drag.startW / drag.startH;

    let w = drag.startW;
    let h = drag.startH;

    if (horizontal && vertical) {
      w = Math.abs(p.x - cx) * 2;
      h = Math.abs(p.y - cy) * 2;
      if (locked) {
        if (w / Math.max(h, 1) > ratio) h = w / ratio;
        else w = h * ratio;
      }
    } else if (horizontal) {
      w = Math.abs(p.x - cx) * 2;
      if (locked) h = w / ratio;
    } else {
      h = Math.abs(p.y - cy) * 2;
      if (locked) w = h * ratio;
    }

    w = clamp(Math.round(w), MIN, MAX);
    h = clamp(Math.round(h), MIN, MAX);

    if (locked) {
      if (w / h > ratio) {
        h = Math.round(w / ratio);
      } else {
        w = Math.round(h * ratio);
      }
      if (w > MAX) {
        w = MAX;
        h = Math.round(w / ratio);
      }
      if (h > MAX) {
        h = MAX;
        w = Math.round(h * ratio);
      }
      w = clamp(Math.round(w), MIN, MAX);
      h = clamp(Math.round(h), MIN, MAX);
    }

    setTarget({ w, h });
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    dragRef.current = null;
    if (measureRef.current?.hasPointerCapture(event.pointerId))
      measureRef.current.releasePointerCapture(event.pointerId);
  }

  function applyPercent(value: number) {
    if (!image) return;
    setTarget({
      w: Math.max(MIN, Math.round(naturalW * (value / 100))),
      h: Math.max(MIN, Math.round(naturalH * (value / 100))),
    });
  }

  function reset() {
    setTarget({ w: naturalW, h: naturalH });
    setLocked(true);
    setResult(null);
    setError("");
  }

  async function run() {
    if (!file || !image) return;
    setError("");
    setLoading(true);
    try {
      const output = await processImage("resize", [file], {
        width: target.w,
        height: target.h,
        percent: 0,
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
            label="Drop an image to resize"
            hint="PNG, JPG, WebP"
            compact={Boolean(file)}
            hideDropZone={Boolean(file)}
          />
        )}

        <div className="overflow-hidden rounded-2xl border border-ink/10 bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
            <span className="mono-label text-muted">Resize canvas</span>
            <div className="flex items-center gap-2 font-mono text-[10px] text-muted">
              {naturalW > 0 && (
                <span>
                  Original {naturalW} × {naturalH}
                </span>
              )}
              <span className="rounded-full bg-lime/70 px-2 py-0.5 text-ink">
                {percent}%
              </span>
            </div>
          </div>

          {file && image && (
            <div className="flex flex-wrap items-center gap-1.5 border-b border-line px-3 py-2.5">
              <span className="mr-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                Scale
              </span>
              {PERCENTAGES.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => applyPercent(value)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[10px] font-medium transition",
                    percent === value
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-card text-muted hover:border-ink/30 hover:text-ink",
                  )}
                >
                  {value}%
                </button>
              ))}

              <div className="ml-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setLocked((value) => !value)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium transition",
                    locked
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-card text-muted hover:border-ink/30 hover:text-ink",
                  )}
                >
                  {locked ? (
                    <Lock className="h-3 w-3" />
                  ) : (
                    <LockOpen className="h-3 w-3" />
                  )}
                  {locked ? "Ratio locked" : "Free ratio"}
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-2.5 py-1 text-[10px] text-muted transition hover:border-ink/30 hover:text-ink"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>
            </div>
          )}

          <div
            ref={measureRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="checkerboard relative flex min-h-[340px] touch-none select-none items-center justify-center p-6 sm:p-10"
          >
            {!file && (
              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-ink/10 bg-card">
                  <Expand className="h-5 w-5 text-muted" />
                </div>
                <p className="mt-3 text-xs text-muted">
                  Load an image, then drag the lime handles to set a new size.
                </p>
              </div>
            )}

            {file && image && (
              <div
                ref={stageRef}
                className="relative"
                style={{ width: displayW, height: displayH }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview}
                  alt="Image to resize"
                  draggable={false}
                  className="pointer-events-none block h-full w-full select-none"
                />

                {frameW > 0 && frameH > 0 && (
                  <div
                    className="absolute border-2 border-lime shadow-[0_0_0_9999px_rgba(20,21,15,0.45)]"
                    style={{
                      left: (displayW - frameW) / 2,
                      top: (displayH - frameH) / 2,
                      width: frameW,
                      height: frameH,
                    }}
                  >
                    <span className="pointer-events-none absolute -top-7 left-0 whitespace-nowrap rounded bg-ink px-1.5 py-0.5 font-mono text-[9px] text-paper">
                      {target.w} × {target.h}
                    </span>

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
                  </div>
                )}
              </div>
            )}
          </div>

          {file && image && (
            <div className="border-t border-line px-3 py-2.5">
              <p className="text-[10px] leading-relaxed text-muted">
                Drag any corner or edge handle to resize. The lime frame shows
                the output canvas — it can grow past the photo for upscaling.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div className="rounded-2xl border border-ink/10 bg-card p-4">
          <p className="mono-label text-muted">Output size</p>
          {image ? (
            <>
              <div className="mt-3 flex items-end gap-1.5">
                <span className="serif text-4xl leading-none tracking-[-0.03em]">
                  {target.w}
                </span>
                <span className="pb-1 text-muted">×</span>
                <span className="serif text-4xl leading-none tracking-[-0.03em]">
                  {target.h}
                </span>
                <span className="pb-1 font-mono text-[10px] text-muted">
                  px
                </span>
              </div>
              <p className="mt-2 font-mono text-[10px] text-muted">
                {percent}% of {naturalW} × {naturalH}
              </p>

              <div className="mt-4">
                <RunButton
                  onClick={() => void run()}
                  loading={loading}
                  disabled={!file}
                >
                  <Expand className="h-4 w-4" /> Resize image
                </RunButton>
              </div>
              <StatusLine
                loading={loading}
                error={error}
                success={result ? "Resized image is ready." : undefined}
              />
            </>
          ) : (
            <div className="mt-4 flex min-h-[130px] flex-col items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper/40 p-4 text-center">
              <ImageIcon className="h-5 w-5 text-muted/60" />
              <p className="mt-2 text-[11px] text-muted">
                Load an image to see its output size.
              </p>
            </div>
          )}
        </div>

        {result?.blob && result.previewUrl && (
          <div className="overflow-hidden rounded-2xl border border-ink/10 bg-card">
            <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-2">
              <span className="mono-label text-muted">Resized result</span>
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
                alt="Resized image"
                className="max-h-[270px] w-auto max-w-full rounded-lg shadow-sm"
              />
            </div>
            <div className="flex items-center gap-2 border-t border-line p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium">
                  {result.filename ?? "resized.png"}
                </p>
                <p className="font-mono text-[10px] text-muted">
                  {formatBytes(result.blob.size)} · ready to download
                </p>
              </div>
              <button
                onClick={() =>
                  result.blob &&
                  downloadBlob(result.blob, result.filename ?? "resized.png")
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft"
              >
                <Download className="h-3.5 w-3.5" /> Save
              </button>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-line bg-paper/50 p-4">
          <p className="mono-label text-muted">Good to know</p>
          <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-muted">
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-lime-deep" />
              Aspect ratio is locked by default so nothing gets stretched.
            </li>
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-lime-deep" />
              Scale presets keep the original proportions in one click.
            </li>
            <li className="flex gap-2">
              <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-lime-deep" />
              PNG stays PNG; everything else is exported as high-quality JPEG.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
