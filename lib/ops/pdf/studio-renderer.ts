import {
  PDFDocument,
  StandardFonts,
  degrees,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import type { PDFDocumentProxy } from "pdfjs-dist";
import JSZip from "jszip";
import { canvasToBlob } from "@/lib/utils";
import { encryptPdfBytes } from "./pdf-encrypt";
import {
  PAGE_SIZE_POINTS,
  formatPageNumberLabel,
  type PdfAnnotation,
  type PdfDocumentSettings,
  type PdfFontFamily,
  type PdfFormFieldInfo,
  type PdfMetadataSettings,
  type PdfPageItem,
  type PdfSourceDocument,
  type PdfStudioSnapshot,
} from "./studio-types";

export type PdfExportFormat =
  | "pdf"
  | "pdf-flat"
  | "pdf-compressed"
  | "png-zip"
  | "jpeg-zip"
  | "split-zip"
  | "txt";

export type PdfExportOptions = {
  format: PdfExportFormat;
  scale?: number;
  quality?: number;
  filename?: string;
  pageIndices?: number[];
  splitRanges?: number[][];
  password?: string;
  proxies?: Map<string, PDFDocumentProxy>;
  onProgress?: (progress: number) => void;
};

export type PdfInspectionResult = {
  pageCount: number;
  metadata: PdfMetadataSettings;
  creator: string;
  producer: string;
  forms: PdfFormFieldInfo[];
  pageSizes: Array<{ width: number; height: number }>;
};

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace(/^#/, "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : clean.padEnd(6, "0");
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return {
    r: Number.isFinite(r) ? r / 255 : 0.1,
    g: Number.isFinite(g) ? g / 255 : 0.1,
    b: Number.isFinite(b) ? b / 255 : 0.1,
  };
}

export function hexToPdfRgb(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  return rgb(r, g, b);
}

export function dataUrlToBytes(dataUrl: string): {
  bytes: Uint8Array;
  mime: string;
} {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    throw new Error("Invalid image data URL.");
  }
  const mime = match[1];
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return { bytes, mime };
}

export async function inspectPdfBytes(
  bytes: Uint8Array,
): Promise<PdfInspectionResult> {
  const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const pageCount = pdf.getPageCount();
  const pageSizes = pdf.getPages().map((page) => {
    const { width, height } = page.getSize();
    return { width: Math.round(width), height: Math.round(height) };
  });

  const forms: PdfFormFieldInfo[] = [];
  try {
    const form = pdf.getForm();
    for (const field of form.getFields()) {
      const name = field.getName();
      const ctor = field.constructor.name;
      if ("getText" in field) {
        let value = "";
        try {
          value = (field as { getText: () => string | undefined }).getText() ?? "";
        } catch {
          value = "";
        }
        forms.push({ name, type: "text", value });
      } else if ("isChecked" in field) {
        let value = false;
        try {
          value = (field as { isChecked: () => boolean }).isChecked();
        } catch {
          value = false;
        }
        forms.push({ name, type: "checkbox", value });
      } else if ("getSelected" in field && "getOptions" in field) {
        let value = "";
        let options: string[] = [];
        try {
          const selected = (
            field as { getSelected: () => string[] | string | undefined }
          ).getSelected();
          value = Array.isArray(selected) ? (selected[0] ?? "") : (selected ?? "");
          options = (field as { getOptions: () => string[] }).getOptions() ?? [];
        } catch {
          value = "";
        }
        forms.push({
          name,
          type: ctor.toLowerCase().includes("radio") ? "radio" : "dropdown",
          value,
          options,
        });
      } else {
        forms.push({ name, type: "other", value: "" });
      }
    }
  } catch {
    // Document has no AcroForm or unreadable form dictionary.
  }

  return {
    pageCount,
    metadata: {
      title: pdf.getTitle() ?? "",
      author: pdf.getAuthor() ?? "",
      subject: pdf.getSubject() ?? "",
      keywords: pdf.getKeywords() ?? "",
    },
    creator: pdf.getCreator() ?? "",
    producer: pdf.getProducer() ?? "",
    forms,
    pageSizes,
  };
}

export async function createBlankPdfBytes(
  width = 595.28,
  height = 841.89,
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.addPage([width, height]);
  return pdf.save();
}

export function createStampDataUrl(label: string, color: string): string {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 8;
  const pad = 16;
  const r = 18;
  const w = canvas.width - pad * 2;
  const h = canvas.height - pad * 2;

  ctx.beginPath();
  ctx.moveTo(pad + r, pad);
  ctx.arcTo(pad + w, pad, pad + w, pad + h, r);
  ctx.arcTo(pad + w, pad + h, pad, pad + h, r);
  ctx.arcTo(pad, pad + h, pad, pad, r);
  ctx.arcTo(pad, pad, pad + w, pad, r);
  ctx.closePath();
  ctx.stroke();

  ctx.lineWidth = 2.5;
  ctx.strokeRect(pad + 10, pad + 10, w - 20, h - 20);

  ctx.font = "800 48px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label.toUpperCase(), canvas.width / 2, canvas.height / 2 + 2);
  ctx.restore();
  return canvas.toDataURL("image/png");
}

export function createTypedSignatureDataUrl(
  text: string,
  style: "script" | "serif" | "clean",
  color: string,
): string {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 200;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const font =
    style === "script"
      ? "italic 76px 'Brush Script MT', 'Segoe Script', 'Snell Roundhand', Georgia, serif"
      : style === "serif"
        ? "italic 64px Georgia, 'Times New Roman', serif"
        : "500 58px ui-sans-serif, system-ui, sans-serif";

  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text.trim() || "Signature", canvas.width / 2, canvas.height / 2);
  return canvas.toDataURL("image/png");
}

function resolveCanvasFont(
  family: PdfFontFamily,
  sizePx: number,
  bold?: boolean,
  italic?: boolean,
): string {
  const weight = bold ? "700" : "400";
  const style = italic ? "italic" : "normal";
  const face =
    family === "times"
      ? "Georgia, 'Times New Roman', serif"
      : family === "courier"
        ? "ui-monospace, 'Courier New', monospace"
        : "ui-sans-serif, system-ui, Helvetica, Arial, sans-serif";
  return `${style} ${weight} ${sizePx}px ${face}`;
}

function applyListPrefix(
  text: string,
  listStyle?: "none" | "bullet" | "numbered",
): string {
  if (!listStyle || listStyle === "none") return text;
  let itemNum = 0;
  return text
    .split(/\r?\n/)
    .map((line) => {
      if (!line.trim()) return "";
      itemNum++;
      if (listStyle === "bullet") return `• ${line}`;
      return `${itemNum}. ${line}`;
    })
    .join("\n");
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split(/\r?\n/)) {
    if (!paragraph) {
      lines.push("");
      continue;
    }
    const words = paragraph.split(/\s+/);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);
  }
  return lines.length ? lines : [""];
}

/**
 * Draws annotations and document-wide overlays (watermark, page numbers,
 * header/footer) onto a 2D canvas of size (width x height).
 * Used for both live preview on the studio canvas and flattened/image export.
 */
export function paintPdfOverlaysToCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  page: PdfPageItem,
  pageIndex: number,
  totalPages: number,
  settings: PdfDocumentSettings,
  imageCache?: Map<string, HTMLImageElement>,
) {
  const scaleFromPt = height / 841.89;

  // 1. Watermark (drawn beneath annotations)
  if (settings.watermark.enabled && settings.watermark.text.trim()) {
    ctx.save();
    ctx.globalAlpha = settings.watermark.opacity;
    ctx.fillStyle = settings.watermark.color;
    const wmSize = Math.max(10, settings.watermark.size * scaleFromPt);
    ctx.font = `700 ${wmSize}px ui-sans-serif, system-ui, Helvetica, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.translate(width / 2, height / 2);
    ctx.rotate((-settings.watermark.angle * Math.PI) / 180);
    ctx.fillText(settings.watermark.text, 0, 0);
    ctx.restore();
  }

  // 2. Page annotations
  for (const ann of page.annotations) {
    ctx.save();
    ctx.globalAlpha = ann.opacity ?? 1;

    if (ann.kind === "highlight") {
      ctx.fillStyle = ann.color;
      ctx.globalAlpha = Math.min(ann.opacity ?? 0.35, 0.55);
      ctx.fillRect(
        ann.x * width,
        ann.y * height,
        ann.width * width,
        ann.height * height,
      );
    } else if (ann.kind === "whiteout") {
      ctx.globalAlpha = 1;
      ctx.fillStyle = ann.color || "#ffffff";
      ctx.fillRect(
        ann.x * width,
        ann.y * height,
        ann.width * width,
        ann.height * height,
      );
    } else if (ann.kind === "redact") {
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#000000";
      ctx.fillRect(
        ann.x * width,
        ann.y * height,
        ann.width * width,
        ann.height * height,
      );
    } else if (ann.kind === "rect") {
      const rx = ann.x * width;
      const ry = ann.y * height;
      const rw = ann.width * width;
      const rh = ann.height * height;
      if (ann.fillColor && ann.fillColor !== "transparent") {
        ctx.fillStyle = ann.fillColor;
        ctx.fillRect(rx, ry, rw, rh);
      }
      ctx.strokeStyle = ann.color;
      ctx.lineWidth = Math.max(1, (ann.strokeWidth ?? 2.5) * scaleFromPt);
      ctx.strokeRect(rx, ry, rw, rh);
    } else if (ann.kind === "ellipse") {
      const cx = (ann.x + ann.width / 2) * width;
      const cy = (ann.y + ann.height / 2) * height;
      const rx = Math.max(1, (ann.width * width) / 2);
      const ry = Math.max(1, (ann.height * height) / 2);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      if (ann.fillColor && ann.fillColor !== "transparent") {
        ctx.fillStyle = ann.fillColor;
        ctx.fill();
      }
      ctx.strokeStyle = ann.color;
      ctx.lineWidth = Math.max(1, (ann.strokeWidth ?? 2.5) * scaleFromPt);
      ctx.stroke();
    } else if (ann.kind === "line" || ann.kind === "arrow") {
      const x1 = ann.x1 * width;
      const y1 = ann.y1 * height;
      const x2 = ann.x2 * width;
      const y2 = ann.y2 * height;
      const lw = Math.max(1, ann.strokeWidth * scaleFromPt);
      ctx.strokeStyle = ann.color;
      ctx.fillStyle = ann.color;
      ctx.lineWidth = lw;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      if (ann.kind === "arrow") {
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const head = Math.max(10 * scaleFromPt, lw * 4.2);
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(
          x2 - head * Math.cos(angle - Math.PI / 6),
          y2 - head * Math.sin(angle - Math.PI / 6),
        );
        ctx.lineTo(
          x2 - head * Math.cos(angle + Math.PI / 6),
          y2 - head * Math.sin(angle + Math.PI / 6),
        );
        ctx.closePath();
        ctx.fill();
      }
    } else if (ann.kind === "draw") {
      if (ann.points.length > 1) {
        ctx.strokeStyle = ann.color;
        ctx.lineWidth = Math.max(1, ann.strokeWidth * scaleFromPt);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(ann.points[0].x * width, ann.points[0].y * height);
        for (let i = 1; i < ann.points.length; i++) {
          ctx.lineTo(ann.points[i].x * width, ann.points[i].y * height);
        }
        ctx.stroke();
      }
    } else if (ann.kind === "text") {
      const fontSizePx = Math.max(8, ann.fontSize * scaleFromPt);
      ctx.font = resolveCanvasFont(
        ann.fontFamily,
        fontSizePx,
        ann.bold,
        ann.italic,
      );
      const hasBox =
        (ann.bgColor && ann.bgColor !== "transparent") ||
        (ann.borderColor && ann.borderColor !== "transparent");
      const pad = hasBox ? 8 * scaleFromPt : 0;
      const boxW = Math.max(40, ann.width * width);
      const innerW = Math.max(24, boxW - pad * 2);
      const formatted = applyListPrefix(ann.text, ann.listStyle);
      const lines = wrapCanvasText(ctx, formatted, innerW);
      const lineHeight = fontSizePx * (ann.lineHeight ?? 1.35);
      const x = ann.x * width;
      const y = ann.y * height;
      const boxH = lines.length * lineHeight + pad * 2;

      if (ann.bgColor && ann.bgColor !== "transparent") {
        ctx.fillStyle = ann.bgColor;
        ctx.fillRect(x, y, boxW, boxH);
      }
      if (ann.borderColor && ann.borderColor !== "transparent") {
        ctx.strokeStyle = ann.borderColor;
        ctx.lineWidth = Math.max(1, 1.2 * scaleFromPt);
        ctx.strokeRect(x, y, boxW, boxH);
      }

      const align = ann.align ?? "left";
      ctx.fillStyle = ann.color;
      ctx.textBaseline = "top";
      ctx.textAlign = align;
      const drawX =
        align === "center"
          ? x + boxW / 2
          : align === "right"
            ? x + boxW - pad
            : x + pad;

      lines.forEach((line, i) => {
        if (!line) return;
        const ly = y + pad + i * lineHeight;
        ctx.fillText(line, drawX, ly);
        if (ann.underline) {
          const tw = ctx.measureText(line).width;
          const ux =
            align === "center"
              ? drawX - tw / 2
              : align === "right"
                ? drawX - tw
                : drawX;
          ctx.fillRect(
            ux,
            ly + fontSizePx * 1.05,
            tw,
            Math.max(1, fontSizePx * 0.07),
          );
        }
      });
    } else if (ann.kind === "table") {
      const rows = ann.rows.length ? ann.rows : [[""]];
      const rowCount = rows.length;
      const colCount = Math.max(1, ...rows.map((r) => r.length));
      const tx = ann.x * width;
      const ty = ann.y * height;
      const tw = ann.width * width;
      const th = ann.height * height;
      const rowH = th / rowCount;
      const colW = tw / colCount;
      const fontSizePx = Math.max(7, ann.fontSize * scaleFromPt);
      const cellPad = 6 * scaleFromPt;

      // Header row fill
      if (ann.headerRow && rowCount > 0) {
        ctx.fillStyle = ann.headerBg || "#1c1813";
        ctx.fillRect(tx, ty, tw, rowH);
      }

      // Cell borders
      ctx.strokeStyle = ann.borderColor || "#cbd5e1";
      ctx.lineWidth = Math.max(1, 1 * scaleFromPt);
      ctx.strokeRect(tx, ty, tw, th);
      for (let r = 1; r < rowCount; r++) {
        ctx.beginPath();
        ctx.moveTo(tx, ty + r * rowH);
        ctx.lineTo(tx + tw, ty + r * rowH);
        ctx.stroke();
      }
      for (let c = 1; c < colCount; c++) {
        ctx.beginPath();
        ctx.moveTo(tx + c * colW, ty);
        ctx.lineTo(tx + c * colW, ty + th);
        ctx.stroke();
      }

      // Cell text
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      for (let r = 0; r < rowCount; r++) {
        const isHeader = ann.headerRow && r === 0;
        ctx.font = resolveCanvasFont("helvetica", fontSizePx, isHeader, false);
        ctx.fillStyle = isHeader
          ? ann.headerColor || "#ffffff"
          : ann.textColor || "#1c1813";
        for (let c = 0; c < colCount; c++) {
          const cellText = rows[r]?.[c] ?? "";
          if (!cellText) continue;
          ctx.save();
          ctx.beginPath();
          ctx.rect(tx + c * colW, ty + r * rowH, colW, rowH);
          ctx.clip();
          ctx.fillText(
            cellText,
            tx + c * colW + cellPad,
            ty + (r + 0.5) * rowH,
          );
          ctx.restore();
        }
      }
    } else if (ann.kind === "text-edit") {
      const padX = 2.5 * scaleFromPt;
      const padY = 2 * scaleFromPt;
      ctx.globalAlpha = 1;
      ctx.fillStyle = ann.bgColor || "#ffffff";
      ctx.fillRect(
        ann.origX * width - padX,
        ann.origY * height - padY,
        ann.origWidth * width + padX * 2,
        ann.origHeight * height + padY * 2,
      );

      if (ann.text) {
        const fontSizePx = Math.max(7, ann.fontSize * scaleFromPt);
        ctx.globalAlpha = ann.opacity ?? 1;
        ctx.font = resolveCanvasFont(
          ann.fontFamily,
          fontSizePx,
          ann.bold,
          ann.italic,
        );
        ctx.fillStyle = ann.color;
        ctx.textBaseline = "top";
        const lineHeight = fontSizePx * 1.25;
        const lines = ann.text.split(/\r?\n/);
        lines.forEach((line, idx) => {
          ctx.fillText(line, ann.x * width, ann.y * height + idx * lineHeight);
        });
      }
    } else if (ann.kind === "image") {
      const img = imageCache?.get(ann.dataUrl);
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(
          img,
          ann.x * width,
          ann.y * height,
          ann.width * width,
          ann.height * height,
        );
      }
    }
    ctx.restore();
  }

  // 3. Page Numbers
  if (settings.pageNumbers.enabled) {
    ctx.save();
    const label = formatPageNumberLabel(
      pageIndex,
      totalPages,
      settings.pageNumbers,
    );
    const fontSizePx = Math.max(8, settings.pageNumbers.size * scaleFromPt);
    ctx.font = `500 ${fontSizePx}px ui-sans-serif, system-ui, Helvetica, sans-serif`;
    ctx.fillStyle = settings.pageNumbers.color;
    const marginX = 36 * scaleFromPt;
    const marginY = 26 * scaleFromPt;
    const pos = settings.pageNumbers.position;
    ctx.textAlign = pos.includes("right")
      ? "right"
      : pos.includes("left")
        ? "left"
        : "center";
    ctx.textBaseline = pos.startsWith("top") ? "top" : "bottom";
    const x = pos.includes("right")
      ? width - marginX
      : pos.includes("left")
        ? marginX
        : width / 2;
    const y = pos.startsWith("top") ? marginY : height - marginY;
    ctx.fillText(label, x, y);
    ctx.restore();
  }

  // 4. Header & Footer
  if (settings.headerFooter.enabled) {
    ctx.save();
    const hf = settings.headerFooter;
    const fontSizePx = Math.max(7, hf.size * scaleFromPt);
    ctx.font = `400 ${fontSizePx}px ui-sans-serif, system-ui, Helvetica, sans-serif`;
    ctx.fillStyle = hf.color;
    const marginX = 36 * scaleFromPt;
    const headerY = 22 * scaleFromPt;
    const footerY = height - 22 * scaleFromPt;

    ctx.textBaseline = "top";
    if (hf.headerLeft) {
      ctx.textAlign = "left";
      ctx.fillText(hf.headerLeft, marginX, headerY);
    }
    if (hf.headerCenter) {
      ctx.textAlign = "center";
      ctx.fillText(hf.headerCenter, width / 2, headerY);
    }
    if (hf.headerRight) {
      ctx.textAlign = "right";
      ctx.fillText(hf.headerRight, width - marginX, headerY);
    }

    ctx.textBaseline = "bottom";
    if (hf.footerLeft) {
      ctx.textAlign = "left";
      ctx.fillText(hf.footerLeft, marginX, footerY);
    }
    if (hf.footerCenter) {
      ctx.textAlign = "center";
      ctx.fillText(hf.footerCenter, width / 2, footerY);
    }
    if (hf.footerRight) {
      ctx.textAlign = "right";
      ctx.fillText(hf.footerRight, width - marginX, footerY);
    }
    ctx.restore();
  }
}

async function resolvePdfFont(
  pdf: PDFDocument,
  cache: Map<string, PDFFont>,
  family: PdfFontFamily,
  bold?: boolean,
  italic?: boolean,
): Promise<PDFFont> {
  const key = `${family}-${bold ? "b" : "r"}-${italic ? "i" : "n"}`;
  const existing = cache.get(key);
  if (existing) return existing;

  let std = StandardFonts.Helvetica;
  if (family === "helvetica") {
    if (bold && italic) std = StandardFonts.HelveticaBoldOblique;
    else if (bold) std = StandardFonts.HelveticaBold;
    else if (italic) std = StandardFonts.HelveticaOblique;
    else std = StandardFonts.Helvetica;
  } else if (family === "times") {
    if (bold && italic) std = StandardFonts.TimesRomanBoldItalic;
    else if (bold) std = StandardFonts.TimesRomanBold;
    else if (italic) std = StandardFonts.TimesRomanItalic;
    else std = StandardFonts.TimesRoman;
  } else {
    if (bold && italic) std = StandardFonts.CourierBoldOblique;
    else if (bold) std = StandardFonts.CourierBold;
    else if (italic) std = StandardFonts.CourierOblique;
    else std = StandardFonts.Courier;
  }

  const font = await pdf.embedFont(std);
  cache.set(key, font);
  return font;
}

function wrapPdfText(
  font: PDFFont,
  text: string,
  size: number,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split(/\r?\n/)) {
    if (!paragraph) {
      lines.push("");
      continue;
    }
    const words = paragraph.split(/\s+/);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);
  }
  return lines.length ? lines : [""];
}

/**
 * Draws vector annotations and document-wide overlays directly into a pdf-lib page.
 */
async function drawVectorOverlaysOnPdfPage(
  pdf: PDFDocument,
  pdfPage: PDFPage,
  pageItem: PdfPageItem,
  pageIndex: number,
  totalPages: number,
  settings: PdfDocumentSettings,
  fontCache: Map<string, PDFFont>,
) {
  const box = pdfPage.getCropBox();
  const originX = box.x;
  const originY = box.y;
  const width = box.width;
  const height = box.height;

  const toX = (nx: number) => originX + nx * width;
  const toY = (ny: number) => originY + (1 - ny) * height;

  // 1. Watermark
  if (settings.watermark.enabled && settings.watermark.text.trim()) {
    const font = await resolvePdfFont(pdf, fontCache, "helvetica", true, false);
    const size = settings.watermark.size;
    const text = settings.watermark.text;
    const textWidth = font.widthOfTextAtSize(text, size);
    const rad = (settings.watermark.angle * Math.PI) / 180;
    pdfPage.drawText(text, {
      x: originX + (width - textWidth * Math.cos(rad)) / 2,
      y: originY + (height - textWidth * Math.sin(rad)) / 2,
      size,
      font,
      color: hexToPdfRgb(settings.watermark.color),
      opacity: settings.watermark.opacity,
      rotate: degrees(settings.watermark.angle),
    });
  }

  // 2. Annotations
  for (const ann of pageItem.annotations) {
    const opacity = ann.opacity ?? 1;

    if (ann.kind === "highlight") {
      pdfPage.drawRectangle({
        x: toX(ann.x),
        y: toY(ann.y + ann.height),
        width: ann.width * width,
        height: ann.height * height,
        color: hexToPdfRgb(ann.color),
        opacity: Math.min(opacity, 0.45),
      });
    } else if (ann.kind === "whiteout") {
      pdfPage.drawRectangle({
        x: toX(ann.x),
        y: toY(ann.y + ann.height),
        width: ann.width * width,
        height: ann.height * height,
        color: hexToPdfRgb(ann.color || "#ffffff"),
        opacity: 1,
      });
    } else if (ann.kind === "redact") {
      pdfPage.drawRectangle({
        x: toX(ann.x),
        y: toY(ann.y + ann.height),
        width: ann.width * width,
        height: ann.height * height,
        color: rgb(0, 0, 0),
        opacity: 1,
      });
    } else if (ann.kind === "rect") {
      pdfPage.drawRectangle({
        x: toX(ann.x),
        y: toY(ann.y + ann.height),
        width: ann.width * width,
        height: ann.height * height,
        color:
          ann.fillColor && ann.fillColor !== "transparent"
            ? hexToPdfRgb(ann.fillColor)
            : undefined,
        borderColor: hexToPdfRgb(ann.color),
        borderWidth: ann.strokeWidth ?? 2,
        opacity,
        borderOpacity: opacity,
      });
    } else if (ann.kind === "ellipse") {
      pdfPage.drawEllipse({
        x: toX(ann.x + ann.width / 2),
        y: toY(ann.y + ann.height / 2),
        xScale: (ann.width * width) / 2,
        yScale: (ann.height * height) / 2,
        color:
          ann.fillColor && ann.fillColor !== "transparent"
            ? hexToPdfRgb(ann.fillColor)
            : undefined,
        borderColor: hexToPdfRgb(ann.color),
        borderWidth: ann.strokeWidth ?? 2,
        opacity,
        borderOpacity: opacity,
      });
    } else if (ann.kind === "line" || ann.kind === "arrow") {
      const x1 = toX(ann.x1);
      const y1 = toY(ann.y1);
      const x2 = toX(ann.x2);
      const y2 = toY(ann.y2);
      const color = hexToPdfRgb(ann.color);
      pdfPage.drawLine({
        start: { x: x1, y: y1 },
        end: { x: x2, y: y2 },
        thickness: ann.strokeWidth,
        color,
        opacity,
      });
      if (ann.kind === "arrow") {
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const head = Math.max(10, ann.strokeWidth * 4);
        const lx = x2 - head * Math.cos(angle - Math.PI / 6);
        const ly = y2 - head * Math.sin(angle - Math.PI / 6);
        const rx = x2 - head * Math.cos(angle + Math.PI / 6);
        const ry = y2 - head * Math.sin(angle + Math.PI / 6);
        pdfPage.drawLine({
          start: { x: x2, y: y2 },
          end: { x: lx, y: ly },
          thickness: ann.strokeWidth,
          color,
          opacity,
        });
        pdfPage.drawLine({
          start: { x: x2, y: y2 },
          end: { x: rx, y: ry },
          thickness: ann.strokeWidth,
          color,
          opacity,
        });
      }
    } else if (ann.kind === "draw") {
      const color = hexToPdfRgb(ann.color);
      for (let i = 1; i < ann.points.length; i++) {
        pdfPage.drawLine({
          start: { x: toX(ann.points[i - 1].x), y: toY(ann.points[i - 1].y) },
          end: { x: toX(ann.points[i].x), y: toY(ann.points[i].y) },
          thickness: ann.strokeWidth,
          color,
          opacity,
        });
      }
    } else if (ann.kind === "text") {
      const font = await resolvePdfFont(
        pdf,
        fontCache,
        ann.fontFamily,
        ann.bold,
        ann.italic,
      );
      const size = ann.fontSize;
      const hasBox =
        (ann.bgColor && ann.bgColor !== "transparent") ||
        (ann.borderColor && ann.borderColor !== "transparent");
      const pad = hasBox ? 8 : 0;
      const boxW = Math.max(36, ann.width * width);
      const innerW = Math.max(20, boxW - pad * 2);
      const formatted = applyListPrefix(ann.text, ann.listStyle);
      const lines = wrapPdfText(font, formatted, size, innerW);
      const lineHeight = size * (ann.lineHeight ?? 1.35);
      const startX = toX(ann.x);
      const startTopY = toY(ann.y);
      const boxH = lines.length * lineHeight + pad * 2;

      if (hasBox) {
        pdfPage.drawRectangle({
          x: startX,
          y: startTopY - boxH,
          width: boxW,
          height: boxH,
          color:
            ann.bgColor && ann.bgColor !== "transparent"
              ? hexToPdfRgb(ann.bgColor)
              : undefined,
          borderColor:
            ann.borderColor && ann.borderColor !== "transparent"
              ? hexToPdfRgb(ann.borderColor)
              : undefined,
          borderWidth:
            ann.borderColor && ann.borderColor !== "transparent" ? 1.2 : 0,
          opacity,
          borderOpacity: opacity,
        });
      }

      const align = ann.align ?? "left";
      const color = hexToPdfRgb(ann.color);
      lines.forEach((line, idx) => {
        if (!line) return;
        const tw = font.widthOfTextAtSize(line, size);
        const lx =
          align === "center"
            ? startX + (boxW - tw) / 2
            : align === "right"
              ? startX + boxW - pad - tw
              : startX + pad;
        const ly = startTopY - pad - size - idx * lineHeight;
        pdfPage.drawText(line, {
          x: lx,
          y: ly,
          size,
          font,
          color,
          opacity,
        });
        if (ann.underline) {
          pdfPage.drawLine({
            start: { x: lx, y: ly - Math.max(1.5, size * 0.12) },
            end: { x: lx + tw, y: ly - Math.max(1.5, size * 0.12) },
            thickness: Math.max(0.8, size * 0.06),
            color,
            opacity,
          });
        }
      });
    } else if (ann.kind === "table") {
      const rows = ann.rows.length ? ann.rows : [[""]];
      const rowCount = rows.length;
      const colCount = Math.max(1, ...rows.map((r) => r.length));
      const tx = toX(ann.x);
      const topY = toY(ann.y);
      const tw = ann.width * width;
      const th = ann.height * height;
      const rowH = th / rowCount;
      const colW = tw / colCount;
      const borderCol = hexToPdfRgb(ann.borderColor || "#cbd5e1");

      if (ann.headerRow && rowCount > 0) {
        pdfPage.drawRectangle({
          x: tx,
          y: topY - rowH,
          width: tw,
          height: rowH,
          color: hexToPdfRgb(ann.headerBg || "#1c1813"),
          opacity,
        });
      }

      pdfPage.drawRectangle({
        x: tx,
        y: topY - th,
        width: tw,
        height: th,
        borderColor: borderCol,
        borderWidth: 1,
        borderOpacity: opacity,
      });

      for (let r = 1; r < rowCount; r++) {
        const y = topY - r * rowH;
        pdfPage.drawLine({
          start: { x: tx, y },
          end: { x: tx + tw, y },
          thickness: 1,
          color: borderCol,
          opacity,
        });
      }
      for (let c = 1; c < colCount; c++) {
        const x = tx + c * colW;
        pdfPage.drawLine({
          start: { x, y: topY },
          end: { x, y: topY - th },
          thickness: 1,
          color: borderCol,
          opacity,
        });
      }

      const regularFont = await resolvePdfFont(pdf, fontCache, "helvetica", false, false);
      const boldFont = await resolvePdfFont(pdf, fontCache, "helvetica", true, false);
      const size = ann.fontSize;

      for (let r = 0; r < rowCount; r++) {
        const isHeader = ann.headerRow && r === 0;
        const font = isHeader ? boldFont : regularFont;
        const textCol = hexToPdfRgb(
          isHeader ? ann.headerColor || "#ffffff" : ann.textColor || "#1c1813",
        );
        for (let c = 0; c < colCount; c++) {
          const cellText = rows[r]?.[c] ?? "";
          if (!cellText) continue;
          const cellY = topY - (r + 0.5) * rowH - size * 0.35;
          pdfPage.drawText(cellText, {
            x: tx + c * colW + 6,
            y: cellY,
            size,
            font,
            color: textCol,
            opacity,
          });
        }
      }
    } else if (ann.kind === "text-edit") {
      const padX = 2.5;
      const padY = 2;
      pdfPage.drawRectangle({
        x: toX(ann.origX) - padX,
        y: toY(ann.origY + ann.origHeight) - padY,
        width: ann.origWidth * width + padX * 2,
        height: ann.origHeight * height + padY * 2,
        color: hexToPdfRgb(ann.bgColor || "#ffffff"),
        opacity: 1,
      });

      if (ann.text) {
        const font = await resolvePdfFont(
          pdf,
          fontCache,
          ann.fontFamily,
          ann.bold,
          ann.italic,
        );
        const size = ann.fontSize;
        const lineHeight = size * 1.25;
        const startX = toX(ann.x);
        const startTopY = toY(ann.y);
        const lines = ann.text.split(/\r?\n/);
        lines.forEach((line, idx) => {
          if (!line) return;
          pdfPage.drawText(line, {
            x: startX,
            y: startTopY - size * 0.85 - idx * lineHeight,
            size,
            font,
            color: hexToPdfRgb(ann.color),
            opacity,
          });
        });
      }
    } else if (ann.kind === "image") {
      try {
        const { bytes, mime } = dataUrlToBytes(ann.dataUrl);
        const embedded = mime.includes("jpeg") || mime.includes("jpg")
          ? await pdf.embedJpg(bytes)
          : await pdf.embedPng(bytes);
        pdfPage.drawImage(embedded, {
          x: toX(ann.x),
          y: toY(ann.y + ann.height),
          width: ann.width * width,
          height: ann.height * height,
          opacity,
        });
      } catch {
        // Skip invalid image annotation.
      }
    }
  }

  // 3. Page numbers
  if (settings.pageNumbers.enabled) {
    const font = await resolvePdfFont(pdf, fontCache, "helvetica", false, false);
    const label = formatPageNumberLabel(
      pageIndex,
      totalPages,
      settings.pageNumbers,
    );
    const size = settings.pageNumbers.size;
    const tw = font.widthOfTextAtSize(label, size);
    const pos = settings.pageNumbers.position;
    const x = pos.includes("right")
      ? originX + width - 36 - tw
      : pos.includes("left")
        ? originX + 36
        : originX + (width - tw) / 2;
    const y = pos.startsWith("top") ? originY + height - 26 - size : originY + 26;
    pdfPage.drawText(label, {
      x,
      y,
      size,
      font,
      color: hexToPdfRgb(settings.pageNumbers.color),
    });
  }

  // 4. Header & Footer
  if (settings.headerFooter.enabled) {
    const hf = settings.headerFooter;
    const font = await resolvePdfFont(pdf, fontCache, "helvetica", false, false);
    const size = hf.size;
    const color = hexToPdfRgb(hf.color);
    const headerY = originY + height - 22 - size;
    const footerY = originY + 22;

    if (hf.headerLeft) {
      pdfPage.drawText(hf.headerLeft, { x: originX + 36, y: headerY, size, font, color });
    }
    if (hf.headerCenter) {
      const tw = font.widthOfTextAtSize(hf.headerCenter, size);
      pdfPage.drawText(hf.headerCenter, {
        x: originX + (width - tw) / 2,
        y: headerY,
        size,
        font,
        color,
      });
    }
    if (hf.headerRight) {
      const tw = font.widthOfTextAtSize(hf.headerRight, size);
      pdfPage.drawText(hf.headerRight, {
        x: originX + width - 36 - tw,
        y: headerY,
        size,
        font,
        color,
      });
    }
    if (hf.footerLeft) {
      pdfPage.drawText(hf.footerLeft, { x: originX + 36, y: footerY, size, font, color });
    }
    if (hf.footerCenter) {
      const tw = font.widthOfTextAtSize(hf.footerCenter, size);
      pdfPage.drawText(hf.footerCenter, {
        x: originX + (width - tw) / 2,
        y: footerY,
        size,
        font,
        color,
      });
    }
    if (hf.footerRight) {
      const tw = font.widthOfTextAtSize(hf.footerRight, size);
      pdfPage.drawText(hf.footerRight, {
        x: originX + width - 36 - tw,
        y: footerY,
        size,
        font,
        color,
      });
    }
  }
}

async function loadImageElement(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load annotation image."));
    img.src = dataUrl;
  });
}

async function preloadAnnotationImages(
  pages: PdfPageItem[],
): Promise<Map<string, HTMLImageElement>> {
  const urls = new Set<string>();
  for (const page of pages) {
    for (const ann of page.annotations) {
      if (ann.kind === "image" && ann.dataUrl) urls.add(ann.dataUrl);
    }
  }
  const cache = new Map<string, HTMLImageElement>();
  await Promise.all(
    [...urls].map(async (url) => {
      try {
        cache.set(url, await loadImageElement(url));
      } catch {
        // Ignore broken image.
      }
    }),
  );
  return cache;
}

/**
 * Builds a vector PDF document from the studio state (used directly for PDF export,
 * and as the base input when flattening or rendering to images).
 */
export async function buildVectorPdfBytes(
  snapshot: PdfStudioSnapshot,
  sources: Map<string, PdfSourceDocument>,
  pageIndices?: number[],
  compressed = false,
): Promise<Uint8Array> {
  const { pages, settings } = snapshot;
  const selectedPages = pageIndices
    ? pageIndices.map((idx) => pages[idx]).filter(Boolean)
    : pages;

  if (!selectedPages.length) {
    throw new Error("There are no pages to export.");
  }

  // If the document is a single untouched source with form edits, apply form values directly on that source before copying.
  const loadedSources = new Map<string, PDFDocument>();
  for (const [id, src] of sources.entries()) {
    const doc = await PDFDocument.load(src.bytes, { ignoreEncryption: true });
    if (Object.keys(settings.formValues).length > 0) {
      try {
        const form = doc.getForm();
        for (const [name, val] of Object.entries(settings.formValues)) {
          try {
            const field = form.getField(name);
            if ("setText" in field && typeof val === "string") {
              (field as { setText: (v: string) => void }).setText(val);
            } else if (
              "check" in field &&
              "uncheck" in field &&
              typeof val === "boolean"
            ) {
              const cb = field as unknown as {
                check: () => void;
                uncheck: () => void;
              };
              if (val) cb.check();
              else cb.uncheck();
            } else if ("select" in field && typeof val === "string" && val) {
              (field as { select: (v: string) => void }).select(val);
            }
          } catch {
            // Field not in this source document.
          }
        }
        if (settings.flattenForms) {
          form.flatten();
        }
      } catch {
        // No form in this source.
      }
    }
    loadedSources.set(id, doc);
  }

  const output = await PDFDocument.create();
  const fontCache = new Map<string, PDFFont>();

  for (let i = 0; i < selectedPages.length; i++) {
    const item = selectedPages[i];
    let pdfPage: PDFPage;

    if (item.sourceId === "blank") {
      const size = item.blankSize ?? { width: 595.28, height: 841.89 };
      pdfPage = output.addPage([size.width, size.height]);
    } else {
      const srcDoc = loadedSources.get(item.sourceId);
      if (!srcDoc) throw new Error("Missing source PDF document.");
      const [copied] = await output.copyPages(srcDoc, [item.sourcePageIndex]);
      pdfPage = output.addPage(copied);
    }

    // Apply page rotation
    if (item.rotation) {
      const existingAngle = pdfPage.getRotation().angle;
      pdfPage.setRotation(degrees((existingAngle + item.rotation) % 360));
    }

    // Apply visual crop box (normalized top-left coordinates -> PDF crop box)
    if (item.crop) {
      const box = pdfPage.getCropBox();
      const cw = Math.max(10, box.width * item.crop.width);
      const ch = Math.max(10, box.height * item.crop.height);
      const cx = box.x + box.width * item.crop.x;
      const cy = box.y + box.height * (1 - item.crop.y - item.crop.height);
      pdfPage.setCropBox(cx, cy, cw, ch);
      pdfPage.setMediaBox(cx, cy, cw, ch);
    }

    // Apply document-wide page resize if requested
    if (settings.pageSize !== "original") {
      const target = PAGE_SIZE_POINTS[settings.pageSize];
      const box = pdfPage.getCropBox();
      if (
        Math.abs(box.width - target.width) > 1 ||
        Math.abs(box.height - target.height) > 1
      ) {
        const embedded = await output.embedPage(pdfPage);
        const resized = output.addPage([target.width, target.height]);
        const scale = Math.min(
          target.width / embedded.width,
          target.height / embedded.height,
        );
        const w = embedded.width * scale;
        const h = embedded.height * scale;
        resized.drawPage(embedded, {
          x: (target.width - w) / 2,
          y: (target.height - h) / 2,
          width: w,
          height: h,
        });
        // Replace previous page with resized page
        const prevIndex = output.getPageCount() - 2;
        output.removePage(prevIndex);
        pdfPage = resized;
      }
    }

    await drawVectorOverlaysOnPdfPage(
      output,
      pdfPage,
      item,
      i,
      selectedPages.length,
      settings,
      fontCache,
    );
  }

  // Apply metadata
  if (settings.metadata.title) output.setTitle(settings.metadata.title);
  if (settings.metadata.author) output.setAuthor(settings.metadata.author);
  if (settings.metadata.subject) output.setSubject(settings.metadata.subject);
  if (settings.metadata.keywords) {
    output.setKeywords(
      settings.metadata.keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean),
    );
  }
  output.setModificationDate(new Date());

  return output.save({ useObjectStreams: compressed });
}

/**
 * Rasterizes selected pages (or all pages) through pdfjs-dist so redactions and
 * annotations are permanently flattened into pixels and underlying text is gone.
 */
async function flattenPdfWithRedactions(
  snapshot: PdfStudioSnapshot,
  sources: Map<string, PdfSourceDocument>,
  scale: number,
  quality: number,
  onProgress?: (progress: number) => void,
): Promise<Uint8Array> {
  // First build a base PDF with page order, rotation, crop, resize, forms (WITHOUT annotations yet)
  const cleanSnapshot: PdfStudioSnapshot = {
    pages: snapshot.pages.map((p) => ({ ...p, annotations: [] })),
    settings: {
      ...snapshot.settings,
      watermark: { ...snapshot.settings.watermark, enabled: false },
      pageNumbers: { ...snapshot.settings.pageNumbers, enabled: false },
      headerFooter: { ...snapshot.settings.headerFooter, enabled: false },
    },
  };
  const baseBytes = await buildVectorPdfBytes(cleanSnapshot, sources);
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ data: baseBytes }).promise;
  const imageCache = await preloadAnnotationImages(snapshot.pages);
  const output = await PDFDocument.create();

  try {
    for (let i = 0; i < doc.numPages; i++) {
      onProgress?.((i + 0.2) / doc.numPages);
      const pdfPage = await doc.getPage(i + 1);
      const base = pdfPage.getViewport({ scale: 1 });
      const viewport = pdfPage.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable.");

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await pdfPage.render({ canvas, canvasContext: ctx, viewport }).promise;

      const pageItem = snapshot.pages[i];
      if (pageItem) {
        paintPdfOverlaysToCanvas(
          ctx,
          canvas.width,
          canvas.height,
          pageItem,
          i,
          snapshot.pages.length,
          snapshot.settings,
          imageCache,
        );
      }

      const jpgBlob = await canvasToBlob(canvas, "image/jpeg", quality);
      const embedded = await output.embedJpg(
        new Uint8Array(await jpgBlob.arrayBuffer()),
      );
      const outPage = output.addPage([base.width, base.height]);
      outPage.drawImage(embedded, {
        x: 0,
        y: 0,
        width: base.width,
        height: base.height,
      });
      onProgress?.((i + 1) / doc.numPages);
    }

    const { metadata } = snapshot.settings;
    if (metadata.title) output.setTitle(metadata.title);
    if (metadata.author) output.setAuthor(metadata.author);
    if (metadata.subject) output.setSubject(metadata.subject);
    if (metadata.keywords) {
      output.setKeywords(
        metadata.keywords
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean),
      );
    }
    output.setModificationDate(new Date());
    return output.save({ useObjectStreams: true });
  } finally {
    void doc.cleanup();
  }
}

/**
 * Builds a rasterized/flattened PDF directly from unlocked pdfjs proxies when
 * any source document was password-protected (since pdf-lib cannot decrypt
 * encrypted content streams directly).
 */
async function renderUnlockedSourcesToPdf(
  snapshot: PdfStudioSnapshot,
  sources: Map<string, PdfSourceDocument>,
  proxies: Map<string, PDFDocumentProxy>,
  scale: number,
  quality: number,
  pageIndices?: number[],
  onProgress?: (progress: number) => void,
): Promise<Uint8Array> {
  const selectedPages = pageIndices
    ? pageIndices.map((idx) => snapshot.pages[idx]).filter(Boolean)
    : snapshot.pages;
  if (!selectedPages.length) {
    throw new Error("There are no pages to export.");
  }

  const imageCache = await preloadAnnotationImages(selectedPages);
  const output = await PDFDocument.create();

  for (let i = 0; i < selectedPages.length; i++) {
    onProgress?.((i + 0.2) / selectedPages.length);
    const pageItem = selectedPages[i];
    let widthPt = pageItem.blankSize?.width ?? 595.28;
    let heightPt = pageItem.blankSize?.height ?? 841.89;

    const canvas = document.createElement("canvas");
    if (pageItem.sourceId === "blank") {
      const swapped = pageItem.rotation === 90 || pageItem.rotation === 270;
      if (swapped) [widthPt, heightPt] = [heightPt, widthPt];
      canvas.width = Math.ceil(widthPt * scale);
      canvas.height = Math.ceil(heightPt * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable.");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      const proxy = proxies.get(pageItem.sourceId);
      const src = sources.get(pageItem.sourceId);
      let resolvedProxy = proxy;
      if (!resolvedProxy && src) {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        resolvedProxy = await pdfjs.getDocument({
          data: src.bytes.slice(),
          password: src.password,
        }).promise;
      }
      if (!resolvedProxy) throw new Error("Missing unlocked PDF source.");
      const pdfPage = await resolvedProxy.getPage(pageItem.sourcePageIndex + 1);
      const totalRot = ((pdfPage.rotate || 0) + pageItem.rotation) % 360;
      const base = pdfPage.getViewport({ scale: 1, rotation: totalRot });
      widthPt = base.width;
      heightPt = base.height;
      const viewport = pdfPage.getViewport({ scale, rotation: totalRot });
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable.");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await pdfPage.render({ canvas, canvasContext: ctx, viewport }).promise;
    }

    const ctx = canvas.getContext("2d");
    if (ctx) {
      paintPdfOverlaysToCanvas(
        ctx,
        canvas.width,
        canvas.height,
        pageItem,
        i,
        selectedPages.length,
        snapshot.settings,
        imageCache,
      );
    }

    // Apply crop if present
    let finalCanvas = canvas;
    if (pageItem.crop) {
      const cx = Math.floor(pageItem.crop.x * canvas.width);
      const cy = Math.floor(pageItem.crop.y * canvas.height);
      const cw = Math.max(10, Math.ceil(pageItem.crop.width * canvas.width));
      const ch = Math.max(10, Math.ceil(pageItem.crop.height * canvas.height));
      const cropped = document.createElement("canvas");
      cropped.width = cw;
      cropped.height = ch;
      cropped.getContext("2d")?.drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
      finalCanvas = cropped;
      widthPt = widthPt * pageItem.crop.width;
      heightPt = heightPt * pageItem.crop.height;
    }

    const jpgBlob = await canvasToBlob(finalCanvas, "image/jpeg", quality);
    const embedded = await output.embedJpg(
      new Uint8Array(await jpgBlob.arrayBuffer()),
    );
    const target =
      snapshot.settings.pageSize !== "original"
        ? PAGE_SIZE_POINTS[snapshot.settings.pageSize]
        : { width: widthPt, height: heightPt };
    const outPage = output.addPage([target.width, target.height]);
    const fit = Math.min(target.width / widthPt, target.height / heightPt);
    const drawW = widthPt * fit;
    const drawH = heightPt * fit;
    outPage.drawImage(embedded, {
      x: (target.width - drawW) / 2,
      y: (target.height - drawH) / 2,
      width: drawW,
      height: drawH,
    });
    onProgress?.((i + 1) / selectedPages.length);
  }

  const { metadata } = snapshot.settings;
  if (metadata.title) output.setTitle(metadata.title);
  if (metadata.author) output.setAuthor(metadata.author);
  if (metadata.subject) output.setSubject(metadata.subject);
  if (metadata.keywords) {
    output.setKeywords(
      metadata.keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean),
    );
  }
  output.setModificationDate(new Date());
  return output.save({ useObjectStreams: true });
}

export async function exportPdfStudioDocument(
  snapshot: PdfStudioSnapshot,
  sources: Map<string, PdfSourceDocument>,
  options: PdfExportOptions,
): Promise<{ blob: Blob; filename: string }> {
  const baseName = (options.filename ?? "document").replace(/\.pdf$/i, "");
  const scale = options.scale ?? 2;
  const quality = options.quality ?? 0.92;
  const hasProtectedSource = [...sources.values()].some((s) => s.wasProtected);

  const finalizePdf = async (
    bytes: Uint8Array,
    suffix: string,
  ): Promise<{ blob: Blob; filename: string }> => {
    const finalBytes = options.password
      ? await encryptPdfBytes(bytes, { userPassword: options.password })
      : bytes;
    const tag = options.password ? `${suffix}-protected` : suffix;
    return {
      blob: new Blob([finalBytes as BlobPart], { type: "application/pdf" }),
      filename: `${baseName}-${tag}.pdf`,
    };
  };

  if (options.format === "pdf" || options.format === "pdf-compressed") {
    const hasRedactions = snapshot.pages.some((p) =>
      p.annotations.some((a) => a.kind === "redact"),
    );

    if (hasProtectedSource && options.proxies) {
      const bytes = await renderUnlockedSourcesToPdf(
        snapshot,
        sources,
        options.proxies,
        Math.max(1.8, scale),
        quality,
        options.pageIndices,
        options.onProgress,
      );
      return finalizePdf(
        bytes,
        hasRedactions ? "redacted" : options.password ? "edited" : "unlocked",
      );
    }

    // If any page has permanent redactions, flatten so redacted text is truly destroyed!
    if (hasRedactions && !options.pageIndices) {
      const bytes = await flattenPdfWithRedactions(
        snapshot,
        sources,
        Math.max(1.5, scale),
        quality,
        options.onProgress,
      );
      return finalizePdf(bytes, "redacted");
    }

    options.onProgress?.(0.3);
    const bytes = await buildVectorPdfBytes(
      snapshot,
      sources,
      options.pageIndices,
      options.format === "pdf-compressed",
    );
    options.onProgress?.(1);
    return finalizePdf(
      bytes,
      options.format === "pdf-compressed" ? "compressed" : "edited",
    );
  }

  if (options.format === "pdf-flat") {
    const bytes =
      hasProtectedSource && options.proxies
        ? await renderUnlockedSourcesToPdf(
            snapshot,
            sources,
            options.proxies,
            scale,
            quality,
            options.pageIndices,
            options.onProgress,
          )
        : await flattenPdfWithRedactions(
            snapshot,
            sources,
            scale,
            quality,
            options.onProgress,
          );
    return finalizePdf(bytes, "flattened");
  }

  if (options.format === "split-zip") {
    const zip = new JSZip();
    const groups =
      options.splitRanges && options.splitRanges.length > 0
        ? options.splitRanges
        : snapshot.pages.map((_, idx) => [idx]);

    for (let i = 0; i < groups.length; i++) {
      options.onProgress?.((i + 0.5) / groups.length);
      const partBytes = await buildVectorPdfBytes(snapshot, sources, groups[i]);
      const name =
        options.splitRanges && options.splitRanges.length > 0
          ? `${baseName}-part-${i + 1}.pdf`
          : `${baseName}-page-${String(i + 1).padStart(3, "0")}.pdf`;
      zip.file(name, partBytes);
    }
    options.onProgress?.(1);
    const blob = await zip.generateAsync({ type: "blob" });
    return { blob, filename: `${baseName}-split.zip` };
  }

  if (options.format === "png-zip" || options.format === "jpeg-zip") {
    const mime = options.format === "png-zip" ? "image/png" : "image/jpeg";
    const ext = options.format === "png-zip" ? "png" : "jpg";
    const baseBytes = await buildVectorPdfBytes(
      snapshot,
      sources,
      options.pageIndices,
    );
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    const doc = await pdfjs.getDocument({ data: baseBytes }).promise;
    const zip = new JSZip();

    try {
      for (let i = 1; i <= doc.numPages; i++) {
        options.onProgress?.((i - 0.5) / doc.numPages);
        const page = await doc.getPage(i);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable.");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvas, canvasContext: ctx, viewport }).promise;
        const blob = await canvasToBlob(canvas, mime, quality);
        zip.file(`page-${String(i).padStart(3, "0")}.${ext}`, blob);
        options.onProgress?.(i / doc.numPages);
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      return { blob: zipBlob, filename: `${baseName}-pages.zip` };
    } finally {
      void doc.cleanup();
    }
  }

  // Plain text extraction (uses unlocked proxies when available so protected PDFs work too)
  if (options.proxies && options.proxies.size > 0) {
    const selectedPages = options.pageIndices
      ? options.pageIndices.map((idx) => snapshot.pages[idx]).filter(Boolean)
      : snapshot.pages;
    const chunks: string[] = [];
    for (let i = 0; i < selectedPages.length; i++) {
      options.onProgress?.((i + 1) / selectedPages.length);
      const pageItem = selectedPages[i];
      const parts: string[] = [];
      if (pageItem.sourceId !== "blank") {
        const proxy = options.proxies.get(pageItem.sourceId);
        if (proxy) {
          const page = await proxy.getPage(pageItem.sourcePageIndex + 1);
          const content = await page.getTextContent();
          const text = content.items
            .map((item) => ("str" in item ? item.str : ""))
            .join(" ")
            .trim();
          if (text) parts.push(text);
        }
      }
      for (const ann of pageItem.annotations) {
        if ((ann.kind === "text" || ann.kind === "text-edit") && ann.text.trim()) {
          parts.push(ann.text.trim());
        }
      }
      chunks.push(`--- Page ${i + 1} ---\n${parts.join("\n")}`);
    }
    const blob = new Blob([chunks.join("\n\n")], {
      type: "text/plain;charset=utf-8",
    });
    return { blob, filename: `${baseName}.txt` };
  }

  const baseBytes = await buildVectorPdfBytes(
    snapshot,
    sources,
    options.pageIndices,
  );
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ data: baseBytes }).promise;
  try {
    const chunks: string[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      options.onProgress?.(i / doc.numPages);
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      const text = content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ");
      chunks.push(`--- Page ${i} ---\n${text}`);
    }
    const blob = new Blob([chunks.join("\n\n")], {
      type: "text/plain;charset=utf-8",
    });
    return { blob, filename: `${baseName}.txt` };
  } finally {
    void doc.cleanup();
  }
}

export async function extractTextFromPdfBytes(
  bytes: Uint8Array,
): Promise<string[]> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ data: bytes }).promise;
  try {
    const pages: string[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      const text = content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ");
      pages.push(text);
    }
    return pages;
  } finally {
    void doc.cleanup();
  }
}
