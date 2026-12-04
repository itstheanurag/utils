import type { PDFPageProxy } from "pdfjs-dist";
import { clamp } from "@/lib/utils";
import type { PdfDetectedTextBlock, PdfFontFamily } from "./studio-types";

type RawTextRun = {
  str: string;
  x: number; // normalized 0..1 from left
  y: number; // normalized 0..1 from top
  width: number; // normalized 0..1
  height: number; // normalized 0..1
  fontSize: number; // in PDF points
  fontFamily: PdfFontFamily;
  bold: boolean;
  italic: boolean;
};

function inferFontMeta(
  fontName: string,
  styleFamily?: string,
): { fontFamily: PdfFontFamily; bold: boolean; italic: boolean } {
  const combined = `${fontName} ${styleFamily ?? ""}`.toLowerCase();
  const bold = /bold|black|heavy|semibold|demi|700|800/.test(combined);
  const italic = /italic|oblique|slant/.test(combined);
  let fontFamily: PdfFontFamily = "helvetica";
  if (/mono|courier|consolas|menlo|code/.test(combined)) {
    fontFamily = "courier";
  } else if (/serif|times|georgia|garamond|cambria|palatino/.test(combined) && !/sans/.test(combined)) {
    fontFamily = "times";
  }
  return { fontFamily, bold, italic };
}

/**
 * Pure line-grouping helper: merges adjacent text runs on the same baseline
 * into natural editable lines. Exported for unit testing.
 */
export function groupTextRunsIntoBlocks(
  runs: RawTextRun[],
): PdfDetectedTextBlock[] {
  const clean = runs.filter((r) => r.str.trim().length > 0);
  if (!clean.length) return [];

  // Sort top-to-bottom, then left-to-right
  const sorted = [...clean].sort((a, b) => {
    const dy = a.y - b.y;
    if (Math.abs(dy) > Math.min(a.height, b.height) * 0.45) return dy;
    return a.x - b.x;
  });

  const blocks: PdfDetectedTextBlock[] = [];

  for (const run of sorted) {
    const prev = blocks[blocks.length - 1];
    const sameLine =
      prev &&
      Math.abs(run.y - prev.y) <= Math.max(prev.height, run.height) * 0.45 &&
      Math.abs(run.fontSize - prev.fontSize) <= Math.max(2.5, prev.fontSize * 0.25);

    const gap = prev ? run.x - (prev.x + prev.width) : Infinity;
    const maxGap = Math.max(0.035, (run.fontSize / 600) * 1.6);

    if (sameLine && gap >= -0.01 && gap <= maxGap) {
      const needsSpace =
        gap > Math.max(0.0025, (run.fontSize / 600) * 0.18) &&
        !prev.text.endsWith(" ") &&
        !run.str.startsWith(" ");
      const rightEdge = Math.max(prev.x + prev.width, run.x + run.width);
      const bottomEdge = Math.max(prev.y + prev.height, run.y + run.height);
      prev.text = `${prev.text}${needsSpace ? " " : ""}${run.str}`;
      prev.y = Math.min(prev.y, run.y);
      prev.width = rightEdge - prev.x;
      prev.height = bottomEdge - prev.y;
    } else {
      const key = `${Math.round(run.x * 1000)}:${Math.round(run.y * 1000)}:${blocks.length}`;
      blocks.push({
        key,
        x: run.x,
        y: run.y,
        width: run.width,
        height: run.height,
        text: run.str,
        fontSize: run.fontSize,
        fontFamily: run.fontFamily,
        bold: run.bold,
        italic: run.italic,
      });
    }
  }

  return blocks;
}

/**
 * Extracts editable text blocks from a pdfjs-dist PDFPageProxy, normalized to
 * 0..1 coordinates matching the displayed rotation.
 */
export async function extractEditableTextBlocks(
  pdfPage: PDFPageProxy,
  extraRotation = 0,
): Promise<PdfDetectedTextBlock[]> {
  const totalRot = ((pdfPage.rotate || 0) + extraRotation) % 360;
  const viewport = pdfPage.getViewport({ scale: 1, rotation: totalRot });
  const content = await pdfPage.getTextContent();
  const styles = (content.styles ?? {}) as Record<
    string,
    { fontFamily?: string }
  >;
  const runs: RawTextRun[] = [];

  for (const raw of content.items) {
    if (!("str" in raw) || !raw.str || !raw.str.trim()) continue;
    const tx = raw.transform as number[];
    // Apply viewport transform to PDF text matrix
    const vt = viewport.transform;
    const vx = vt[0] * tx[4] + vt[2] * tx[5] + vt[4];
    const vy = vt[1] * tx[4] + vt[3] * tx[5] + vt[5];

    const fontHeight =
      Math.hypot(tx[2], tx[3]) || Math.hypot(tx[0], tx[1]) || raw.height || 12;
    const runWidthPt =
      raw.width > 0 ? raw.width : Math.max(fontHeight * 0.5 * raw.str.length, 6);

    const x = clamp(vx / viewport.width, 0, 0.99);
    // In PDF, baseline is at vy; top of glyph box is roughly vy - fontHeight * 0.88
    const topPx = vy - fontHeight * 0.88;
    const y = clamp(topPx / viewport.height, 0, 0.99);
    const width = clamp(runWidthPt / viewport.width, 0.005, 1 - x);
    const height = clamp((fontHeight * 1.15) / viewport.height, 0.01, 1 - y);

    const meta = inferFontMeta(raw.fontName ?? "", styles[raw.fontName]?.fontFamily);

    runs.push({
      str: raw.str,
      x,
      y,
      width,
      height,
      fontSize: Math.max(6, Math.round(fontHeight * 10) / 10),
      ...meta,
    });
  }

  return groupTextRunsIntoBlocks(runs);
}

function rgbToHex(r: number, g: number, b: number): string {
  const hex = (n: number) =>
    clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

/**
 * Samples the rendered PDF page canvas around a text block to estimate the
 * exact page background color (for seamless cover-up) and text ink color.
 */
export function sampleBlockColorsFromCanvas(
  canvas: HTMLCanvasElement | null,
  block: { x: number; y: number; width: number; height: number },
): { bgColor: string; textColor: string } {
  if (!canvas || !canvas.width || !canvas.height) {
    return { bgColor: "#ffffff", textColor: "#1c1813" };
  }
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { bgColor: "#ffffff", textColor: "#1c1813" };

  try {
    const px = Math.floor(block.x * canvas.width);
    const py = Math.floor(block.y * canvas.height);
    const pw = Math.max(4, Math.ceil(block.width * canvas.width));
    const ph = Math.max(4, Math.ceil(block.height * canvas.height));

    // Sample perimeter pixels just outside the text box for background color
    const borderPoints = [
      [px - 2, py - 2],
      [px + pw + 2, py - 2],
      [px - 2, py + ph + 2],
      [px + pw + 2, py + ph + 2],
      [px + Math.floor(pw / 2), py - 2],
      [px + Math.floor(pw / 2), py + ph + 2],
    ];

    let bgR = 0;
    let bgG = 0;
    let bgB = 0;
    let count = 0;
    for (const [sx, sy] of borderPoints) {
      const cx = clamp(sx, 0, canvas.width - 1);
      const cy = clamp(sy, 0, canvas.height - 1);
      const data = ctx.getImageData(cx, cy, 1, 1).data;
      bgR += data[0];
      bgG += data[1];
      bgB += data[2];
      count++;
    }
    const bgColor = count
      ? rgbToHex(bgR / count, bgG / count, bgB / count)
      : "#ffffff";

    // Sample inside the box and pick the pixel with highest contrast against bgColor
    const sx = clamp(px, 0, canvas.width - 1);
    const sy = clamp(py, 0, canvas.height - 1);
    const sw = clamp(pw, 1, canvas.width - sx);
    const sh = clamp(ph, 1, canvas.height - sy);
    const img = ctx.getImageData(sx, sy, sw, sh).data;
    const avgBgR = bgR / Math.max(1, count);
    const avgBgG = bgG / Math.max(1, count);
    const avgBgB = bgB / Math.max(1, count);

    let bestDist = 45;
    let bestR = 28;
    let bestG = 24;
    let bestB = 19;

    const step = Math.max(4, Math.floor((sw * sh) / 400) * 4);
    for (let i = 0; i < img.length; i += step) {
      const r = img[i];
      const g = img[i + 1];
      const b = img[i + 2];
      const dist =
        Math.abs(r - avgBgR) + Math.abs(g - avgBgG) + Math.abs(b - avgBgB);
      if (dist > bestDist) {
        bestDist = dist;
        bestR = r;
        bestG = g;
        bestB = b;
      }
    }

    return { bgColor, textColor: rgbToHex(bestR, bestG, bestB) };
  } catch {
    return { bgColor: "#ffffff", textColor: "#1c1813" };
  }
}
