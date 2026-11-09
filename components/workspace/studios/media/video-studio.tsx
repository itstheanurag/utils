"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Crop,
  FileText,
  FileVideo,
  Film,
  Gauge,
  Image as ImageIcon,
  Images,
  LayoutGrid,
  Music,
  Play,
  RotateCcw,
  RotateCw,
  Scissors,
  Sparkles,
  VolumeX,
  Wand2,
  Zap,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import {
  loadVideoFile,
  processVideo,
  seekVideo,
  videoFields,
} from "@/lib/video-ops";
import { defaultValues } from "@/lib/forms";
import { FileDrop, FieldInput, RunButton, StatusLine } from "@/components/workspace/shared/ui";
import { ActionRail, type StudioAction } from "@/components/studio/action-rail";
import {
  StudioHint,
  StudioPanel,
  StudioShell,
} from "@/components/studio/studio-shell";
import { StudioOutputCard } from "@/components/studio/studio-output";
import type { StudioExportSelection } from "@/lib/export-options";
import { RANGE_OPS, type StudioOutput } from "@/lib/studio";
import { clamp, cn, downloadBlob, formatBytes } from "@/lib/utils";

type VideoMeta = { duration: number; width: number; height: number };
type Range = { start: number; end: number };
type Values = Record<string, string | number | boolean>;

const ACTIONS: StudioAction[] = [
  { id: "trim", label: "Trim", group: "Edit", icon: Scissors, hint: "Cut a section" },
  { id: "compress", label: "Compress", group: "Edit", icon: Zap, hint: "Smaller file" },
  { id: "resize", label: "Resize", group: "Edit", icon: Crop, hint: "Resolution presets" },
  { id: "rotate", label: "Rotate", group: "Edit", icon: RotateCw, hint: "Rotate 90–270°" },
  { id: "speed", label: "Speed", group: "Edit", icon: Gauge, hint: "Slow or fast" },
  { id: "mute", label: "Mute", group: "Edit", icon: VolumeX, hint: "Remove audio" },
  { id: "watermark", label: "Watermark", group: "Edit", icon: Wand2, hint: "Burn in text" },
  { id: "webm", label: "WebM", group: "Convert", icon: FileVideo, hint: "Re-encode to WebM" },
  { id: "audio", label: "Extract audio", group: "Convert", icon: Music, hint: "Video → WAV" },
  { id: "gif", label: "GIF", group: "Convert", icon: Sparkles, hint: "Range → GIF" },
  { id: "frame", label: "Still frame", group: "Capture", icon: ImageIcon, hint: "Full-resolution PNG" },
  { id: "frames", label: "Frame pack", group: "Capture", icon: Images, hint: "ZIP of frames" },
  { id: "contact-sheet", label: "Contact sheet", group: "Capture", icon: LayoutGrid, hint: "Storyboard PNG" },
  { id: "metadata", label: "Inspect", group: "Capture", icon: FileText, hint: "Read video details" },
];

const ACTION_DETAILS: Record<
  string,
  { title: string; description: string; run: string; tip: string }
> = {
  trim: {
    title: "Trim to a selection",
    description: "Drag the in and out points on the filmstrip, then export only that section.",
    run: "Trim & export",
    tip: "Export re-records the selection in real time and keeps the audio track.",
  },
  compress: {
    title: "Shrink the file",
    description: "Cap the resolution and bitrate. The selection sets what gets exported.",
    run: "Compress video",
    tip: "Output is WebM. Smaller bitrate means a smaller file and softer detail.",
  },
  resize: {
    title: "Change resolution",
    description: "Pick a target size. The source aspect ratio is preserved.",
    run: "Resize video",
    tip: "Resizing re-records the selection in real time. The export stays WebM.",
  },
  rotate: {
    title: "Rotate the frame",
    description: "Turn the video by 90, 180 or 270 degrees.",
    run: "Rotate video",
    tip: "Rotation swaps width and height for 90° and 270°.",
  },
  speed: {
    title: "Change playback speed",
    description: "Slow the clip down or speed it up. Audio pitch follows the source.",
    run: "Change speed",
    tip: "The export duration changes with the rate. 2× takes half as long.",
  },
  mute: {
    title: "Remove the audio track",
    description: "Export a silent version of the selected range.",
    run: "Mute & export",
    tip: "The video is re-recorded without audio. Picture quality is preserved.",
  },
  watermark: {
    title: "Burn in a watermark",
    description: "Stamp text onto every frame of the selection.",
    run: "Burn watermark",
    tip: "Watermarks are drawn on canvas during export, not hidden metadata.",
  },
  webm: {
    title: "Convert to WebM",
    description: "Re-encode a playable video as WebM at your chosen frame rate.",
    run: "Convert to WebM",
    tip: "Useful when the source is MP4 or MOV and you need a browser-friendly file.",
  },
  audio: {
    title: "Extract the soundtrack",
    description: "Decode the audio track with Web Audio and save it as a WAV file.",
    run: "Extract audio",
    tip: "WAV is uncompressed. Some video codecs may not be readable by the browser.",
  },
  gif: {
    title: "Turn a range into a GIF",
    description: "Choose the moment on the filmstrip, then tune frame rate and width.",
    run: "Make GIF",
    tip: "Shorter selections make smaller GIFs. Frames are sampled locally with gifenc.",
  },
  frame: {
    title: "Capture a still frame",
    description: "Scrub the filmstrip to the exact moment and export a full-resolution PNG.",
    run: "Capture frame",
    tip: "The coral playhead is your frame position. Capture uses the source resolution.",
  },
  frames: {
    title: "Export a frame pack",
    description: "Grab evenly spaced frames from the whole video as a ZIP of PNGs.",
    run: "Extract frames",
    tip: "Frame count and width control the size of the archive.",
  },
  "contact-sheet": {
    title: "Build a contact sheet",
    description: "Lay out frames from across the video into a single storyboard image.",
    run: "Build contact sheet",
    tip: "Useful for reviewing a clip at a glance or sharing a visual summary.",
  },
  metadata: {
    title: "Inspect the source",
    description: "Read duration, resolution, aspect ratio and file details.",
    run: "Inspect video",
    tip: "Nothing is changed. This is a read-only report about the loaded asset.",
  },
};

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00.0";
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${rest.toFixed(1).padStart(4, "0")}`;
}

function even(value: number): number {
  return Math.max(2, Math.round(value / 2) * 2);
}

function resizeTarget(meta: VideoMeta | null, preset: string) {
  if (!meta) return { width: 0, height: 0 };
  if (preset === "original")
    return { width: even(meta.width), height: even(meta.height) };
  if (preset === "half")
    return { width: even(meta.width / 2), height: even(meta.height / 2) };
  const shortEdge = Number(preset);
  const ratio = meta.width / meta.height;
  return meta.width >= meta.height
    ? { width: even(shortEdge * ratio), height: even(shortEdge) }
    : { width: even(shortEdge), height: even(shortEdge / ratio) };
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
      className={
        active
          ? "rounded-full border border-ink bg-ink px-2.5 py-1 text-[10px] font-medium text-paper transition"
          : "rounded-full border border-line bg-card px-2.5 py-1 text-[10px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
      }
    >
      {children}
    </button>
  );
}

function ChipGroup({
  label,
  values,
  value,
  suffix,
  onChange,
}: {
  label: string;
  values: number[];
  value: number;
  suffix?: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="mt-3">
      <p className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
        {label}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {values.map((item) => (
          <Chip key={item} active={item === value} onClick={() => onChange(item)}>
            {item}
            {suffix ? ` ${suffix}` : ""}
          </Chip>
        ))}
      </div>
    </div>
  );
}

function Timeline({
  duration,
  start,
  end,
  current,
  thumbs,
  mode,
  disabled,
  onRange,
  onSeek,
}: {
  duration: number;
  start: number;
  end: number;
  current: number;
  thumbs: string[];
  mode: "range" | "scrub";
  disabled?: boolean;
  onRange: (start: number, end: number) => void;
  onSeek: (time: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<"start" | "end" | "scrub" | null>(null);

  const percent = (time: number) =>
    duration > 0 ? clamp((time / duration) * 100, 0, 100) : 0;

  function timeAt(clientX: number) {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || duration <= 0) return 0;
    return clamp(((clientX - rect.left) / rect.width) * duration, 0, duration);
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (disabled || duration <= 0) return;
    const handle = (event.target as HTMLElement).dataset.handle as
      | "start"
      | "end"
      | undefined;
    const time = timeAt(event.clientX);

    if (mode === "range" && handle === "start") {
      dragRef.current = "start";
      onRange(Math.min(time, end - 0.1), end);
    } else if (mode === "range" && handle === "end") {
      dragRef.current = "end";
      onRange(start, Math.max(time, start + 0.1));
    } else {
      dragRef.current = "scrub";
      onSeek(time);
    }

    trackRef.current?.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const active = dragRef.current;
    if (!active || duration <= 0) return;
    const time = timeAt(event.clientX);
    if (active === "start") onRange(Math.min(time, end - 0.1), end);
    else if (active === "end") onRange(start, Math.max(time, start + 0.1));
    else onSeek(time);
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    dragRef.current = null;
    if (trackRef.current?.hasPointerCapture(event.pointerId))
      trackRef.current.releasePointerCapture(event.pointerId);
  }

  return (
    <div>
      <div
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={
          "relative h-16 touch-none select-none overflow-hidden rounded-xl border border-ink/15 bg-ink " +
          (disabled ? "opacity-60" : "cursor-pointer")
        }
      >
        <div className="absolute inset-0">
          {thumbs.length > 0 ? (
            thumbs.map((thumb, index) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={index}
                src={thumb}
                alt=""
                draggable={false}
                className="absolute inset-y-0 object-cover"
                style={{
                  left: `${(index * 100) / thumbs.length}%`,
                  width: `${100 / thumbs.length}%`,
                }}
              />
            ))
          ) : (
            <div className="h-full w-full bg-[linear-gradient(110deg,#2c2e25_0%,#14150f_45%,#2c2e25_100%)]" />
          )}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-ink/20" />

        {mode === "range" && (
          <>
            <div
              className="pointer-events-none absolute inset-y-0 left-0 bg-ink/70"
              style={{ width: `${percent(start)}%` }}
            />
            <div
              className="pointer-events-none absolute inset-y-0 right-0 bg-ink/70"
              style={{ width: `${100 - percent(end)}%` }}
            />
            <div
              className="absolute inset-y-0 border-y-2 border-lime bg-lime/10"
              style={{
                left: `${percent(start)}%`,
                width: `${Math.max(0, percent(end) - percent(start))}%`,
              }}
            >
              <span
                data-handle="start"
                className="absolute -left-1 top-0 flex h-full w-3 cursor-ew-resize items-center justify-center rounded-sm bg-lime"
              >
                <span className="pointer-events-none h-5 w-0.5 rounded bg-ink/60" />
              </span>
              <span
                data-handle="end"
                className="absolute -right-1 top-0 flex h-full w-3 cursor-ew-resize items-center justify-center rounded-sm bg-lime"
              >
                <span className="pointer-events-none h-5 w-0.5 rounded bg-ink/60" />
              </span>
            </div>
          </>
        )}

        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-coral"
          style={{ left: `${percent(current)}%` }}
        />

        {thumbs.length === 0 && duration > 0 && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-[9px] uppercase tracking-[0.2em] text-paper/40">
            Building filmstrip…
          </span>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between gap-3 font-mono text-[10px] text-muted">
        <span>{mode === "range" ? formatTime(start) : "0:00.0"}</span>
        <span className="rounded-full border border-line bg-card px-2 py-0.5 text-ink">
          {mode === "range"
            ? `${(end - start).toFixed(1)}s selected`
            : `${formatTime(current)} / ${formatTime(duration)}`}
        </span>
        <span>{formatTime(mode === "range" ? end : duration)}</span>
      </div>
    </div>
  );
}

export function VideoStudio({
  tool,
  variant = "embedded",
}: {
  tool: Tool;
  variant?: "embedded" | "page";
}) {
  const initialAction = tool.op === "thumbnail" ? "frame" : tool.op;
  const [action, setAction] = useState(
    ACTIONS.some((item) => item.id === initialAction) ? initialAction : "trim",
  );
  const [file, setFile] = useState<File | null>(null);
  const [src, setSrc] = useState("");
  const [meta, setMeta] = useState<VideoMeta | null>(null);
  const [thumbs, setThumbs] = useState<string[]>([]);
  const [range, setRange] = useState<Range>({ start: 0, end: 0 });
  const [current, setCurrent] = useState(0);
  const [previewing, setPreviewing] = useState(false);
  const [values, setValues] = useState<Record<string, Values>>({});
  const [result, setResult] = useState<StudioOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const playerRef = useRef<HTMLVideoElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const duration = meta?.duration ?? 0;

  useEffect(() => {
    setMeta(null);
    setThumbs([]);
    setCurrent(0);
    setRange({ start: 0, end: 0 });
    setPreviewing(false);
    setResult(null);
    setError("");
    if (!file) {
      setSrc("");
      return;
    }
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!file || duration <= 0) return;
    let cancelled = false;
    const count = 10;
    const run = async () => {
      const video = await loadVideoFile(file);
      const frames: string[] = [];
      for (let index = 0; index < count; index++) {
        if (cancelled) return;
        await seekVideo(video, (duration * (index + 0.5)) / count);
        const canvas = document.createElement("canvas");
        canvas.width = 160;
        canvas.height = 90;
        const context = canvas.getContext("2d");
        if (!context) break;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        frames.push(canvas.toDataURL("image/jpeg", 0.5));
      }
      if (!cancelled) setThumbs(frames);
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

  const fields = videoFields[action] ?? [];
  const activeValues: Values = {
    ...defaultValues(fields),
    ...(values[action] ?? {}),
  };
  const details = ACTION_DETAILS[action] ?? ACTION_DETAILS.trim;
  const rangeMode = RANGE_OPS.has(action);
  const selection = Math.max(0, range.end - range.start);
  const gifDuration = Math.min(15, selection);
  const tooLong = action === "gif" && selection > 15;
  const resizePreset = String(activeValues.preset ?? "original");
  const target = useMemo(
    () => resizeTarget(meta, resizePreset),
    [meta, resizePreset],
  );
  const canRun =
    Boolean(file) &&
    Boolean(meta) &&
    (rangeMode ? selection > 0.1 : true);

  function setValue(key: string, value: string | number | boolean) {
    setValues((currentValues) => ({
      ...currentValues,
      [action]: { ...(currentValues[action] ?? {}), [key]: value },
    }));
  }

  function chooseFile(next: File | undefined) {
    if (!next) return;
    if (!next.type.startsWith("video/")) {
      setError("Choose a video file (MP4, WebM or MOV).");
      return;
    }
    setError("");
    setFile(next);
  }

  function onLoadedMetadata(event: React.SyntheticEvent<HTMLVideoElement>) {
    const video = event.currentTarget;
    const next = {
      duration: video.duration || 0,
      width: video.videoWidth,
      height: video.videoHeight,
    };
    setMeta(next);
    setRange({ start: 0, end: next.duration });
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

  function previewRange() {
    const video = playerRef.current;
    if (!video) return;
    video.currentTime = range.start;
    setCurrent(range.start);
    setPreviewing(true);
    void video.play();
  }

  function resetRange() {
    setRange({ start: 0, end: duration });
    setPreviewing(false);
    seek(0);
  }

  async function run() {
    if (!file) return;
    setError("");
    setLoading(true);
    try {
      const options: Record<string, string | number | boolean | undefined> = {
        ...activeValues,
      };
      if (rangeMode) {
        options.start = range.start;
        if (action === "gif") {
          options.duration = gifDuration;
        } else {
          options.end = range.end;
        }
      }
      if (action === "frame") options.time = current;
      if (action === "resize") {
        options.width = target.width;
        options.height = target.height;
      }
      const output = await processVideo(action, [file], options);
      setResult(output);
    } catch (err) {
      setResult(null);
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function useAsSource(blob: Blob, filename: string) {
    setFile(
      new File([blob], filename, {
        type: blob.type || "video/webm",
        lastModified: Date.now(),
      }),
    );
  }

  const detail = meta
    ? `${meta.width}×${meta.height} · ${formatTime(meta.duration)} · ${formatBytes(file?.size ?? 0)}`
    : file
      ? formatBytes(file.size)
      : undefined;

  const stage = !file ? (
    <div
      className={cn(
        "rounded-2xl border border-ink/10 bg-card p-4 sm:p-5",
        variant === "page" && "flex h-full min-h-[520px] flex-col justify-center",
      )}
    >
      <FileDrop
        files={[]}
        onFiles={(next) => chooseFile(next[0])}
        accept="video/*"
        label="Drop a video to open the studio"
        hint="MP4, WebM or MOV · nothing is uploaded"
      />
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {[
          { icon: Scissors, title: "Trim", copy: "Set in and out points on the filmstrip." },
          { icon: Sparkles, title: "Convert", copy: "GIF, WebM, audio or a frame pack — same source." },
          { icon: Wand2, title: "Edit", copy: "Compress, resize, rotate, mute or watermark." },
        ].map((item) => (
          <div key={item.title} className="rounded-xl border border-line bg-paper/50 p-3">
            <item.icon className="h-3.5 w-3.5 text-muted" />
            <p className="mt-2 text-[11px] font-medium">{item.title}</p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-muted">{item.copy}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted/70">
        Load once · apply any action · export
      </p>
    </div>
  ) : src ? (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-ink/10 bg-card",
        variant === "page" && "flex h-full min-h-[520px] flex-col",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
        <span className="mono-label text-muted">Preview</span>
        {meta && (
          <span className="font-mono text-[10px] text-muted">
            {meta.width} × {meta.height} · {formatTime(meta.duration)}
          </span>
        )}
      </div>
      <video
        ref={playerRef}
        src={src}
        controls
        playsInline
        preload="metadata"
        onLoadedMetadata={onLoadedMetadata}
        onTimeUpdate={onTimeUpdate}
        className="max-h-[340px] w-full bg-ink"
      />
      <div className="space-y-3 border-t border-line p-3">
        <Timeline
          duration={duration}
          start={range.start}
          end={range.end}
          current={current}
          thumbs={thumbs}
          mode={rangeMode ? "range" : "scrub"}
          disabled={!meta}
          onRange={(start, end) => {
            setRange({ start, end });
            setPreviewing(false);
          }}
          onSeek={seek}
        />
        <div className="flex flex-wrap items-center gap-2">
          {rangeMode && (
            <button
              type="button"
              onClick={previewRange}
              disabled={!meta}
              className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-1.5 text-[11px] font-medium text-paper transition hover:bg-ink-soft disabled:opacity-40"
            >
              <Play className="h-3 w-3" /> Preview selection
            </button>
          )}
          <span className="font-mono text-[10px] text-muted">
            {rangeMode ? (
              <>
                {formatTime(range.start)} <span className="text-line">→</span>{" "}
                {formatTime(range.end)}
              </>
            ) : (
              <>
                playhead {formatTime(current)} <span className="text-line">/</span>{" "}
                {formatTime(duration)}
              </>
            )}
          </span>
          {rangeMode && (
            <button
              type="button"
              onClick={resetRange}
              className="ml-auto inline-flex items-center gap-1 rounded-full border border-line bg-card px-2.5 py-1 text-[10px] text-muted transition hover:border-ink/30 hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" /> Full clip
            </button>
          )}
        </div>
        <p className="text-[10px] leading-relaxed text-muted">
          {rangeMode
            ? "Drag the lime handles to set in and out points, or drag anywhere on the strip to scrub."
            : "Drag the strip to scan the video. The coral line is the current position."}
        </p>
      </div>
    </div>
  ) : null;

  const rangeSummary = rangeMode ? (
    <div className="rounded-xl border border-line bg-paper/50 p-3">
      <div className="flex items-end gap-1.5">
        <span className="serif text-4xl leading-none tracking-[-0.03em]">
          {selection.toFixed(1)}
        </span>
        <span className="pb-1 font-mono text-[10px] text-muted">
          sec selected
        </span>
      </div>
      <p className="mt-1.5 font-mono text-[10px] text-muted">
        {formatTime(range.start)} → {formatTime(range.end)}
      </p>
      {action === "gif" && (
        <p className="mt-1 font-mono text-[10px] text-muted">
          GIF length: {gifDuration.toFixed(1)}s
        </p>
      )}
    </div>
  ) : null;

  const customControls = (
    <>
      {action === "trim" && (
        <ChipGroup
          label="Frame rate"
          values={[24, 30, 60]}
          value={Number(activeValues.fps ?? 30)}
          suffix="fps"
          onChange={(value) => setValue("fps", value)}
        />
      )}

      {action === "gif" && (
        <>
          <ChipGroup
            label="Frame rate"
            values={[8, 10, 15]}
            value={Number(activeValues.fps ?? 10)}
            suffix="fps"
            onChange={(value) => setValue("fps", value)}
          />
          <ChipGroup
            label="Width"
            values={[320, 480, 640]}
            value={Number(activeValues.width ?? 480)}
            suffix="px"
            onChange={(value) => setValue("width", value)}
          />
        </>
      )}

      {action === "resize" && meta && (
        <div className="mt-3">
          <div className="flex items-end gap-1.5">
            <span className="serif text-3xl leading-none tracking-[-0.03em]">
              {target.width}
            </span>
            <span className="pb-1 text-muted">×</span>
            <span className="serif text-3xl leading-none tracking-[-0.03em]">
              {target.height}
            </span>
            <span className="pb-1 font-mono text-[10px] text-muted">px</span>
          </div>
          <p className="mt-1.5 font-mono text-[10px] text-muted">
            from {meta.width} × {meta.height}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Chip
              active={String(activeValues.preset ?? "original") === "original"}
              onClick={() => setValue("preset", "original")}
            >
              Original
            </Chip>
            {["1080", "720", "480", "360"].map((value) => (
              <Chip
                key={value}
                active={String(activeValues.preset ?? "") === value}
                onClick={() => setValue("preset", value)}
              >
                {value}p
              </Chip>
            ))}
            <Chip
              active={String(activeValues.preset ?? "") === "half"}
              onClick={() => setValue("preset", "half")}
            >
              50%
            </Chip>
          </div>
        </div>
      )}

      {action === "frame" && (
        <div className="mt-3 rounded-xl border border-line bg-paper/50 p-3">
          <div className="flex items-end gap-1.5">
            <span className="serif text-4xl leading-none tracking-[-0.03em]">
              {current.toFixed(1)}
            </span>
            <span className="pb-1 font-mono text-[10px] text-muted">sec</span>
          </div>
          <p className="mt-1.5 font-mono text-[10px] text-muted">
            {formatTime(current)} of {formatTime(duration)}
          </p>
        </div>
      )}

      {action === "metadata" && file && (
        <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-[10px] text-muted">
          <div className="rounded-lg border border-line bg-paper/50 p-2.5">
            <p className="text-[9px] uppercase tracking-[0.12em]">Duration</p>
            <p className="mt-1 text-xs text-ink">{formatTime(duration)}</p>
          </div>
          <div className="rounded-lg border border-line bg-paper/50 p-2.5">
            <p className="text-[9px] uppercase tracking-[0.12em]">Resolution</p>
            <p className="mt-1 text-xs text-ink">
              {meta ? `${meta.width}×${meta.height}` : "—"}
            </p>
          </div>
          <div className="rounded-lg border border-line bg-paper/50 p-2.5">
            <p className="text-[9px] uppercase tracking-[0.12em]">File size</p>
            <p className="mt-1 text-xs text-ink">{formatBytes(file.size)}</p>
          </div>
          <div className="rounded-lg border border-line bg-paper/50 p-2.5">
            <p className="text-[9px] uppercase tracking-[0.12em]">Type</p>
            <p className="mt-1 truncate text-xs text-ink">
              {file.type || "unknown"}
            </p>
          </div>
        </div>
      )}
    </>
  );

  const inspector = (
    <StudioPanel
      eyebrow={ACTIONS.find((item) => item.id === action)?.group ?? "Edit"}
      title={details.title}
      description={details.description}
    >
      {!file || !meta ? (
        <div className="flex min-h-[140px] flex-col items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper/40 p-4 text-center">
          <Film className="h-5 w-5 text-muted/60" />
          <p className="mt-2 text-[11px] text-muted">
            {file ? "Reading video metadata…" : "Load a video to unlock this action."}
          </p>
        </div>
      ) : (
        <>
          {rangeSummary}
          {customControls}

          {fields.length > 0 && (
            <div className="mt-3 grid gap-3">
              {fields.map((field) => (
                <FieldInput
                  key={field.key}
                  field={field}
                  value={activeValues[field.key]}
                  onChange={(value) => setValue(field.key, value)}
                />
              ))}
            </div>
          )}

          {tooLong && (
            <div className="mt-3">
              <StudioHint tone="warn">
                GIFs are capped at 15 seconds. The first 15 seconds of the
                selection will be used.
              </StudioHint>
            </div>
          )}

          <div className="mt-4">
            <RunButton onClick={() => void run()} loading={loading} disabled={!canRun}>
              {details.run}
            </RunButton>
          </div>
          <div className="mt-2">
            <StatusLine
              loading={loading}
              error={error}
              success={result ? "Finished locally in this tab." : undefined}
            />
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-muted">
            {details.tip}
          </p>
        </>
      )}
    </StudioPanel>
  );

  return (
    <>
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
      <StudioShell
        exportConfig={{
          title: "Export video",
          description: "Download the current processed video.",
          formats: [
            {
              id: "original",
              label: "Video file",
              detail: "Current result",
            },
          ],
          defaultFormat: "original",
        }}
        onExport={async (_selection: StudioExportSelection) => {
          if (!result?.blob) {
            throw new Error("Run a video action before exporting.");
          }
          downloadBlob(result.blob, result.filename ?? "video.webm");
        }}
        label="Video studio"
        actionLabel={ACTIONS.find((item) => item.id === action)?.label}
        hint="Load a video once — every action works on the same source."
        variant={variant}
        asset={file ? { name: file.name, detail } : null}
        onReplace={() => inputRef.current?.click()}
        onClear={() => {
          setFile(null);
          setResult(null);
        }}
        rail={
          <ActionRail
            actions={ACTIONS}
            active={action}
            onSelect={(id) => {
              setAction(id);
              setError("");
            }}
          />
        }
        stage={stage}
        inspector={inspector}
        output={
          <StudioOutputCard
            output={result}
            onUseAsSource={(blob, filename) => useAsSource(blob, filename)}
          />
        }
      />
    </>
  );
}
