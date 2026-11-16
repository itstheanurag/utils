import type { Values } from "./types";
import { toNumber } from "../../utils";
import { isDark, shade } from "./colors";
import { deviceShadow, roundRect, drawCover, H, W } from "./canvas";

type MonitorOptions = {
  stand?: boolean;
  dim?: number;
};

function drawMonitorAt(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
  x: number,
  y: number,
  scale: number,
  options: MonitorOptions = {},
) {
  const w = 1160 * scale;
  const h = 680 * scale;
  const finish = String(values.device ?? "#20211c");
  const shadow = toNumber(values.shadow, 0.5);
  const dark = isDark(finish);
  const stand = options.stand !== false;
  const neckH = stand ? 122 * scale : 0;
  const radius = 18 * scale;

  deviceShadow(context, x, y, w, h + neckH + 24 * scale, shadow);

  const shell = context.createLinearGradient(x, y, x, y + h);
  shell.addColorStop(0, shade(finish, 0.26));
  shell.addColorStop(0.55, finish);
  shell.addColorStop(1, shade(finish, -0.24));
  context.fillStyle = shell;
  roundRect(context, x, y, w, h, radius);
  context.fill();
  context.strokeStyle = dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.24)";
  context.lineWidth = 1;
  roundRect(context, x + 0.5, y + 0.5, w - 1, h - 1, radius);
  context.stroke();

  // Screen with a thin bezel.
  const bezel = 14 * scale;
  const chin = 12 * scale;
  const sx = x + bezel;
  const sy = y + bezel;
  const sw = w - bezel * 2;
  const sh = h - bezel - chin;
  context.fillStyle = "#060708";
  roundRect(context, sx - 3, sy - 3, sw + 6, sh + 6, 6 * scale);
  context.fill();
  context.save();
  roundRect(context, sx, sy, sw, sh, 4 * scale);
  context.clip();
  context.fillStyle = "#ffffff";
  context.fillRect(sx, sy, sw, sh);
  drawCover(context, image, sx, sy, sw, sh);
  const glare = context.createLinearGradient(sx, sy, sx + sw * 0.7, sy + sh);
  glare.addColorStop(0, "rgba(255,255,255,0.08)");
  glare.addColorStop(0.5, "rgba(255,255,255,0)");
  context.fillStyle = glare;
  context.fillRect(sx, sy, sw, sh);
  if (options.dim) {
    context.fillStyle = `rgba(0,0,0,${options.dim})`;
    context.fillRect(sx, sy, sw, sh);
  }
  context.restore();

  // Camera dot and chin accent.
  context.fillStyle = "#1a1b1e";
  context.beginPath();
  context.arc(x + w / 2, y + bezel / 2, 2.4 * scale, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.14)";
  roundRect(
    context,
    x + w / 2 - 26 * scale,
    y + h - chin + 4 * scale,
    52 * scale,
    2 * scale,
    1,
  );
  context.fill();

  if (stand) {
    const neckW = 76 * scale;
    const neckX = x + w / 2 - neckW / 2;
    const neckY = y + h;
    const neck = context.createLinearGradient(neckX, 0, neckX + neckW, 0);
    neck.addColorStop(0, shade(finish, -0.28));
    neck.addColorStop(0.5, shade(finish, 0.12));
    neck.addColorStop(1, shade(finish, -0.3));
    context.fillStyle = neck;
    context.beginPath();
    context.moveTo(neckX, neckY);
    context.lineTo(neckX + neckW, neckY);
    context.lineTo(neckX + neckW + 16 * scale, neckY + neckH);
    context.lineTo(neckX - 16 * scale, neckY + neckH);
    context.closePath();
    context.fill();

    // Base plate.
    const baseW = 330 * scale;
    const baseY = neckY + neckH;
    const base = context.createLinearGradient(0, baseY, 0, baseY + 18 * scale);
    base.addColorStop(0, shade(finish, 0.18));
    base.addColorStop(1, shade(finish, -0.26));
    context.fillStyle = base;
    roundRect(
      context,
      x + w / 2 - baseW / 2,
      baseY,
      baseW,
      16 * scale,
      8 * scale,
    );
    context.fill();
    context.fillStyle = "rgba(255,255,255,0.16)";
    roundRect(
      context,
      x + w / 2 - baseW / 2 + 16 * scale,
      baseY + 2 * scale,
      baseW - 32 * scale,
      2 * scale,
      1,
    );
    context.fill();
  } else {
    // Floating screens get a soft glow instead of a stand.
    const glow = context.createLinearGradient(0, y + h, 0, y + h + 60 * scale);
    glow.addColorStop(0, "rgba(255,255,255,0.08)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = glow;
    context.fillRect(x + 20 * scale, y + h, w - 40 * scale, 60 * scale);
  }
}

export function drawMonitor(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  drawMonitorAt(context, image, values, 220, 210, 1, {
    stand: String(values.stand ?? "desk") !== "floating",
  });
}

export function drawDualMonitor(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  // A subtle desk plane grounds the two screens.
  const desk = context.createLinearGradient(0, 760, 0, H);
  desk.addColorStop(0, "rgba(255,255,255,0.05)");
  desk.addColorStop(0.4, "rgba(20,21,15,0.06)");
  desk.addColorStop(1, "rgba(20,21,15,0.16)");
  context.fillStyle = desk;
  context.fillRect(0, 760, W, H - 760);
  context.fillStyle = "rgba(255,255,255,0.18)";
  context.fillRect(0, 760, W, 1);

  const scale = 0.62;
  const width = 1160 * scale;
  const gap = 46;
  const left = (W - (width * 2 + gap)) / 2;
  const stand = String(values.stand ?? "desk") !== "floating";
  drawMonitorAt(context, image, values, left, 290, scale, { stand, dim: 0.12 });
  drawMonitorAt(context, image, values, left + width + gap, 250, scale, {
    stand,
  });
}
