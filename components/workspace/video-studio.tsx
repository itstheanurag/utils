"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Clock3,
  Download,
  Film,
  Gauge,
  Image as ImageIcon,
  Play,
  RotateCcw,
  Scissors,
  Sparkles,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import {
  loadVideoFile,
  processVideo,
  seekVideo,
  type VideoOutput,
} from "@/lib/video-ops";
import { FileDrop, RunButton, StatusLine } from "./ui";
import { clamp, cn, downloadBlob, formatBytes } from "@/lib/utils";

type VideoMeta = { duration: number; width: number; height: number };
type Range = { start: number; end: number };

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00.0";
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${rest.toFixed(1).padStart(4, "0")}`;
}

function useVideoSource() {
  const [file, setFile] = useState<File | null>(null);
  const [src, setSrc] = useState("");
  const [meta, setMeta] = useState<VideoMeta | null>(null);
  const [thumbs, setThumbs] = useState<string[]>([]);

  useEffect(() => {
    setMeta(null);
    setThumbs([]);
    if (!file) {
      setSrc("");
      return;
    }
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const duration = meta?.duration ?? 0;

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

  return { file, setFile, src, meta, setMeta, thumbs };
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
    const mode = dragRef.current;
    if (!mode || duration <= 0) return;
    const time = timeAt(event.clientX);
    if (mode === "start") onRange(Math.min(time, end - 0.1), end);
    else if (mode === "end") onRange(start, Math.max(time, start + 0.1));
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
        className={cn(
          "relative h-16 touch-none select-none overflow-hidden rounded-xl border border-ink/15 bg-ink",
          disabled ? "opacity-60" : "cursor-pointer",
        )}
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

function ResultCard({ result }: { result: VideoOutput }) {
  if (!result.blob) return null;
  const isImage = result.blob.type.startsWith("image/");
  return (
    <div className="overflow-hidden rounded-2xl border border-ink/10 bg-card">
      <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-2">
        <span className="mono-label text-muted">
          {isImage ? "Image output" : "Video output"}
        </span>
        {result.meta && (
          <span className="rounded-full bg-lime/70 px-2 py-0.5 font-mono text-[9px]">
            {result.meta}
          </span>
        )}
      </div>
      {isImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={result.previewUrl}
          alt="Output"
          className="max-h-[320px] w-full object-contain"
        />
      ) : (
        <video
          src={result.previewUrl}
          controls
          className="max-h-[320px] w-full bg-ink"
        />
      )}
      <div className="flex items-center gap-2 border-t border-line p-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium">
            {result.filename ?? "output"}
          </p>
          <p className="font-mono text-[10px] text-muted">
            {formatBytes(result.blob.size)} · saved locally
          </p>
        </div>
        <button
          onClick={() =>
            result.blob &&
            downloadBlob(result.blob, result.filename ?? "output")
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft"
        >
          <Download className="h-3.5 w-3.5" /> Save
        </button>
      </div>
    </div>
  );
}

function EmptyStage({ label }: { label: string }) {
  return (
    <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-dashed border-ink/15 bg-paper/40 p-6">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-ink/10 bg-card">
          <Film className="h-5 w-5 text-muted" />
        </div>
        <p className="mt-3 text-xs text-muted">{label}</p>
        <p className="mt-1 text-[10px] text-muted/70">
          No upload. No watermark.
        </p>
      </div>
    </div>
  );
}

function PreviewCard({
  src,
  meta,
  playerRef,
  onLoadedMetadata,
  onTimeUpdate,
  children,
  label = "Preview",
}: {
  src: string;
  meta: VideoMeta | null;
  playerRef: React.RefObject<HTMLVideoElement | null>;
  onLoadedMetadata: (event: React.SyntheticEvent<HTMLVideoElement>) => void;
  onTimeUpdate: (event: React.SyntheticEvent<HTMLVideoElement>) => void;
  children?: React.ReactNode;
  label?: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink/10 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
        <span className="mono-label text-muted">{label}</span>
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
      {children && <div className="space-y-3 border-t border-line p-3">{children}</div>}
    </div>
  );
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

export function VideoTrimTool({ tool }: { tool: Tool }) {
  return <VideoRangeTool tool={tool} kind="trim" />;
}

export function VideoGifTool({ tool }: { tool: Tool }) {
  return <VideoRangeTool tool={tool} kind="gif" />;
}

function VideoRangeTool({ tool, kind }: { tool: Tool; kind: "trim" | "gif" }) {
  const { file, setFile, src, meta, setMeta, thumbs } = useVideoSource();
  const [range, setRange] = useState<Range>({ start: 0, end: 0 });
  const [current, setCurrent] = useState(0);
  const [fps, setFps] = useState(kind === "trim" ? 30 : 10);
  const [width, setWidth] = useState(480);
  const [previewing, setPreviewing] = useState(false);
  const [result, setResult] = useState<VideoOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const playerRef = useRef<HTMLVideoElement>(null);

  const isGif = kind === "gif";
  const selection = Math.max(0, range.end - range.start);
  const gifDuration = Math.min(15, selection);
  const tooLong = isGif && selection > 15;

  function onLoadedMetadata(event: React.SyntheticEvent<HTMLVideoElement>) {
    const video = event.currentTarget;
    setMeta({
      duration: video.duration || 0,
      width: video.videoWidth,
      height: video.videoHeight,
    });
    setRange({ start: 0, end: video.duration || 0 });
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
    setCurrent(time);
    if (playerRef.current) playerRef.current.currentTime = time;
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
    setRange({ start: 0, end: meta?.duration ?? 0 });
    setPreviewing(false);
    seek(0);
  }

  async function run() {
    if (!file || !meta) return;
    setError("");
    setLoading(true);
    try {
      const output = isGif
        ? await processVideo("gif", [file], {
            start: range.start,
            duration: gifDuration,
            fps,
            width,
          })
        : await processVideo("trim", [file], {
            start: range.start,
            end: range.end,
            fps,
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
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => {
            setFile(next[0] ?? null);
            setResult(null);
            setError("");
            setPreviewing(false);
            setRange({ start: 0, end: 0 });
            setCurrent(0);
          }}
          accept="video/*"
          label={isGif ? "Drop a video to turn into a GIF" : "Drop a video to trim"}
          hint="MP4, WebM or MOV"
          compact={Boolean(file)}
          hideDropZone={Boolean(file)}
        />

        {file && src ? (
          <PreviewCard
            src={src}
            meta={meta}
            playerRef={playerRef}
            onLoadedMetadata={onLoadedMetadata}
            onTimeUpdate={onTimeUpdate}
            label={isGif ? "GIF source" : "Trim preview"}
          >
            <Timeline
              duration={meta?.duration ?? 0}
              start={range.start}
              end={range.end}
              current={current}
              thumbs={thumbs}
              mode="range"
              disabled={!meta}
              onRange={(start, end) => {
                setRange({ start, end });
                setPreviewing(false);
              }}
              onSeek={seek}
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={previewRange}
                disabled={!meta}
                className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-1.5 text-[11px] font-medium text-paper transition hover:bg-ink-soft disabled:opacity-40"
              >
                <Play className="h-3 w-3" /> Preview selection
              </button>
              <span className="font-mono text-[10px] text-muted">
                {formatTime(range.start)} <span className="text-line">→</span>{" "}
                {formatTime(range.end)}
              </span>
              <button
                type="button"
                onClick={resetRange}
                className="ml-auto inline-flex items-center gap-1 rounded-full border border-line bg-card px-2.5 py-1 text-[10px] text-muted transition hover:border-ink/30 hover:text-ink"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>

            <p className="text-[10px] leading-relaxed text-muted">
              Drag the lime handles to set the in and out points, or drag
              anywhere on the strip to scrub.
            </p>
          </PreviewCard>
        ) : (
          <EmptyStage
            label={
              isGif
                ? "Load a video and pick the moment for your GIF."
                : "Load a video and drag the handles to cut a clip."
            }
          />
        )}
      </div>

      <div className="space-y-3">
        <div className="rounded-2xl border border-ink/10 bg-card p-4">
          <p className="mono-label text-muted">
            {isGif ? "GIF options" : "Clip options"}
          </p>

          {meta ? (
            <>
              <div className="mt-3 flex items-end gap-1.5">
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

              <div className="mt-4 space-y-3">
                <div>
                  <p className="mb-1.5 flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                    <Gauge className="h-3 w-3" /> Frame rate
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(isGif ? [8, 10, 15] : [24, 30, 60]).map((value) => (
                      <Chip
                        key={value}
                        active={fps === value}
                        onClick={() => setFps(value)}
                      >
                        {value} fps
                      </Chip>
                    ))}
                  </div>
                </div>

                {isGif && (
                  <div>
                    <p className="mb-1.5 flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                      <ImageIcon className="h-3 w-3" /> Width
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {[320, 480, 640].map((value) => (
                        <Chip
                          key={value}
                          active={width === value}
                          onClick={() => setWidth(value)}
                        >
                          {value} px
                        </Chip>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {tooLong && (
                <p className="mt-3 rounded-lg border border-coral/30 bg-coral/10 px-3 py-2 text-[10px] leading-relaxed">
                  GIFs are capped at 15 seconds. The first 15 seconds of your
                  selection will be used.
                </p>
              )}

              <div className="mt-4">
                <RunButton
                  onClick={() => void run()}
                  loading={loading}
                  disabled={!file || selection <= 0}
                >
                  {isGif ? (
                    <>
                      <Sparkles className="h-4 w-4" /> Make GIF
                    </>
                  ) : (
                    <>
                      <Scissors className="h-4 w-4" /> Trim &amp; export
                    </>
                  )}
                </RunButton>
              </div>
              <StatusLine
                loading={loading}
                error={error}
                success={
                  result
                    ? isGif
                      ? "GIF built locally."
                      : "Clip exported locally."
                    : undefined
                }
              />
              <p className="mt-2 text-[10px] leading-relaxed text-muted">
                {isGif
                  ? "Frames are sampled in this tab and encoded with gifenc. Keep the tab open while it finishes."
                  : "Export re-records the selection with MediaRecorder in real time. Audio is preserved."}
              </p>
            </>
          ) : (
            <div className="mt-4 flex min-h-[150px] flex-col items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper/40 p-4 text-center">
              <Clock3 className="h-5 w-5 text-muted/60" />
              <p className="mt-2 text-[11px] text-muted">
                Load a video to choose a range.
              </p>
            </div>
          )}
        </div>

        {result && <ResultCard result={result} />}

        <div className="rounded-2xl border border-line bg-paper/50 p-4">
          <p className="mono-label text-muted">{isGif ? "GIF tips" : "Trim tips"}</p>
          <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-muted">
            <li>
              {isGif
                ? "Shorter selections make smaller GIFs. Try 3–6 seconds for messages and previews."
                : "Keep clips short for faster exports — recording runs at the same speed as playback."}
            </li>
            <li>
              {isGif
                ? "10 fps is a good balance for size and smoothness; 15 fps is smoother but heavier."
                : "The source file is never modified. Your clip is a brand new local download."}
            </li>
            <li className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted/70">
              {tool.category} · runs in this tab
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export function VideoFrameTool({ tool }: { tool: Tool }) {
  const { file, setFile, src, meta, setMeta, thumbs } = useVideoSource();
  const [current, setCurrent] = useState(0);
  const [result, setResult] = useState<VideoOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const playerRef = useRef<HTMLVideoElement>(null);

  function onLoadedMetadata(event: React.SyntheticEvent<HTMLVideoElement>) {
    const video = event.currentTarget;
    setMeta({
      duration: video.duration || 0,
      width: video.videoWidth,
      height: video.videoHeight,
    });
    setCurrent(0);
  }

  function seek(time: number) {
    const clamped = clamp(time, 0, meta?.duration ?? 0);
    setCurrent(clamped);
    if (playerRef.current) playerRef.current.currentTime = clamped;
  }

  async function run() {
    if (!file) return;
    setError("");
    setLoading(true);
    try {
      const output = await processVideo("frame", [file], { time: current });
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
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => {
            setFile(next[0] ?? null);
            setResult(null);
            setError("");
            setCurrent(0);
          }}
          accept="video/*"
          label="Drop a video to grab a frame"
          hint="MP4, WebM or MOV"
          compact={Boolean(file)}
          hideDropZone={Boolean(file)}
        />

        {file && src ? (
          <PreviewCard
            src={src}
            meta={meta}
            playerRef={playerRef}
            onLoadedMetadata={onLoadedMetadata}
            onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
            label="Pick a frame"
          >
            <Timeline
              duration={meta?.duration ?? 0}
              start={0}
              end={meta?.duration ?? 0}
              current={current}
              thumbs={thumbs}
              mode="scrub"
              disabled={!meta}
              onRange={() => undefined}
              onSeek={seek}
            />
            <p className="text-[10px] leading-relaxed text-muted">
              Drag the strip to scan the video. The coral line is your frame
              position — capture it at full resolution.
            </p>
          </PreviewCard>
        ) : (
          <EmptyStage label="Load a video to scrub for a still frame." />
        )}
      </div>

      <div className="space-y-3">
        <div className="rounded-2xl border border-ink/10 bg-card p-4">
          <p className="mono-label text-muted">Frame position</p>
          {meta ? (
            <>
              <div className="mt-3 flex items-end gap-1.5">
                <span className="serif text-4xl leading-none tracking-[-0.03em]">
                  {current.toFixed(1)}
                </span>
                <span className="pb-1 font-mono text-[10px] text-muted">sec</span>
              </div>
              <p className="mt-1.5 font-mono text-[10px] text-muted">
                {formatTime(current)} of {formatTime(meta.duration)} ·{" "}
                {meta.width} × {meta.height}
              </p>

              <div className="mt-4">
                <RunButton onClick={() => void run()} loading={loading} disabled={!file}>
                  <ImageIcon className="h-4 w-4" />
                  {tool.op === "thumbnail" ? "Save thumbnail" : "Capture frame"}
                </RunButton>
              </div>
              <StatusLine
                loading={loading}
                error={error}
                success={result ? "Frame captured at full resolution." : undefined}
              />
            </>
          ) : (
            <div className="mt-4 flex min-h-[150px] flex-col items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper/40 p-4 text-center">
              <ImageIcon className="h-5 w-5 text-muted/60" />
              <p className="mt-2 text-[11px] text-muted">
                Load a video to scrub for a frame.
              </p>
            </div>
          )}
        </div>

        {result && <ResultCard result={result} />}
      </div>
    </div>
  );
}

export function VideoResizeTool({ tool }: { tool: Tool }) {
  const { file, setFile, src, meta, setMeta } = useVideoSource();
  const [preset, setPreset] = useState("original");
  const [result, setResult] = useState<VideoOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const playerRef = useRef<HTMLVideoElement>(null);

  const target = useMemo(() => {
    if (!meta) return { width: 0, height: 0 };
    const even = (value: number) => Math.max(2, Math.round(value / 2) * 2);
    if (preset === "original")
      return { width: even(meta.width), height: even(meta.height) };
    if (preset === "half")
      return {
        width: even(meta.width / 2),
        height: even(meta.height / 2),
      };
    const shortEdge = Number(preset);
    const ratio = meta.width / meta.height;
    return meta.width >= meta.height
      ? { width: even(shortEdge * ratio), height: even(shortEdge) }
      : { width: even(shortEdge), height: even(shortEdge / ratio) };
  }, [meta, preset]);

  function onLoadedMetadata(event: React.SyntheticEvent<HTMLVideoElement>) {
    const video = event.currentTarget;
    setMeta({
      duration: video.duration || 0,
      width: video.videoWidth,
      height: video.videoHeight,
    });
    setPreset("original");
  }

  async function run() {
    if (!file || !meta) return;
    setError("");
    setLoading(true);
    try {
      const output = await processVideo("resize", [file], {
        width: target.width,
        height: target.height,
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
        <FileDrop
          files={file ? [file] : []}
          onFiles={(next) => {
            setFile(next[0] ?? null);
            setResult(null);
            setError("");
            setPreset("original");
          }}
          accept="video/*"
          label="Drop a video to resize"
          hint="MP4, WebM or MOV"
          compact={Boolean(file)}
          hideDropZone={Boolean(file)}
        />

        {file && src ? (
          <PreviewCard
            src={src}
            meta={meta}
            playerRef={playerRef}
            onLoadedMetadata={onLoadedMetadata}
            onTimeUpdate={() => undefined}
            label="Resize preview"
          />
        ) : (
          <EmptyStage label="Load a video to see available sizes." />
        )}
      </div>

      <div className="space-y-3">
        <div className="rounded-2xl border border-ink/10 bg-card p-4">
          <p className="mono-label text-muted">Output resolution</p>
          {meta ? (
            <>
              <div className="mt-3 flex items-end gap-1.5">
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

              <div className="mt-4 flex flex-wrap gap-1.5">
                <Chip active={preset === "original"} onClick={() => setPreset("original")}>
                  Original
                </Chip>
                {["1080", "720", "480", "360"].map((value) => (
                  <Chip
                    key={value}
                    active={preset === value}
                    onClick={() => setPreset(value)}
                  >
                    {value}p
                  </Chip>
                ))}
                <Chip active={preset === "half"} onClick={() => setPreset("half")}>
                  50%
                </Chip>
              </div>

              <div className="mt-4">
                <RunButton
                  onClick={() => void run()}
                  loading={loading}
                  disabled={!file}
                >
                  <Gauge className="h-4 w-4" /> Resize video
                </RunButton>
              </div>
              <StatusLine
                loading={loading}
                error={error}
                success={result ? "Resized video is ready." : undefined}
              />
              <p className="mt-2 text-[10px] leading-relaxed text-muted">
                Resizing re-records the video in real time and keeps the source
                aspect ratio. The export stays WebM.
              </p>
            </>
          ) : (
            <div className="mt-4 flex min-h-[150px] flex-col items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper/40 p-4 text-center">
              <Film className="h-5 w-5 text-muted/60" />
              <p className="mt-2 text-[11px] text-muted">
                Load a video to see resolution presets.
              </p>
            </div>
          )}
        </div>

        {result && <ResultCard result={result} />}
      </div>
    </div>
  );
}
