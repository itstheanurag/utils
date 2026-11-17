import type { Values } from "./types";
import { roundRect, drawCover } from "./canvas";
import { shade } from "./colors";
import { wrap } from "./text";

export function drawBook(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const cover = String(values.cover ?? "#14150f");
  context.save();
  context.filter = "blur(38px)";
  context.fillStyle = "rgba(20,21,15,0.3)";
  context.beginPath();
  context.ellipse(800, 1036, 380, 46, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();

  // Page block with individual page edges.
  const pages = context.createLinearGradient(900, 0, 1000, 0);
  pages.addColorStop(0, "#d8d0bf");
  pages.addColorStop(0.55, "#f2ecdd");
  pages.addColorStop(1, "#cfc6b4");
  context.fillStyle = pages;
  roundRect(context, 900, 210, 96, 800, 3);
  context.fill();
  context.strokeStyle = "rgba(0,0,0,0.1)";
  context.lineWidth = 1;
  for (let line = 0; line < 16; line++) {
    const y = 226 + line * 49;
    context.beginPath();
    context.moveTo(906, y);
    context.lineTo(992, y);
    context.stroke();
  }

  // Cover with a subtle board gradient.
  const coverGradient = context.createLinearGradient(420, 180, 920, 1020);
  coverGradient.addColorStop(0, shade(cover, 0.16));
  coverGradient.addColorStop(0.55, cover);
  coverGradient.addColorStop(1, shade(cover, -0.2));
  context.fillStyle = coverGradient;
  roundRect(context, 420, 180, 500, 840, 8);
  context.fill();
  context.save();
  roundRect(context, 420, 180, 500, 840, 8);
  context.clip();
  drawCover(context, image, 420, 180, 500, 840);
  context.fillStyle = "rgba(0,0,0,0.34)";
  context.fillRect(420, 180, 500, 840);
  // Cover sheen.
  const sheen = context.createLinearGradient(430, 180, 760, 900);
  sheen.addColorStop(0, "rgba(255,255,255,0.1)");
  sheen.addColorStop(0.5, "rgba(255,255,255,0)");
  context.fillStyle = sheen;
  context.fillRect(420, 180, 500, 840);
  context.restore();

  context.fillStyle = "#f5f3ec";
  context.font = "500 44px Georgia, serif";
  wrap(context, String(values.title ?? ""), 400)
    .slice(0, 2)
    .forEach((line, index) => context.fillText(line, 470, 360 + index * 54));
  context.fillStyle = "rgba(245,243,236,0.68)";
  context.font = "400 18px system-ui, sans-serif";
  context.fillText(String(values.author ?? ""), 470, 940);

  // Spine with a hinge highlight.
  const spine = context.createLinearGradient(420, 0, 470, 0);
  spine.addColorStop(0, "rgba(0,0,0,0.42)");
  spine.addColorStop(0.6, "rgba(0,0,0,0.18)");
  spine.addColorStop(1, "rgba(255,255,255,0.06)");
  context.fillStyle = spine;
  context.fillRect(420, 180, 42, 840);
  context.fillStyle = "rgba(255,255,255,0.12)";
  context.fillRect(460, 182, 2, 836);
  // Cover edge highlight.
  context.strokeStyle = "rgba(255,255,255,0.16)";
  context.lineWidth = 1;
  roundRect(context, 421, 181, 498, 838, 7);
  context.stroke();
}

export function drawBox(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const box = String(values.box ?? "#d9c8ff");
  const x = 480;
  const y = 220;
  const w = 500;
  const h = 640;
  const depthX = 150;
  const depthY = 80;
  const frontY = y + depthY;

  context.save();
  context.filter = "blur(34px)";
  context.fillStyle = "rgba(20,21,15,0.3)";
  context.beginPath();
  context.ellipse(800, frontY + h + 24, 360, 44, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();

  // Top face: back edge sits higher than the front edge.
  const top = context.createLinearGradient(x, y, x + w + depthX, frontY);
  top.addColorStop(0, shade(box, 0.3));
  top.addColorStop(1, shade(box, 0.08));
  context.fillStyle = top;
  context.beginPath();
  context.moveTo(x + depthX, y);
  context.lineTo(x + w + depthX, y);
  context.lineTo(x + w, frontY);
  context.lineTo(x, frontY);
  context.closePath();
  context.fill();

  // Side face.
  const side = context.createLinearGradient(
    x + w,
    frontY,
    x + w + depthX,
    y + h,
  );
  side.addColorStop(0, shade(box, -0.16));
  side.addColorStop(1, shade(box, -0.34));
  context.fillStyle = side;
  context.beginPath();
  context.moveTo(x + w, frontY);
  context.lineTo(x + w + depthX, y);
  context.lineTo(x + w + depthX, y + h);
  context.lineTo(x + w, frontY + h);
  context.closePath();
  context.fill();

  // Front face.
  const front = context.createLinearGradient(x, frontY, x, frontY + h);
  front.addColorStop(0, shade(box, 0.08));
  front.addColorStop(1, shade(box, -0.1));
  context.fillStyle = front;
  context.fillRect(x, frontY, w, h);
  context.save();
  context.beginPath();
  context.rect(x, frontY, w, h);
  context.clip();
  drawCover(context, image, x, frontY, w, h);
  context.fillStyle = "rgba(0,0,0,0.28)";
  context.fillRect(x, frontY, w, h);
  // Edge shading on the print.
  const edge = context.createLinearGradient(x, 0, x + w, 0);
  edge.addColorStop(0, "rgba(0,0,0,0.16)");
  edge.addColorStop(0.12, "rgba(255,255,255,0.05)");
  edge.addColorStop(0.88, "rgba(255,255,255,0.03)");
  edge.addColorStop(1, "rgba(0,0,0,0.18)");
  context.fillStyle = edge;
  context.fillRect(x, frontY, w, h);
  context.restore();

  // Crisp edges catch the light.
  context.strokeStyle = "rgba(255,255,255,0.3)";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(x + depthX, y);
  context.lineTo(x + w + depthX, y);
  context.moveTo(x, frontY);
  context.lineTo(x + w, frontY);
  context.moveTo(x, frontY);
  context.lineTo(x, frontY + h);
  context.stroke();
  context.strokeStyle = "rgba(0,0,0,0.2)";
  context.beginPath();
  context.moveTo(x + w, frontY);
  context.lineTo(x + w, frontY + h);
  context.moveTo(x, frontY + h);
  context.lineTo(x + w, frontY + h);
  context.stroke();

  context.fillStyle = "#ffffff";
  context.font = "700 36px system-ui, sans-serif";
  context.fillText(String(values.brand ?? ""), x + 44, frontY + h - 100);
  context.font = "400 17px system-ui, sans-serif";
  context.fillStyle = "rgba(255,255,255,0.65)";
  context.fillText(String(values.caption ?? ""), x + 44, frontY + h - 68);
}
