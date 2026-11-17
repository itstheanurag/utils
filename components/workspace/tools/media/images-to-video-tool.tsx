"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Film,
  GripVertical,
  ImagePlus,
  Images,
  Pause,
  Play,
  Trash2,
  Upload,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import { processVideo, type VideoOutput } from "@/lib/ops/video-ops";
import { RunButton } from "@/components/workspace/shared/ui";
import { StudioOutputCard } from "@/components/studio/studio-output";
import { cn, formatBytes } from "@/lib/utils";

const ASPECTS = [
  { id: "16:9", label: "16:9", value: 16 / 9 },
  { id: "9:16", label: "9:16", value: 9 / 16 },
  { id: "1:1", label: "1:1", value: 1 },
  { id: "4:5", label: "4:5", value: 4 / 5 },
  { id: "4:3", label: "4:3", value: 4 / 3 },
] as const;

const SIZES = [
  { id: "480", label: "480p", shortEdge: 480 },
  { id: "720", label: "720p", shortEdge: 720 },
  { id: "1080", label: "1080p", shortEdge: 1080 },
  { id: "2160", label: "4K", shortEdge: 2160 },
] as const;

function even(value: number) {
  return Math.max(2, Math.round(value / 2) * 2);
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-2.5 py-1 text-[10px] font-medium transition",
        active
          ? "border-ink bg-ink text-paper"
          : "border-line bg-card text-muted hover:border-ink/30 hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

export function ImagesToVideoTool({ tool }: { tool: Tool }) {
  const [files, setFiles] = useState<File[]>([]);
  const [urls, setUrls] = useState<string[]>([]);
  const [duration, setDuration] = useState(2.5);
  const [aspect, setAspect] = useState("16:9");
  const [size, setSize] = useState("1080");
  const [fit, setFit] = useState<"cover" | "contain">("cover");
  const [format, setFormat] = useState<"webm" | "gif">("webm");
  const [previewIndex, setPreviewIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [result, setResult] = useState<VideoOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const dragIndexRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const aspectValue =
    ASPECTS.find((item) => item.id === aspect)?.value ?? 16 / 9;
  const shortEdge = SIZES.find((item) => item.id === size)?.shortEdge ?? 1080;
  const width = even(aspectValue >= 1 ? shortEdge * aspectValue : shortEdge);
  const height = even(aspectValue >= 1 ? shortEdge : shortEdge / aspectValue);
  const totalDuration = files.length * duration;

  useEffect(() => {
    const next = files.map((file) => URL.createObjectURL(file));
    setUrls(next);
    return () => next.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  useEffect(() => {
    setResult(null);
  }, [files, duration, aspect, size, fit, format]);

  useEffect(() => {
    setPreviewIndex(0);
  }, [files.length]);

  useEffect(() => {
    if (!playing || files.length <= 1) return;
    const timer = window.setInterval(
      () => setPreviewIndex((index) => (index + 1) % files.length),
      Math.max(400, duration * 1000),
    );
    return () => window.clearInterval(timer);
  }, [playing, duration, files.length]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
    },
    [result],
  );

  useEffect(() => {
    const stop = () => abortRef.current?.abort();
    window.addEventListener("pagehide", stop);
    return () => {
      window.removeEventListener("pagehide", stop);
      stop();
    };
  }, []);

  function addFiles(list: FileList | File[] | null) {
    if (!list?.length) return;
    const incoming = Array.from(list).filter((file) =>
      file.type.startsWith("image/"),
    );
    if (!incoming.length) {
      setError("Choose image files (PNG, JPG, WebP or GIF).");
      return;
    }
    setError("");
    setFiles((current) => [...current, ...incoming]);
  }

  function removeFile(index: number) {
    setFiles((current) =>
      current.filter((_, itemIndex) => itemIndex !== index),
    );
  }

  function moveFile(from: number, to: number) {
    if (from === to || to < 0 || to >= files.length) return;
    setFiles((current) => {
      const next = [...current];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }

  async function exportSlideshow() {
    if (files.length < 2) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setError("");
    setResult(null);
    setLoading(true);
    setProgress(0);
    setProgressLabel("Preparing");
    try {
      const output = await processVideo(
        "slideshow",
        files,
        {
          duration,
          width,
          height,
          fit,
          format,
        },
        "",
        (value, label) => {
          if (controller.signal.aborted) return;
          setProgress(Math.min(1, Math.max(0, value)));
          if (label) setProgressLabel(label);
        },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      setProgress(1);
      setResult(output);
    } catch (err) {
      if (
        controller.signal.aborted ||
        (err as DOMException)?.name === "AbortError"
      ) {
        return;
      }
      setError((err as Error).message);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setLoading(false);
      }
    }
  }

  if (files.length === 0) {
    return (
      <div className="space-y-4">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            addFiles(event.dataTransfer.files);
          }}
          className={cn(
            "depth-inset tool-panel relative flex flex-col items-center justify-center rounded-xl border border-dashed px-5 py-10 text-center transition",
            dragging
              ? "border-ink bg-lime/20"
              : "border-ink/20 bg-paper/60 hover:border-ink/40 hover:bg-paper",
          )}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-card">
            <Upload className="h-4 w-4" />
          </span>
          <p className="mt-3 text-sm font-medium">
            Drop images to build a slideshow
          </p>
          <p className="mt-1 text-[11px] text-muted">
            or{" "}
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="underline decoration-lime decoration-2 underline-offset-2 hover:text-ink"
            >
              browse images
            </button>{" "}
            · PNG, JPG, WebP or GIF
          </p>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            {
              icon: Images,
              title: "Order freely",
              copy: "Drag the cards or use the arrows to control the sequence.",
            },
            {
              icon: Play,
              title: "See it first",
              copy: "Preview the slideshow at the exact aspect and fit before export.",
            },
            {
              icon: Film,
              title: "Pick a format",
              copy: "Export a WebM video or an animated GIF at 480p, 720p, 1080p or 4K.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-line bg-paper/50 p-3.5"
            >
              <item.icon className="h-3.5 w-3.5 text-muted" />
              <p className="mt-2 text-[11px] font-medium">{item.title}</p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-muted">
                {item.copy}
              </p>
            </div>
          ))}
        </div>
        {error && (
          <p className="text-[11px] leading-relaxed text-coral">{error}</p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        onChange={(event) => {
          addFiles(event.target.files);
          event.target.value = "";
        }}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 rounded-2xl border border-ink/10 bg-card p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="mono-label text-muted">Preview</span>
            <span className="font-mono text-[10px] text-muted">
              {width}×{height} · {format === "gif" ? "GIF" : "WebM"}
            </span>
          </div>

          <div className="mt-3 flex justify-center rounded-xl bg-ink p-2">
            <div
              className="relative overflow-hidden rounded-lg bg-black"
              style={{
                aspectRatio: `${width} / ${height}`,
                width: "100%",
                maxWidth: `min(100%, calc(58vh * ${width / height}))`,
              }}
            >
              {urls[previewIndex] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={`${previewIndex}-${urls[previewIndex]}`}
                  src={urls[previewIndex]}
                  alt={`Slide ${previewIndex + 1}`}
                  className={cn(
                    "absolute inset-0 h-full w-full",
                    fit === "cover" ? "object-cover" : "object-contain",
                  )}
                />
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-ink/80 to-transparent p-2.5 pt-8 text-[10px] text-paper">
                <span>
                  Slide {previewIndex + 1} of {files.length}
                </span>
                <span className="font-mono">{duration.toFixed(1)}s each</span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((value) => !value)}
              disabled={files.length <= 1}
              className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-1.5 text-[11px] font-medium text-paper transition hover:bg-ink-soft disabled:opacity-40"
            >
              {playing ? (
                <Pause className="h-3 w-3" />
              ) : (
                <Play className="h-3 w-3" />
              )}
              {playing ? "Pause" : "Play"}
            </button>
            <div className="flex items-center gap-1">
              {files.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setPreviewIndex(index)}
                  aria-label={`Show slide ${index + 1}`}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    index === previewIndex
                      ? "w-5 bg-ink"
                      : "w-1.5 bg-ink/20 hover:bg-ink/40",
                  )}
                />
              ))}
            </div>
            <span className="ml-auto font-mono text-[10px] text-muted">
              {totalDuration.toFixed(1)}s total
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-card p-3 sm:p-4">
          <p className="mono-label text-muted">Output</p>
          <p className="mt-1 text-[12px] leading-relaxed text-muted">
            Choose the frame, resolution, fit and file format.
          </p>

          <div className="mt-3 border-t border-dashed border-line pt-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
              Format
            </p>
            <div className="mt-2 flex gap-1.5">
              <Chip
                active={format === "webm"}
                onClick={() => setFormat("webm")}
              >
                WebM video
              </Chip>
              <Chip active={format === "gif"} onClick={() => setFormat("gif")}>
                Animated GIF
              </Chip>
            </div>
          </div>

          <div className="mt-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
              Aspect
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ASPECTS.map((item) => (
                <Chip
                  key={item.id}
                  active={aspect === item.id}
                  onClick={() => setAspect(item.id)}
                >
                  {item.label}
                </Chip>
              ))}
            </div>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                Resolution
              </p>
              <span className="font-mono text-[9px] text-muted/70">
                {width}×{height}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SIZES.map((item) => (
                <Chip
                  key={item.id}
                  active={size === item.id}
                  onClick={() => setSize(item.id)}
                >
                  {item.label}
                </Chip>
              ))}
            </div>
          </div>

          <div className="mt-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
              Fit
            </p>
            <div className="mt-2 flex gap-1.5">
              <Chip active={fit === "cover"} onClick={() => setFit("cover")}>
                Cover
              </Chip>
              <Chip
                active={fit === "contain"}
                onClick={() => setFit("contain")}
              >
                Contain
              </Chip>
            </div>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                Seconds per image
              </p>
              <span className="font-mono text-[10px] text-ink">
                {duration.toFixed(1)}s
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={10}
              step={0.5}
              value={duration}
              onChange={(event) => setDuration(Number(event.target.value))}
              className="mt-2 h-6 w-full accent-ink"
            />
          </div>

          <div className="mt-3 rounded-xl border border-dashed border-line bg-paper/50 p-3">
            <div className="flex items-end gap-1.5">
              <span className="serif text-3xl leading-none tracking-[-0.03em]">
                {totalDuration.toFixed(1)}
              </span>
              <span className="pb-0.5 font-mono text-[10px] text-muted">
                sec total
              </span>
            </div>
            <p className="mt-1 font-mono text-[10px] text-muted">
              {files.length} images · {width}×{height}
            </p>
            <p className="mt-1 text-[9px] uppercase tracking-[0.12em] text-muted/70">
              {format === "gif" ? "GIF animation" : "WebM video"} ·{" "}
              {fit === "cover" ? "Cover" : "Contain"}
            </p>
          </div>

          <div className="mt-3">
            <RunButton
              onClick={() => void exportSlideshow()}
              loading={loading}
              disabled={files.length < 2}
              progress={loading ? progress : undefined}
            >
              {loading
                ? `${progressLabel || "Working"}… ${Math.round(progress * 100)}%`
                : format === "gif"
                  ? "Export GIF"
                  : "Export video"}
            </RunButton>
          </div>
          {error && (
            <p className="mt-2 text-[10px] leading-relaxed text-coral">
              {error}
            </p>
          )}
          <p className="mt-2 text-[9.5px] leading-relaxed text-muted/75">
            {format === "gif"
              ? "GIF keeps the chosen size but is capped at 30 frames per image."
              : "WebM renders in real time at the selected resolution. Keep this tab open."}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-card p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="mono-label text-muted">Image order</p>
            <p className="mt-1 text-[11px] text-muted">
              Drag a card to reorder, or use the arrows.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5 text-[10px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
            >
              <ImagePlus className="h-3 w-3" /> Add images
            </button>
            <button
              type="button"
              onClick={() => setFiles([])}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5 text-[10px] font-medium text-muted transition hover:border-coral/40 hover:text-ink"
            >
              <Trash2 className="h-3 w-3" /> Clear
            </button>
          </div>
        </div>

        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.lastModified}-${index}`}
              draggable
              onDragStart={(event) => {
                dragIndexRef.current = index;
                event.dataTransfer.effectAllowed = "move";
              }}
              onDragEnter={() => setDragOver(index)}
              onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
              }}
              onDragLeave={() =>
                setDragOver((value) => (value === index ? null : value))
              }
              onDrop={(event) => {
                event.preventDefault();
                if (dragIndexRef.current !== null) {
                  moveFile(dragIndexRef.current, index);
                }
                dragIndexRef.current = null;
                setDragOver(null);
              }}
              onDragEnd={() => {
                dragIndexRef.current = null;
                setDragOver(null);
              }}
              className={cn(
                "group relative overflow-hidden rounded-xl border bg-paper transition",
                dragOver === index
                  ? "border-ink ring-2 ring-lime"
                  : "border-line",
              )}
            >
              <div className="relative aspect-[4/3] bg-ink">
                {urls[index] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={urls[index]}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                )}
                <span className="absolute left-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-md bg-ink/80 font-mono text-[9px] text-paper">
                  {index + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  aria-label={`Remove ${file.name}`}
                  className="absolute right-1.5 top-1.5 rounded-md bg-ink/75 p-1 text-paper/80 transition hover:bg-coral hover:text-white"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
              <div className="flex items-center gap-0.5 p-1.5">
                <GripVertical className="h-3 w-3 shrink-0 cursor-grab text-muted/50" />
                <span className="min-w-0 flex-1 truncate text-[9.5px] text-muted">
                  {file.name}
                </span>
                <button
                  type="button"
                  onClick={() => moveFile(index, index - 1)}
                  disabled={index === 0}
                  aria-label="Move earlier"
                  className="rounded p-0.5 text-muted transition hover:text-ink disabled:opacity-25"
                >
                  <ArrowLeft className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => moveFile(index, index + 1)}
                  disabled={index === files.length - 1}
                  aria-label="Move later"
                  className="rounded p-0.5 text-muted transition hover:text-ink disabled:opacity-25"
                >
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
              <span className="absolute bottom-8 left-1.5 rounded bg-ink/70 px-1 py-0.5 font-mono text-[8px] text-paper/70 opacity-0 transition group-hover:opacity-100">
                {formatBytes(file.size)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {result && <StudioOutputCard output={result} />}
    </div>
  );
}
