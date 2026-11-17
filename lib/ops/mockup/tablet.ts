import type { Values } from "./types";
import { W, H, deviceShadow, roundRect, drawCover } from "./canvas";
import { toNumber } from "../../utils";
import { isDark, shade } from "./colors";

export function drawTablet(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const landscape = String(values.orientation ?? "portrait") === "landscape";
  const w = landscape ? 980 : 720;
  const h = landscape ? 720 : 980;
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  const finish = String(values.device ?? "#20211c");
  const shadow = toNumber(values.shadow, 0.5);
  const dark = isDark(finish);
  const radius = 34;

  deviceShadow(context, x, y, w, h, shadow);

  const body = context.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, shade(finish, 0.24));
  body.addColorStop(0.5, finish);
  body.addColorStop(1, shade(finish, -0.24));
  context.fillStyle = body;
  roundRect(context, x, y, w, h, radius);
  context.fill();
  context.strokeStyle = dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.24)";
  context.lineWidth = 1;
  roundRect(context, x + 0.5, y + 0.5, w - 1, h - 1, radius);
  context.stroke();

  // Buttons on the right edge.
  context.fillStyle = shade(finish, -0.26);
  roundRect(context, x + w - 2, y + 120, 4, 54, 2);
  context.fill();
  roundRect(context, x + w - 2, y + 186, 4, 54, 2);
  context.fill();

  // Screen.
  const bezel = 18;
  context.fillStyle = "#07080a";
  roundRect(context, x + bezel, y + bezel, w - bezel * 2, h - bezel * 2, 20);
  context.fill();
  const sx = x + bezel + 5;
  const sy = y + bezel + 5;
  const sw = w - (bezel + 5) * 2;
  const sh = h - (bezel + 5) * 2;
  context.save();
  roundRect(context, sx, sy, sw, sh, 15);
  context.clip();
  context.fillStyle = "#ffffff";
  context.fillRect(sx, sy, sw, sh);
  drawCover(context, image, sx, sy, sw, sh);
  const glare = context.createLinearGradient(sx, sy, sx + sw, sy + sh * 0.8);
  glare.addColorStop(0, "rgba(255,255,255,0.09)");
  glare.addColorStop(0.5, "rgba(255,255,255,0)");
  context.fillStyle = glare;
  context.fillRect(sx, sy, sw, sh);

  if (Boolean(values.notch)) {
    context.fillStyle = "#050505";
    roundRect(context, x + w / 2 - 48, sy, 96, 18, 9);
    context.fill();
  }
  if (Boolean(values.homeIndicator)) {
    context.fillStyle = "rgba(255,255,255,0.88)";
    roundRect(context, x + w / 2 - 56, sy + sh - 14, 112, 4, 2);
    context.fill();
  }
  context.restore();

  // Camera dot.
  if (!Boolean(values.notch)) {
    context.fillStyle = "#1b1c20";
    context.beginPath();
    context.arc(x + w / 2, y + bezel - 7, 3, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "rgba(255,255,255,0.22)";
    context.beginPath();
    context.arc(x + w / 2 - 1, y + bezel - 8, 1, 0, Math.PI * 2);
    context.fill();
  }
}
