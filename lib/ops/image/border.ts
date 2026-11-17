import { clamp } from "../../utils";

export const IMAGE_BORDER_STYLES = [
  { id: "solid", label: "Solid" },
  { id: "dashed", label: "Dashed" },
  { id: "dotted", label: "Dotted" },
  { id: "double", label: "Double" },
  { id: "gradient", label: "Gradient" },
] as const;

type BorderOptions = Record<string, string | number | boolean | undefined>;

/** One renderer for the live preview and full-resolution export. */
export function renderImageBorder(
  image: HTMLImageElement,
  options: BorderOptions,
  maxPreviewSize?: number,
) {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  const thickness = clamp(Number(options.borderWidth ?? 24), 0, 500);
  const radius =
    (Math.min(width, height) *
      clamp(Number(options.borderRadius ?? 0), 0, 50)) /
    100;
  const outputWidth = width + thickness * 2;
  const outputHeight = height + thickness * 2;
  const scale = maxPreviewSize
    ? Math.min(1, maxPreviewSize / Math.max(outputWidth, outputHeight))
    : 1;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(outputWidth * scale));
  canvas.height = Math.max(1, Math.round(outputHeight * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available in this browser.");
  ctx.scale(canvas.width / outputWidth, canvas.height / outputHeight);
  const style = String(options.borderStyle ?? "solid");
  const color = String(options.color ?? "#ffffff");

  function path(x: number, y: number, w: number, h: number, r: number) {
    ctx!.beginPath();
    ctx!.roundRect(x, y, w, h, Math.max(0, r));
  }

  if (thickness > 0) {
    ctx.strokeStyle = color;
    if (style === "gradient") {
      const gradient = ctx.createLinearGradient(
        0,
        0,
        outputWidth,
        outputHeight,
      );
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, String(options.color2 ?? "#3568d4"));
      ctx.strokeStyle = gradient;
    }
    if (style === "double") {
      ctx.lineWidth = thickness / 3;
      for (const offset of [thickness / 6, (thickness * 5) / 6]) {
        path(
          offset,
          offset,
          outputWidth - offset * 2,
          outputHeight - offset * 2,
          radius > 0 ? radius + thickness - offset : 0,
        );
        ctx.stroke();
      }
    } else {
      ctx.lineWidth = thickness;
      if (style === "dashed") ctx.setLineDash([thickness * 3, thickness * 1.8]);
      if (style === "dotted") {
        ctx.setLineDash([0, thickness * 1.8]);
        ctx.lineCap = "round";
      }
      path(
        thickness / 2,
        thickness / 2,
        width + thickness,
        height + thickness,
        radius > 0 ? radius + thickness / 2 : 0,
      );
      ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  // Round the image and the outside of its frame together; keep corners transparent.
  path(thickness, thickness, width, height, radius);
  ctx.clip();
  ctx.drawImage(image, thickness, thickness, width, height);
  return canvas;
}
