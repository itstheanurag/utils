import type { Values } from "./types";
import { toNumber } from "../../utils";

let artwork = { zoom: 1, x: 0, y: 0, fit: "cover" as "cover" | "contain" };

export function setArtworkTransform(values: Values) {
  artwork = {
    zoom: Math.min(4, Math.max(1, toNumber(values.zoom, 1))),
    x: Math.min(1, Math.max(-1, toNumber(values.offsetX, 0))),
    y: Math.min(1, Math.max(-1, toNumber(values.offsetY, 0))),
    fit:
      String(values.artworkFit ?? "cover") === "contain" ? "contain" : "cover",
  };
}

export const W = 1600;

export const H = 1200;

export function canvasOf(width = W, height = H) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function ctx(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable.");
  return context;
}

export function roundRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

export function paintScene(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  values: Values,
) {
  const bg = String(values.background ?? "#e9e4d6");
  const bg2 = String(values.background2 ?? "#cfc8b8");
  const gradient = context.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, bg);
  gradient.addColorStop(1, bg2);
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
  const glow = context.createRadialGradient(
    width * 0.28,
    height * 0.18,
    10,
    width * 0.28,
    height * 0.18,
    width * 0.7,
  );
  glow.addColorStop(0, "rgba(255,255,255,0.5)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
}

export function drawCover(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  if (artwork.fit === "contain") {
    const scale =
      Math.min(width / image.naturalWidth, height / image.naturalHeight) *
      artwork.zoom;
    const w = image.naturalWidth * scale;
    const h = image.naturalHeight * scale;
    context.drawImage(
      image,
      x + (width - w) / 2 + artwork.x * width * 0.35,
      y + (height - h) / 2 + artwork.y * height * 0.35,
      w,
      h,
    );
    return;
  }

  const scale =
    Math.max(width / image.naturalWidth, height / image.naturalHeight) *
    artwork.zoom;
  const sw = width / scale;
  const sh = height / scale;
  const maxX = Math.max(0, image.naturalWidth - sw);
  const maxY = Math.max(0, image.naturalHeight - sh);
  const sx = Math.min(maxX, Math.max(0, maxX / 2 + (artwork.x * maxX) / 2));
  const sy = Math.min(maxY, Math.max(0, maxY / 2 + (artwork.y * maxY) / 2));
  context.drawImage(image, sx, sy, sw, sh, x, y, width, height);
}

export function drawContain(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const scale =
    Math.min(width / image.naturalWidth, height / image.naturalHeight) *
    artwork.zoom;
  const w = image.naturalWidth * scale;
  const h = image.naturalHeight * scale;
  const dx = x + (width - w) / 2 + artwork.x * width * 0.35;
  const dy = y + (height - h) / 2 + artwork.y * height * 0.35;
  context.drawImage(image, dx, dy, w, h);
}

export function deviceShadow(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  strength: number,
) {
  context.save();
  context.filter = `blur(${40 * strength + 10}px)`;
  context.fillStyle = `rgba(20,21,15,${0.16 + strength * 0.18})`;
  roundRect(context, x + 12, y + 30, width, height, 30);
  context.fill();
  context.restore();
}

export function drawGrain(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  amount: number,
) {
  if (amount <= 0) return;
  const count = Math.min(5000, Math.round(width * height * 0.004 * amount));
  const alpha = 0.035 + amount * 0.06;
  context.save();
  for (let index = 0; index < count; index++) {
    const px = x + ((index * 0.61803398875) % 1) * width;
    const py = y + ((index * 0.75487766625) % 1) * height;
    context.fillStyle =
      index % 2 ? `rgba(255,255,255,${alpha})` : `rgba(20,21,15,${alpha})`;
    context.fillRect(px, py, 1, 1);
  }
  context.restore();
}
