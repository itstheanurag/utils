"use client";

import {
  useEffect,
  useRef,
  useState,
  type RefObject,
  type SyntheticEvent,
} from "react";
import {
  Maximize,
  Pause,
  Play,
  Volume2,
  VolumeX,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import {
  compositionSize,
  cropRect,
  drawComposition,
  loadCompositionBackground,
  type Composition,
  type CompositionAssets,
} from "@/lib/ops/video/composition";
import { formatTime } from "./video-timeline";

export function VideoPlayer({
  src,
  videoRef,
  composition,
  background,
  music,
  resolvedDuration,
  cropMode,
  onCropChange,
  onLoadedMetadata,
  onTimeUpdate,
}: {
  src: string;
  videoRef: RefObject<HTMLVideoElement | null>;
  composition: Composition;
  background?: File;
  music?: File;
  resolvedDuration?: number;
  cropMode?: boolean;
  onCropChange?: (
    patch: Pick<Composition, "cropX" | "cropY" | "cropWidth" | "cropHeight">,
  ) => void;
  onLoadedMetadata: (e: SyntheticEvent<HTMLVideoElement>) => void;
  onTimeUpdate: (e: SyntheticEvent<HTMLVideoElement>) => void;
}) {
  const container = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    audio = useRef<HTMLAudioElement>(null),
    cropOverlay = useRef<HTMLDivElement>(null),
    compositionRef = useRef(composition),
    cropModeRef = useRef(cropMode),
    assetsRef = useRef<CompositionAssets>({}),
    dragRef = useRef<{
      mode: "move" | "draw" | "nw" | "ne" | "sw" | "se" | "n" | "s" | "e" | "w";
      startX: number;
      startY: number;
      origin: { x: number; y: number; w: number; h: number };
    } | null>(null);
  const [draftCrop, setDraftCrop] = useState<{
    cropX: number;
    cropY: number;
    cropWidth: number;
    cropHeight: number;
  } | null>(null);
  const draftCropRef = useRef(draftCrop);
  compositionRef.current = composition;
  cropModeRef.current = cropMode;
  draftCropRef.current = draftCrop;
  const [playing, setPlaying] = useState(false),
    [time, setTime] = useState(0),
    [duration, setDuration] = useState(0),
    [volume, setVolume] = useState(1),
    [muted, setMuted] = useState(false),
    [assets, setAssets] = useState<CompositionAssets>({}),
    [audioUrl, setAudioUrl] = useState("");
  const [error, setError] = useState("");
  assetsRef.current = assets;
  const effectiveDuration =
    resolvedDuration &&
    Number.isFinite(resolvedDuration) &&
    resolvedDuration > 0
      ? resolvedDuration
      : Number.isFinite(duration) && duration > 0
        ? duration
        : 0;
  useEffect(() => {
    if (!music) {
      setAudioUrl("");
      return;
    }
    const url = URL.createObjectURL(music);
    setAudioUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [music]);
  useEffect(() => {
    let cancelled = false;
    let loaded: CompositionAssets = {};
    setAssets({});
    void loadCompositionBackground(background)
      .then((a) => {
        loaded = a;
        if (!cancelled) setAssets(a);
        else if (a.background instanceof HTMLVideoElement) a.background.pause();
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
      if (loaded.background instanceof HTMLVideoElement)
        loaded.background.pause();
    };
  }, [background]);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = (volume * composition.sourceVolume) / 100;
    v.muted = muted;
  }, [volume, muted, composition.sourceVolume, videoRef]);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = Math.max(0.25, Math.min(4, composition.speed || 1));
  }, [composition.speed, videoRef]);
  useEffect(() => {
    let frame = 0;
    const draw = () => {
      const v = videoRef.current,
        c = canvas.current;
      if (v && v.readyState >= 2 && c) {
        const currentComp = compositionRef.current;
        const previewComp = cropModeRef.current
          ? {
              ...currentComp,
              cropX: 0,
              cropY: 0,
              cropWidth: 100,
              cropHeight: 100,
              padding: 0,
              frame: "none",
              ratio: "original",
            }
          : currentComp;
        const visible = cropRect(v.videoWidth, v.videoHeight, previewComp);
        const size = compositionSize(
          visible.width,
          visible.height,
          previewComp.ratio,
          previewComp.outputSize,
        );
        if (c.width !== size[0] || c.height !== size[1])
          [c.width, c.height] = size;
        const ctx = c.getContext("2d");
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          drawComposition(
            ctx,
            v,
            previewComp,
            v.currentTime,
            assetsRef.current,
          );
        }
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [videoRef]);
  useEffect(() => {
    const bg = assets.background;
    if (bg instanceof HTMLVideoElement) {
      if (playing) void bg.play().catch(() => undefined);
      else bg.pause();
    }
  }, [playing, assets]);
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    a.volume = muted ? 0 : (volume * composition.musicVolume) / 100;
    const target = time - composition.musicStart;
    if (target < 0 || !playing) {
      a.pause();
    } else if (a.readyState >= 1 && target < a.duration) {
      if (Math.abs(a.currentTime - target) > 0.3) a.currentTime = target;
      void a.play().catch(() => undefined);
    }
  }, [
    time,
    playing,
    volume,
    muted,
    composition.musicVolume,
    composition.musicStart,
    audioUrl,
  ]);
  const cropPoint = (event: React.PointerEvent<HTMLElement>) => {
    const rect = cropOverlay.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return { x: 0, y: 0 };
    return {
      x: Math.max(
        0,
        Math.min(100, ((event.clientX - rect.left) / rect.width) * 100),
      ),
      y: Math.max(
        0,
        Math.min(100, ((event.clientY - rect.top) / rect.height) * 100),
      ),
    };
  };

  const onCropDown = (
    event: React.PointerEvent<HTMLElement>,
    mode: "move" | "draw" | "nw" | "ne" | "sw" | "se" | "n" | "s" | "e" | "w",
  ) => {
    if (!cropMode || !onCropChange) return;
    event.preventDefault();
    event.stopPropagation();
    cropOverlay.current?.setPointerCapture(event.pointerId);
    const pt = cropPoint(event);
    dragRef.current = {
      mode,
      startX: pt.x,
      startY: pt.y,
      origin: {
        x: composition.cropX,
        y: composition.cropY,
        w: composition.cropWidth,
        h: composition.cropHeight,
      },
    };
  };

  const onCropMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const pt = cropPoint(event);
    const dx = pt.x - drag.startX;
    const dy = pt.y - drag.startY;
    const o = drag.origin;
    const min = 5;

    if (drag.mode === "move") {
      setDraftCrop({
        cropX: Math.max(0, Math.min(100 - o.w, o.x + dx)),
        cropY: Math.max(0, Math.min(100 - o.h, o.y + dy)),
        cropWidth: o.w,
        cropHeight: o.h,
      });
      return;
    }

    if (drag.mode === "draw") {
      const left = Math.min(drag.startX, pt.x);
      const top = Math.min(drag.startY, pt.y);
      const w = Math.max(min, Math.abs(pt.x - drag.startX));
      const h = Math.max(min, Math.abs(pt.y - drag.startY));
      const clampedLeft = Math.min(left, 100 - min);
      const clampedTop = Math.min(top, 100 - min);
      setDraftCrop({
        cropX: clampedLeft,
        cropY: clampedTop,
        cropWidth: Math.min(w, 100 - clampedLeft),
        cropHeight: Math.min(h, 100 - clampedTop),
      });
      return;
    }

    let left = o.x;
    let top = o.y;
    let right = o.x + o.w;
    let bottom = o.y + o.h;
    if (drag.mode.includes("w"))
      left = Math.max(0, Math.min(right - min, o.x + dx));
    if (drag.mode.includes("e"))
      right = Math.min(100, Math.max(left + min, o.x + o.w + dx));
    if (drag.mode.includes("n"))
      top = Math.max(0, Math.min(bottom - min, o.y + dy));
    if (drag.mode.includes("s"))
      bottom = Math.min(100, Math.max(top + min, o.y + o.h + dy));
    setDraftCrop({
      cropX: left,
      cropY: top,
      cropWidth: right - left,
      cropHeight: bottom - top,
    });
  };

  const onCropUp = () => {
    dragRef.current = null;
    const latest = draftCropRef.current;
    if (latest && onCropChange) {
      onCropChange({
        cropX: Math.round(latest.cropX),
        cropY: Math.round(latest.cropY),
        cropWidth: Math.round(latest.cropWidth),
        cropHeight: Math.round(latest.cropHeight),
      });
    }
    setDraftCrop(null);
  };

  const activeCrop = draftCrop ?? {
    cropX: composition.cropX,
    cropY: composition.cropY,
    cropWidth: composition.cropWidth,
    cropHeight: composition.cropHeight,
  };

  async function toggle() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      if (v.ended) v.currentTime = 0;
      try {
        await v.play();
      } catch {
        setError("Playback failed. Try another video format.");
      }
    } else v.pause();
  }
  return (
    <div
      ref={container}
      tabIndex={0}
      role="group"
      aria-label="Video player"
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.code === "Space") {
          e.preventDefault();
          void toggle();
        }
        if (e.key === "ArrowRight" && videoRef.current)
          videoRef.current.currentTime = Math.min(effectiveDuration, time + 5);
        if (e.key === "ArrowLeft" && videoRef.current)
          videoRef.current.currentTime = Math.max(0, time - 5);
      }}
      className="flex flex-col overflow-hidden bg-paper-2/40 text-ink lg:min-h-[520px] lg:flex-1 lg:basis-0"
    >
      <div
        className="relative flex aspect-video w-full items-center justify-center overflow-hidden p-1.5 lg:aspect-auto lg:min-h-0 lg:flex-1 lg:p-2"
        onDoubleClick={() => void toggle()}
      >
        <video
          ref={videoRef}
          src={src}
          playsInline
          preload="auto"
          className="pointer-events-none absolute size-px opacity-0"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setDuration(d);
            onLoadedMetadata(e);
          }}
          onDurationChange={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setDuration(d);
          }}
          onTimeUpdate={(e) => {
            setTime(e.currentTarget.currentTime);
            onTimeUpdate(e);
          }}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
        />
        <div className="relative flex max-h-full max-w-full items-center justify-center">
          <canvas
            ref={canvas}
            aria-label="Edited video preview"
            className="block max-h-full max-w-full rounded-lg object-contain"
          />
          {cropMode && (
            <div
              ref={cropOverlay}
              onPointerDown={(e) => onCropDown(e, "draw")}
              onPointerMove={onCropMove}
              onPointerUp={onCropUp}
              onPointerCancel={onCropUp}
              className="absolute inset-0 z-20 cursor-crosshair touch-none select-none overflow-hidden rounded-lg"
            >
              <div
                style={{
                  left: `${activeCrop.cropX}%`,
                  top: `${activeCrop.cropY}%`,
                  width: `${activeCrop.cropWidth}%`,
                  height: `${activeCrop.cropHeight}%`,
                }}
                onPointerDown={(e) => onCropDown(e, "move")}
                className="absolute cursor-move border-2 border-lime shadow-[0_0_0_9999px_rgba(16,14,12,0.58)]"
              >
                <span className="pointer-events-none absolute -top-6 left-0 rounded bg-lime px-1.5 py-0.5 font-mono text-[9px] font-bold text-ink">
                  {Math.round(activeCrop.cropWidth)}% ×{" "}
                  {Math.round(activeCrop.cropHeight)}%
                </span>
                {(["n", "s", "e", "w"] as const).map((edge) => (
                  <span
                    key={edge}
                    onPointerDown={(e) => onCropDown(e, edge)}
                    className={
                      "absolute z-10 rounded-full bg-lime " +
                      (edge === "n"
                        ? "-top-1 left-1/2 h-2 w-6 -translate-x-1/2 cursor-ns-resize"
                        : edge === "s"
                          ? "-bottom-1 left-1/2 h-2 w-6 -translate-x-1/2 cursor-ns-resize"
                          : edge === "w"
                            ? "-left-1 top-1/2 h-6 w-2 -translate-y-1/2 cursor-ew-resize"
                            : "-right-1 top-1/2 h-6 w-2 -translate-y-1/2 cursor-ew-resize")
                    }
                  />
                ))}
                {(["nw", "ne", "sw", "se"] as const).map((corner) => (
                  <span
                    key={corner}
                    onPointerDown={(e) => onCropDown(e, corner)}
                    className={
                      "absolute z-10 h-3.5 w-3.5 rounded-sm border border-ink bg-lime " +
                      (corner === "nw"
                        ? "-left-1.5 -top-1.5 cursor-nwse-resize"
                        : corner === "ne"
                          ? "-right-1.5 -top-1.5 cursor-nesw-resize"
                          : corner === "sw"
                            ? "-bottom-1.5 -left-1.5 cursor-nesw-resize"
                            : "-bottom-1.5 -right-1.5 cursor-nwse-resize")
                    }
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      {audioUrl && <audio ref={audio} src={audioUrl} preload="auto" />}
      <div className="shrink-0 border-t border-line bg-paper px-4 pb-3 text-ink sm:px-5">
        <div className="flex items-center py-3">
          <input
            aria-label="Video playhead"
            type="range"
            min={0}
            max={effectiveDuration || 1}
            step="0.01"
            value={Math.min(time, effectiveDuration || time)}
            onChange={(e) => {
              const t = Number(e.target.value);
              if (videoRef.current) videoRef.current.currentTime = t;
              setTime(t);
            }}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-brand [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-card [&::-webkit-slider-thumb]:bg-brand [&::-webkit-slider-thumb]:shadow-sm"
            style={{
              background: `linear-gradient(to right,var(--color-brand) ${effectiveDuration ? (time / effectiveDuration) * 100 : 0}%,var(--color-line) ${effectiveDuration ? (time / effectiveDuration) * 100 : 0}%)`,
            }}
          />
        </div>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <span className="whitespace-nowrap font-mono text-[10px] tabular-nums text-muted">
            <span className="text-ink">{formatTime(time)}</span>
            <span className="mx-1 text-line">/</span>
            {formatTime(effectiveDuration)}
          </span>
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              aria-label="Back five seconds"
              title="Back 5 seconds"
              onClick={() => {
                if (videoRef.current)
                  videoRef.current.currentTime = Math.max(0, time - 5);
              }}
              className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-paper-2 hover:text-ink"
            >
              <RotateCcw size={16} />
            </button>
            <button
              type="button"
              onClick={() => void toggle()}
              aria-label={playing ? "Pause video" : "Play video"}
              className="depth-ink flex size-10 items-center justify-center rounded-full bg-ink text-paper transition hover:bg-ink-soft"
            >
              {playing ? (
                <Pause size={17} />
              ) : (
                <Play size={17} className="ml-0.5" />
              )}
            </button>
            <button
              type="button"
              aria-label="Forward five seconds"
              title="Forward 5 seconds"
              onClick={() => {
                if (videoRef.current)
                  videoRef.current.currentTime = Math.min(duration, time + 5);
              }}
              className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-paper-2 hover:text-ink"
            >
              <RotateCw size={16} />
            </button>
          </div>
          <div className="flex items-center justify-end gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setMuted(!muted)}
              aria-label={muted ? "Unmute preview" : "Mute preview"}
              className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-paper-2 hover:text-ink"
            >
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <input
              aria-label="Preview volume"
              type="range"
              min={0}
              max={1}
              step="0.01"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="hidden h-1 w-14 accent-brand 2xl:block"
            />
            <select
              aria-label="Preview playback speed"
              defaultValue="1"
              onChange={(e) => {
                if (videoRef.current)
                  videoRef.current.playbackRate = Number(e.target.value);
              }}
              className="hidden cursor-pointer rounded-md border border-line bg-card px-1 py-1.5 font-mono text-[10px] text-muted xl:block"
            >
              <option value="0.5">0.5×</option>
              <option value="1">1×</option>
              <option value="1.5">1.5×</option>
              <option value="2">2×</option>
            </select>
            <button
              type="button"
              aria-label="Fullscreen preview"
              title="Fullscreen"
              onClick={() => {
                void (
                  document.fullscreenElement
                    ? document.exitFullscreen()
                    : container.current?.requestFullscreen()
                )?.catch(() =>
                  setError("Fullscreen is unavailable in this browser."),
                );
              }}
              className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-paper-2 hover:text-ink"
            >
              <Maximize size={16} />
            </button>
          </div>
        </div>
      </div>
      {error && (
        <p role="alert" className="px-3 pb-2 text-xs text-lime">
          {error}
        </p>
      )}
    </div>
  );
}
