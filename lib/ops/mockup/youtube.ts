import type { Values } from "./types";
import { W, H, roundRect, drawCover } from "./canvas";
import { toNumber } from "../../utils";
import { wrap } from "./text";

export function drawYouTube(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const w = 1240;
  const h = 698;
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  context.save();
  context.filter = `blur(40px)`;
  context.fillStyle = `rgba(20,21,15,${0.18 + toNumber(values.shadow, 0.5) * 0.2})`;
  roundRect(context, x + 10, y + 30, w, h, 26);
  context.fill();
  context.restore();
  context.save();
  roundRect(context, x, y, w, h, 22);
  context.clip();
  drawCover(context, image, x, y, w, h);
  const darkness = toNumber(values.imageDarkness, 0.32);
  const gradient = context.createLinearGradient(0, y, 0, y + h);
  gradient.addColorStop(0, `rgba(0,0,0,${darkness * 0.3})`);
  gradient.addColorStop(0.6, `rgba(0,0,0,${darkness * 0.7})`);
  gradient.addColorStop(1, `rgba(0,0,0,${Math.min(0.88, darkness + 0.35)})`);
  context.fillStyle = gradient;
  context.fillRect(x, y, w, h);
  // play circle
  context.fillStyle = "rgba(255,255,255,0.2)";
  context.beginPath();
  context.arc(x + w / 2, y + h / 2, 68, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgba(255,255,255,0.9)";
  context.lineWidth = 3;
  context.stroke();
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.moveTo(x + w / 2 - 16, y + h / 2 - 26);
  context.lineTo(x + w / 2 + 30, y + h / 2);
  context.lineTo(x + w / 2 - 16, y + h / 2 + 26);
  context.closePath();
  context.fill();
  // Badge
  const badge = String(values.badge ?? "NEW");
  if (badge) {
    context.fillStyle = "#c9f45b";
    roundRect(context, x + 36, y + 34, 74, 34, 6);
    context.fill();
    context.fillStyle = "#14150f";
    context.font = "700 15px system-ui, sans-serif";
    context.fillText(badge, x + 58, y + 57);
  }
  // Title
  context.fillStyle = "#ffffff";
  context.font = "700 56px system-ui, sans-serif";
  wrap(context, String(values.title ?? ""), w - 90)
    .slice(0, 2)
    .forEach((line, index) =>
      context.fillText(line, x + 44, y + h - 118 + index * 64),
    );
  context.restore();
  context.strokeStyle = "rgba(255,255,255,0.16)";
  context.lineWidth = 1;
  roundRect(context, x, y, w, h, 22);
  context.stroke();
}
