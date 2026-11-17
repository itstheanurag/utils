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
  onLoadedMetadata,
  onTimeUpdate,
}: {
  src: string;
  videoRef: RefObject<HTMLVideoElement | null>;
  composition: Composition;
  background?: File;
  music?: File;
  onLoadedMetadata: (e: SyntheticEvent<HTMLVideoElement>) => void;
  onTimeUpdate: (e: SyntheticEvent<HTMLVideoElement>) => void;
}) {
  const container = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false),
    [time, setTime] = useState(0),
    [duration, setDuration] = useState(0),
    [volume, setVolume] = useState(1),
    [muted, setMuted] = useState(false),
    [assets, setAssets] = useState<CompositionAssets>({}),
    [audioUrl, setAudioUrl] = useState("");
  const [error, setError] = useState("");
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
    let frame = 0;
    const draw = () => {
      const v = videoRef.current,
        c = canvas.current;
      if (v && v.readyState >= 2 && c) {
        const visible = cropRect(v.videoWidth, v.videoHeight, composition);
        const size = compositionSize(
          visible.width,
          visible.height,
          composition.ratio,
        );
        if (c.width !== size[0] || c.height !== size[1])
          [c.width, c.height] = size;
        const ctx = c.getContext("2d");
        if (ctx) drawComposition(ctx, v, composition, v.currentTime, assets);
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [composition, assets, videoRef]);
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
          videoRef.current.currentTime = Math.min(duration, time + 5);
        if (e.key === "ArrowLeft" && videoRef.current)
          videoRef.current.currentTime = Math.max(0, time - 5);
      }}
      className="flex min-h-[280px] flex-1 basis-0 flex-col overflow-hidden bg-ink text-paper focus-visible:outline-2 focus-visible:outline-brand"
    >
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden"
        onDoubleClick={() => void toggle()}
      >
        <video
          ref={videoRef}
          src={src}
          playsInline
          preload="auto"
          className="pointer-events-none absolute size-px opacity-0"
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration);
            onLoadedMetadata(e);
          }}
          onTimeUpdate={(e) => {
            setTime(e.currentTarget.currentTime);
            onTimeUpdate(e);
          }}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
        />
        <canvas
          ref={canvas}
          aria-label="Edited video preview"
          className="absolute inset-0 h-full w-full object-contain"
        />
      </div>
      {audioUrl && <audio ref={audio} src={audioUrl} preload="auto" />}
      <div className="shrink-0 border-t border-line bg-paper px-4 pb-3 text-ink sm:px-5">
        <div className="flex items-center py-3">
          <input
            aria-label="Video playhead"
            type="range"
            min={0}
            max={duration || 1}
            step="0.01"
            value={Math.min(time, duration)}
            onChange={(e) => {
              const t = Number(e.target.value);
              if (videoRef.current) videoRef.current.currentTime = t;
              setTime(t);
            }}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-brand [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-card [&::-webkit-slider-thumb]:bg-brand [&::-webkit-slider-thumb]:shadow-sm"
            style={{
              background: `linear-gradient(to right,var(--color-brand) ${duration ? (time / duration) * 100 : 0}%,var(--color-line) ${duration ? (time / duration) * 100 : 0}%)`,
            }}
          />
        </div>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <span className="whitespace-nowrap font-mono text-[10px] tabular-nums text-muted">
            <span className="text-ink">{formatTime(time)}</span>
            <span className="mx-1 text-line">/</span>
            {formatTime(duration)}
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
