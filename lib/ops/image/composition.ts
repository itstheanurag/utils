import { clamp, toNumber, loadImage, canvasToBlob } from "../../utils";
import { formatFromOption, canvas, ctxOf, roundedRect } from "./canvas";
import { renderPolaroid } from "./polaroid";
import type { ImageOperation } from "./types";

export const compositionOperations = {
  collage: async ({ files, options, name }) => {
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
  },
  "watermark-image": async ({ files, image, options, name }) => {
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
  },
  passport: async ({ options, image, name }) => {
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
  },
  polaroid: async ({ image, options, name }) => {
    const c = renderPolaroid(image, options);
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-polaroid.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  },
  profile: async ({ image, options, name }) => {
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
  },
} satisfies Record<string, ImageOperation>;
