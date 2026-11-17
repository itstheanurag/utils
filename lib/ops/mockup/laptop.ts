import type { Values } from "./types";
import { W, deviceShadow, roundRect, drawCover } from "./canvas";
import { toNumber } from "../../utils";
import { shade } from "./colors";

export function drawLaptop(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const mac = String(values.style ?? "macbook") !== "windows";
  const w = mac ? 1120 : 1160;
  const h = mac ? 700 : 660;
  const x = (W - w) / 2;
  const y = mac ? 170 : 190;
  const finish = String(values.device ?? (mac ? "#d8dad6" : "#2a2d33"));
  const shadow = toNumber(values.shadow, 0.5);
  const radius = mac ? 22 : 12;
  const bezel = mac ? 16 : 12;
  const chin = mac ? 24 : 30;
  const screenX = x + bezel;
  const screenY = y + bezel;
  const screenW = w - bezel * 2;
  const screenH = h - bezel - chin;
  const baseTop = y + h;
  const baseDepth = mac ? 74 : 82;
  const spread = mac ? 72 : 90;

  // Floor contact shadow.
  context.save();
  context.filter = `blur(${20 + shadow * 22}px)`;
  context.fillStyle = `rgba(20,21,15,${0.22 + shadow * 0.2})`;
  context.beginPath();
  context.ellipse(
    W / 2,
    baseTop + baseDepth + 26,
    (w + spread * 2) * 0.48,
    22,
    0,
    0,
    Math.PI * 2,
  );
  context.fill();
  context.restore();
  deviceShadow(context, x - 30, y + 8, w + 60, h + baseDepth, shadow);

  // Lid body with a soft aluminium gradient.
  const body = context.createLinearGradient(x, y, x, y + h);
  body.addColorStop(0, shade(finish, 0.2));
  body.addColorStop(0.45, finish);
  body.addColorStop(1, shade(finish, -0.18));
  context.fillStyle = body;
  roundRect(context, x, y, w, h, radius);
  context.fill();

  // Top rim highlight and outer edge.
  context.save();
  roundRect(context, x, y, w, h, radius);
  context.clip();
  context.fillStyle = "rgba(255,255,255,0.34)";
  context.fillRect(x, y, w, 2);
  context.fillStyle = "rgba(255,255,255,0.12)";
  context.fillRect(x, y, 2, h);
  context.fillStyle = "rgba(0,0,0,0.12)";
  context.fillRect(x + w - 2, y, 2, h);
  context.fillStyle = "rgba(0,0,0,0.14)";
  context.fillRect(x, y + h - 2, w, 2);
  context.restore();
  context.strokeStyle = "rgba(0,0,0,0.24)";
  context.lineWidth = 1;
  roundRect(context, x + 0.5, y + 0.5, w - 1, h - 1, radius);
  context.stroke();

  // Glass bezel with an inner recess.
  context.fillStyle = "#0a0b0d";
  roundRect(
    context,
    screenX,
    screenY,
    screenW,
    screenH + chin - bezel,
    mac ? 12 : 6,
  );
  context.fill();
  // Screen: flush to the bezel, with a subtle glare.
  context.save();
  roundRect(
    context,
    screenX + 3,
    screenY + 3,
    screenW - 6,
    screenH - 6,
    mac ? 7 : 3,
  );
  context.clip();
  context.fillStyle = "#ffffff";
  context.fillRect(screenX, screenY, screenW, screenH);
  drawCover(context, image, screenX, screenY, screenW, screenH);
  const glare = context.createLinearGradient(
    screenX,
    screenY,
    screenX + screenW * 0.72,
    screenY + screenH,
  );
  glare.addColorStop(0, "rgba(255,255,255,0.12)");
  glare.addColorStop(0.42, "rgba(255,255,255,0.02)");
  glare.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = glare;
  context.fillRect(screenX, screenY, screenW, screenH);
  const vignette = context.createRadialGradient(
    screenX + screenW / 2,
    screenY + screenH / 2,
    screenH * 0.2,
    screenX + screenW / 2,
    screenY + screenH / 2,
    screenW * 0.72,
  );
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.12)");
  context.fillStyle = vignette;
  context.fillRect(screenX, screenY, screenW, screenH);
  context.restore();

  // Camera dot.
  context.fillStyle = "#16171a";
  context.beginPath();
  context.arc(x + w / 2, screenY - 6, mac ? 3.2 : 2.8, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "rgba(255,255,255,0.28)";
  context.beginPath();
  context.arc(x + w / 2 - 1, screenY - 7, 1, 0, Math.PI * 2);
  context.fill();

  // Chin detail: a thin speaker grille on the Windows lid.
  if (!mac) {
    context.fillStyle = "rgba(255,255,255,0.08)";
    for (let index = 0; index < 3; index++) {
      roundRect(
        context,
        x + w / 2 - 44 + index * 32,
        screenY + screenH + 10,
        20,
        2,
        1,
      );
      context.fill();
    }
  }

  // Hinge barrel.
  context.fillStyle = shade(finish, -0.3);
  roundRect(context, x + 58, baseTop - 7, w - 116, 15, 7.5);
  context.fill();
  context.fillStyle = "rgba(255,255,255,0.2)";
  roundRect(context, x + 66, baseTop - 5, w - 132, 2, 1);
  context.fill();

  // Base / keyboard deck in a slight top-down perspective.
  const base = context.createLinearGradient(x, baseTop, x, baseTop + baseDepth);
  base.addColorStop(0, shade(finish, 0.26));
  base.addColorStop(0.38, shade(finish, 0.05));
  base.addColorStop(1, shade(finish, -0.28));
  context.fillStyle = base;
  context.beginPath();
  context.moveTo(x - spread + 20, baseTop + 4);
  context.lineTo(x + w + spread - 20, baseTop + 4);
  context.lineTo(x + w + spread, baseTop + baseDepth);
  context.lineTo(x - spread, baseTop + baseDepth);
  context.closePath();
  context.fill();
  context.strokeStyle = "rgba(0,0,0,0.22)";
  context.lineWidth = 1;
  context.stroke();

  // Keyboard well and keys.
  const deckX = x - spread + 44;
  const deckW = w + (spread - 44) * 2;
  const deckY = baseTop + 12;
  const deckH = baseDepth * 0.54;
  context.fillStyle = mac ? "rgba(20,21,15,0.5)" : "rgba(0,0,0,0.48)";
  roundRect(context, deckX, deckY, deckW, deckH, 7);
  context.fill();
  context.save();
  roundRect(context, deckX + 4, deckY + 4, deckW - 8, deckH - 8, 5);
  context.clip();
  const cols = 15;
  const rows = 4;
  const gap = 4;
  const keyW = (deckW - gap * (cols + 1)) / cols;
  const keyH = (deckH - gap * (rows + 1)) / rows;
  context.fillStyle = mac ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.1)";
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      roundRect(
        context,
        deckX + gap + col * (keyW + gap),
        deckY + gap + row * (keyH + gap),
        keyW,
        keyH,
        2,
      );
      context.fill();
    }
  }
  context.restore();

  // Trackpad.
  const trackW = Math.min(280, deckW * 0.26);
  const trackH = baseDepth * 0.18;
  context.fillStyle = mac ? "rgba(20,21,15,0.08)" : "rgba(255,255,255,0.07)";
  roundRect(
    context,
    x + w / 2 - trackW / 2,
    deckY + deckH + 8,
    trackW,
    trackH,
    5,
  );
  context.fill();
  context.strokeStyle = "rgba(0,0,0,0.16)";
  context.lineWidth = 1;
  context.stroke();

  // Front lip highlight and thumb notch.
  context.fillStyle = "rgba(255,255,255,0.3)";
  roundRect(
    context,
    x - spread + 16,
    baseTop + baseDepth - 5,
    w + (spread - 16) * 2,
    2,
    1,
  );
  context.fill();
  context.fillStyle = "rgba(0,0,0,0.18)";
  roundRect(context, x + w / 2 - 44, baseTop + 4, 88, 4, 2);
  context.fill();

  // Small rubber feet.
  context.fillStyle = "rgba(0,0,0,0.4)";
  roundRect(context, x - spread + 34, baseTop + baseDepth, 46, 4, 2);
  context.fill();
  roundRect(context, x + w + spread - 80, baseTop + baseDepth, 46, 4, 2);
  context.fill();
}
