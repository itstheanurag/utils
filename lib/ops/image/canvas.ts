export const FORMATS: Record<string, { mime: string; ext: string }> = {
  png: { mime: "image/png", ext: "png" },
  jpeg: { mime: "image/jpeg", ext: "jpg" },
  webp: { mime: "image/webp", ext: "webp" },
};

export function formatFromOption(
  value: unknown,
  fallback = "png",
): { mime: string; ext: string } {
  return FORMATS[String(value ?? fallback)] ?? FORMATS[fallback];
}

export function baseName(file: File): string {
  return file.name.replace(/\.[^.]+$/, "") || "image";
}

export function canvas(width: number, height: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(width));
  c.height = Math.max(1, Math.round(height));
  return c;
}

export function ctxOf(canvasEl: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvasEl.getContext("2d");
  if (!context) throw new Error("Canvas is not available in this browser.");
  return context;
}

export function drawImageTo(
  canvasEl: HTMLCanvasElement,
  image: HTMLImageElement,
  filter = "none",
) {
  const context = ctxOf(canvasEl);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.filter = filter;
  context.drawImage(image, 0, 0, canvasEl.width, canvasEl.height);
  context.filter = "none";
}

export function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

export function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = `${line} ${word}`.trim();
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}
