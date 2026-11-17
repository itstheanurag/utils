import { toNumber, clamp, canvasToBlob } from "../../utils";
import { imageAdjustmentCss, imageFilterCss } from "./filters";
import { canvas, ctxOf, drawImageTo } from "./canvas";
import type { ImageContext, ImageOutput } from "./types";
export async function processEffects({
  options,
  op,
  image,
  name,
}: ImageContext): Promise<ImageOutput> {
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
    op === "adjust"
      ? imageAdjustmentCss(options)
      : op === "filter"
        ? imageFilterCss(String(options.preset ?? "warm"))
        : op === "filter-vintage"
          ? imageFilterCss("vintage")
          : (filterMap[op] ?? "none");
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
