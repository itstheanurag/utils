import { imageCornerRadius } from "./rounded";
import { clamp, toNumber, canvasToBlob } from "../../utils";
import { canvas, ctxOf, roundedRect } from "./canvas";
import { renderImageBorder } from "./border";
import type { ImageOperation } from "./types";

export const geometryOperations = {
  straighten: async ({ options, image, name }) => {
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
  },
  crop: async ({ options, image, format, quality, name }) => {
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
  },
  rotate: async ({ options, image, name }) => {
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
  },
  flip: async ({ options, image, name }) => {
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
  },
  border: async ({ image, options, name }) => {
    const c = renderImageBorder(image, options);
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-border.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  },
  circle: async ({ image, name }) => {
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
  },
  rounded: async ({ image, options, name }) => {
    const c = canvas(image.naturalWidth, image.naturalHeight);
    const context = ctxOf(c);
    const radius = imageCornerRadius(
      c.width,
      c.height,
      toNumber(options.radius, 20),
    );
    roundedRect(context, 0, 0, c.width, c.height, radius);
    context.clip();
    context.drawImage(image, 0, 0);
    const blob = await canvasToBlob(c, "image/png");
    return {
      blob,
      filename: `${name}-rounded.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  },
} satisfies Record<string, ImageOperation>;
