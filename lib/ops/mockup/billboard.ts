import type { Values } from "./types";
import { H, W, roundRect, drawCover } from "./canvas";
import { wrap } from "./text";

export function drawBillboard(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const sky = context.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#2b3660");
  sky.addColorStop(0.55, "#8b6d86");
  sky.addColorStop(1, "#e0a879");
  context.fillStyle = sky;
  context.fillRect(0, 0, W, H);
  // Road
  context.fillStyle = "#2b2924";
  context.beginPath();
  context.moveTo(0, H);
  context.lineTo(0, 940);
  context.lineTo(W, 820);
  context.lineTo(W, H);
  context.closePath();
  context.fill();
  context.strokeStyle = "rgba(255,255,255,0.55)";
  context.lineWidth = 6;
  context.setLineDash([60, 50]);
  context.beginPath();
  context.moveTo(800, H);
  context.lineTo(900, 860);
  context.stroke();
  context.setLineDash([]);
  // Bill
  const w = 980;
  const h = 560;
  const x = 310;
  const y = 170;
  // legs
  context.fillStyle = "#3a3933";
  context.fillRect(x + 160, y + h, 30, 260);
  context.fillRect(x + w - 190, y + h, 30, 260);
  // frame
  context.fillStyle = "#22231e";
  roundRect(context, x - 18, y - 18, w + 36, h + 36, 10);
  context.fill();
  context.save();
  roundRect(context, x, y, w, h, 4);
  context.clip();
  drawCover(context, image, x, y, w, h);
  context.fillStyle = "rgba(0,0,0,0.28)";
  context.fillRect(x, y, w, h);
  context.fillStyle = "#ffffff";
  context.font = "700 61px system-ui, sans-serif";
  wrap(context, String(values.caption ?? ""), w - 100)
    .slice(0, 2)
    .forEach((line, index) =>
      context.fillText(line, x + 50, y + h - 118 + index * 70),
    );
  context.fillStyle = "#c9f45b";
  context.font = "600 21px system-ui, sans-serif";
  context.fillText(String(values.url ?? ""), x + 52, y + h - 42);
  context.restore();
  // light glow
  const glow = context.createRadialGradient(
    x + w * 0.2,
    y,
    20,
    x + w * 0.2,
    y,
    500,
  );
  glow.addColorStop(0, "rgba(255,240,190,0.22)");
  glow.addColorStop(1, "rgba(255,240,190,0)");
  context.fillStyle = glow;
  context.fillRect(x - 200, y - 200, w + 400, 700);
}
