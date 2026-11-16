import type { Values } from "./types";
import { W, H, roundRect, drawContain, drawGrain } from "./canvas";
import { toNumber } from "../../utils";

export function drawPoster(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  // Wall with a soft vignette and top light.
  const wall = context.createLinearGradient(0, 0, W, H);
  wall.addColorStop(0, "#ddd6c7");
  wall.addColorStop(1, "#b9b09e");
  context.fillStyle = wall;
  context.fillRect(0, 0, W, H);
  const vignette = context.createRadialGradient(
    W / 2,
    H * 0.38,
    160,
    W / 2,
    H * 0.38,
    980,
  );
  vignette.addColorStop(0, "rgba(255,255,255,0.08)");
  vignette.addColorStop(1, "rgba(20,21,15,0.2)");
  context.fillStyle = vignette;
  context.fillRect(0, 0, W, H);
  context.fillStyle = "rgba(255,255,255,0.18)";
  context.fillRect(0, 0, W, 80);

  const w = 720;
  const h = 920;
  const x = (W - w) / 2;
  const y = 120;

  // Drop shadow.
  context.save();
  context.filter = "blur(38px)";
  context.fillStyle = "rgba(20,21,15,0.32)";
  roundRect(context, x - 8, y + 26, w + 64, h + 64, 6);
  context.fill();
  context.restore();

  // Frame with a dark bevel.
  const fx = x - 24;
  const fy = y - 24;
  const fw = w + 48;
  const fh = h + 48;
  const frame = context.createLinearGradient(fx, fy, fx + fw, fy + fh);
  frame.addColorStop(0, "#45413a");
  frame.addColorStop(0.45, "#1c1a16");
  frame.addColorStop(1, "#3a352d");
  context.fillStyle = frame;
  roundRect(context, fx, fy, fw, fh, 4);
  context.fill();
  context.strokeStyle = "rgba(0,0,0,0.35)";
  context.lineWidth = 1;
  context.stroke();
  context.strokeStyle = "rgba(255,255,255,0.16)";
  roundRect(context, fx + 2, fy + 2, fw - 4, fh - 4, 3);
  context.stroke();

  // Mat and print edge.
  context.fillStyle = "#f6f1e6";
  context.fillRect(x - 5, y - 5, w + 10, h + 10);
  context.fillStyle = "rgba(20,21,15,0.08)";
  context.fillRect(x + 19, y + 19, w - 38, h - 38);
  context.fillStyle = "#ffffff";
  context.fillRect(x + 24, y + 24, w - 48, h - 48);

  // Artwork, contained so the whole design stays visible.
  context.save();
  context.beginPath();
  context.rect(x + 24, y + 24, w - 48, h - 48);
  context.clip();
  drawContain(context, image, x + 24, y + 24, w - 48, h - 48);
  // Glass glare across the print.
  const glare = context.createLinearGradient(x, y, x + w * 0.85, y + h * 0.7);
  glare.addColorStop(0, "rgba(255,255,255,0.14)");
  glare.addColorStop(0.35, "rgba(255,255,255,0.02)");
  glare.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = glare;
  context.fillRect(x + 24, y + 24, w - 48, h - 48);
  drawGrain(
    context,
    x + 24,
    y + 24,
    w - 48,
    h - 48,
    toNumber(values.grain, 0.25),
  );
  context.restore();
}
