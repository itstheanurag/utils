import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import type { Field } from "./forms";
import {
  canvasToBlob,
  clamp,
  formatBytes,
  loadImage,
  readFileAsDataURL,
  toNumber,
} from "../utils";

export type ImageOutput = {
  previewUrl?: string;
  blob?: Blob;
  filename?: string;
  text?: string;
  files?: Array<{ name: string; blob: Blob }>;
  meta?: string;
};

type Options = Record<string, string | number | boolean | undefined>;

const FORMATS: Record<string, { mime: string; ext: string }> = {
  png: { mime: "image/png", ext: "png" },
  jpeg: { mime: "image/jpeg", ext: "jpg" },
  webp: { mime: "image/webp", ext: "webp" },
};

function formatFromOption(
  value: unknown,
  fallback = "png",
): { mime: string; ext: string } {
  return FORMATS[String(value ?? fallback)] ?? FORMATS[fallback];
}

function baseName(file: File): string {
  return file.name.replace(/\.[^.]+$/, "") || "image";
}

function canvas(width: number, height: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(width));
  c.height = Math.max(1, Math.round(height));
  return c;
}

function ctxOf(canvasEl: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvasEl.getContext("2d");
  if (!context) throw new Error("Canvas is not available in this browser.");
  return context;
}

function drawImageTo(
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

function roundedRect(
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

function wrapText(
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

export const imageFields: Record<string, Field[]> = {
  resize: [],
  "strip-metadata": [
    {
      key: "format",
      label: "Output format",
      type: "select",
      defaultValue: "jpeg",
      options: [
        { value: "jpeg", label: "JPEG" },
        { value: "png", label: "PNG" },
        { value: "webp", label: "WebP" },
      ],
    },
    {
      key: "quality",
      label: "Quality",
      type: "range",
      defaultValue: 0.92,
      min: 0.5,
      max: 1,
      step: 0.01,
    },
  ],
  compress: [
    {
      key: "format",
      label: "Output format",
      type: "select",
      defaultValue: "webp",
      options: [
        { value: "webp", label: "WebP" },
        { value: "jpeg", label: "JPEG" },
        { value: "png", label: "PNG" },
      ],
    },
    {
      key: "quality",
      label: "Quality",
      type: "range",
      defaultValue: 0.8,
      min: 0.1,
      max: 1,
      step: 0.05,
    },
    {
      key: "maxWidth",
      label: "Max width (optional)",
      type: "number",
      defaultValue: 0,
      min: 0,
      suffix: "px",
    },
  ],
  convert: [
    {
      key: "format",
      label: "Convert to",
      type: "select",
      defaultValue: "webp",
      options: [
        { value: "webp", label: "WebP" },
        { value: "jpeg", label: "JPEG" },
        { value: "png", label: "PNG" },
      ],
    },
    {
      key: "quality",
      label: "Quality",
      type: "range",
      defaultValue: 0.92,
      min: 0.1,
      max: 1,
      step: 0.01,
    },
  ],
  crop: [],
  rotate: [
    {
      key: "angle",
      label: "Rotation",
      type: "select",
      defaultValue: "90",
      options: [
        { value: "90", label: "90° clockwise" },
        { value: "180", label: "180°" },
        { value: "270", label: "270° clockwise" },
      ],
    },
  ],
  flip: [
    {
      key: "direction",
      label: "Flip",
      type: "select",
      defaultValue: "horizontal",
      options: [
        { value: "horizontal", label: "Horizontal" },
        { value: "vertical", label: "Vertical" },
        { value: "both", label: "Both" },
      ],
    },
  ],
  to_pdf: [],
  favicon: [],
  split: [
    {
      key: "rows",
      label: "Rows",
      type: "number",
      defaultValue: 2,
      min: 1,
      max: 12,
    },
    {
      key: "cols",
      label: "Columns",
      type: "number",
      defaultValue: 2,
      min: 1,
      max: 12,
    },
  ],
  ascii: [
    {
      key: "width",
      label: "Character width",
      type: "range",
      defaultValue: 100,
      min: 30,
      max: 220,
      step: 5,
    },
    {
      key: "invert",
      label: "Invert brightness",
      type: "checkbox",
      defaultValue: false,
    },
  ],
  metadata: [],
  upscale: [
    {
      key: "factor",
      label: "Scale factor",
      type: "select",
      defaultValue: "2",
      options: [
        { value: "2", label: "2×" },
        { value: "3", label: "3×" },
        { value: "4", label: "4×" },
      ],
    },
  ],
  watermark: [
    {
      key: "text",
      label: "Watermark text",
      type: "text",
      defaultValue: "© Your Name",
      full: true,
    },
    {
      key: "fontSize",
      label: "Font size",
      type: "number",
      defaultValue: 48,
      min: 8,
      max: 300,
      suffix: "px",
    },
    { key: "color", label: "Colour", type: "color", defaultValue: "#ffffff" },
    {
      key: "opacity",
      label: "Opacity",
      type: "range",
      defaultValue: 0.65,
      min: 0.05,
      max: 1,
      step: 0.05,
    },
    {
      key: "position",
      label: "Position",
      type: "select",
      defaultValue: "bottom-right",
      options: [
        { value: "bottom-right", label: "Bottom right" },
        { value: "bottom-left", label: "Bottom left" },
        { value: "top-right", label: "Top right" },
        { value: "top-left", label: "Top left" },
        { value: "center", label: "Centre" },
      ],
    },
  ],
  border: [
    {
      key: "borderWidth",
      label: "Border width",
      type: "number",
      defaultValue: 24,
      min: 0,
      max: 500,
      suffix: "px",
    },
    {
      key: "color",
      label: "Border colour",
      type: "color",
      defaultValue: "#ffffff",
    },
  ],
  circle: [],
  rounded: [
    {
      key: "radius",
      label: "Corner radius",
      type: "range",
      defaultValue: 20,
      min: 0,
      max: 50,
      step: 1,
      suffix: "%",
    },
  ],
  backdrop: [
    {
      key: "color",
      label: "Background colour",
      type: "color",
      defaultValue: "#f4cf6a",
    },
    {
      key: "padding",
      label: "Padding",
      type: "range",
      defaultValue: 48,
      min: 0,
      max: 300,
      step: 4,
      suffix: "px",
    },
    {
      key: "radius",
      label: "Image radius",
      type: "range",
      defaultValue: 12,
      min: 0,
      max: 120,
      step: 2,
      suffix: "px",
    },
  ],
  "remove-bg": [
    {
      key: "tolerance",
      label: "Colour tolerance",
      type: "range",
      defaultValue: 26,
      min: 4,
      max: 120,
      step: 2,
    },
    {
      key: "softness",
      label: "Edge softness",
      type: "range",
      defaultValue: 12,
      min: 0,
      max: 60,
      step: 2,
    },
  ],
  straighten: [
    {
      key: "angle",
      label: "Angle",
      type: "range",
      defaultValue: 0,
      min: -45,
      max: 45,
      step: 0.5,
      suffix: "°",
    },
  ],
  "social-resize": [
    {
      key: "preset",
      label: "Platform size",
      type: "select",
      defaultValue: "ig-square",
      options: [
        { value: "ig-square", label: "Instagram post — 1080×1080" },
        { value: "ig-portrait", label: "Instagram portrait — 1080×1350" },
        { value: "ig-story", label: "Story / Reel — 1080×1920" },
        { value: "x-post", label: "X post — 1600×900" },
        { value: "linkedin", label: "LinkedIn post — 1200×627" },
        { value: "youtube", label: "YouTube thumbnail — 1280×720" },
        { value: "facebook", label: "Facebook post — 1200×630" },
      ],
    },
    {
      key: "fit",
      label: "Fit",
      type: "select",
      defaultValue: "cover",
      options: [
        { value: "cover", label: "Cover (crop)" },
        { value: "contain", label: "Contain (pad)" },
      ],
    },
    {
      key: "background",
      label: "Padding colour",
      type: "color",
      defaultValue: "#ffffff",
    },
  ],
  webp: [
    {
      key: "quality",
      label: "WebP quality",
      type: "range",
      defaultValue: 0.85,
      min: 0.1,
      max: 1,
      step: 0.05,
    },
  ],
  "compress-size": [
    {
      key: "targetKB",
      label: "Target size",
      type: "number",
      defaultValue: 200,
      min: 10,
      max: 20000,
      suffix: "KB",
    },
    {
      key: "format",
      label: "Output format",
      type: "select",
      defaultValue: "webp",
      options: [
        { value: "webp", label: "WebP" },
        { value: "jpeg", label: "JPEG" },
      ],
    },
  ],
  filter: [
    {
      key: "preset",
      label: "Look",
      type: "select",
      defaultValue: "warm",
      options: [
        { value: "warm", label: "Warm" },
        { value: "cool", label: "Cool" },
        { value: "cinematic", label: "Cinematic" },
        { value: "fade", label: "Faded film" },
        { value: "noir", label: "Noir" },
        { value: "vivid", label: "Vivid" },
      ],
    },
  ],
  "filter-vintage": [],
  grayscale: [],
  sepia: [],
  enhance: [],
  sharpen: [],
  blur: [
    {
      key: "radius",
      label: "Blur radius",
      type: "range",
      defaultValue: 4,
      min: 0.5,
      max: 30,
      step: 0.5,
      suffix: "px",
    },
  ],
  pixelate: [
    {
      key: "size",
      label: "Pixel size",
      type: "range",
      defaultValue: 12,
      min: 2,
      max: 80,
      step: 1,
    },
  ],
  vignette: [
    {
      key: "strength",
      label: "Strength",
      type: "range",
      defaultValue: 0.55,
      min: 0.1,
      max: 0.95,
      step: 0.05,
    },
  ],
  sketch: [],
  text: [
    {
      key: "text",
      label: "Overlay text",
      type: "text",
      defaultValue: "Your text here",
      full: true,
    },
    {
      key: "fontSize",
      label: "Font size",
      type: "number",
      defaultValue: 64,
      min: 8,
      max: 300,
      suffix: "px",
    },
    {
      key: "color",
      label: "Text colour",
      type: "color",
      defaultValue: "#ffffff",
    },
    {
      key: "position",
      label: "Position",
      type: "select",
      defaultValue: "center",
      options: [
        { value: "center", label: "Centre" },
        { value: "top", label: "Top" },
        { value: "bottom", label: "Bottom" },
      ],
    },
  ],
  "watermark-image": [
    {
      key: "position",
      label: "Position",
      type: "select",
      defaultValue: "bottom-right",
      options: [
        { value: "bottom-right", label: "Bottom right" },
        { value: "bottom-left", label: "Bottom left" },
        { value: "top-right", label: "Top right" },
        { value: "top-left", label: "Top left" },
        { value: "center", label: "Centre" },
      ],
    },
    {
      key: "opacity",
      label: "Opacity",
      type: "range",
      defaultValue: 0.6,
      min: 0.05,
      max: 1,
      step: 0.05,
    },
    {
      key: "scale",
      label: "Logo width",
      type: "range",
      defaultValue: 22,
      min: 5,
      max: 60,
      step: 1,
      suffix: "%",
    },
  ],
  passport: [
    {
      key: "preset",
      label: "Document size",
      type: "select",
      defaultValue: "35x45",
      options: [
        { value: "35x45", label: "Passport 35×45 mm" },
        { value: "2x2", label: "US passport 2×2 in" },
        { value: "50x70", label: "Canada 50×70 mm" },
      ],
    },
  ],
  profile: [
    {
      key: "style",
      label: "Style",
      type: "select",
      defaultValue: "circle",
      options: [
        { value: "circle", label: "Circle" },
        { value: "square", label: "Rounded square" },
        { value: "ring", label: "Circle with ring" },
      ],
    },
  ],
  polaroid: [
    {
      key: "caption",
      label: "Caption",
      type: "text",
      defaultValue: "a good day",
      full: true,
    },
    {
      key: "color",
      label: "Frame colour",
      type: "color",
      defaultValue: "#fbfaf5",
    },
  ],
  collage: [
    {
      key: "layout",
      label: "Layout",
      type: "select",
      defaultValue: "grid",
      options: [
        { value: "grid", label: "Grid" },
        { value: "strip", label: "Horizontal strip" },
        { value: "column", label: "Vertical stack" },
      ],
    },
    {
      key: "cols",
      label: "Columns (grid)",
      type: "number",
      defaultValue: 2,
      min: 1,
      max: 4,
    },
    {
      key: "aspect",
      label: "Output shape",
      type: "select",
      defaultValue: "auto",
      full: true,
      options: [
        { value: "auto", label: "Fit the photos" },
        { value: "square", label: "Square 1:1" },
        { value: "portrait", label: "Portrait 4:5" },
        { value: "landscape", label: "Landscape 16:9" },
        { value: "story", label: "Story 9:16" },
      ],
    },
    {
      key: "fit",
      label: "Photo fit",
      type: "select",
      defaultValue: "cover",
      full: true,
      options: [
        { value: "cover", label: "Fill the cell (crop)" },
        { value: "contain", label: "Fit inside (letterbox)" },
      ],
    },
    {
      key: "gap",
      label: "Gap",
      type: "number",
      defaultValue: 16,
      min: 0,
      max: 100,
      suffix: "px",
    },
    {
      key: "padding",
      label: "Outer padding",
      type: "number",
      defaultValue: 0,
      min: 0,
      max: 160,
      suffix: "px",
    },
    {
      key: "radius",
      label: "Corner radius",
      type: "number",
      defaultValue: 0,
      min: 0,
      max: 120,
      suffix: "px",
    },
    {
      key: "background",
      label: "Background",
      type: "color",
      defaultValue: "#f5f3ec",
    },
    {
      key: "format",
      label: "Output format",
      type: "select",
      defaultValue: "png",
      options: [
        { value: "png", label: "PNG" },
        { value: "jpeg", label: "JPEG" },
        { value: "webp", label: "WebP" },
      ],
    },
    {
      key: "quality",
      label: "Quality",
      type: "range",
      defaultValue: 0.92,
      min: 0.6,
      max: 1,
      step: 0.02,
    },
  ],
};

const SOCIAL_SIZES: Record<string, [number, number]> = {
  "ig-square": [1080, 1080],
  "ig-portrait": [1080, 1350],
  "ig-story": [1080, 1920],
  "x-post": [1600, 900],
  linkedin: [1200, 627],
  youtube: [1280, 720],
  facebook: [1200, 630],
};

export async function processImage(
  op: string,
  files: File[],
  options: Options = {},
  textInput = "",
): Promise<ImageOutput> {
  if (op === "from-base64") {
    const source = textInput.trim() || String(options.base64 ?? "");
    if (!source)
      throw new Error("Paste a Base64 image string or data URI first.");
    const dataUrl = source.startsWith("data:")
      ? source
      : `data:image/png;base64,${source.replace(/\s/g, "")}`;
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    return {
      blob,
      filename: "decoded-image.png",
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (!files.length) throw new Error("Choose an image first.");
  const file = files[0];
  const image = await loadImage(file);
  const name = baseName(file);

  if (op === "metadata") {
    const ratio = image.naturalWidth / image.naturalHeight;
    const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
    const divisor = gcd(image.naturalWidth, image.naturalHeight);
    return {
      text: `File: ${file.name}\nFormat: ${file.type || "unknown"}\nFile size: ${formatBytes(file.size)}\nWidth: ${image.naturalWidth}px\nHeight: ${image.naturalHeight}px\nAspect ratio: ${image.naturalWidth / divisor}:${image.naturalHeight / divisor} (${ratio.toFixed(2)})\nMegapixels: ${((image.naturalWidth * image.naturalHeight) / 1_000_000).toFixed(2)} MP\nOrientation: ${ratio > 1.02 ? "Landscape" : ratio < 0.98 ? "Portrait" : "Square"}`,
      previewUrl: URL.createObjectURL(file),
    };
  }

  if (op === "color-picker") {
    return {
      previewUrl: URL.createObjectURL(file),
      text: "Click anywhere on the preview to sample a colour.",
    };
  }

  if (op === "to-base64") {
    const dataUrl = await readFileAsDataURL(file);
    return {
      text: dataUrl,
      meta: `${formatBytes(file.size)} → ${formatBytes(dataUrl.length)} Base64`,
    };
  }

  if (op === "ascii") {
    const width = clamp(toNumber(options.width, 100), 20, 240);
    const chars = options.invert ? "@%#*+=-:. " : " .:-=+*#%@";
    const height = Math.max(
      1,
      Math.round((image.naturalHeight / image.naturalWidth) * width * 0.48),
    );
    const c = canvas(width, height);
    const context = ctxOf(c);
    context.drawImage(image, 0, 0, width, height);
    const data = context.getImageData(0, 0, width, height).data;
    const lines: string[] = [];
    for (let y = 0; y < height; y++) {
      let line = "";
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const luminance =
          (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
        line +=
          chars[
            Math.min(
              chars.length - 1,
              Math.round(luminance * (chars.length - 1)),
            )
          ];
      }
      lines.push(line);
    }
    return { text: lines.join("\n") };
  }

  if (op === "to-pdf") {
    const pdf = await PDFDocument.create();
    for (const selected of files) {
      const img = await loadImage(selected);
      const maxWidth = 595;
      const maxHeight = 842;
      const scale = Math.min(
        maxWidth / img.naturalWidth,
        maxHeight / img.naturalHeight,
        1,
      );
      const width = img.naturalWidth * scale;
      const height = img.naturalHeight * scale;
      const page = pdf.addPage([595, 842]);
      const normalized = canvas(img.naturalWidth, img.naturalHeight);
      drawImageTo(normalized, img);
      const pngBytes = await canvasToBlob(normalized, "image/png");
      const embedded = await pdf.embedPng(await pngBytes.arrayBuffer());
      page.drawImage(embedded, {
        x: (595 - width) / 2,
        y: (842 - height) / 2,
        width,
        height,
      });
    }
    const bytes = await pdf.save();
    const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
    return { blob, filename: "images.pdf" };
  }

  if (op === "favicon") {
    const zip = new JSZip();
    const sizes = [16, 32, 48, 64, 128, 180, 192, 512];
    const square = Math.min(image.naturalWidth, image.naturalHeight);
    for (const size of sizes) {
      const c = canvas(size, size);
      const context = ctxOf(c);
      context.drawImage(
        image,
        (image.naturalWidth - square) / 2,
        (image.naturalHeight - square) / 2,
        square,
        square,
        0,
        0,
        size,
        size,
      );
      const blob = await canvasToBlob(c, "image/png");
      zip.file(`favicon-${size}x${size}.png`, blob);
    }
    const manifest = {
      name: "Site",
      short_name: "Site",
      icons: sizes.map((size) => ({
        src: `/favicon-${size}x${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
      })),
      theme_color: "#ffffff",
      background_color: "#ffffff",
      display: "standalone",
    };
    zip.file("site.webmanifest", JSON.stringify(manifest, null, 2));
    zip.file(
      "favicon-snippet.html",
      '<link rel="icon" href="/favicon-32x32.png" sizes="32x32">\n<link rel="apple-touch-icon" href="/favicon-180x180.png">\n<link rel="manifest" href="/site.webmanifest">',
    );
    const blob = await zip.generateAsync({ type: "blob" });
    return {
      blob,
      filename: "favicon-kit.zip",
      meta: "8 PNG icons + manifest + HTML snippet",
    };
  }

  if (op === "split") {
    const rows = clamp(toNumber(options.rows, 2), 1, 12);
    const cols = clamp(toNumber(options.cols, 2), 1, 12);
    const tileW = Math.floor(image.naturalWidth / cols);
    const tileH = Math.floor(image.naturalHeight / rows);
    const zip = new JSZip();
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const c = canvas(tileW, tileH);
        ctxOf(c).drawImage(
          image,
          col * tileW,
          row * tileH,
          tileW,
          tileH,
          0,
          0,
          tileW,
          tileH,
        );
        zip.file(
          `${name}-r${row + 1}-c${col + 1}.png`,
          await canvasToBlob(c, "image/png"),
        );
      }
    }
    const blob = await zip.generateAsync({ type: "blob" });
    return {
      blob,
      filename: `${name}-tiles.zip`,
      meta: `${rows * cols} tiles`,
    };
  }

  if (op === "collage") {
    if (files.length < 2)
      throw new Error("Choose at least two photos for a collage.");
    const layout = String(options.layout ?? "grid");
    const aspect = String(options.aspect ?? "auto");
    const fit = String(options.fit ?? "cover");
    const requestedCols = clamp(Math.round(toNumber(options.cols, 2)), 1, 4);
    const gap = clamp(Math.round(toNumber(options.gap, 16)), 0, 100);
    const padding = clamp(Math.round(toNumber(options.padding, 0)), 0, 160);
    const radius = clamp(Math.round(toNumber(options.radius, 0)), 0, 120);
    const count = Math.min(files.length, 6);
    const cols =
      layout === "strip" ? count : layout === "column" ? 1 : requestedCols;
    const rows = Math.ceil(count / cols);
    const format = formatFromOption(options.format, "png");
    const quality = clamp(toNumber(options.quality, 0.92), 0.6, 1);

    const aspectSizes: Record<string, [number, number]> = {
      square: [1600, 1600],
      portrait: [1600, 2000],
      landscape: [1920, 1080],
      story: [1080, 1920],
    };

    let width: number;
    let height: number;
    let cellW: number;
    let cellH: number;
    const preset = aspectSizes[aspect];
    if (preset) {
      [width, height] = preset;
      const availableW = width - padding * 2 - Math.max(0, cols - 1) * gap;
      const availableH = height - padding * 2 - Math.max(0, rows - 1) * gap;
      cellW = availableW / cols;
      cellH = availableH / rows;
    } else {
      cellW = 700;
      cellH = 700;
      width = padding * 2 + cols * cellW + Math.max(0, cols - 1) * gap;
      height = padding * 2 + rows * cellH + Math.max(0, rows - 1) * gap;
    }

    const c = canvas(Math.round(width), Math.round(height));
    const context = ctxOf(c);
    context.fillStyle = String(options.background ?? "#f5f3ec");
    context.fillRect(0, 0, c.width, c.height);

    for (let index = 0; index < count; index++) {
      const img = await loadImage(files[index]);
      const x = padding + (index % cols) * (cellW + gap);
      const y = padding + Math.floor(index / cols) * (cellH + gap);
      context.save();
      if (radius > 0) {
        roundedRect(context, x, y, cellW, cellH, radius);
        context.clip();
      }
      if (fit === "contain") {
        const scale = Math.min(
          cellW / img.naturalWidth,
          cellH / img.naturalHeight,
        );
        const drawW = img.naturalWidth * scale;
        const drawH = img.naturalHeight * scale;
        context.drawImage(
          img,
          x + (cellW - drawW) / 2,
          y + (cellH - drawH) / 2,
          drawW,
          drawH,
        );
      } else {
        const scale = Math.max(
          cellW / img.naturalWidth,
          cellH / img.naturalHeight,
        );
        const sourceW = cellW / scale;
        const sourceH = cellH / scale;
        context.drawImage(
          img,
          (img.naturalWidth - sourceW) / 2,
          (img.naturalHeight - sourceH) / 2,
          sourceW,
          sourceH,
          x,
          y,
          cellW,
          cellH,
        );
      }
      context.restore();
    }

    const blob = await canvasToBlob(c, format.mime, quality);
    return {
      blob,
      filename: `${name}-collage.${format.ext}`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${c.width}×${c.height}px · ${count} photos`,
    };
  }

  if (op === "watermark-image") {
    if (files.length < 2)
      throw new Error(
        "Choose the base image first, then add a logo as the second file.",
      );
    const logo = await loadImage(files[1]);
    const c = canvas(image.naturalWidth, image.naturalHeight);
    const context = ctxOf(c);
    context.drawImage(image, 0, 0);
    const scale = clamp(toNumber(options.scale, 22), 5, 60) / 100;
    const logoW = image.naturalWidth * scale;
    const logoH = logoW * (logo.naturalHeight / logo.naturalWidth);
    const margin = Math.round(
      Math.min(image.naturalWidth, image.naturalHeight) * 0.04,
    );
    const position = String(options.position ?? "bottom-right");
    let x = margin;
    let y = margin;
    if (position.includes("right")) x = image.naturalWidth - logoW - margin;
    if (position.includes("bottom")) y = image.naturalHeight - logoH - margin;
    if (position === "center") {
      x = (image.naturalWidth - logoW) / 2;
      y = (image.naturalHeight - logoH) / 2;
    }
    context.globalAlpha = clamp(toNumber(options.opacity, 0.6), 0.05, 1);
    context.drawImage(logo, x, y, logoW, logoH);
    context.globalAlpha = 1;
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-watermarked.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (op === "passport") {
    const [wMm, hMm] = String(options.preset ?? "35x45")
      .split("x")
      .map(Number);
    const dpi = 300;
    const width = Math.round(((wMm || 35) / 25.4) * dpi);
    const height = Math.round(((hMm || 45) / 25.4) * dpi);
    const c = canvas(width, height);
    const context = ctxOf(c);
    const targetRatio = width / height;
    const sourceRatio = image.naturalWidth / image.naturalHeight;
    let sw = image.naturalWidth;
    let sh = image.naturalHeight;
    if (sourceRatio > targetRatio) sw = sh * targetRatio;
    else sh = sw / targetRatio;
    context.drawImage(
      image,
      (image.naturalWidth - sw) / 2,
      (image.naturalHeight - sh) / 2,
      sw,
      sh,
      0,
      0,
      width,
      height,
    );
    const blob = await canvasToBlob(c, "image/jpeg", 0.95);
    return {
      blob,
      filename: `${name}-passport.jpg`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${width}×${height}px at 300 DPI`,
    };
  }

  if (op === "polaroid") {
    const caption = String(options.caption ?? "");
    const frame = Math.round(
      Math.min(image.naturalWidth, image.naturalHeight) * 0.06,
    );
    const bottom = Math.round(frame * 4.5);
    const c = canvas(
      image.naturalWidth + frame * 2,
      image.naturalHeight + frame + bottom,
    );
    const context = ctxOf(c);
    context.fillStyle = String(options.color ?? "#fbfaf5");
    context.fillRect(0, 0, c.width, c.height);
    context.drawImage(
      image,
      frame,
      frame,
      image.naturalWidth,
      image.naturalHeight,
    );
    if (caption) {
      context.fillStyle = "#2a2a26";
      context.font = `${Math.max(20, Math.round(frame * 1.1))}px Georgia, serif`;
      context.textAlign = "center";
      context.fillText(
        caption,
        c.width / 2,
        image.naturalHeight + frame + bottom * 0.55,
        c.width - frame * 2,
      );
    }
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-polaroid.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (op === "profile") {
    const size = Math.min(image.naturalWidth, image.naturalHeight);
    const output = 800;
    const c = canvas(output, output);
    const context = ctxOf(c);
    context.clearRect(0, 0, output, output);
    const style = String(options.style ?? "circle");
    if (style === "circle" || style === "ring") {
      if (style === "ring") {
        context.fillStyle = "#c6f24e";
        context.beginPath();
        context.arc(output / 2, output / 2, output / 2, 0, Math.PI * 2);
        context.fill();
      }
      context.save();
      context.beginPath();
      context.arc(
        output / 2,
        output / 2,
        style === "ring" ? output / 2 - 24 : output / 2,
        0,
        Math.PI * 2,
      );
      context.clip();
      context.drawImage(
        image,
        (image.naturalWidth - size) / 2,
        (image.naturalHeight - size) / 2,
        size,
        size,
        0,
        0,
        output,
        output,
      );
      context.restore();
    } else {
      const radius = output * 0.16;
      context.save();
      roundedRect(context, 0, 0, output, output, radius);
      context.clip();
      context.drawImage(
        image,
        (image.naturalWidth - size) / 2,
        (image.naturalHeight - size) / 2,
        size,
        size,
        0,
        0,
        output,
        output,
      );
      context.restore();
    }
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-profile.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  }

  // Canvas-based transforms below.
  const format = formatFromOption(
    options.format,
    op === "webp" ? "webp" : "png",
  );
  const quality = clamp(toNumber(options.quality, 0.9), 0.05, 1);

  if (op === "social-resize") {
    const [width, height] =
      SOCIAL_SIZES[String(options.preset ?? "ig-square")] ??
      SOCIAL_SIZES["ig-square"];
    const c = canvas(width, height);
    const context = ctxOf(c);
    const fit = String(options.fit ?? "cover");
    if (fit === "contain") {
      context.fillStyle = String(options.background ?? "#ffffff");
      context.fillRect(0, 0, width, height);
      const scale = Math.min(
        width / image.naturalWidth,
        height / image.naturalHeight,
      );
      context.drawImage(
        image,
        (width - image.naturalWidth * scale) / 2,
        (height - image.naturalHeight * scale) / 2,
        image.naturalWidth * scale,
        image.naturalHeight * scale,
      );
    } else {
      const scale = Math.max(
        width / image.naturalWidth,
        height / image.naturalHeight,
      );
      const sw = width / scale;
      const sh = height / scale;
      context.drawImage(
        image,
        (image.naturalWidth - sw) / 2,
        (image.naturalHeight - sh) / 2,
        sw,
        sh,
        0,
        0,
        width,
        height,
      );
    }
    const blob = await canvasToBlob(c, "image/jpeg", 0.92);
    return {
      blob,
      filename: `${name}-${width}x${height}.jpg`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${width}×${height}px`,
    };
  }

  if (op === "compress-size") {
    const targetBytes = Math.max(10, toNumber(options.targetKB, 200)) * 1024;
    const fmt = formatFromOption(options.format, "webp");
    const maxDimension = 4000;
    const scale = Math.min(
      1,
      maxDimension / Math.max(image.naturalWidth, image.naturalHeight),
    );
    const c = canvas(image.naturalWidth * scale, image.naturalHeight * scale);
    drawImageTo(c, image);
    let low = 0.1;
    let high = 0.95;
    let best: Blob | null = null;
    for (let i = 0; i < 8; i++) {
      const q = (low + high) / 2;
      const blob = await canvasToBlob(c, fmt.mime, q);
      if (blob.size <= targetBytes) {
        best = blob;
        low = q;
      } else high = q;
    }
    const blob = best ?? (await canvasToBlob(c, fmt.mime, 0.1));
    return {
      blob,
      filename: `${name}-compressed.${fmt.ext}`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${formatBytes(file.size)} → ${formatBytes(blob.size)}`,
    };
  }

  if (op === "resize") {
    const percent = toNumber(options.percent, 0);
    let width = image.naturalWidth;
    let height = image.naturalHeight;
    if (percent > 0) {
      width = (image.naturalWidth * percent) / 100;
      height = (image.naturalHeight * percent) / 100;
    } else {
      const targetW = toNumber(options.width, 0);
      const targetH = toNumber(options.height, 0);
      if (targetW > 0) {
        width = targetW;
        height =
          targetH > 0
            ? targetH
            : image.naturalHeight * (targetW / image.naturalWidth);
      } else if (targetH > 0) {
        height = targetH;
        width = image.naturalWidth * (targetH / image.naturalHeight);
      }
    }
    const c = canvas(width, height);
    drawImageTo(c, image);
    const blob = await canvasToBlob(
      c,
      file.type === "image/png" ? "image/png" : "image/jpeg",
      0.92,
    );
    return {
      blob,
      filename: `${name}-${Math.round(width)}x${Math.round(height)}.${file.type === "image/png" ? "png" : "jpg"}`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${Math.round(width)}×${Math.round(height)}px`,
    };
  }

  if (op === "upscale") {
    const factor = clamp(toNumber(options.factor, 2), 1, 8);
    const c = canvas(image.naturalWidth * factor, image.naturalHeight * factor);
    drawImageTo(c, image);
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-${factor}x.png`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${c.width}×${c.height}px`,
    };
  }

  if (op === "strip-metadata") {
    const format = formatFromOption(options.format, "jpeg");
    const quality = clamp(toNumber(options.quality, 0.92), 0.5, 1);
    const clean = canvas(image.naturalWidth, image.naturalHeight);
    drawImageTo(clean, image);
    const blob = await canvasToBlob(clean, format.mime, quality);
    return {
      blob,
      filename: `${name}-clean.${format.ext}`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${formatBytes(file.size)} → ${formatBytes(blob.size)} · metadata removed`,
    };
  }

  if (op === "convert" || op === "webp" || op === "compress") {
    let width = image.naturalWidth;
    let height = image.naturalHeight;
    const maxWidth = toNumber(options.maxWidth, 0);
    if (maxWidth > 0 && width > maxWidth) {
      height = Math.round(height * (maxWidth / width));
      width = maxWidth;
    }
    const c = canvas(width, height);
    // JPEG has no alpha channel: paint a white background first.
    if (format.ext === "jpg") {
      const context = ctxOf(c);
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
    }
    drawImageTo(c, image);
    const blob = await canvasToBlob(c, format.mime, quality);
    return {
      blob,
      filename: `${name}.${format.ext}`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${formatBytes(file.size)} → ${formatBytes(blob.size)}`,
    };
  }

  if (op === "backdrop") {
    const pad = Math.round(clamp(toNumber(options.padding, 48), 0, 600));
    const radius = Math.round(clamp(toNumber(options.radius, 12), 0, 240));
    const c = canvas(
      image.naturalWidth + pad * 2,
      image.naturalHeight + pad * 2,
    );
    const context = ctxOf(c);
    context.fillStyle = String(options.color ?? "#f4cf6a");
    context.fillRect(0, 0, c.width, c.height);
    if (radius > 0) {
      roundedRect(
        context,
        pad,
        pad,
        image.naturalWidth,
        image.naturalHeight,
        radius,
      );
      context.clip();
    }
    context.drawImage(image, pad, pad);
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-backdrop.png`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${c.width}×${c.height}px`,
    };
  }

  if (op === "remove-bg") {
    const c = canvas(image.naturalWidth, image.naturalHeight);
    const context = ctxOf(c);
    context.drawImage(image, 0, 0);
    const frame = context.getImageData(0, 0, c.width, c.height);
    const data = frame.data;
    const sample = (sx: number, sy: number) => {
      let r = 0;
      let g = 0;
      let b = 0;
      let count = 0;
      const size = Math.max(2, Math.round(Math.min(c.width, c.height) * 0.01));
      for (let y = sy; y < Math.min(c.height, sy + size); y++) {
        for (let x = sx; x < Math.min(c.width, sx + size); x++) {
          const index = (y * c.width + x) * 4;
          r += data[index];
          g += data[index + 1];
          b += data[index + 2];
          count += 1;
        }
      }
      return count ? [r / count, g / count, b / count] : [255, 255, 255];
    };
    const corners = [
      sample(0, 0),
      sample(Math.max(0, c.width - 8), 0),
      sample(0, Math.max(0, c.height - 8)),
      sample(Math.max(0, c.width - 8), Math.max(0, c.height - 8)),
    ];
    const bg = corners.reduce(
      (acc, item) => [
        acc[0] + item[0] / 4,
        acc[1] + item[1] / 4,
        acc[2] + item[2] / 4,
      ],
      [0, 0, 0],
    );
    const tolerance = clamp(toNumber(options.tolerance, 26), 2, 200);
    const softness = clamp(toNumber(options.softness, 12), 0, 120);
    for (let index = 0; index < data.length; index += 4) {
      const distance = Math.hypot(
        data[index] - bg[0],
        data[index + 1] - bg[1],
        data[index + 2] - bg[2],
      );
      if (distance <= tolerance) {
        data[index + 3] = 0;
      } else if (softness > 0 && distance <= tolerance + softness) {
        data[index + 3] = Math.round(
          ((distance - tolerance) / softness) * data[index + 3],
        );
      }
    }
    context.putImageData(frame, 0, 0);
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-no-bg.png`,
      previewUrl: URL.createObjectURL(blob),
      meta: "Transparent PNG",
    };
  }

  if (op === "straighten") {
    const angle = clamp(toNumber(options.angle, 0), -45, 45);
    if (Math.abs(angle) < 0.1) {
      const blob = await canvasToBlob(
        (() => {
          const c = canvas(image.naturalWidth, image.naturalHeight);
          ctxOf(c).drawImage(image, 0, 0);
          return c;
        })(),
        "image/png",
      );
      return {
        blob,
        filename: `${name}-straight.png`,
        previewUrl: URL.createObjectURL(blob),
      };
    }
    const radians = (angle * Math.PI) / 180;
    const cos = Math.abs(Math.cos(radians));
    const sin = Math.abs(Math.sin(radians));
    const c = canvas(
      Math.round(image.naturalWidth * cos + image.naturalHeight * sin),
      Math.round(image.naturalWidth * sin + image.naturalHeight * cos),
    );
    const context = ctxOf(c);
    context.translate(c.width / 2, c.height / 2);
    context.rotate(radians);
    context.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-straight.png`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${angle.toFixed(1)}°`,
    };
  }

  if (op === "crop") {
    let sw = toNumber(options.width, 0) || image.naturalWidth;
    let sh = toNumber(options.height, 0) || image.naturalHeight;
    const aspect = String(options.aspect ?? "free");
    if (aspect !== "free") {
      const [aw, ah] = aspect.split(":").map(Number);
      const target = aw / ah;
      if (sw / sh > target) sw = sh * target;
      else sh = sw / target;
    }
    sw = Math.min(sw, image.naturalWidth);
    sh = Math.min(sh, image.naturalHeight);
    const sx = clamp(toNumber(options.x, 0), 0, image.naturalWidth - sw);
    const sy = clamp(toNumber(options.y, 0), 0, image.naturalHeight - sh);
    const c = canvas(sw, sh);
    const context = ctxOf(c);
    if (format.ext === "jpg") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, sw, sh);
    }
    context.drawImage(image, sx, sy, sw, sh, 0, 0, sw, sh);
    const blob = await canvasToBlob(c, format.mime, quality);
    return {
      blob,
      filename: `${name}-cropped.${format.ext}`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${Math.round(sw)}×${Math.round(sh)}px`,
    };
  }

  if (op === "rotate") {
    const angle = toNumber(options.angle, 90) % 360;
    const radians = (angle * Math.PI) / 180;
    const swap = angle === 90 || angle === 270;
    const c = canvas(
      swap ? image.naturalHeight : image.naturalWidth,
      swap ? image.naturalWidth : image.naturalHeight,
    );
    const context = ctxOf(c);
    context.translate(c.width / 2, c.height / 2);
    context.rotate(radians);
    context.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-rotated.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (op === "flip") {
    const direction = String(options.direction ?? "horizontal");
    const c = canvas(image.naturalWidth, image.naturalHeight);
    const context = ctxOf(c);
    context.translate(
      direction === "vertical" ? 0 : c.width,
      direction === "horizontal" ? 0 : c.height,
    );
    context.scale(
      direction === "vertical" ? 1 : -1,
      direction === "horizontal" ? 1 : -1,
    );
    if (direction === "both") {
      context.setTransform(-1, 0, 0, -1, c.width, c.height);
    }
    context.drawImage(image, 0, 0);
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-flipped.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (op === "watermark") {
    const c = canvas(image.naturalWidth, image.naturalHeight);
    drawImageTo(c, image);
    const context = ctxOf(c);
    const fontSize = toNumber(options.fontSize, 48);
    context.font = `600 ${fontSize}px "Instrument Sans", system-ui, sans-serif`;
    context.fillStyle = String(options.color ?? "#ffffff");
    context.globalAlpha = clamp(toNumber(options.opacity, 0.65), 0.05, 1);
    context.textBaseline = "middle";
    const text = String(options.text ?? "© Your Name");
    const metrics = context.measureText(text);
    const margin = Math.max(16, fontSize * 0.6);
    const position = String(options.position ?? "bottom-right");
    let x = margin;
    let y = margin;
    if (position.includes("right")) x = c.width - metrics.width - margin;
    if (position.includes("bottom")) y = c.height - margin;
    if (position === "center") {
      x = (c.width - metrics.width) / 2;
      y = c.height / 2;
    }
    if (position === "top") {
      x = (c.width - metrics.width) / 2;
      y = margin;
    }
    if (position === "bottom") {
      x = (c.width - metrics.width) / 2;
      y = c.height - margin;
    }
    context.fillText(text, x, y);
    context.globalAlpha = 1;
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-watermark.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (op === "text") {
    const c = canvas(image.naturalWidth, image.naturalHeight);
    drawImageTo(c, image);
    const context = ctxOf(c);
    const fontSize = toNumber(options.fontSize, 64);
    context.font = `700 ${fontSize}px "Instrument Sans", system-ui, sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = String(options.color ?? "#ffffff");
    context.shadowColor = "rgba(0,0,0,0.55)";
    context.shadowBlur = Math.max(4, fontSize * 0.15);
    const position = String(options.position ?? "center");
    const y =
      position === "top"
        ? fontSize * 1.4
        : position === "bottom"
          ? c.height - fontSize * 1.4
          : c.height / 2;
    const lines = wrapText(context, String(options.text ?? ""), c.width * 0.88);
    lines.forEach((line, index) =>
      context.fillText(
        line,
        c.width / 2,
        y + (index - (lines.length - 1) / 2) * fontSize * 1.15,
      ),
    );
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-text.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (op === "border") {
    const width = Math.max(0, toNumber(options.borderWidth, 24));
    const c = canvas(
      image.naturalWidth + width * 2,
      image.naturalHeight + width * 2,
    );
    const context = ctxOf(c);
    context.fillStyle = String(options.color ?? "#ffffff");
    context.fillRect(0, 0, c.width, c.height);
    context.drawImage(image, width, width);
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-border.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (op === "circle") {
    const size = Math.min(image.naturalWidth, image.naturalHeight);
    const c = canvas(size, size);
    const context = ctxOf(c);
    context.beginPath();
    context.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    context.clip();
    context.drawImage(
      image,
      (image.naturalWidth - size) / 2,
      (image.naturalHeight - size) / 2,
      size,
      size,
      0,
      0,
      size,
      size,
    );
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-circle.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (op === "rounded") {
    const c = canvas(image.naturalWidth, image.naturalHeight);
    const context = ctxOf(c);
    const radius =
      (Math.min(c.width, c.height) *
        clamp(toNumber(options.radius, 20), 0, 50)) /
      100;
    roundedRect(context, 0, 0, c.width, c.height, radius);
    context.clip();
    context.drawImage(image, 0, 0);
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-rounded.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  }

  // Photo filters and effects.
  const filterMap: Record<string, string> = {
    warm: "saturate(1.08) sepia(0.16) contrast(1.03)",
    cool: "saturate(1.05) hue-rotate(8deg) brightness(1.03)",
    cinematic: "contrast(1.12) saturate(0.88) sepia(0.12)",
    fade: "contrast(0.9) brightness(1.1) saturate(0.82) sepia(0.12)",
    noir: "grayscale(1) contrast(1.25) brightness(0.95)",
    vivid: "saturate(1.35) contrast(1.08)",
    vintage: "sepia(0.45) contrast(0.92) brightness(1.08) saturate(0.85)",
    grayscale: "grayscale(1)",
    sepia: "sepia(1)",
    enhance: "contrast(1.08) saturate(1.12) brightness(1.04)",
    blur: `blur(${toNumber(options.radius, 4)}px)`,
  };
  const filter =
    filterMap[op] ?? filterMap[String(options.preset ?? "warm")] ?? "none";

  if (op === "sharpen") {
    const c = canvas(image.naturalWidth, image.naturalHeight);
    const context = ctxOf(c);
    context.drawImage(image, 0, 0);
    const data = context.getImageData(0, 0, c.width, c.height);
    const output = context.createImageData(c.width, c.height);
    const kernel = [0, -1, 0, -1, 5, -1, 0, -1, 0];
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        for (let channel = 0; channel < 3; channel++) {
          let sum = 0;
          for (let ky = -1; ky <= 1; ky++) {
            for (let kx = -1; kx <= 1; kx++) {
              const px = clamp(x + kx, 0, c.width - 1);
              const py = clamp(y + ky, 0, c.height - 1);
              sum +=
                data.data[(py * c.width + px) * 4 + channel] *
                kernel[(ky + 1) * 3 + kx + 1];
            }
          }
          output.data[(y * c.width + x) * 4 + channel] = clamp(sum, 0, 255);
          output.data[(y * c.width + x) * 4 + 3] = 255;
        }
      }
    }
    context.putImageData(output, 0, 0);
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-sharpened.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (op === "pixelate") {
    const size = clamp(toNumber(options.size, 12), 2, 100);
    const smallW = Math.max(1, Math.floor(image.naturalWidth / size));
    const smallH = Math.max(1, Math.floor(image.naturalHeight / size));
    const small = canvas(smallW, smallH);
    ctxOf(small).drawImage(image, 0, 0, smallW, smallH);
    const c = canvas(image.naturalWidth, image.naturalHeight);
    const context = ctxOf(c);
    context.imageSmoothingEnabled = false;
    context.drawImage(small, 0, 0, c.width, c.height);
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-pixelated.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (op === "sketch") {
    const c = canvas(image.naturalWidth, image.naturalHeight);
    const context = ctxOf(c);
    context.drawImage(image, 0, 0);
    const src = context.getImageData(0, 0, c.width, c.height);
    const out = context.createImageData(c.width, c.height);
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        const i = (y * c.width + x) * 4;
        const left = (y * c.width + Math.max(0, x - 1)) * 4;
        const right = (y * c.width + Math.min(c.width - 1, x + 1)) * 4;
        const top = (Math.max(0, y - 1) * c.width + x) * 4;
        const bottom = (Math.min(c.height - 1, y + 1) * c.width + x) * 4;
        const gx =
          src.data[left] +
          src.data[left + 1] +
          src.data[left + 2] -
          (src.data[right] + src.data[right + 1] + src.data[right + 2]);
        const gy =
          src.data[top] +
          src.data[top + 1] +
          src.data[top + 2] -
          (src.data[bottom] + src.data[bottom + 1] + src.data[bottom + 2]);
        const value = clamp(255 - Math.sqrt(gx * gx + gy * gy), 0, 255);
        out.data[i] = value;
        out.data[i + 1] = value;
        out.data[i + 2] = value;
        out.data[i + 3] = 255;
      }
    }
    context.putImageData(out, 0, 0);
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-sketch.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  }

  const c = canvas(image.naturalWidth, image.naturalHeight);
  drawImageTo(c, image, filter);
  if (op === "vignette") {
    const context = ctxOf(c);
    const strength = clamp(toNumber(options.strength, 0.55), 0, 1);
    const gradient = context.createRadialGradient(
      c.width / 2,
      c.height / 2,
      Math.min(c.width, c.height) * 0.25,
      c.width / 2,
      c.height / 2,
      Math.max(c.width, c.height) * 0.72,
    );
    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(1, `rgba(0,0,0,${strength})`);
    context.fillStyle = gradient;
    context.fillRect(0, 0, c.width, c.height);
  }
  const blob = await canvasToBlob(c, "image/png");
  return {
    blob,
    filename: `${name}-${op}.png`,
    previewUrl: URL.createObjectURL(blob),
  };
}
