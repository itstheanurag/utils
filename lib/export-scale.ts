export type ExportResolution = "1" | "2" | "3" | "4k";

export const EXPORT_RESOLUTIONS: Array<{
  id: ExportResolution;
  label: string;
  detail: string;
}> = [
  { id: "1", label: "1×", detail: "Original size" },
  { id: "2", label: "2×", detail: "Retina" },
  { id: "3", label: "3×", detail: "Print" },
  { id: "4k", label: "4K", detail: "3840 px wide" },
];

// Conservative browser canvas limits. Real limits vary by browser, device and
// available memory, so export functions also probe the target canvas.
const MAX_CANVAS_DIMENSION = 32767;
const MAX_CANVAS_AREA = 268_435_456;

export function scaleForResolution(
  resolution: ExportResolution,
  baseWidth: number,
  baseHeight: number,
): number {
  const width = Math.max(1, baseWidth);
  const height = Math.max(1, baseHeight);
  const desired =
    resolution === "4k" ? 3840 / width : Number(resolution) || 1;
  const byDimension = MAX_CANVAS_DIMENSION / Math.max(width, height);
  const byArea = Math.sqrt(MAX_CANVAS_AREA / (width * height));
  return Math.max(0.1, Math.min(desired, byDimension, byArea));
}

export function scaledSize(
  baseWidth: number,
  baseHeight: number,
  scale: number,
) {
  return {
    width: Math.max(1, Math.round(baseWidth * scale)),
    height: Math.max(1, Math.round(baseHeight * scale)),
  };
}

export function resolutionSizeLabel(
  resolution: ExportResolution,
  baseWidth: number,
  baseHeight: number,
): string {
  const size = scaledSize(
    baseWidth,
    baseHeight,
    scaleForResolution(resolution, baseWidth, baseHeight),
  );
  return `${size.width}×${size.height}`;
}

/**
 * Checks whether the browser can allocate and draw into a canvas of this size.
 * This is only called when exporting, not on every render.
 */
export function canvasSizeSupported(
  width: number,
  height: number,
): boolean {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  if (w > MAX_CANVAS_DIMENSION || h > MAX_CANVAS_DIMENSION) return false;
  if (w * h > MAX_CANVAS_AREA) return false;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.fillStyle = "#ff00ff";
    ctx.fillRect(w - 1, h - 1, 1, 1);
    const pixel = ctx.getImageData(w - 1, h - 1, 1, 1).data;
    return pixel[3] > 0;
  } catch {
    return false;
  }
}

/**
 * Resolves the requested scale, then steps down only if the browser cannot
 * handle the canvas. A 4K request stays 4K on browsers that support it.
 */
export function resolveBrowserExportScale(
  resolution: ExportResolution,
  baseWidth: number,
  baseHeight: number,
): { scale: number; width: number; height: number; reduced: boolean } {
  const desired = scaleForResolution(resolution, baseWidth, baseHeight);
  let scale = desired;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const size = scaledSize(baseWidth, baseHeight, scale);
    if (canvasSizeSupported(size.width, size.height)) {
      return {
        scale,
        width: size.width,
        height: size.height,
        reduced: scale < desired - 0.001,
      };
    }
    scale = Math.max(1, scale * 0.75);
  }
  return {
    scale: 1,
    width: Math.max(1, Math.round(baseWidth)),
    height: Math.max(1, Math.round(baseHeight)),
    reduced: desired > 1,
  };
}
