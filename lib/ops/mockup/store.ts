import type { Values } from "./types";
import { wrap } from "./text";
import { roundRect } from "./canvas";
import { drawPhone } from "./phone";

export function drawStore(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
  play: boolean,
) {
  const headline = String(values.headline ?? "");
  const subhead = String(values.subhead ?? "");
  context.fillStyle = "#14150f";
  context.font = "500 70px Georgia, serif";
  const lines = wrap(context, headline, 640);
  lines.forEach((line, index) => context.fillText(line, 120, 420 + index * 78));
  context.fillStyle = "rgba(20,21,15,0.62)";
  context.font = "400 24px system-ui, sans-serif";
  wrap(context, subhead, 580)
    .slice(0, 3)
    .forEach((line, index) => context.fillText(line, 122, 620 + index * 36));
  // Store badges
  context.fillStyle = play ? "#01875f" : "#14150f";
  roundRect(context, 122, 760, 220, 64, 16);
  context.fill();
  context.fillStyle = "#fff";
  context.font = "600 17px system-ui, sans-serif";
  context.fillText(play ? "▶ Google Play" : "● App Store", 158, 799);
  // Phone
  drawPhone(context, image, values, 990, 135, 0.82);
}
