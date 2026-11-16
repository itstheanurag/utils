"use client";

import { useEffect, useRef, useState } from "react";
import { Crop, MousePointer2 } from "lucide-react";
import { clamp, cn } from "@/lib/utils";

export type Rect = { x: number; y: number; w: number; h: number };
type Handle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

const MIN = 24;
const MAX_STAGE_HEIGHT = 430;

export const CROP_RATIOS: Array<{ label: string; ratio: number | null }> = [
  { label: "Free", ratio: null },
  { label: "Original", ratio: 0 },
  { label: "1:1", ratio: 1 },
  { label: "4:3", ratio: 4 / 3 },
  { label: "3:2", ratio: 3 / 2 },
  { label: "16:9", ratio: 16 / 9 },
  { label: "21:9", ratio: 21 / 9 },
  { label: "9:16", ratio: 9 / 16 },
  { label: "3:4", ratio: 3 / 4 },
  { label: "2:3", ratio: 2 / 3 },
  { label: "4:5", ratio: 4 / 5 },
  { label: "5:4", ratio: 5 / 4 },
];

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

function clampRect(rect: Rect, width: number, height: number): Rect {
  const w = clamp(rect.w, MIN, width);
  const h = clamp(rect.h, MIN, height);
  return {
    x: clamp(rect.x, 0, width - w),
    y: clamp(rect.y, 0, height - h),
    w,
    h,
  };
}

function freeResize(
  start: Rect,
  handle: Handle,
  dx: number,
  dy: number,
  width: number,
  height: number,
): Rect {
  let left = start.x;
  let top = start.y;
  let right = start.x + start.w;
  let bottom = start.y + start.h;
  if (handle.includes("w")) left = clamp(start.x + dx, 0, right - MIN);
  if (handle.includes("e"))
    right = clamp(start.x + start.w + dx, left + MIN, width);
  if (handle.includes("n")) top = clamp(start.y + dy, 0, bottom - MIN);
  if (handle.includes("s"))
    bottom = clamp(start.y + start.h + dy, top + MIN, height);
  return { x: left, y: top, w: right - left, h: bottom - top };
}

function aspectResize(
  start: Rect,
  handle: Handle,
  px: number,
  py: number,
  width: number,
  height: number,
  ratio: number,
): Rect {
  const west = handle.includes("w");
  const north = handle.includes("n");
  const ax = west ? start.x + start.w : start.x;
  const ay = north ? start.y + start.h : start.y;
  const maxW = west ? ax : width - ax;
  const maxH = north ? ay : height - ay;

  if (handle === "e" || handle === "w") {
    const cy = start.y + start.h / 2;
    let w = clamp(west ? ax - px : px - ax, MIN, Math.max(MIN, maxW));
    let h = w / ratio;
    const availableH = Math.max(MIN, 2 * Math.min(cy, height - cy));
    if (h > availableH) {
      h = availableH;
      w = h * ratio;
    }
    return {
      x: clamp(west ? ax - w : ax, 0, width - w),
      y: clamp(cy - h / 2, 0, height - h),
      w,
      h,
    };
  }

  if (handle === "n" || handle === "s") {
    const cx = start.x + start.w / 2;
    let h = clamp(north ? ay - py : py - ay, MIN, Math.max(MIN, maxH));
    let w = h * ratio;
    const availableW = Math.max(MIN, 2 * Math.min(cx, width - cx));
    if (w > availableW) {
      w = availableW;
      h = w / ratio;
    }
    return {
      x: clamp(cx - w / 2, 0, width - w),
      y: clamp(north ? ay - h : ay, 0, height - h),
      w,
      h,
    };
  }

  let w = clamp(west ? ax - px : px - ax, MIN, Math.max(MIN, maxW));
  let h = clamp(north ? ay - py : py - ay, MIN, Math.max(MIN, maxH));
  if (w / h > ratio) h = w / ratio;
  else w = h * ratio;

  if (w > maxW) {
    w = maxW;
    h = w / ratio;
  }
  if (h > maxH) {
    h = maxH;
    w = h * ratio;
  }

  return {
    x: clamp(west ? ax - w : ax, 0, width - w),
    y: clamp(north ? ay - h : ay, 0, height - h),
    w,
    h,
  };
}

function newSelection(
  anchor: { x: number; y: number },
  point: { x: number; y: number },
  width: number,
  height: number,
  ratio: number | null,
): Rect {
  let w = Math.abs(point.x - anchor.x);
  let h = Math.abs(point.y - anchor.y);
  if (ratio) {
    if (w / Math.max(h, 1) > ratio) h = w / ratio;
    else w = h * ratio;
    if (w > width) {
      w = width;
      h = w / ratio;
    }
    if (h > height) {
      h = height;
      w = h * ratio;
    }
  }
  w = clamp(w, MIN, width);
  h = clamp(h, MIN, height);
  const x = point.x < anchor.x ? anchor.x - w : anchor.x;
  const y = point.y < anchor.y ? anchor.y - h : anchor.y;
  return clampRect({ x, y, w, h }, width, height);
}

export function fitRatio(
  rect: Rect,
  ratio: number,
  width: number,
  height: number,
): Rect {
  let w = rect.w;
  let h = w / ratio;
  if (h > rect.h) {
    h = rect.h;
    w = h * ratio;
  }
  if (w > width) {
    w = width;
    h = w / ratio;
  }
  if (h > height) {
    h = height;
    w = h * ratio;
  }
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  return {
    x: clamp(cx - w / 2, 0, width - w),
    y: clamp(cy - h / 2, 0, height - h),
    w,
    h,
  };
}

type Drag = {
  kind: "move" | "resize" | "new";
  handle?: Handle;
  start: Rect;
  anchor: { x: number; y: number };
  ratio: number | null;
  moved: boolean;
};

export function CropStage({
  src,
  image,
  crop,
  ratio,
  onChange,
}: {
  src: string;
  image: HTMLImageElement | null;
  crop: Rect | null;
  ratio: number | null;
  onChange: (rect: Rect) => void;
}) {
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

  const naturalW = image?.naturalWidth ?? 0;
  const naturalH = image?.naturalHeight ?? 0;
  const scale =
    stageWidth > 0 && naturalW > 0
      ? Math.min(stageWidth / naturalW, MAX_STAGE_HEIGHT / naturalH)
      : 0;
  const displayW = naturalW * scale;
  const displayH = naturalH * scale;

  function point(event: React.PointerEvent) {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || !scale) return { x: 0, y: 0 };
    return {
      x: clamp((event.clientX - rect.left) / scale, 0, naturalW),
      y: clamp((event.clientY - rect.top) / scale, 0, naturalH),
    };
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!image || !crop) return;
    const p = point(event);
    const target = event.target as HTMLElement;
    const handle = target.dataset.handle as Handle | undefined;
    const inside =
      p.x >= crop.x &&
      p.x <= crop.x + crop.w &&
      p.y >= crop.y &&
      p.y <= crop.y + crop.h;

    dragRef.current = {
      kind: handle ? "resize" : inside ? "move" : "new",
      handle,
      start: crop,
      anchor: p,
      ratio,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || !image) return;
    const p = point(event);
    if (
      Math.abs(p.x - drag.anchor.x) > 0.5 ||
      Math.abs(p.y - drag.anchor.y) > 0.5
    )
      drag.moved = true;

    if (drag.kind === "move") {
      onChange({
        x: clamp(
          drag.start.x + (p.x - drag.anchor.x),
          0,
          naturalW - drag.start.w,
        ),
        y: clamp(
          drag.start.y + (p.y - drag.anchor.y),
          0,
          naturalH - drag.start.h,
        ),
        w: drag.start.w,
        h: drag.start.h,
      });
      return;
    }

    if (drag.kind === "resize" && drag.handle) {
      onChange(
        drag.ratio
          ? aspectResize(
              drag.start,
              drag.handle,
              p.x,
              p.y,
              naturalW,
              naturalH,
              drag.ratio,
            )
          : freeResize(
              drag.start,
              drag.handle,
              p.x - drag.anchor.x,
              p.y - drag.anchor.y,
              naturalW,
              naturalH,
            ),
      );
      return;
    }

    onChange(newSelection(drag.anchor, p, naturalW, naturalH, drag.ratio));
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    if (!drag) return;
    if (drag.kind === "new" && !drag.moved) onChange(drag.start);
    else if (crop && (crop.w < MIN * 2 || crop.h < MIN * 2))
      onChange(drag.start);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!crop) return;
    const step = event.shiftKey ? 10 : 1;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    onChange({
      ...crop,
      x: clamp(crop.x + move[0], 0, naturalW - crop.w),
      y: clamp(crop.y + move[1], 0, naturalH - crop.h),
    });
  }

  return (
    <div
      ref={measureRef}
      className="checkerboard relative flex h-full min-h-[320px] items-center justify-center p-3 sm:p-5"
    >
      {!image || !crop ? (
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-ink/10 bg-card">
            <Crop className="h-5 w-5 text-muted" />
          </div>
          <p className="mt-3 text-xs text-muted">
            Load an image and drag a box over the part you want to keep.
          </p>
        </div>
      ) : (
        <div
          ref={stageRef}
          tabIndex={0}
          role="application"
          aria-label="Crop area. Drag to draw a selection, drag inside to move it, drag handles to resize. Arrow keys nudge."
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          className="relative touch-none select-none focus-visible:ring-2 focus-visible:ring-ink/30"
          style={{ width: displayW, height: displayH }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt="Image to crop"
            draggable={false}
            className="pointer-events-none block h-full w-full select-none"
          />

          <div
            data-selection
            className="absolute cursor-move border border-lime shadow-[0_0_0_9999px_rgba(20,21,15,0.58)]"
            style={{
              left: crop.x * scale,
              top: crop.y * scale,
              width: crop.w * scale,
              height: crop.h * scale,
            }}
          >
            <div className="pointer-events-none absolute inset-0">
              <span className="absolute left-1/3 top-0 h-full w-px bg-white/40" />
              <span className="absolute left-2/3 top-0 h-full w-px bg-white/40" />
              <span className="absolute left-0 top-1/3 h-px w-full bg-white/40" />
              <span className="absolute left-0 top-2/3 h-px w-full bg-white/40" />
            </div>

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

            <span className="pointer-events-none absolute -top-7 left-0 whitespace-nowrap rounded bg-ink px-1.5 py-0.5 font-mono text-[9px] text-paper">
              {Math.round(crop.w)} × {Math.round(crop.h)}
            </span>
          </div>
        </div>
      )}
      {image && crop && (
        <span className="pointer-events-none absolute bottom-2 left-3 inline-flex items-center gap-1 rounded-full bg-ink/80 px-2 py-1 font-mono text-[9px] text-paper/80">
          <MousePointer2 className="h-2.5 w-2.5" /> drag to move · handles to
          resize
        </span>
      )}
    </div>
  );
}
