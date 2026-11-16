import type { Values } from "./types";
import { toNumber } from "../../utils";
import { isDark, shade } from "./colors";
import { deviceShadow, roundRect, drawCover } from "./canvas";
import { initials } from "./text";

export function drawPhone(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
  x: number,
  y: number,
  scale = 1,
  story = false,
) {
  const android = String(values.model ?? "iphone") === "android";
  const w = 480 * scale;
  const h = 980 * scale;
  const radius = (android ? 46 : 74) * scale;
  const finish = String(values.device ?? "#171812");
  const shadow = toNumber(values.shadow, 0.5);
  const dark = isDark(finish);

  // Contact shadow under the device.
  context.save();
  context.filter = `blur(${18 + shadow * 22}px)`;
  context.fillStyle = `rgba(20,21,15,${0.26 + shadow * 0.22})`;
  context.beginPath();
  context.ellipse(
    x + w / 2,
    y + h + 12 * scale,
    w * 0.5,
    18 * scale,
    0,
    0,
    Math.PI * 2,
  );
  context.fill();
  context.restore();
  deviceShadow(context, x, y, w, h, shadow);

  // Body with a soft metal edge.
  const body = context.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, shade(finish, 0.3));
  body.addColorStop(0.35, finish);
  body.addColorStop(0.75, shade(finish, -0.12));
  body.addColorStop(1, shade(finish, -0.3));
  context.fillStyle = body;
  roundRect(context, x, y, w, h, radius);
  context.fill();
  context.strokeStyle = dark ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.25)";
  context.lineWidth = 1 * scale;
  roundRect(context, x + 0.5, y + 0.5, w - 1, h - 1, radius);
  context.stroke();

  // Side buttons.
  context.fillStyle = shade(finish, -0.28);
  roundRect(
    context,
    x - 2 * scale,
    y + 226 * scale,
    4 * scale,
    70 * scale,
    2 * scale,
  );
  context.fill();
  roundRect(
    context,
    x - 2 * scale,
    y + 312 * scale,
    4 * scale,
    70 * scale,
    2 * scale,
  );
  context.fill();
  roundRect(
    context,
    x + w - 2 * scale,
    y + 270 * scale,
    4 * scale,
    104 * scale,
    2 * scale,
  );
  context.fill();

  // Antenna bands.
  context.strokeStyle = dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.14)";
  context.lineWidth = 1 * scale;
  [0.08, 0.92].forEach((ratio) => {
    context.beginPath();
    context.moveTo(x - 1 * scale, y + h * ratio);
    context.lineTo(x + 5 * scale, y + h * ratio);
    context.moveTo(x + w + 1 * scale, y + h * ratio);
    context.lineTo(x + w - 5 * scale, y + h * ratio);
    context.stroke();
  });

  // Glass bezel and screen.
  const bezel = 12 * scale;
  context.fillStyle = "#07080a";
  roundRect(
    context,
    x + bezel,
    y + bezel,
    w - bezel * 2,
    h - bezel * 2,
    radius - bezel * 0.7,
  );
  context.fill();
  const inset = (android ? 20 : 22) * scale;
  const sx = x + inset;
  const sy = y + inset;
  const sw = w - inset * 2;
  const sh = h - inset * 2;
  context.save();
  roundRect(context, sx, sy, sw, sh, radius - inset * 0.65);
  context.clip();
  context.fillStyle = "#ffffff";
  context.fillRect(sx, sy, sw, sh);
  drawCover(context, image, sx, sy, sw, sh);
  const glare = context.createLinearGradient(
    sx,
    sy,
    sx + sw * 0.8,
    sy + sh * 0.7,
  );
  glare.addColorStop(0, "rgba(255,255,255,0.1)");
  glare.addColorStop(0.45, "rgba(255,255,255,0.015)");
  glare.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = glare;
  context.fillRect(sx, sy, sw, sh);
  context.restore();

  if (story) {
    const gradient = context.createLinearGradient(0, y + h * 0.5, 0, y + h);
    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(1, "rgba(0,0,0,0.78)");
    context.fillStyle = gradient;
    context.fillRect(sx, y + h * 0.42, sw, h * 0.58);
    const name = String(values.name ?? "Alex Morgan");
    const handle = String(values.handle ?? "@alexmakes");
    // Header progress.
    context.fillStyle = "rgba(255,255,255,0.9)";
    roundRect(
      context,
      x + 34 * scale,
      y + 30 * scale,
      (w - 100 * scale) * 0.42,
      3 * scale,
      1.5 * scale,
    );
    context.fill();
    context.fillStyle = "rgba(255,255,255,0.3)";
    roundRect(
      context,
      x + 34 * scale + (w - 100 * scale) * 0.45,
      y + 30 * scale,
      (w - 100 * scale) * 0.55,
      3 * scale,
      1.5 * scale,
    );
    context.fill();
    // Profile avatar with ring.
    context.beginPath();
    context.arc(
      x + w - 62 * scale,
      y + h - 102 * scale,
      25 * scale,
      0,
      Math.PI * 2,
    );
    context.fillStyle = "rgba(255,255,255,0.22)";
    context.fill();
    context.strokeStyle = "rgba(255,255,255,0.85)";
    context.lineWidth = 2 * scale;
    context.stroke();
    context.fillStyle = "#fff";
    context.font = `600 ${Math.round(15 * scale)}px system-ui, sans-serif`;
    context.textAlign = "center";
    context.fillText(initials(name), x + w - 62 * scale, y + h - 96 * scale);
    context.textAlign = "left";
    context.fillStyle = "#fff";
    context.font = `600 ${Math.round(21 * scale)}px system-ui, sans-serif`;
    context.fillText(name, x + 52 * scale, y + h - 106 * scale);
    context.fillStyle = "rgba(255,255,255,0.72)";
    context.font = `400 ${Math.round(15 * scale)}px system-ui, sans-serif`;
    context.fillText(handle, x + 52 * scale, y + h - 80 * scale);
  } else {
    // Optional status bar, with a soft scrim so it stays legible on light art.
    if (Boolean(values.statusBar)) {
      const time = String(values.time ?? "9:41");
      const scrim = context.createLinearGradient(0, sy, 0, sy + 120 * scale);
      scrim.addColorStop(0, "rgba(0,0,0,0.34)");
      scrim.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = scrim;
      context.fillRect(sx, sy, sw, 120 * scale);
      context.fillStyle = "rgba(255,255,255,0.98)";
      context.font = `600 ${Math.round(14 * scale)}px system-ui, sans-serif`;
      context.fillText(time, x + 42 * scale, y + 62 * scale);
      // Signal, Wi-Fi and battery glyphs.
      const iconX = x + w - 108 * scale;
      context.fillRect(iconX, y + 54 * scale, 3 * scale, 8 * scale);
      context.fillRect(
        iconX + 5 * scale,
        y + 51 * scale,
        3 * scale,
        11 * scale,
      );
      context.fillRect(
        iconX + 10 * scale,
        y + 48 * scale,
        3 * scale,
        14 * scale,
      );
      context.strokeStyle = "rgba(255,255,255,0.9)";
      context.lineWidth = 1.4 * scale;
      context.beginPath();
      context.arc(
        iconX + 30 * scale,
        y + 57 * scale,
        6 * scale,
        Math.PI * 1.1,
        Math.PI * 1.9,
      );
      context.stroke();
      context.strokeRect(
        iconX + 46 * scale,
        y + 50 * scale,
        18 * scale,
        10 * scale,
      );
      context.fillRect(
        iconX + 47 * scale,
        y + 51 * scale,
        12 * scale,
        8 * scale,
      );
    }

    if (android) {
      context.fillStyle = "#050505";
      context.beginPath();
      context.arc(x + w / 2, y + 52 * scale, 9 * scale, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "rgba(90,140,190,0.55)";
      context.beginPath();
      context.arc(x + w / 2, y + 52 * scale, 4.5 * scale, 0, Math.PI * 2);
      context.fill();
    } else {
      context.fillStyle = "#050505";
      roundRect(
        context,
        x + w / 2 - 62 * scale,
        y + 42 * scale,
        124 * scale,
        34 * scale,
        17 * scale,
      );
      context.fill();
      context.fillStyle = "#111a24";
      context.beginPath();
      context.arc(
        x + w / 2 + 44 * scale,
        y + 59 * scale,
        4 * scale,
        0,
        Math.PI * 2,
      );
      context.fill();
      context.fillStyle = "rgba(120,170,220,0.35)";
      context.beginPath();
      context.arc(
        x + w / 2 + 43 * scale,
        y + 58 * scale,
        1.8 * scale,
        0,
        Math.PI * 2,
      );
      context.fill();
    }

    // Home indicator.
    context.fillStyle = "rgba(255,255,255,0.9)";
    if (android) {
      [-30, 0, 30].forEach((offset) => {
        roundRect(
          context,
          x + w / 2 + offset * scale - 7 * scale,
          y + h - 22 * scale,
          14 * scale,
          4 * scale,
          2 * scale,
        );
        context.fill();
      });
    } else {
      roundRect(
        context,
        x + w / 2 - 60 * scale,
        y + h - 24 * scale,
        120 * scale,
        5 * scale,
        2.5 * scale,
      );
      context.fill();
    }
  }
}
