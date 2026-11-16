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
} satisfies Record<string, ImageOperation>;
