import type { Values } from "./types";
import { H, W, roundRect, drawCover, drawContain } from "./canvas";

export function drawBusinessCard(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  values: Values,
) {
  const table = context.createLinearGradient(0, 0, 0, H);
  table.addColorStop(0, "#524c42");
  table.addColorStop(1, "#2c2924");
  context.fillStyle = table;
  context.fillRect(0, 0, W, H);
  const drawCard = (cx: number, cy: number, angle: number, back = false) => {
    context.save();
    context.translate(cx, cy);
    context.rotate(angle);
    context.shadowColor = "rgba(0,0,0,0.4)";
    context.shadowBlur = 40;
    context.shadowOffsetY = 22;
    context.fillStyle = back ? "#14150f" : "#fbfaf5";
    roundRect(context, -380, -220, 760, 440, 14);
    context.fill();
    context.shadowColor = "transparent";
    if (!back) {
      context.save();
      roundRect(context, -380, -220, 760, 440, 14);
      context.clip();
      drawCover(context, image, -380, -220, 760, 440);
      context.fillStyle = "rgba(0,0,0,0.35)";
      context.fillRect(-380, -220, 760, 440);
      context.restore();
    } else {
      context.fillStyle = "#fbfaf5";
      roundRect(context, 80, -150, 260, 300, 8);
      context.fill();
      context.save();
      roundRect(context, 80, -150, 260, 300, 8);
      context.clip();
      drawContain(context, image, 80, -150, 260, 300);
      context.restore();
      context.fillStyle = "#fbfaf5";
      context.font = "600 24px Georgia, serif";
      context.fillText(String(values.brand ?? ""), -330, 140);
      context.font = "400 15px system-ui, sans-serif";
      context.fillStyle = "rgba(251,250,245,0.55)";
      context.fillText(String(values.contact ?? ""), -330, 170);
    }
    context.restore();
  };
  drawCard(620, 690, -0.13, true);
  drawCard(980, 520, 0.09, false);
}
