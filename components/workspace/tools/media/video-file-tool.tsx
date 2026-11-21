"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  Download,
  FileVideo,
  Maximize2,
  Play,
  RefreshCw,
  RotateCcw,
  Scissors,
  Sparkles,
  X,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import {
  loadVideoFile,
  processVideo,
  seekVideo,
  videoFields,
  type VideoOutput,
} from "@/lib/ops/video-ops";
import { defaultValues } from "@/lib/ops/forms";
import {
  FieldInput,
  FileDrop,
  RunButton,
} from "@/components/workspace/shared/ui";
import { StudioOutputCard } from "@/components/studio/studio-output";
import { formatTime, VideoTimeline } from "@/components/studio/video-timeline";
import { RANGE_OPS } from "@/lib/ops/studio";
import { clamp, cn, downloadBlob, formatBytes } from "@/lib/utils";

type VideoMeta = { duration: number; width: number; height: number };
type Range = { start: number; end: number };
type Values = Record<string, string | number | boolean>;

type OpMeta = {
  title: string;
  description: string;
  upload: string;
  run: string;
  tip: string;
};

const OP_META: Record<string, OpMeta> = {
  trim: {
    title: "Trim selection",
    description: "Set the cut points and export just that section.",
    upload: "start trimming",
    run: "Trim & export",
    tip: "Exports in real time. Keep this tab open while the clip processes.",
  },
  crop: {
    title: "Crop",
    description:
      "Drag the frame to crop freely, or lock a preset aspect ratio.",
    upload: "crop it",
    run: "Crop & export",
    tip: "Keeps the crop at native resolution and encodes at up to 4× the source bitrate. 4K exports may run near real time to preserve quality.",
  },
  compress: {
    title: "Compression",
    description: "Cap the resolution and bitrate for a smaller WebM file.",
    upload: "compress it",
    run: "Compress video",
    tip: "Exports in real time. Keep this tab open while the clip processes.",
  },
  gif: {
    title: "GIF range",
    description: "Pick a short section and turn it into an animated GIF.",
    upload: "make a GIF",
    run: "Make GIF",
    tip: "GIFs are capped at 15 seconds. Shorter ranges and lower frame rates make smaller files.",
  },
  frames: {
    title: "Frame pack",
    description: "Export evenly spaced frames from the video as a ZIP of PNGs.",
    upload: "extract frames",
    run: "Extract frames",
    tip: "Frame count and width control the size of the archive.",
  },
  frame: {
    title: "Still frame",
    description: "Grab the exact playhead frame at full resolution.",
    upload: "capture a frame",
    run: "Capture frame",
    tip: "Scrub the timeline to choose the frame, then capture a PNG.",
  },
  thumbnail: {
    title: "Thumbnail",
    description: "Choose a frame and save it as a cover image.",
    upload: "make a thumbnail",
    run: "Save thumbnail",
    tip: "Scrub the timeline to land on the frame you want.",
  },
  audio: {
    title: "Audio track",
    description: "Extract the soundtrack and save it as a WAV file.",
    upload: "extract audio",
    run: "Extract audio",
    tip: "Audio is decoded locally. Some video codecs may not be supported.",
  },
  resize: {
    title: "Resolution",
    description: "Choose a target size and keep the source aspect ratio.",
    upload: "resize it",
    run: "Resize video",
    tip: "Exports in real time. Keep this tab open while the clip processes.",
  },
  rotate: {
    title: "Rotation",
    description: "Turn the frame by 90, 180 or 270 degrees.",
    upload: "rotate it",
    run: "Rotate video",
    tip: "Exports in real time. Keep this tab open while the clip processes.",
  },
  mute: {
    title: "Audio removal",
    description: "Export the selected range without an audio track.",
    upload: "mute it",
    run: "Mute & export",
    tip: "Exports in real time. Keep this tab open while the clip processes.",
  },
  speed: {
    title: "Playback speed",
    description: "Slow the clip down or speed it up.",
    upload: "change its speed",
    run: "Change speed",
    tip: "The export duration changes with the rate and happens in real time.",
  },
  watermark: {
    title: "Watermark",
    description: "Burn your text into every frame of the selection.",
    upload: "add a watermark",
    run: "Add watermark",
    tip: "Exports in real time. Keep this tab open while the clip processes.",
  },
  webm: {
    title: "WebM conversion",
    description: "Re-encode the selection as a browser-friendly WebM file.",
    upload: "convert it to WebM",
    run: "Convert to WebM",
    tip: "Exports in real time. Keep this tab open while the clip processes.",
  },
  "contact-sheet": {
    title: "Storyboard",
    description: "Lay frames from across the video into one contact sheet.",
    upload: "build a contact sheet",
    run: "Build contact sheet",
    tip: "Frames are sampled locally and composed into a single PNG.",
  },
  metadata: {
    title: "Inspect",
    description: "Read duration, resolution, aspect ratio and file details.",
    upload: "inspect it",
    run: "Inspect video",
    tip: "Read-only. Nothing about the file is changed.",
  },
};

const FALLBACK_META: OpMeta = {
  title: "Video tool",
  description: "Load a video and choose the action you need.",
  upload: "get started",
  run: "Process video",
  tip: "Everything runs locally in your browser.",
};

const FPS_OPTIONS = [24, 30, 60];
const GIF_FPS_OPTIONS = [8, 10, 15];
const GIF_WIDTH_OPTIONS = [320, 480, 640];
const EXPORT_SIZES = [
  { id: "auto", label: "Auto", shortEdge: null },
  { id: "480", label: "480p", shortEdge: 480 },
  { id: "720", label: "720p", shortEdge: 720 },
  { id: "1080", label: "1080p", shortEdge: 1080 },
  { id: "2160", label: "4K", shortEdge: 2160 },
] as const;
const VIDEO_OUTPUT_OPS = new Set([
  "trim",
  "crop",
  "compress",
  "resize",
  "rotate",
  "speed",
  "mute",
  "watermark",
  "webm",
]);
const CROP_RATIOS = [
  { id: "free", label: "Free", ratio: null },
  { id: "1:1", label: "1:1", ratio: 1 },
  { id: "16:9", label: "16:9", ratio: 16 / 9 },
  { id: "9:16", label: "9:16", ratio: 9 / 16 },
  { id: "4:3", label: "4:3", ratio: 4 / 3 },
  { id: "3:4", label: "3:4", ratio: 3 / 4 },
  { id: "21:9", label: "21:9", ratio: 21 / 9 },
] as const;

type Crop = { x: number; y: number; width: number; height: number };

function even(value: number): number {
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

export function VideoFileTool({ tool }: { tool: Tool }) {
  const opMeta = OP_META[tool.op] ?? FALLBACK_META;
  const fields = videoFields[tool.op] ?? [];
  const rangeMode = RANGE_OPS.has(tool.op);

  const [file, setFile] = useState<File | null>(null);
  const [src, setSrc] = useState("");
  const [meta, setMeta] = useState<VideoMeta | null>(null);
  const [thumbs, setThumbs] = useState<string[]>([]);
  const [range, setRange] = useState<Range>({ start: 0, end: 0 });
  const [current, setCurrent] = useState(0);
  const [previewing, setPreviewing] = useState(false);
  const [values, setValues] = useState<Values>(() => ({
    ...defaultValues(fields),
    ...(tool.op === "trim" ? { fps: 30 } : {}),
    ...(tool.op === "crop" ? { fps: 30 } : {}),
    ...(tool.op === "gif" ? { fps: 10, width: 480 } : {}),
  }));
  const [result, setResult] = useState<VideoOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [crop, setCrop] = useState<Crop>({
    x: 0,
    y: 0,
    width: 1,
    height: 1,
  });
  const [cropAspect, setCropAspect] = useState("free");
  const [exportSize, setExportSize] = useState("auto");
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const stageRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const cropDragRef = useRef<{
    mode: "move" | "nw" | "ne" | "sw" | "se";
    startX: number;
    startY: number;
    crop: Crop;
  } | null>(null);
  const playerRef = useRef<HTMLVideoElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();

  const duration = meta?.duration ?? 0;
  const selection = Math.max(0, range.end - range.start);
  const gifDuration = Math.min(15, selection);
  const gifTooLong = tool.op === "gif" && selection > 15;
  const canRun = Boolean(meta) && (rangeMode ? selection > 0.1 : true);
  const title = tool.name;
  const resultPreview = Boolean(
    result?.previewUrl && result.blob?.type.startsWith("video/"),
  );
  const watermarkText = String(values.text ?? "").trim();
  const watermarkPosition = String(values.position ?? "bottom-right");
  const watermarkPositionClass =
    watermarkPosition === "top-left"
      ? "left-[3%] top-[3%]"
      : watermarkPosition === "top-right"
        ? "right-[3%] top-[3%]"
        : watermarkPosition === "bottom-left"
          ? "bottom-[3%] left-[3%]"
          : watermarkPosition === "center"
            ? "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            : "bottom-[3%] right-[3%]";
  const watermarkFontSize = meta
    ? (Number(values.size ?? 36) / meta.width) * 100
    : 1.9;
  const videoAspect = meta ? meta.width / meta.height : 16 / 9;
  const stageAspect = stageSize.width / Math.max(1, stageSize.height);
  const videoContent =
    stageSize.width > 0 && stageSize.height > 0
      ? stageAspect > videoAspect
        ? { width: stageSize.height * videoAspect, height: stageSize.height }
        : { width: stageSize.width, height: stageSize.width / videoAspect }
      : { width: 0, height: 0 };
  const videoContentLeft = (stageSize.width - videoContent.width) / 2;
  const videoContentTop = (stageSize.height - videoContent.height) / 2;
  const cropPixelWidth = meta
    ? Math.max(2, Math.round(meta.width * crop.width))
    : 0;
  const cropPixelHeight = meta
    ? Math.max(2, Math.round(meta.height * crop.height))
    : 0;
  const activeCropRatio =
    CROP_RATIOS.find((item) => item.id === cropAspect)?.ratio ?? null;
  const exportPreset =
    EXPORT_SIZES.find((item) => item.id === exportSize) ?? EXPORT_SIZES[0];
  const rotateAngle = Number(values.angle ?? 90);
  const rotateSwap =
    tool.op === "rotate" && (rotateAngle === 90 || rotateAngle === 270);
  const nativeOutputWidth = meta
    ? tool.op === "crop"
      ? cropPixelWidth
      : rotateSwap
        ? meta.height
        : meta.width
    : 0;
  const nativeOutputHeight = meta
    ? tool.op === "crop"
      ? cropPixelHeight
      : rotateSwap
        ? meta.width
        : meta.height
    : 0;
  const exportScale = exportPreset.shortEdge
    ? exportPreset.shortEdge /
      Math.max(1, Math.min(nativeOutputWidth, nativeOutputHeight))
    : 1;
  const outputWidth = even(nativeOutputWidth * exportScale);
  const outputHeight = even(nativeOutputHeight * exportScale);
  const showExportSize = VIDEO_OUTPUT_OPS.has(tool.op) && Boolean(meta);
  const visibleFields = fields.filter(
    (field) => !(tool.op === "compress" && field.key === "maxWidth"),
  );

  useEffect(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setMeta(null);
    setThumbs([]);
    setCurrent(0);
    setRange({ start: 0, end: 0 });
    setPreviewing(false);
    setResult(null);
    setError("");
    setProgress(0);
    setProgressLabel("");
    setShowResult(false);
    setCrop({ x: 0, y: 0, width: 1, height: 1 });
    setCropAspect("free");
    setExportSize("auto");
    if (!file) {
      setSrc("");
      setOpen(false);
      return;
    }
    const url = URL.createObjectURL(file);
    setSrc(url);
    setOpen(true);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const stop = () => {
      abortRef.current?.abort();
      abortRef.current = null;
      playerRef.current?.pause();
    };
    window.addEventListener("pagehide", stop);
    return () => {
      window.removeEventListener("pagehide", stop);
      stop();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeEditor();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !meta) return;
    const element = stageRef.current;
    if (!element) return;
    const update = () =>
      setStageSize({
        width: element.clientWidth,
        height: element.clientHeight,
      });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [open, meta]);

  useEffect(() => {
    if (!file || duration <= 0) return;
    let cancelled = false;
    const count = 12;

    const run = async () => {
      const video = await loadVideoFile(file);
      const frames: string[] = [];
      try {
        for (let index = 0; index < count; index++) {
          if (cancelled) return;
          await seekVideo(video, (duration * (index + 0.5)) / count);
          const canvas = document.createElement("canvas");
          canvas.width = 180;
          canvas.height = 100;
          const context = canvas.getContext("2d");
          if (!context) break;
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          frames.push(canvas.toDataURL("image/jpeg", 0.55));
        }
        if (!cancelled) setThumbs(frames);
      } finally {
        URL.revokeObjectURL(video.src);
      }
    };

    void run().catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [file, duration]);

  useEffect(
    () => () => {
      if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
    },
    [result],
  );

  function setValue(key: string, value: string | number | boolean) {
    setValues((currentValues) => ({ ...currentValues, [key]: value }));
  }

  function chooseFile(next: File | undefined) {
    if (next) setFile(next);
  }

  function clearFile() {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setProgress(0);
    setProgressLabel("");
    setFile(null);
    setOpen(false);
  }

  function closeEditor() {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setProgress(0);
    setProgressLabel("");
    setOpen(false);
  }

  function onLoadedMetadata(event: React.SyntheticEvent<HTMLVideoElement>) {
    const video = event.currentTarget;
    const next = {
      duration: video.duration || 0,
      width: video.videoWidth,
      height: video.videoHeight,
    };
    setMeta(next);
    setRange((value) =>
      value.end > 0 ? value : { start: 0, end: next.duration },
    );
    setCurrent(0);
  }

  function onTimeUpdate(event: React.SyntheticEvent<HTMLVideoElement>) {
    const video = event.currentTarget;
    setCurrent(video.currentTime);
    if (previewing && video.currentTime >= range.end) {
      video.pause();
      setPreviewing(false);
    }
  }

  function seek(time: number) {
    const next = clamp(time, 0, duration);
    setCurrent(next);
    if (playerRef.current) playerRef.current.currentTime = next;
  }

  function playSelection() {
    const video = playerRef.current;
    if (!video) return;
    video.currentTime = range.start;
    setCurrent(range.start);
    setPreviewing(true);
    void video.play();
  }

  function setInPoint() {
    setRange((value) => ({
      start: Math.min(current, value.end - 0.1),
      end: value.end,
    }));
    setPreviewing(false);
  }

  function setOutPoint() {
    setRange((value) => ({
      start: value.start,
      end: Math.max(current, value.start + 0.1),
    }));
    setPreviewing(false);
  }

  function resetRange() {
    setRange({ start: 0, end: duration });
    setPreviewing(false);
    seek(0);
  }

  function applyCropRatio(id: string) {
    setCropAspect(id);
    const ratio = CROP_RATIOS.find((item) => item.id === id)?.ratio;
    if (!ratio || !meta) return;
    const normalizedRatio = ratio / videoAspect;
    const width = normalizedRatio >= 1 ? 1 : normalizedRatio;
    const height = normalizedRatio >= 1 ? 1 / normalizedRatio : 1;
    setCrop({
      x: (1 - width) / 2,
      y: (1 - height) / 2,
      width,
      height,
    });
  }

  function cropPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (tool.op !== "crop" || showResult) return;
    const target = event.target as HTMLElement;
    const handle = target.dataset.cropHandle as
      "nw" | "ne" | "sw" | "se" | undefined;
    const mode = handle ?? (target.closest("[data-crop-box]") ? "move" : null);
    if (!mode) return;
    event.preventDefault();
    event.stopPropagation();
    cropDragRef.current = {
      mode,
      startX: event.clientX,
      startY: event.clientY,
      crop,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function cropPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = cropDragRef.current;
    if (!drag || videoContent.width <= 0) return;
    const dx = (event.clientX - drag.startX) / videoContent.width;
    const dy = (event.clientY - drag.startY) / videoContent.height;
    const base = drag.crop;
    const min = 0.05;

    if (drag.mode === "move") {
      setCrop({
        x: clamp(base.x + dx, 0, 1 - base.width),
        y: clamp(base.y + dy, 0, 1 - base.height),
        width: base.width,
        height: base.height,
      });
      return;
    }

    const west = drag.mode === "nw" || drag.mode === "sw";
    const north = drag.mode === "nw" || drag.mode === "ne";
    const right = base.x + base.width;
    const bottom = base.y + base.height;
    const maxWidth = west ? right : 1 - base.x;
    const maxHeight = north ? bottom : 1 - base.y;

    let width = west
      ? clamp(right - (base.x + dx), min, maxWidth)
      : clamp(base.width + dx, min, maxWidth);
    let height = north
      ? clamp(bottom - (base.y + dy), min, maxHeight)
      : clamp(base.height + dy, min, maxHeight);

    if (activeCropRatio) {
      const normalizedRatio = activeCropRatio / videoAspect;
      if (width / height > normalizedRatio) width = height * normalizedRatio;
      else height = width / normalizedRatio;
      if (width > maxWidth) {
        width = maxWidth;
        height = width / normalizedRatio;
      }
      if (height > maxHeight) {
        height = maxHeight;
        width = height * normalizedRatio;
      }
    }

    setCrop({
      x: west ? right - width : base.x,
      y: north ? bottom - height : base.y,
      width,
      height,
    });
  }

  function cropPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    cropDragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  async function run() {
    if (!file) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setError("");
    setLoading(true);
    setProgress(0);
    setProgressLabel("Preparing");
    try {
      const options: Record<string, string | number | boolean | undefined> = {
        ...values,
      };
      if (rangeMode) {
        options.start = range.start;
        if (tool.op === "gif") options.duration = gifDuration;
        else options.end = range.end;
      }
      if (tool.op === "frame" || tool.op === "thumbnail") {
        options.time = current;
      }
      if (VIDEO_OUTPUT_OPS.has(tool.op)) {
        if (tool.op === "rotate" && rotateSwap) {
          options.width = outputHeight;
          options.height = outputWidth;
        } else {
          options.width = outputWidth;
          options.height = outputHeight;
        }
      }
      if (tool.op === "crop") {
        options.cropX = crop.x;
        options.cropY = crop.y;
        options.cropWidth = crop.width;
        options.cropHeight = crop.height;
      }
      const output = await processVideo(
        tool.op,
        [file],
        options,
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
      setShowResult(
        Boolean(output.previewUrl && output.blob?.type.startsWith("video/")),
      );
    } catch (err) {
      if (
        controller.signal.aborted ||
        (err as DOMException)?.name === "AbortError"
      ) {
        return;
      }
      setResult(null);
      setError((err as Error).message);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setLoading(false);
      }
    }
  }

  const detail = meta
    ? `${meta.width}×${meta.height} · ${formatTime(meta.duration)} · ${formatBytes(file?.size ?? 0)}`
    : file
      ? formatBytes(file.size)
      : undefined;

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept="video/*"
      className="sr-only"
      onChange={(event) => {
        chooseFile(event.target.files?.[0]);
        event.target.value = "";
      }}
    />
  );

  if (!file) {
    return (
      <div className="space-y-4">
        {fileInput}
        <FileDrop
          files={[]}
          onFiles={(next) => chooseFile(next[0])}
          accept="video/*"
          label={`Drop a video to ${opMeta.upload}`}
          hint="MP4, WebM or MOV · nothing is uploaded"
        />
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            {
              icon: FileVideo,
              title: "Load once",
              copy: "Your video stays on this device and is never uploaded.",
            },
            {
              icon: Sparkles,
              title: "Work in focus",
              copy: "The editor opens in a large modal, with every control in view.",
            },
            {
              icon: Scissors,
              title: "Export clean",
              copy: "Save the result without an account or a watermark.",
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
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {fileInput}

      <div className="rounded-2xl border border-ink/10 bg-card p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-lime">
            <FileVideo className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="mono-label text-muted">Video loaded</p>
            <p className="mt-1 truncate text-sm font-medium">{file.name}</p>
            <p className="mt-0.5 font-mono text-[10px] text-muted">{detail}</p>
          </div>
          {meta && (
            <span className="hidden shrink-0 rounded-full bg-lime/70 px-2.5 py-1 font-mono text-[10px] text-ink sm:inline">
              {rangeMode ? `${selection.toFixed(1)}s selected` : "Ready"}
            </span>
          )}
        </div>

        {meta && (
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-dashed border-line pt-3 font-mono text-[10px] text-muted">
            {rangeMode ? (
              <>
                <span>
                  {formatTime(range.start)} → {formatTime(range.end)}
                </span>
                <span className="text-muted/50">·</span>
                <span>{selection.toFixed(1)}s will be exported</span>
              </>
            ) : (
              <span>Full video · {formatTime(duration)}</span>
            )}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="depth-ink inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-[11px] font-medium text-paper transition hover:bg-ink-soft"
          >
            <Maximize2 className="h-3.5 w-3.5 text-lime" /> Open editor
          </button>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Replace video
          </button>
          <button
            type="button"
            onClick={clearFile}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium text-muted transition hover:border-coral/40 hover:text-ink"
          >
            <X className="h-3.5 w-3.5" /> Clear
          </button>
        </div>
      </div>

      {!open && result && <StudioOutputCard output={result} />}

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && src && (
              <motion.div
                key="video-editor-modal"
                className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduce ? undefined : { opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.18 }}
              >
                <motion.button
                  type="button"
                  aria-label="Close editor"
                  onClick={closeEditor}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduce ? undefined : { opacity: 0 }}
                  className="absolute inset-0 bg-ink/45 backdrop-blur-[3px]"
                />

                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="video-editor-title"
                  initial={reduce ? false : { opacity: 0, scale: 0.975, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, scale: 0.985, y: 6 }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : {
                          type: "spring",
                          stiffness: 360,
                          damping: 34,
                          mass: 0.8,
                        }
                  }
                  className="tool-dialog relative flex h-[calc(100dvh-1.5rem)] w-full min-w-0 flex-col rounded-2xl overflow-hidden border border-ink/15 bg-paper shadow-[0_40px_120px_-30px_rgba(20,21,15,0.6)] sm:h-[min(85vh,920px)] sm:w-[min(85vw,1360px)] sm:rounded-2xl"
                >
                  <header className="flex shrink-0 items-center justify-between gap-3 border-b border-ink/15 bg-card/80 px-3 py-2.5 sm:px-5">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink text-lime">
                        <Scissors className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h2
                          id="video-editor-title"
                          className="truncate text-[13px] font-medium"
                        >
                          {title}
                        </h2>
                        <p className="truncate font-mono text-[10px] text-muted">
                          {file.name} · {detail}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="mr-1 hidden rounded-full bg-lime/70 px-2.5 py-1 font-mono text-[10px] text-ink sm:inline">
                        {rangeMode
                          ? `${selection.toFixed(1)}s selected`
                          : formatTime(duration)}
                      </span>
                      <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        aria-label="Replace video"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-full border border-line bg-card px-2.5 py-1.5 text-[10px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span className="hidden sm:inline">Replace</span>
                      </button>
                      <button
                        ref={closeRef}
                        type="button"
                        onClick={closeEditor}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg p-2 text-muted transition hover:bg-paper-2 hover:text-ink"
                        aria-label="Close editor"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </header>

                  <div className="hide-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto p-3 sm:p-4 lg:overflow-hidden lg:p-5">
                    <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[minmax(0,1fr)_auto]">
                      <div className="order-1 flex min-h-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card lg:col-start-1 lg:row-start-1">
                        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
                          <span className="mono-label text-muted">
                            Source video
                          </span>
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="truncate font-mono text-[10px] text-muted">
                              {detail}
                            </span>
                            {resultPreview && (
                              <div className="flex shrink-0 rounded-full border border-line bg-card p-0.5 font-mono text-[9px]">
                                <button
                                  type="button"
                                  onClick={() => setShowResult(false)}
                                  className={cn(
                                    "rounded-full px-2 py-0.5 transition",
                                    showResult
                                      ? "text-muted hover:text-ink"
                                      : "bg-ink text-paper",
                                  )}
                                >
                                  Source
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setShowResult(true)}
                                  className={cn(
                                    "rounded-full px-2 py-0.5 transition",
                                    showResult
                                      ? "bg-ink text-paper"
                                      : "text-muted hover:text-ink",
                                  )}
                                >
                                  Result
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                        <div
                          ref={stageRef}
                          className={cn(
                            "relative flex min-h-0 flex-1 items-center justify-center overflow-hidden @container",
                            showResult ? "bg-paper-2" : "bg-ink",
                          )}
                        >
                          <video
                            ref={playerRef}
                            src={
                              showResult && result?.previewUrl
                                ? result.previewUrl
                                : src
                            }
                            controls
                            playsInline
                            preload="metadata"
                            onLoadedMetadata={(event) => {
                              if (!showResult) onLoadedMetadata(event);
                            }}
                            onTimeUpdate={onTimeUpdate}
                            className={
                              showResult
                                ? "max-h-full max-w-full object-contain"
                                : "h-full w-full object-contain"
                            }
                          />
                          {tool.op === "crop" &&
                            !showResult &&
                            meta &&
                            videoContent.width > 0 && (
                              <div
                                className="pointer-events-none absolute"
                                style={{
                                  left: videoContentLeft,
                                  top: videoContentTop,
                                  width: videoContent.width,
                                  height: videoContent.height,
                                }}
                              >
                                <div
                                  data-crop-box
                                  role="group"
                                  aria-label="Crop area"
                                  onPointerDown={cropPointerDown}
                                  onPointerMove={cropPointerMove}
                                  onPointerUp={cropPointerUp}
                                  onPointerCancel={cropPointerUp}
                                  className="pointer-events-auto absolute touch-none cursor-move border-2 border-lime"
                                  style={{
                                    left: `${crop.x * 100}%`,
                                    top: `${crop.y * 100}%`,
                                    width: `${crop.width * 100}%`,
                                    height: `${crop.height * 100}%`,
                                    boxShadow:
                                      "0 0 0 9999px rgba(20,21,15,0.62)",
                                  }}
                                >
                                  <div className="pointer-events-none absolute inset-0">
                                    <span className="absolute inset-y-0 left-1/3 w-px bg-white/30" />
                                    <span className="absolute inset-y-0 left-2/3 w-px bg-white/30" />
                                    <span className="absolute inset-x-0 top-1/3 h-px bg-white/30" />
                                    <span className="absolute inset-x-0 top-2/3 h-px bg-white/30" />
                                  </div>
                                  {(["nw", "ne", "sw", "se"] as const).map(
                                    (handle) => (
                                      <span
                                        key={handle}
                                        data-crop-handle={handle}
                                        className={cn(
                                          "absolute h-4 w-4 rounded-sm border border-ink/20 bg-lime",
                                          handle === "nw" &&
                                            "-left-2 -top-2 cursor-nwse-resize",
                                          handle === "ne" &&
                                            "-right-2 -top-2 cursor-nesw-resize",
                                          handle === "sw" &&
                                            "-bottom-2 -left-2 cursor-nesw-resize",
                                          handle === "se" &&
                                            "-bottom-2 -right-2 cursor-nwse-resize",
                                        )}
                                      />
                                    ),
                                  )}
                                </div>
                              </div>
                            )}
                          {tool.op === "watermark" &&
                            !showResult &&
                            watermarkText && (
                              <div className="pointer-events-none absolute inset-0">
                                <span
                                  className={cn(
                                    "absolute whitespace-nowrap font-semibold",
                                    watermarkPositionClass,
                                  )}
                                  style={{
                                    color: String(values.color ?? "#ffffff"),
                                    opacity: 0.82,
                                    fontSize: `${watermarkFontSize}cqw`,
                                    textShadow: "0 1px 4px rgba(0,0,0,0.45)",
                                  }}
                                >
                                  {watermarkText}
                                </span>
                              </div>
                            )}
                        </div>
                      </div>

                      <div className="order-2 rounded-2xl border border-ink/10 bg-card p-3 sm:p-4 lg:col-span-2 lg:row-start-2">
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <p className="mono-label text-muted">Timeline</p>
                          <p className="text-[10px] text-muted/70">
                            {rangeMode
                              ? "Drag the lime handles to set in and out"
                              : "Drag to scrub to the frame you need"}
                          </p>
                        </div>
                        <VideoTimeline
                          duration={duration}
                          start={range.start}
                          end={range.end}
                          current={current}
                          thumbs={thumbs}
                          mode={rangeMode ? "range" : "scrub"}
                          disabled={!meta || loading}
                          onRange={(start, end) => {
                            setRange({ start, end });
                            setPreviewing(false);
                          }}
                          onSeek={seek}
                        />
                      </div>

                      <div className="order-3 flex min-h-0 flex-col rounded-2xl border border-ink/10 bg-card p-3 sm:p-4 lg:col-start-2 lg:row-start-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="mono-label text-muted">
                              {opMeta.title}
                            </p>
                            <p className="mt-1 text-[11px] leading-relaxed text-muted">
                              {opMeta.description}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-full bg-lime/70 px-2 py-1 font-mono text-[9px] text-ink">
                            {rangeMode
                              ? `${selection.toFixed(1)}s`
                              : formatTime(duration)}
                          </span>
                        </div>

                        {rangeMode && (
                          <div className="mt-3">
                            <button
                              type="button"
                              onClick={playSelection}
                              disabled={!meta || selection <= 0.1}
                              className="depth-ink flex w-full items-center justify-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-[11px] font-medium text-paper transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Play className="h-3 w-3" /> Preview selection
                            </button>
                            <div className="mt-2 grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={setInPoint}
                                disabled={!meta || loading}
                                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-line bg-card px-2 py-2 text-[10.5px] font-medium text-muted transition hover:border-ink/30 hover:text-ink disabled:opacity-40"
                              >
                                In · {formatTime(range.start)}
                              </button>
                              <button
                                type="button"
                                onClick={setOutPoint}
                                disabled={!meta || loading}
                                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-line bg-card px-2 py-2 text-[10.5px] font-medium text-muted transition hover:border-ink/30 hover:text-ink disabled:opacity-40"
                              >
                                Out · {formatTime(range.end)}
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={resetRange}
                              disabled={!meta || loading}
                              className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-md px-2 py-1 text-[10px] text-muted transition hover:text-ink disabled:opacity-40"
                            >
                              <RotateCcw className="h-3 w-3" /> Reset to full
                              clip
                            </button>
                          </div>
                        )}

                        {tool.op === "trim" && (
                          <div className="mt-3 border-t border-dashed border-line pt-3">
                            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                              Frame rate
                            </p>
                            <div className="mt-2 flex gap-1.5">
                              {FPS_OPTIONS.map((option) => (
                                <Chip
                                  key={option}
                                  active={Number(values.fps ?? 30) === option}
                                  onClick={() => setValue("fps", option)}
                                >
                                  {option} fps
                                </Chip>
                              ))}
                            </div>
                          </div>
                        )}

                        {tool.op === "crop" && meta && (
                          <div className="mt-3 border-t border-dashed border-line pt-3">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                                Aspect
                              </p>
                              <p className="font-mono text-[9px] text-muted/70">
                                {cropPixelWidth}×{cropPixelHeight}
                              </p>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {CROP_RATIOS.map((item) => (
                                <Chip
                                  key={item.id}
                                  active={cropAspect === item.id}
                                  onClick={() => applyCropRatio(item.id)}
                                >
                                  {item.label}
                                </Chip>
                              ))}
                            </div>
                            <div className="mt-3">
                              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                                Frame rate
                              </p>
                              <div className="mt-2 flex gap-1.5">
                                {FPS_OPTIONS.map((option) => (
                                  <Chip
                                    key={option}
                                    active={Number(values.fps ?? 30) === option}
                                    onClick={() => setValue("fps", option)}
                                  >
                                    {option} fps
                                  </Chip>
                                ))}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setCrop({ x: 0, y: 0, width: 1, height: 1 });
                                setCropAspect("free");
                              }}
                              className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-md px-2 py-1 text-[10px] text-muted transition hover:text-ink"
                            >
                              <RotateCcw className="h-3 w-3" /> Reset crop
                            </button>
                          </div>
                        )}

                        {tool.op === "gif" && (
                          <div className="mt-3 space-y-3 border-t border-dashed border-line pt-3">
                            <div>
                              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                                Frame rate
                              </p>
                              <div className="mt-2 flex gap-1.5">
                                {GIF_FPS_OPTIONS.map((option) => (
                                  <Chip
                                    key={option}
                                    active={Number(values.fps ?? 10) === option}
                                    onClick={() => setValue("fps", option)}
                                  >
                                    {option} fps
                                  </Chip>
                                ))}
                              </div>
                            </div>
                            <div>
                              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                                Width
                              </p>
                              <div className="mt-2 flex gap-1.5">
                                {GIF_WIDTH_OPTIONS.map((option) => (
                                  <Chip
                                    key={option}
                                    active={
                                      Number(values.width ?? 480) === option
                                    }
                                    onClick={() => setValue("width", option)}
                                  >
                                    {option}px
                                  </Chip>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {(tool.op === "frame" || tool.op === "thumbnail") && (
                          <div className="mt-3 rounded-xl border border-line bg-paper/50 p-3">
                            <div className="flex items-end gap-1.5">
                              <span className="serif text-3xl leading-none tracking-[-0.03em]">
                                {current.toFixed(1)}
                              </span>
                              <span className="pb-0.5 font-mono text-[10px] text-muted">
                                sec
                              </span>
                            </div>
                            <p className="mt-1 font-mono text-[10px] text-muted">
                              {formatTime(current)} of {formatTime(duration)}
                            </p>
                          </div>
                        )}

                        {tool.op === "metadata" && file && (
                          <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-[10px] text-muted">
                            <div className="rounded-lg border border-line bg-paper/50 p-2">
                              <p className="text-[8.5px] uppercase tracking-[0.12em]">
                                Duration
                              </p>
                              <p className="mt-1 text-[11px] text-ink">
                                {formatTime(duration)}
                              </p>
                            </div>
                            <div className="rounded-lg border border-line bg-paper/50 p-2">
                              <p className="text-[8.5px] uppercase tracking-[0.12em]">
                                Resolution
                              </p>
                              <p className="mt-1 text-[11px] text-ink">
                                {meta ? `${meta.width}×${meta.height}` : "—"}
                              </p>
                            </div>
                            <div className="rounded-lg border border-line bg-paper/50 p-2">
                              <p className="text-[8.5px] uppercase tracking-[0.12em]">
                                File size
                              </p>
                              <p className="mt-1 text-[11px] text-ink">
                                {formatBytes(file.size)}
                              </p>
                            </div>
                            <div className="rounded-lg border border-line bg-paper/50 p-2">
                              <p className="text-[8.5px] uppercase tracking-[0.12em]">
                                Type
                              </p>
                              <p className="mt-1 truncate text-[11px] text-ink">
                                {file.type || "unknown"}
                              </p>
                            </div>
                          </div>
                        )}

                        {showExportSize && (
                          <div className="mt-3 border-t border-dashed border-line pt-3">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                                Export size
                              </p>
                              <p className="font-mono text-[9px] text-muted/70">
                                {outputWidth}×{outputHeight}
                              </p>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {EXPORT_SIZES.map((item) => (
                                <Chip
                                  key={item.id}
                                  active={exportSize === item.id}
                                  onClick={() => setExportSize(item.id)}
                                >
                                  {item.label}
                                </Chip>
                              ))}
                            </div>
                          </div>
                        )}

                        {visibleFields.length > 0 && (
                          <div className="mt-3 grid gap-2.5">
                            {visibleFields.map((field) => (
                              <FieldInput
                                key={field.key}
                                field={field}
                                value={values[field.key]}
                                onChange={(value) => setValue(field.key, value)}
                              />
                            ))}
                          </div>
                        )}

                        {gifTooLong && (
                          <p className="mt-2 text-[10px] leading-relaxed text-coral">
                            GIFs are capped at 15 seconds. The first 15 seconds
                            of the selection will be used.
                          </p>
                        )}

                        <div className="mt-auto pt-3">
                          <RunButton
                            onClick={() => void run()}
                            loading={loading}
                            disabled={!canRun}
                            progress={loading ? progress : undefined}
                          >
                            <Scissors className="h-4 w-4" />
                            {loading
                              ? `${progressLabel || "Working"}… ${Math.round(progress * 100)}%`
                              : opMeta.run}
                          </RunButton>
                          {error && (
                            <p className="mt-2 text-[10px] leading-relaxed text-coral">
                              {error}
                            </p>
                          )}
                          {result ? (
                            <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-lime-deep/30 bg-lime/15 px-2.5 py-2">
                              <Check className="h-3.5 w-3.5 shrink-0 text-lime-deep" />
                              <span className="min-w-0 flex-1 truncate text-[10px] text-ink">
                                {result.text
                                  ? "Report ready"
                                  : result.meta
                                    ? `File ready · ${result.meta}`
                                    : "File ready"}
                              </span>
                              {result.blob ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    downloadBlob(
                                      result.blob!,
                                      result.filename ?? "video-output",
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-md bg-ink px-2 py-1 text-[10px] font-medium text-paper transition hover:bg-ink-soft"
                                >
                                  <Download className="h-3 w-3" /> Save
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setOpen(false)}
                                  className="inline-flex items-center gap-1 rounded-md bg-ink px-2 py-1 text-[10px] font-medium text-paper transition hover:bg-ink-soft"
                                >
                                  View
                                </button>
                              )}
                            </div>
                          ) : (
                            <p className="mt-2 text-[9.5px] leading-relaxed text-muted/75">
                              {opMeta.tip}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
