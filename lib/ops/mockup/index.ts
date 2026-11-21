import type { Values, MockupOutput } from "./types";
import { loadImage, canvasToBlob, toNumber } from "../../utils";
import { canvasOf, ctx, paintScene, setArtworkTransform, W, H } from "./canvas";
import { drawBrowser } from "./browser";
import { drawLaptop } from "./laptop";
import { drawPhone } from "./phone";
import { drawTablet } from "./tablet";
import { drawMonitor, drawDualMonitor } from "./monitor";
import { drawSocialCard } from "./social";
import { drawYouTube } from "./youtube";
import { drawStore } from "./store";
import { drawPoster } from "./poster";
import { drawBusinessCard } from "./business-card";
import { drawTshirt, drawTote } from "./apparel";
import { drawBook, drawBox } from "./packaging";
import { drawBillboard } from "./billboard";

export { mockupFields } from "./fields";
export type { MockupOutput } from "./types";

export async function renderMockup(
  op: string,
  file: File,
  values: Values,
): Promise<MockupOutput> {
  if (!file) throw new Error("Choose an image first.");
  const image = await loadImage(file);
  const exportScale = Math.min(3, Math.max(1, toNumber(values.exportScale, 1)));
  setArtworkTransform(values);
  const design = canvasOf(W * exportScale, H * exportScale);
  const context = ctx(design);
  context.scale(exportScale, exportScale);
  // Some scenes paint their own background.
  if (!["billboard", "business-card"].includes(op))
    paintScene(context, W, H, values);

  switch (op) {
    case "browser":
      drawBrowser(context, image, values);
      break;
    case "laptop":
      drawLaptop(context, image, values);
      break;
    case "phone":
      drawPhone(context, image, values, (W - 480) / 2, 120);
      break;
    case "tablet":
      drawTablet(context, image, values);
      break;
    case "monitor":
      drawMonitor(context, image, values);
      break;
    case "dual-monitor":
      drawDualMonitor(context, image, values);
      break;
    case "instagram":
      drawSocialCard(context, image, values, "instagram");
      break;
    case "x":
      drawSocialCard(context, image, values, "x");
      break;
    case "linkedin":
      drawSocialCard(context, image, values, "linkedin");
      break;
    case "story":
      drawPhone(context, image, values, (W - 504) / 2, 70, 1.05, true);
      break;
    case "youtube":
      drawYouTube(context, image, values);
      break;
    case "app-store":
      drawStore(context, image, values, false);
      break;
    case "play-store":
      drawStore(context, image, values, true);
      break;
    case "poster":
      drawPoster(context, image, values);
      break;
    case "business-card":
      drawBusinessCard(context, image, values);
      break;
    case "tshirt":
      drawTshirt(context, image, values);
      break;
    case "tote":
      drawTote(context, image, values);
      break;
    case "book":
      drawBook(context, image, values);
      break;
    case "box":
      drawBox(context, image, values);
      break;
    case "billboard":
      drawBillboard(context, image, values);
      break;
    default:
      throw new Error("This mockup is not implemented yet.");
  }

  const target = outputDimensions(image, values);
  let canvas = design;
  const designWidth = W * exportScale;
  const designHeight = H * exportScale;
  let outputWidth = target.width * exportScale;
  let outputHeight = target.height * exportScale;

  const longest = Math.max(outputWidth, outputHeight);
  if (longest > 8192) {
    const ratio = 8192 / longest;
    outputWidth = Math.round(outputWidth * ratio);
    outputHeight = Math.round(outputHeight * ratio);
  }

  if (outputWidth !== designWidth || outputHeight !== designHeight) {
    canvas = canvasOf(outputWidth, outputHeight);
    const output = ctx(canvas);
    paintScene(output, outputWidth, outputHeight, values);
    const scale =
      String(values.fit ?? "contain") === "fill"
        ? Math.max(outputWidth / designWidth, outputHeight / designHeight)
        : Math.min(outputWidth / designWidth, outputHeight / designHeight);
    const width = designWidth * scale;
    const height = designHeight * scale;
    output.drawImage(
      design,
      (outputWidth - width) / 2,
      (outputHeight - height) / 2,
      width,
      height,
    );
  }

  const blob = await canvasToBlob(canvas, "image/png");
  return {
    blob,
    filename: `${op}-mockup.png`,
    previewUrl: URL.createObjectURL(blob),
    meta: `${canvas.width}×${canvas.height}px`,
  };
}

function outputDimensions(image: HTMLImageElement, values: Values) {
  const mode = String(values.outputSize ?? "artwork");
  let width = W;
  let height = H;

  if (mode === "artwork") {
    width = image.naturalWidth;
    height = image.naturalHeight;
  } else if (mode === "square") {
    width = 1200;
    height = 1200;
  } else if (mode === "custom") {
    width = Math.max(
      1,
      Math.round(toNumber(values.outputWidth, image.naturalWidth)),
    );
    height = Math.max(
      1,
      Math.round(toNumber(values.outputHeight, image.naturalHeight)),
    );
  }

  const longest = Math.max(width, height);
  if (longest > 4096) {
    const ratio = 4096 / longest;
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  return { width, height };
}
