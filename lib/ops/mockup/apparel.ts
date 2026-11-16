import type { Values } from "./types";
import { W, drawGrain, drawContain, roundRect } from "./canvas";
import { shade } from "./colors";
import { toNumber } from "../../utils";

export function drawTshirt(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const shirt = String(values.shirt ?? "#f1ede2");
  context.save();
  context.filter = "blur(34px)";
  context.fillStyle = "rgba(20,21,15,0.26)";
  context.beginPath();
  context.ellipse(W / 2, 1004, 400, 46, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();

  const bodyPath = () => {
    context.beginPath();
    context.moveTo(560, 200);
    context.bezierCurveTo(660, 150, 940, 150, 1040, 200);
    context.lineTo(1260, 400);
    context.lineTo(1140, 540);
    context.lineTo(1040, 470);
    context.lineTo(1040, 1010);
    context.lineTo(560, 1010);
    context.lineTo(560, 470);
    context.lineTo(460, 540);
    context.lineTo(340, 400);
    context.closePath();
  };

  const fabric = context.createLinearGradient(0, 160, 0, 1010);
  fabric.addColorStop(0, shade(shirt, 0.1));
  fabric.addColorStop(0.55, shirt);
  fabric.addColorStop(1, shade(shirt, -0.08));
  bodyPath();
  context.fillStyle = fabric;
  context.fill();
  context.strokeStyle = "rgba(0,0,0,0.14)";
  context.lineWidth = 2;
  context.stroke();

  // Fabric folds and edge shading, clipped to the shirt.
  context.save();
  bodyPath();
  context.clip();
  const fold = context.createLinearGradient(520, 0, 1080, 0);
  fold.addColorStop(0, "rgba(0,0,0,0.16)");
  fold.addColorStop(0.14, "rgba(255,255,255,0.1)");
  fold.addColorStop(0.42, "rgba(0,0,0,0.02)");
  fold.addColorStop(0.62, "rgba(255,255,255,0.08)");
  fold.addColorStop(0.86, "rgba(0,0,0,0.06)");
  fold.addColorStop(1, "rgba(0,0,0,0.18)");
  context.fillStyle = fold;
  context.fillRect(330, 150, 950, 880);
  // Soft diagonal folds.
  [0.3, 0.52, 0.7].forEach((ratio, index) => {
    const foldLine = context.createLinearGradient(
      560 + ratio * 480,
      300,
      560 + ratio * 480 + 80,
      1000,
    );
    foldLine.addColorStop(0, "rgba(0,0,0,0)");
    foldLine.addColorStop(
      0.5,
      index % 2 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)",
    );
    foldLine.addColorStop(1, "rgba(0,0,0,0)");
    context.fillStyle = foldLine;
    context.fillRect(560 + ratio * 480 - 20, 280, 120, 740);
  });
  drawGrain(context, 330, 150, 950, 880, toNumber(values.grain, 0.25));
  context.restore();

  // Side and sleeve seams.
  context.strokeStyle = "rgba(0,0,0,0.16)";
  context.lineWidth = 2;
  context.setLineDash([7, 7]);
  context.beginPath();
  context.moveTo(560, 470);
  context.lineTo(560, 1002);
  context.moveTo(1040, 470);
  context.lineTo(1040, 1002);
  context.moveTo(600, 236);
  context.lineTo(470, 500);
  context.moveTo(1000, 236);
  context.lineTo(1130, 500);
  context.stroke();
  context.setLineDash([]);
  context.strokeStyle = "rgba(255,255,255,0.22)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(562, 470);
  context.lineTo(562, 1002);
  context.moveTo(1038, 470);
  context.lineTo(1038, 1002);
  context.stroke();

  // Ribbed collar.
  context.strokeStyle = shade(shirt, -0.14);
  context.lineWidth = 12;
  context.beginPath();
  context.ellipse(800, 204, 101, 27, 0, 0, Math.PI);
  context.stroke();
  context.strokeStyle = "rgba(0,0,0,0.12)";
  context.lineWidth = 2;
  context.beginPath();
  context.ellipse(800, 204, 100, 26, 0, 0, Math.PI);
  context.stroke();

  // Hem shadow.
  const hem = context.createLinearGradient(0, 960, 0, 1010);
  hem.addColorStop(0, "rgba(0,0,0,0)");
  hem.addColorStop(1, "rgba(0,0,0,0.12)");
  context.fillStyle = hem;
  context.fillRect(560, 960, 480, 50);

  // Print area.
  context.save();
  context.beginPath();
  context.rect(640, 360, 320, 360);
  context.clip();
  drawContain(context, image, 640, 360, 320, 360);
  context.fillStyle = "rgba(20,21,15,0.04)";
  context.fillRect(640, 360, 320, 360);
  context.restore();
}

export function drawTote(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const bag = String(values.bag ?? "#ede5d3");
  context.save();
  context.filter = "blur(32px)";
  context.fillStyle = "rgba(20,21,15,0.24)";
  context.beginPath();
  context.ellipse(800, 1036, 340, 38, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();

  // Handles with a soft shadow and a highlight.
  context.save();
  context.translate(0, 6);
  context.strokeStyle = "rgba(20,21,15,0.18)";
  context.lineWidth = 30;
  context.beginPath();
  context.arc(800, 350, 170, Math.PI, Math.PI * 2);
  context.stroke();
  context.restore();
  context.strokeStyle = shade(bag, -0.08);
  context.lineWidth = 28;
  context.beginPath();
  context.arc(800, 350, 170, Math.PI, Math.PI * 2);
  context.stroke();
  context.strokeStyle = "rgba(255,255,255,0.22)";
  context.lineWidth = 3;
  context.beginPath();
  context.arc(800, 344, 170, Math.PI * 1.05, Math.PI * 1.95);
  context.stroke();

  // Body with a canvas gradient.
  const body = context.createLinearGradient(480, 470, 1120, 990);
  body.addColorStop(0, shade(bag, 0.08));
  body.addColorStop(0.5, bag);
  body.addColorStop(1, shade(bag, -0.12));
  context.fillStyle = body;
  roundRect(context, 480, 470, 640, 520, 12);
  context.fill();
  context.strokeStyle = "rgba(0,0,0,0.14)";
  context.lineWidth = 2;
  context.stroke();

  context.save();
  roundRect(context, 480, 470, 640, 520, 12);
  context.clip();
  // Print area.
  drawContain(context, image, 620, 570, 360, 320);
  const fold = context.createLinearGradient(480, 0, 1120, 0);
  fold.addColorStop(0, "rgba(0,0,0,0.16)");
  fold.addColorStop(0.16, "rgba(255,255,255,0.08)");
  fold.addColorStop(0.5, "rgba(0,0,0,0.01)");
  fold.addColorStop(0.84, "rgba(255,255,255,0.05)");
  fold.addColorStop(1, "rgba(0,0,0,0.18)");
  context.fillStyle = fold;
  context.fillRect(480, 470, 640, 520);
  drawGrain(context, 480, 470, 640, 520, toNumber(values.grain, 0.25));
  // Stitched seam.
  context.strokeStyle = "rgba(0,0,0,0.18)";
  context.lineWidth = 2;
  context.setLineDash([8, 8]);
  roundRect(context, 500, 490, 600, 480, 8);
  context.stroke();
  context.setLineDash([]);
  // Top hem.
  context.fillStyle = "rgba(0,0,0,0.1)";
  context.fillRect(480, 470, 640, 16);
  context.fillStyle = "rgba(255,255,255,0.12)";
  context.fillRect(480, 486, 640, 2);
  context.restore();
}
