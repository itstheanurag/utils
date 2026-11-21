import { PDFDocument } from "pdf-lib";
import {
  loadImage,
  canvasToBlob,
  clamp,
  toNumber,
  formatBytes,
} from "../../utils";
import { canvas, drawImageTo, ctxOf, formatFromOption } from "./canvas";
import JSZip from "jszip";
import type { ImageOperation } from "./types";

const handleExport4: ImageOperation = async ({
  image,
  options,
  format,
  quality,
  name,
  file,
}) => {
  let width = image.naturalWidth;
  let height = image.naturalHeight;
  const maxWidth = toNumber(options.maxWidth, 0);
  if (maxWidth > 0 && width > maxWidth) {
    height = Math.round(height * (maxWidth / width));
    width = maxWidth;
  }
  const c = canvas(width, height);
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
};

const forcedFormat =
  (value: "jpeg" | "png" | "webp"): ImageOperation =>
  (context) =>
    handleExport4({ ...context, format: formatFromOption(value) });

const handleIco: ImageOperation = async ({ image, name, file }) => {
  const size = 256;
  const iconCanvas = canvas(size, size);
  const context = ctxOf(iconCanvas);
  const scale = Math.min(size / image.naturalWidth, size / image.naturalHeight);
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  context.drawImage(
    image,
    (size - width) / 2,
    (size - height) / 2,
    width,
    height,
  );
  const png = await canvasToBlob(iconCanvas, "image/png");
  const pngBytes = new Uint8Array(await png.arrayBuffer());
  const headerSize = 22;
  const ico = new Uint8Array(headerSize + pngBytes.length);
  const view = new DataView(ico.buffer);
  view.setUint16(0, 0, true);
  view.setUint16(2, 1, true);
  view.setUint16(4, 1, true);
  ico[6] = 0;
  ico[7] = 0;
  ico[8] = 0;
  ico[9] = 0;
  view.setUint16(10, 1, true);
  view.setUint16(12, 32, true);
  view.setUint32(14, pngBytes.length, true);
  view.setUint32(18, headerSize, true);
  ico.set(pngBytes, headerSize);
  const blob = new Blob([ico], { type: "image/x-icon" });
  return {
    blob,
    filename: `${name}.ico`,
    previewUrl: URL.createObjectURL(blob),
    meta: `256×256 PNG-compressed ICO · ${formatBytes(file.size)} → ${formatBytes(blob.size)}`,
  };
};

export const exportOperations = {
  "to-pdf": async ({ files }) => {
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
  },
  favicon: async ({ image }) => {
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
  },
  split: async ({ options, image, name }) => {
    const count = clamp(Math.round(toNumber(options.count, 4)), 2, 20);
    const direction = String(options.direction ?? "columns");
    const format = formatFromOption(options.format, "png");
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    const cuts = Array.from(
      { length: count + 1 },
      (_, index) => (index / count) * (direction === "rows" ? height : width),
    ).map(Math.round);
    const shortest = Math.min(
      ...cuts.slice(1).map((cut, index) => cut - cuts[index]),
    );
    if (shortest < 1) {
      throw new Error(
        `This image is too small to split into ${count} pieces. Use fewer pieces or a larger image.`,
      );
    }

    const zip = new JSZip();
    const digits = String(count).length;
    for (let index = 0; index < count; index++) {
      const x = direction === "rows" ? 0 : cuts[index];
      const y = direction === "rows" ? cuts[index] : 0;
      const tileW =
        direction === "rows" ? width : cuts[index + 1] - cuts[index];
      const tileH =
        direction === "rows" ? cuts[index + 1] - cuts[index] : height;
      const c = canvas(tileW, tileH);
      ctxOf(c).drawImage(image, x, y, tileW, tileH, 0, 0, tileW, tileH);
      zip.file(
        `${name}-${String(index + 1).padStart(digits, "0")}.${format.ext}`,
        await canvasToBlob(
          c,
          format.mime,
          format.ext === "png" ? undefined : 0.92,
        ),
      );
    }
    const blob = await zip.generateAsync({ type: "blob" });
    return {
      blob,
      filename: `${name}-split.zip`,
      meta: `${count} ${direction === "rows" ? "horizontal" : "vertical"} slices`,
    };
  },
  "strip-metadata": async ({ options, image, name, file }) => {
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
  },
  convert: handleExport4,
  webp: handleExport4,
  compress: handleExport4,
  "to-jpg": forcedFormat("jpeg"),
  "to-png": forcedFormat("png"),
  "to-webp": forcedFormat("webp"),
  "to-ico": handleIco,
} satisfies Record<string, ImageOperation>;
