import type { Values } from "./types";
import { toNumber } from "../../utils";
import { W, H, roundRect, drawCover } from "./canvas";
import { initials, wrap } from "./text";

export function drawSocialCard(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
  kind: "instagram" | "x" | "linkedin",
) {
  const shadow = toNumber(values.shadow, 0.5);
  const cardW = kind === "instagram" ? 780 : 920;
  const cardH = kind === "instagram" ? 1084 : 800;
  const x = (W - cardW) / 2;
  const y = (H - cardH) / 2;
  context.save();
  context.filter = `blur(${26 + shadow * 30}px)`;
  context.fillStyle = `rgba(20,21,15,${0.14 + shadow * 0.16})`;
  roundRect(context, x + 8, y + 24, cardW, cardH, 30);
  context.fill();
  context.restore();
  context.fillStyle = "#ffffff";
  roundRect(context, x, y, cardW, cardH, 28);
  context.fill();
  const name = String(values.name ?? "Alex Morgan");
  const handle = String(values.handle ?? "@alexmakes");
  const verified = Boolean(values.verified);
  const accent = "#14150f";

  if (kind === "instagram") {
    // Header
    context.beginPath();
    context.arc(x + 52, y + 52, 22, 0, Math.PI * 2);
    context.fillStyle = "#d9c8ff";
    context.fill();
    context.fillStyle = accent;
    context.font = "600 22px system-ui, sans-serif";
    context.textAlign = "center";
    context.fillText(initials(name), x + 52, y + 60);
    context.textAlign = "left";
    context.font = "600 19px system-ui, sans-serif";
    context.fillText(name, x + 86, y + 47);
    if (verified) {
      context.fillStyle = "#2f80ed";
      context.beginPath();
      context.arc(
        x + 90 + context.measureText(name).width,
        y + 40,
        8,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    context.fillStyle = "#6d6f63";
    context.font = "400 15px system-ui, sans-serif";
    context.fillText(handle, x + 86, y + 68);
    context.fillStyle = accent;
    context.font = "700 22px system-ui, sans-serif";
    context.fillText("•••", x + cardW - 54, y + 56);
    // Image
    context.save();
    context.fillStyle = "#f0eee7";
    context.fillRect(x, y + 94, cardW, cardW);
    drawCover(context, image, x, y + 94, cardW, cardW);
    context.restore();
    // Actions
    const actionY = y + 94 + cardW + 34;
    context.strokeStyle = accent;
    context.lineWidth = 2.2;
    // heart
    context.beginPath();
    context.moveTo(x + 42, actionY);
    context.bezierCurveTo(
      x + 28,
      actionY - 14,
      x + 24,
      actionY + 8,
      x + 42,
      actionY + 20,
    );
    context.bezierCurveTo(
      x + 60,
      actionY + 8,
      x + 56,
      actionY - 14,
      x + 42,
      actionY,
    );
    context.stroke();
    // comment
    roundRect(context, x + 74, actionY - 6, 22, 18, 8);
    context.stroke();
    // share
    context.beginPath();
    context.moveTo(x + 124, actionY - 2);
    context.lineTo(x + 140, actionY - 16);
    context.lineTo(x + 156, actionY - 2);
    context.moveTo(x + 140, actionY - 16);
    context.lineTo(x + 140, actionY + 14);
    context.stroke();
    context.fillStyle = accent;
    context.font = "600 16px system-ui, sans-serif";
    context.fillText("1,248 likes", x + 40, actionY + 58);
    context.font = "400 16px system-ui, sans-serif";
    const caption = String(values.caption ?? "");
    context.fillStyle = "#2c2e25";
    const lines = wrap(
      context,
      `${name.split(" ")[0].toLowerCase()}  ${caption}`,
      cardW - 80,
    );
    lines
      .slice(0, 3)
      .forEach((line, index) =>
        context.fillText(line, x + 40, actionY + 88 + index * 23),
      );
    context.fillStyle = "#6d6f63";
    context.font = "400 13px system-ui, sans-serif";
    context.fillText("View all 48 comments", x + 40, actionY + 164);
    return;
  }

  const contentX = x + 40;
  const contentY = y + 44;
  // Avatar
  context.beginPath();
  context.arc(contentX + 28, contentY + 24, 28, 0, Math.PI * 2);
  context.fillStyle = kind === "linkedin" ? "#b9d9ff" : "#d9c8ff";
  context.fill();
  context.fillStyle = accent;
  context.font = "600 22px system-ui, sans-serif";
  context.textAlign = "center";
  context.fillText(initials(name), contentX + 28, contentY + 32);
  context.textAlign = "left";
  context.font = "600 21px system-ui, sans-serif";
  context.fillText(name, contentX + 74, contentY + 18);
  if (verified) {
    context.fillStyle = "#2f80ed";
    context.beginPath();
    context.arc(
      contentX + 78 + context.measureText(name).width,
      contentY + 11,
      7,
      0,
      Math.PI * 2,
    );
    context.fill();
  }
  context.fillStyle = "#6d6f63";
  context.font = "400 15px system-ui, sans-serif";
  context.fillText(handle, contentX + 74, contentY + 42);
  const caption = String(values.caption ?? "");
  context.fillStyle = "#2c2e25";
  context.font = "400 20px system-ui, sans-serif";
  wrap(context, caption, cardW - 80)
    .slice(0, 3)
    .forEach((line, index) =>
      context.fillText(line, contentX, contentY + 104 + index * 29),
    );
  const imageY = contentY + 198;
  const imageH = kind === "linkedin" ? 360 : 380;
  context.save();
  roundRect(context, contentX, imageY, cardW - 80, imageH, 16);
  context.clip();
  drawCover(context, image, contentX, imageY, cardW - 80, imageH);
  context.restore();
  // Engagement row
  context.fillStyle = "#6d6f63";
  context.font = "400 15px system-ui, sans-serif";
  const stats =
    kind === "linkedin"
      ? "♡  1,204    ◌  86 comments    ↻  24 reposts"
      : "◌  42     ♡  1.2K     ↗  318";
  context.fillText(stats, contentX, y + cardH - 38);
  if (kind === "x") {
    context.font = "400 15px system-ui, sans-serif";
    context.fillStyle = "#6d6f63";
    context.fillText(
      "9:41 AM · May 12, 2026 · 84K Views",
      contentX,
      y + cardH - 74,
    );
  }
}
