"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Captions,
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
  Slice,
  Sparkles,
  VolumeX,
  Wand2,
  Zap,
  ZoomIn,
} from "lucide-react";
import { VideoPlayer } from "@/components/studio/video-player";
import {
  VideoCompositionControls,
  COMPOSITION_DETAILS,
  COMPOSITION_TOOLS,
} from "@/components/studio/video-composition-controls";
import {
  DEFAULT_COMPOSITION,
  renderComposition,
  type Composition,
} from "@/lib/ops/video/composition";
import { VideoComparison } from "@/components/studio/video-comparison";
import type { Tool } from "@/lib/registry";
import {
  loadVideoFile,
  processVideo,
  seekVideo,
  videoFields,
} from "@/lib/ops/video-ops";
import { defaultValues } from "@/lib/ops/forms";
import {
  FieldInput,
  RunButton,
  StatusLine,
} from "@/components/workspace/shared/ui";
import type { StudioAction } from "@/components/studio/action-rail";
import { VideoWorkspace } from "@/components/studio/video-workspace";
import { StudioLanding } from "@/components/studio/studio-landing";
import { StudioHint, StudioPanel } from "@/components/studio/studio-shell";
import { StudioOutputCard } from "@/components/studio/studio-output";
import { formatTime, VideoTimeline } from "@/components/studio/video-timeline";
import type { StudioExportSelection } from "@/lib/ops/export-options";
import { RANGE_OPS, type StudioOutput } from "@/lib/ops/studio";
import { clamp, cn, downloadBlob, formatBytes } from "@/lib/utils";

type VideoMeta = { duration: number; width: number; height: number };
type Range = { start: number; end: number };
type Values = Record<string, string | number | boolean>;

const ACTIONS: StudioAction[] = [
  {
    id: "crop",
    label: "Crop",
    group: "Edit",
    icon: Crop,
    hint: "Crop the visible picture",
  },
  {
    id: "composition",
    label: "Frame",
    group: "Composition",
    icon: LayoutGrid,
    hint: "Canvas formats and device frames",
  },
  {
    id: "background",
    label: "Background",
    group: "Composition",
    icon: Images,
    hint: "Colour, gradient, image or video",
  },
  {
    id: "text",
    label: "Text",
    group: "Layers",
    icon: FileText,
    hint: "Timed text overlays",
  },
  {
    id: "subtitles",
    label: "Subtitles",
    group: "Layers",
    icon: Captions,
    hint: "Import SRT or WebVTT",
  },
  {
    id: "sound",
    label: "Soundtrack",
    group: "Audio",
    icon: Music,
    hint: "Mix music and original sound",
  },
  {
    id: "trim",
    label: "Trim",
    group: "Edit",
    icon: Scissors,
    hint: "Cut a section",
  },
  {
    id: "cut",
    label: "Cut",
    group: "Edit",
    icon: Slice,
    hint: "Keep only the selection",
  },
  {
    id: "caption",
    label: "Caption",
    group: "Add",
    icon: Captions,
    hint: "Burn in a caption",
  },
  {
    id: "zoom",
    label: "Zoom",
    group: "Add",
    icon: ZoomIn,
    hint: "Ken Burns motion",
  },
  {
    id: "compress",
    label: "Compress",
    group: "Edit",
    icon: Zap,
    hint: "Smaller file",
  },
  {
    id: "resize",
    label: "Resize",
    group: "Edit",
    icon: Crop,
    hint: "Resolution presets",
  },
  {
    id: "rotate",
    label: "Rotate",
    group: "Edit",
    icon: RotateCw,
    hint: "Rotate 90–270°",
  },
  {
    id: "speed",
    label: "Speed",
    group: "Edit",
    icon: Gauge,
    hint: "Slow or fast",
  },
  {
    id: "mute",
    label: "Mute",
    group: "Edit",
    icon: VolumeX,
    hint: "Remove audio",
  },
  {
    id: "watermark",
    label: "Watermark",
    group: "Edit",
    icon: Wand2,
    hint: "Burn in text",
  },
  {
    id: "webm",
    label: "WebM",
    group: "Convert",
    icon: FileVideo,
    hint: "Re-encode to WebM",
  },
  {
    id: "audio",
    label: "Audio",
    group: "Convert",
    icon: Music,
    hint: "Extract the soundtrack",
  },
  {
    id: "gif",
    label: "GIF",
    group: "Convert",
    icon: Sparkles,
    hint: "Range → GIF",
  },
  {
    id: "frame",
    label: "Still frame",
    group: "Capture",
    icon: ImageIcon,
    hint: "Full-resolution PNG",
  },
  {
    id: "frames",
    label: "Frame pack",
    group: "Capture",
    icon: Images,
    hint: "ZIP of frames",
  },
  {
    id: "contact-sheet",
    label: "Contact sheet",
    group: "Capture",
    icon: LayoutGrid,
    hint: "Storyboard PNG",
  },
  {
    id: "metadata",
    label: "Inspect",
    group: "Capture",
    icon: FileText,
    hint: "Read video details",
  },
];

const ACTION_DETAILS: Record<
  string,
  { title: string; description: string; run: string; tip: string }
> = {
  trim: {
    title: "Trim to a selection",
    description:
      "Drag the in and out points on the filmstrip, then export only that section.",
    run: "Trim & export",
    tip: "Export re-records the selection in real time and keeps the audio track.",
  },
  cut: {
    title: "Cut the clip",
    description:
      "Pick the part you want on the timeline. Everything outside the selection is dropped.",
    run: "Cut & export",
    tip: "The selection becomes the new clip. Audio travels with the picture.",
  },
  caption: {
    title: "Burn in a caption",
    description:
      "Write a caption and place it on the video for the selected range.",
    run: "Add caption",
    tip: "Captions are drawn into every frame, so they survive downloads and re-uploads.",
  },
  zoom: {
    title: "Add motion with a zoom",
    description: "A slow Ken Burns zoom in or out across the selected range.",
    run: "Apply zoom",
    tip: "Keep the intensity subtle — 10–20% reads as movement without distortion.",
  },
  compress: {
    title: "Shrink the file",
    description:
      "Cap the resolution and bitrate. The selection sets what gets exported.",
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
    description:
      "Slow the clip down or speed it up. Audio pitch follows the source.",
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
    description:
      "Re-encode a playable video as WebM at your chosen frame rate.",
    run: "Convert to WebM",
    tip: "Useful when the source is MP4 or MOV and you need a browser-friendly file.",
  },
  audio: {
    title: "Extract the soundtrack",
    description:
      "Decode the audio track with Web Audio and save it as a WAV file.",
    run: "Extract audio",
    tip: "WAV is uncompressed. Some video codecs may not be readable by the browser.",
  },
  gif: {
    title: "Turn a range into a GIF",
    description:
      "Choose the moment on the filmstrip, then tune frame rate and width.",
    run: "Make GIF",
    tip: "Shorter selections make smaller GIFs. Frames are sampled locally with gifenc.",
  },
  frame: {
    title: "Capture a still frame",
    description:
      "Scrub the filmstrip to the exact moment and export a full-resolution PNG.",
    run: "Capture frame",
    tip: "The coral playhead is your frame position. Capture uses the source resolution.",
  },
  frames: {
    title: "Export a frame pack",
    description:
      "Grab evenly spaced frames from the whole video as a ZIP of PNGs.",
    run: "Extract frames",
    tip: "Frame count and width control the size of the archive.",
  },
  "contact-sheet": {
    title: "Build a contact sheet",
    description:
      "Lay out frames from across the video into a single storyboard image.",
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
          <Chip
            key={item}
            active={item === value}
            onClick={() => onChange(item)}
          >
            {item}
            {suffix ? ` ${suffix}` : ""}
          </Chip>
        ))}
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
  const [resultRange, setResultRange] = useState<Range>({ start: 0, end: 0 });
  const [composition, setComposition] = useState<Composition>({
    ...DEFAULT_COMPOSITION,
  });
  const [background, setBackground] = useState<File>();
  const [music, setMusic] = useState<File>();
  const [renderProgress, setRenderProgress] = useState(0);
  const renderAbort = useRef<AbortController | null>(null);
  useEffect(() => () => renderAbort.current?.abort(), []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [stageDragging, setStageDragging] = useState(false);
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
  const details =
    COMPOSITION_DETAILS[action] ??
    ACTION_DETAILS[action] ??
    ACTION_DETAILS.trim;
  const rangeMode = RANGE_OPS.has(action) || COMPOSITION_TOOLS.has(action);
  const selection = Math.max(0, range.end - range.start);
  const gifDuration = Math.min(15, selection);
  const tooLong = action === "gif" && selection > 15;
  const resizePreset = String(activeValues.preset ?? "original");
  const target = useMemo(
    () => resizeTarget(meta, resizePreset),
    [meta, resizePreset],
  );
  const canRun =
    Boolean(file) && Boolean(meta) && (rangeMode ? selection > 0.1 : true);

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
    setComposition({ ...DEFAULT_COMPOSITION });
    setBackground(undefined);
    setMusic(undefined);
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
      renderAbort.current = new AbortController();
      setRenderProgress(0);
      if (
        COMPOSITION_TOOLS.has(action) &&
        composition.background === "media" &&
        !background
      )
        throw new Error("Choose a background file first.");
      const output = COMPOSITION_TOOLS.has(action)
        ? await renderComposition(
            file,
            composition,
            range.start,
            range.end,
            background,
            music,
            setRenderProgress,
            renderAbort.current.signal,
          )
        : await processVideo(action, [file], options);

      setResult(output);
      setResultRange(rangeMode ? { ...range } : { start: 0, end: duration });
    } catch (err) {
      setResult(null);
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function useAsSource(blob: Blob, filename: string) {
    setComposition({ ...DEFAULT_COMPOSITION });
    setBackground(undefined);
    setMusic(undefined);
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
    <StudioLanding
      eyebrow="Video studio"
      title="Start with a clip"
      description="MP4, WebM or MOV. Nothing is uploaded — trimming, captions and effects render in this tab."
      accept="a video"
      features={[
        {
          icon: Scissors,
          title: "Cut & trim",
          copy: "Set in and out points on the filmstrip.",
        },
        {
          icon: Captions,
          title: "Caption & zoom",
          copy: "Burn captions and Ken Burns motion into the clip.",
        },
        {
          icon: Sparkles,
          title: "Convert & export",
          copy: "GIF, WebM, audio or a frame pack — same source.",
        },
      ]}
      icon={Film}
      iconBadge={Play}
      chooseLabel="Choose video"
      onChoose={() => inputRef.current?.click()}
      onDrop={(files) => chooseFile(files?.[0])}
      dragging={stageDragging}
      onDraggingChange={setStageDragging}
      secondary={
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1.5 text-[10px] text-muted">
          audio kept · timeline included
        </span>
      }
    />
  ) : src ? (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-line bg-card",
        variant === "page" && "flex h-full min-h-0 flex-col",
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
      <VideoPlayer
        src={src}
        videoRef={playerRef}
        composition={composition}
        background={background}
        music={music}
        onLoadedMetadata={onLoadedMetadata}
        onTimeUpdate={onTimeUpdate}
      />
      <div className="shrink-0 space-y-3 border-t border-line bg-paper/40 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="mono-label text-muted">Timeline</span>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/70">
            <span className="rounded-full border border-line bg-card px-2 py-0.5">
              Video
            </span>
            <span className="rounded-full border border-line bg-card px-2 py-0.5">
              Audio
            </span>
            <span className="rounded-full border border-line bg-card px-2 py-0.5">
              {action === "caption" ? "Caption" : "Selection"}
            </span>
          </div>
        </div>
        <VideoTimeline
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
                playhead {formatTime(current)}{" "}
                <span className="text-line">/</span> {formatTime(duration)}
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
      eyebrow={
        !file
          ? "Get started"
          : (ACTIONS.find((item) => item.id === action)?.group ?? "Edit")
      }
      title={!file ? "One timeline, every tool" : details.title}
      description={
        !file
          ? "Load a clip once, then cut, caption, add motion or convert it. The timeline keeps your in and out points across tools."
          : details.description
      }
    >
      {!file || !meta ? (
        file ? (
          <div className="flex min-h-[140px] flex-col items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper/40 p-4 text-center">
            <Film className="h-5 w-5 text-muted/60" />
            <p className="mt-2 text-[11px] text-muted">
              Reading video metadata…
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <ol className="space-y-3">
              {[
                {
                  title: "Load once",
                  copy: "Drop or browse an MP4, WebM or MOV clip.",
                },
                {
                  title: "Work on the timeline",
                  copy: "Set in and out points, then cut, caption, zoom or mute.",
                },
                {
                  title: "Export the render",
                  copy: "Download the processed WebM when it finishes.",
                },
              ].map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line bg-paper/70 font-mono text-[9px] text-muted">
                    0{index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium">{step.title}</p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-muted">
                      {step.copy}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-line bg-card py-2 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
            >
              <Film className="h-3.5 w-3.5" /> Choose video
            </button>
          </div>
        )
      ) : (
        <>
          {rangeSummary}
          {customControls}
          {COMPOSITION_TOOLS.has(action) && (
            <VideoCompositionControls
              action={action}
              value={composition}
              onChange={(key, value) =>
                setComposition((c) => ({ ...c, [key]: value }))
              }
              background={background}
              music={music}
              onBackground={setBackground}
              onMusic={setMusic}
            />
          )}
          <p className="mt-3 text-[10px] text-muted">
            Composition layers persist across tools. Render from Frame, Crop,
            Background, Text, Subtitles or Soundtrack to include them all.
          </p>

          {!COMPOSITION_TOOLS.has(action) && fields.length > 0 && (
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
            <RunButton
              onClick={() => void run()}
              loading={loading}
              disabled={!canRun}
            >
              {details.run}
            </RunButton>
          </div>
          {loading && COMPOSITION_TOOLS.has(action) && (
            <div className="mt-3">
              <progress
                aria-label="Rendering composition"
                value={renderProgress}
                max={1}
                className="w-full accent-brand"
              />
              <button
                type="button"
                onClick={() => renderAbort.current?.abort()}
                className="mt-2 text-xs text-brand"
              >
                Cancel render
              </button>
            </div>
          )}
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
      <VideoWorkspace
        busy={loading}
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
          if (!file || !meta) throw new Error("Choose a video first.");
          const hasLayers =
            JSON.stringify(composition) !==
              JSON.stringify(DEFAULT_COMPOSITION) ||
            Boolean(background || music);
          if (hasLayers || !result?.blob) {
            setLoading(true);
            renderAbort.current = new AbortController();
            try {
              const output = await renderComposition(
                file,
                composition,
                range.start,
                range.end,
                background,
                music,
                setRenderProgress,
                renderAbort.current.signal,
              );
              setResult(output);
              setResultRange({ ...range });
              downloadBlob(output.blob, output.filename);
            } finally {
              setLoading(false);
            }
          } else downloadBlob(result.blob, result.filename ?? "video.webm");
        }}
        label="Video studio"
        actionLabel={ACTIONS.find((item) => item.id === action)?.label}
        hint="Load a video once — every action works on the same source."
        variant={variant}
        asset={file ? { name: file.name, detail } : null}
        onReplace={() => inputRef.current?.click()}
        onClear={() => {
          renderAbort.current?.abort();
          setFile(null);
          setResult(null);
        }}
        actions={ACTIONS}
        active={action}
        onSelect={(id) => {
          setAction(id);
          setError("");
        }}
        stage={stage}
        inspector={inspector}
        output={
          result ? (
            <div className="space-y-3">
              {result?.previewUrl && result.blob?.type.startsWith("video/") ? (
                <VideoComparison
                  key={result.previewUrl}
                  beforeSrc={src}
                  afterSrc={result.previewUrl}
                  start={resultRange.start}
                  end={resultRange.end}
                />
              ) : null}
              <StudioOutputCard
                output={
                  result.blob?.type.startsWith("video/")
                    ? { ...result, previewUrl: undefined }
                    : result
                }
                onUseAsSource={(blob, filename) => useAsSource(blob, filename)}
              />
            </div>
          ) : undefined
        }
      />
    </>
  );
}
