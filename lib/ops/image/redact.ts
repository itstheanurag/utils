import { canvasToBlob, clamp, formatBytes, loadImage } from "../../utils";
import { baseName, formatFromOption } from "./canvas";
import type { ImageOutput } from "./types";

export type RedactionStyle = "solid" | "blur" | "pixelate" | "emoji";
export type RedactionShape = "rect" | "ellipse" | "brush";

export type Point = {
  x: number;
  y: number;
};

export type RedactionRegion =
  | {
      id: string;
      shape: "rect" | "ellipse";
      style: RedactionStyle;
      color: string;
      strength: number;
      emoji?: string;
      x: number;
      y: number;
      width: number;
      height: number;
    }
  | {
      id: string;
      shape: "brush";
      style: RedactionStyle;
      color: string;
      strength: number;
      emoji?: string;
      points: Point[];
      brushSize: number;
    };

export function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

export function normaliseRect(
  start: Point,
  end: Point,
): { x: number; y: number; width: number; height: number } {
  const x1 = clamp01(start.x);
  const y1 = clamp01(start.y);
  const x2 = clamp01(end.x);
  const y2 = clamp01(end.y);
  return {
    x: Math.min(x1, x2),
    y: Math.min(y1, y2),
    width: Math.abs(x2 - x1),
    height: Math.abs(y2 - y1),
  };
}

export function isValidRegion(region: RedactionRegion): boolean {
  if (region.shape === "brush") {
    return region.points.length >= 1;
  }
  return region.width >= 0.004 && region.height >= 0.004;
}

export function computeEffectMetrics(
  strength: number,
  canvasWidth: number,
  canvasHeight: number,
): { blurPx: number; blockSize: number } {
  const factor = clamp(strength, 1, 100) / 100;
  const reference = Math.max(canvasWidth, canvasHeight, 1);
  const blurPx = Math.max(4, Math.round(reference * (0.008 + factor * 0.032)));
  const blockSize = Math.max(
    4,
    Math.round(reference * (0.006 + factor * 0.034)),
  );
  return { blurPx, blockSize };
}

export function hitTestRegion(region: RedactionRegion, point: Point): boolean {
  if (region.shape === "rect") {
    return (
      point.x >= region.x &&
      point.x <= region.x + region.width &&
      point.y >= region.y &&
      point.y <= region.y + region.height
    );
  }
  if (region.shape === "ellipse") {
    const rx = region.width / 2;
    const ry = region.height / 2;
    if (rx <= 0 || ry <= 0) return false;
    const cx = region.x + rx;
    const cy = region.y + ry;
    const dx = (point.x - cx) / rx;
    const dy = (point.y - cy) / ry;
    return dx * dx + dy * dy <= 1;
  }
  if (region.shape !== "brush") return false;
  const radius = Math.max(region.brushSize / 2, 0.01);
  const r2 = radius * radius;
  return region.points.some((p) => {
    const dx = point.x - p.x;
    const dy = point.y - p.y;
    return dx * dx + dy * dy <= r2;
  });
}

function getRegionBoundsPx(
  region: RedactionRegion,
  width: number,
  height: number,
): { x: number; y: number; w: number; h: number } {
  if (region.shape === "brush") {
    const minDim = Math.min(width, height);
    const pad = Math.max(2, (region.brushSize * minDim) / 2 + 4);
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const p of region.points) {
      const px = p.x * width;
      const py = p.y * height;
      if (px < minX) minX = px;
      if (py < minY) minY = py;
      if (px > maxX) maxX = px;
      if (py > maxY) maxY = py;
    }
    const x = Math.max(0, Math.floor(minX - pad));
    const y = Math.max(0, Math.floor(minY - pad));
    const right = Math.min(width, Math.ceil(maxX + pad));
    const bottom = Math.min(height, Math.ceil(maxY + pad));
    return { x, y, w: Math.max(1, right - x), h: Math.max(1, bottom - y) };
  }
  const x = Math.max(0, Math.floor(region.x * width));
  const y = Math.max(0, Math.floor(region.y * height));
  const right = Math.min(width, Math.ceil((region.x + region.width) * width));
  const bottom = Math.min(
    height,
    Math.ceil((region.y + region.height) * height),
  );
  return { x, y, w: Math.max(1, right - x), h: Math.max(1, bottom - y) };
}

function traceShapePath(
  ctx: CanvasRenderingContext2D,
  region: Extract<RedactionRegion, { shape: "rect" | "ellipse" }>,
  width: number,
  height: number,
) {
  const x = region.x * width;
  const y = region.y * height;
  const w = region.width * width;
  const h = region.height * height;
  ctx.beginPath();
  if (region.shape === "rect") {
    ctx.rect(x, y, w, h);
  } else {
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  }
}

function strokeBrushPath(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  brushSize: number,
  width: number,
  height: number,
  offsetX = 0,
  offsetY = 0,
) {
  if (!points.length) return;
  const strokeWidth = Math.max(2, brushSize * Math.min(width, height));
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = strokeWidth;

  if (points.length === 1) {
    ctx.beginPath();
    ctx.arc(
      points[0].x * width - offsetX,
      points[0].y * height - offsetY,
      strokeWidth / 2,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(points[0].x * width - offsetX, points[0].y * height - offsetY);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x * width - offsetX, points[i].y * height - offsetY);
  }
  ctx.stroke();
}

function createEffectCanvas(
  source: HTMLImageElement | HTMLCanvasElement,
  bounds: { x: number; y: number; w: number; h: number },
  style: "blur" | "pixelate",
  strength: number,
  fullWidth: number,
  fullHeight: number,
): HTMLCanvasElement {
  const effectCanvas = document.createElement("canvas");
  effectCanvas.width = bounds.w;
  effectCanvas.height = bounds.h;
  const ectx = effectCanvas.getContext("2d");
  if (!ectx) return effectCanvas;

  const { blurPx, blockSize } = computeEffectMetrics(
    strength,
    fullWidth,
    fullHeight,
  );

  if (style === "pixelate") {
    const smallW = Math.max(1, Math.ceil(bounds.w / blockSize));
    const smallH = Math.max(1, Math.ceil(bounds.h / blockSize));
    const tiny = document.createElement("canvas");
    tiny.width = smallW;
    tiny.height = smallH;
    const tctx = tiny.getContext("2d");
    if (tctx) {
      tctx.imageSmoothingEnabled = true;
      tctx.drawImage(
        source,
        bounds.x,
        bounds.y,
        bounds.w,
        bounds.h,
        0,
        0,
        smallW,
        smallH,
      );
      ectx.imageSmoothingEnabled = false;
      ectx.drawImage(tiny, 0, 0, smallW, smallH, 0, 0, bounds.w, bounds.h);
    }
    return effectCanvas;
  }

  // Blur: expand source crop slightly to avoid dark edge artifacts, then crop back.
  const pad = Math.min(blurPx * 2, Math.max(fullWidth, fullHeight));
  const sx = Math.max(0, bounds.x - pad);
  const sy = Math.max(0, bounds.y - pad);
  const sr = Math.min(fullWidth, bounds.x + bounds.w + pad);
  const sb = Math.min(fullHeight, bounds.y + bounds.h + pad);
  const sw = Math.max(1, sr - sx);
  const sh = Math.max(1, sb - sy);

  const padded = document.createElement("canvas");
  padded.width = sw;
  padded.height = sh;
  const pctx = padded.getContext("2d");
  if (pctx) {
    if (typeof pctx.filter === "string") {
      pctx.filter = `blur(${blurPx}px)`;
      pctx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);
      pctx.filter = "none";
    } else {
      // Fallback smooth downscale-upscale blur if CanvasRenderingContext2D.filter is unavailable.
      const fallbackCtx = pctx as CanvasRenderingContext2D;
      const scale = Math.max(2, Math.round(blurPx / 2));
      const dw = Math.max(1, Math.ceil(sw / scale));
      const dh = Math.max(1, Math.ceil(sh / scale));
      const small = document.createElement("canvas");
      small.width = dw;
      small.height = dh;
      const sctx = small.getContext("2d");
      if (sctx) {
        sctx.imageSmoothingEnabled = true;
        sctx.drawImage(source, sx, sy, sw, sh, 0, 0, dw, dh);
        fallbackCtx.imageSmoothingEnabled = true;
        fallbackCtx.drawImage(small, 0, 0, dw, dh, 0, 0, sw, sh);
      }
    }
    ectx.drawImage(
      padded,
      bounds.x - sx,
      bounds.y - sy,
      bounds.w,
      bounds.h,
      0,
      0,
      bounds.w,
      bounds.h,
    );
  }
  return effectCanvas;
}

export function applyRedactionsToCanvas(
  source: HTMLImageElement | HTMLCanvasElement,
  target: HTMLCanvasElement,
  regions: RedactionRegion[],
): void {
  const ctx = target.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable.");

  const width = target.width;
  const height = target.height;
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);

  for (const region of regions) {
    if (!isValidRegion(region)) continue;

    if (region.style === "emoji") {
      if (region.shape === "brush") continue;
      ctx.save();
      const x = region.x * width;
      const y = region.y * height;
      const w = region.width * width;
      const h = region.height * height;
      const size = Math.max(12, Math.min(w, h) * 0.92);
      ctx.font = `${size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(region.emoji || "😎", x + w / 2, y + h / 2);
      ctx.restore();
      continue;
    }

    if (region.style === "solid") {
      ctx.save();
      ctx.fillStyle = region.color || "#000000";
      ctx.strokeStyle = region.color || "#000000";
      if (region.shape === "brush") {
        strokeBrushPath(ctx, region.points, region.brushSize, width, height);
      } else {
        traceShapePath(ctx, region, width, height);
        ctx.fill();
      }
      ctx.restore();
      continue;
    }

    const bounds = getRegionBoundsPx(region, width, height);
    const effectCanvas = createEffectCanvas(
      source,
      bounds,
      region.style,
      region.strength,
      width,
      height,
    );

    if (region.shape === "brush") {
      const masked = document.createElement("canvas");
      masked.width = bounds.w;
      masked.height = bounds.h;
      const mctx = masked.getContext("2d");
      if (!mctx) continue;
      mctx.fillStyle = "#000000";
      mctx.strokeStyle = "#000000";
      strokeBrushPath(
        mctx,
        region.points,
        region.brushSize,
        width,
        height,
        bounds.x,
        bounds.y,
      );
      mctx.globalCompositeOperation = "source-in";
      mctx.drawImage(effectCanvas, 0, 0);
      ctx.drawImage(masked, bounds.x, bounds.y);
    } else {
      ctx.save();
      traceShapePath(ctx, region, width, height);
      ctx.clip();
      ctx.drawImage(effectCanvas, bounds.x, bounds.y);
      ctx.restore();
    }
  }
}

export async function redactImage(
  file: File,
  regions: RedactionRegion[],
  options: { format?: "png" | "jpeg" | "webp"; quality?: number } = {},
): Promise<ImageOutput> {
  const image = await loadImage(file);
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  applyRedactionsToCanvas(image, canvas, regions);

  const format = formatFromOption(options.format, "png");
  const quality = clamp(options.quality ?? 0.92, 0.1, 1);
  const blob = await canvasToBlob(canvas, format.mime, quality);
  const count = regions.filter(isValidRegion).length;

  return {
    blob,
    filename: `${baseName(file)}-redacted.${format.ext}`,
    previewUrl: URL.createObjectURL(blob),
    meta: `${canvas.width}×${canvas.height} · ${formatBytes(blob.size)} · ${count} redaction${count === 1 ? "" : "s"}`,
  };
}
