"use client";

import { useEffect, useRef, useState } from "react";
import { Columns2, Pause, Play } from "lucide-react";
import { formatTime } from "./video-timeline";

export function VideoComparison({
  beforeSrc,
  afterSrc,
  start,
  end,
}: {
  beforeSrc: string;
  afterSrc: string;
  start: number;
  end: number;
}) {
  const before = useRef<HTMLVideoElement>(null);
  const after = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    setPlaying(false);
    setDuration(0);
    setCurrent(0);
    setError("");
  }, [beforeSrc, afterSrc]);

  function pause() {
    before.current?.pause();
    after.current?.pause();
    setPlaying(false);
  }
  function sync(time: number) {
    const source = before.current;
    if (!source || !duration) return;
    const ratio = Math.max(0.01, end - start) / duration;
    source.playbackRate = Math.min(4, Math.max(0.25, ratio));
    const target = start + time * ratio;
    if (Math.abs(source.currentTime - target) > 0.12)
      source.currentTime = target;
  }
  async function togglePlay() {
    if (playing) {
      pause();
      return;
    }
    const result = after.current;
    if (!result || !before.current) return;
    try {
      if (result.ended) result.currentTime = 0;
      sync(result.currentTime);
      await Promise.all([result.play(), before.current.play()]);
      setPlaying(true);
    } catch {
      pause();
      setError("Playback could not start. Try pressing Play again.");
    }
  }

  return (
    <section
      className="border border-line bg-card p-4"
      aria-label="Video result comparison"
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          if (open) pause();
          setOpen(!open);
        }}
        className="inline-flex items-center gap-2 text-xs font-medium text-ink focus-visible:outline-2 focus-visible:outline-brand"
      >
        <Columns2 className="size-4 text-brand" />
        {open ? "Hide comparison" : "Compare before / after"}
      </button>
      {open ? (
        <div className="mt-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <figure>
              <figcaption className="mb-2 text-[11px] text-muted">
                Before · selected range
              </figcaption>
              <video
                ref={before}
                src={beforeSrc}
                muted
                playsInline
                preload="metadata"
                className="max-h-64 w-full bg-ink"
                onLoadedMetadata={() => {
                  if (before.current) before.current.currentTime = start;
                }}
              />
            </figure>
            <figure>
              <figcaption className="mb-2 text-[11px] text-brand">
                After
              </figcaption>
              <video
                ref={after}
                src={afterSrc}
                muted
                playsInline
                preload="metadata"
                className="max-h-64 w-full bg-ink"
                onLoadedMetadata={(event) => {
                  const value = event.currentTarget.duration;
                  setDuration(
                    Number.isFinite(value) ? value : Math.max(0.1, end - start),
                  );
                }}
                onTimeUpdate={(event) => {
                  const time = event.currentTarget.currentTime;
                  setCurrent(time);
                  sync(time);
                }}
                onEnded={pause}
              />
            </figure>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={() => void togglePlay()}
              disabled={!duration}
              aria-label={playing ? "Pause comparison" : "Play comparison"}
              className="inline-flex items-center gap-1.5 rounded bg-ink px-3 py-2 text-[11px] text-paper disabled:opacity-40"
            >
              {playing ? (
                <Pause className="size-3" />
              ) : (
                <Play className="size-3" />
              )}
              {playing ? "Pause" : "Play both"}
            </button>
            <input
              aria-label="Compare video position"
              type="range"
              min={0}
              max={duration || 1}
              step={0.01}
              value={current}
              disabled={!duration}
              onChange={(event) => {
                const time = Number(event.target.value);
                if (after.current) after.current.currentTime = time;
                sync(time);
                setCurrent(time);
              }}
              className="min-w-0 flex-1 accent-ink"
            />
            <span className="font-mono text-[10px] text-muted">
              {formatTime(current)} / {formatTime(duration)}
            </span>
          </div>
          <p className="mt-2 text-[10px] text-muted">
            Playback is synchronized. Audio is muted during comparison.
          </p>
          {error ? (
            <p role="alert" className="mt-2 text-xs text-coral">
              {error}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
