"use client";

import { useRef } from "react";
import { clamp } from "@/lib/utils";

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00.0";
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${rest.toFixed(1).padStart(4, "0")}`;
}

export function VideoTimeline({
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
        role="group"
        aria-label={
          mode === "range"
            ? "Trim timeline. Drag the lime handles to set in and out points."
            : "Video timeline. Drag to scrub."
        }
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={
          "relative h-20 touch-none select-none overflow-hidden rounded-xl border border-ink/15 bg-ink " +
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
                className="absolute inset-y-0 h-full object-cover"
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

        {thumbs.length > 1 && (
          <div className="pointer-events-none absolute inset-0">
            {thumbs.map((_, index) =>
              index === 0 ? null : (
                <span
                  key={index}
                  className="absolute inset-y-0 w-px bg-white/20"
                  style={{ left: `${(index * 100) / thumbs.length}%` }}
                />
              ),
            )}
          </div>
        )}

        {mode === "range" && (
          <>
            <div
              className="pointer-events-none absolute inset-y-0 left-0 bg-ink/75"
              style={{ width: `${percent(start)}%` }}
            />
            <div
              className="pointer-events-none absolute inset-y-0 right-0 bg-ink/75"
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
                className="absolute left-0 top-0 flex h-full w-3.5 cursor-ew-resize items-center justify-center rounded-sm bg-lime shadow-[0_0_0_1px_rgba(28,24,19,0.15)]"
              >
                <span className="pointer-events-none flex flex-col gap-0.5">
                  <span className="h-4 w-0.5 rounded bg-ink/60" />
                </span>
              </span>
              <span
                data-handle="end"
                className="absolute right-0 top-0 flex h-full w-3.5 cursor-ew-resize items-center justify-center rounded-sm bg-lime shadow-[0_0_0_1px_rgba(28,24,19,0.15)]"
              >
                <span className="pointer-events-none flex flex-col gap-0.5">
                  <span className="h-4 w-0.5 rounded bg-ink/60" />
                </span>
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
