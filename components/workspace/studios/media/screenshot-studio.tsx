"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Camera,
  Check,
  Circle,
  Copy,
  Download,
  Image as ImageIcon,
  MousePointer2,
  Redo2,
  RotateCcw,
  Square,
  Type as TypeIcon,
  Undo2,
  Wand2,
  X,
} from "lucide-react";
import {
  FileDrop,
  RunButton,
  StatusLine,
} from "@/components/workspace/shared/ui";
import { ActionRail, type StudioAction } from "@/components/studio/action-rail";
import { StudioPanel, StudioShell } from "@/components/studio/studio-shell";
import {
  EXPORT_RESOLUTIONS,
  resolveBrowserExportScale,
  type ExportResolution,
} from "@/lib/export-scale";
import {
  canvasExtension,
  canvasToBlob,
  type CanvasExportFormat,
} from "@/lib/export-canvas";
import {
  EXPORT_QUALITIES,
  IMAGE_EXPORT_FORMATS,
  IMAGE_EXPORT_SIZES,
  type StudioExportSelection,
} from "@/lib/export-options";
import { cn, downloadBlob } from "@/lib/utils";

type Tool = "move" | "text" | "arrow" | "rect" | "ellipse" | "highlight" | "blur" | "pixelate";

type Annotation = {
  id: string;
  tool: Tool;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  text?: string;
  color: string;
  size: number;
  strength?: number;
};

type Background = {
  id: string;
  name: string;
  colors: [string, string];
};

const TOOLS: StudioAction[] = [
  { id: "move", label: "Move", group: "Annotate", icon: MousePointer2, hint: "Browse the screenshot" },
  { id: "text", label: "Text", group: "Annotate", icon: TypeIcon, hint: "Click to add text" },
  { id: "arrow", label: "Arrow", group: "Annotate", icon: ArrowUpRight, hint: "Point at something" },
  { id: "rect", label: "Rectangle", group: "Annotate", icon: Square, hint: "Draw a box" },
  { id: "ellipse", label: "Ellipse", group: "Annotate", icon: Circle, hint: "Draw a circle" },
  { id: "highlight", label: "Highlight", group: "Annotate", icon: Wand2, hint: "Draw attention" },
  { id: "blur", label: "Blur", group: "Redact", icon: ImageIcon, hint: "Blur a region" },
  { id: "pixelate", label: "Pixelate", group: "Redact", icon: Redo2, hint: "Pixelate a region" },
];

const BACKGROUNDS: Background[] = [
  { id: "paper", name: "Paper", colors: ["#fbf8f3", "#f4ede4"] },
  { id: "sunset", name: "Sunset", colors: ["#ffedd5", "#fecaca"] },
  { id: "mint", name: "Mint", colors: ["#e9f7f2", "#d9f5e8"] },
  { id: "lilac", name: "Lilac", colors: ["#f2ecff", "#e0d4ff"] },
  { id: "sky", name: "Sky", colors: ["#eaf7ff", "#bfe9ff"] },
  { id: "brand", name: "Brand", colors: ["#c2410c", "#ea580c"] },
  { id: "ink", name: "Ink", colors: ["#1c1813", "#2f2820"] },
  { id: "sand", name: "Sand", colors: ["#fdeccd", "#f7d8a1"] },
];

const ASPECTS = [
  ["16:9", "Landscape"],
  ["4:3", "Classic"],
  ["1:1", "Square"],
  ["9:16", "Portrait"],
  ["original", "Original"],
] as const;

const FORMATS = [
  ["png", "PNG"],
  ["jpeg", "JPEG"],
  ["webp", "WebP"],
] as const;

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function annotationCenter(annotation: Annotation) {
  return {
    x: (annotation.x1 + annotation.x2) / 2,
    y: (annotation.y1 + annotation.y2) / 2,
  };
}

export function ScreenshotStudio({ variant = "page" }: { variant?: "embedded" | "page" }) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [tool, setTool] = useState<Tool>("move");
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [draft, setDraft] = useState<Annotation | null>(null);
  const [text, setText] = useState("Add your note");
  const [color, setColor] = useState("#e11d48");
  const [fontSize, setFontSize] = useState(28);
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [strength, setStrength] = useState(12);
  const [backgroundId, setBackgroundId] = useState("paper");
  const [padding, setPadding] = useState(64);
  const [radius, setRadius] = useState(16);
  const [shadow, setShadow] = useState<"none" | "soft" | "strong">("soft");
  const [frame, setFrame] = useState<"none" | "light" | "dark">("none");
  const [aspect, setAspect] = useState<(typeof ASPECTS)[number][0]>("16:9");
  const [format, setFormat] = useState<(typeof FORMATS)[number][0]>("png");
  const [exportScale, setExportScale] = useState<ExportResolution>("2");
  const [capturing, setCapturing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const baseCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const imageUrlRef = useRef<string | null>(null);
  const dragRef = useRef<Annotation | null>(null);

  const baseWidth = (() => {
    if (aspect === "1:1") return 1000;
    if (aspect === "9:16") return 675;
    return 1200;
  })();
  const baseHeight = (() => {
    if (aspect === "16:9") return Math.round(baseWidth / (16 / 9));
    if (aspect === "4:3") return Math.round(baseWidth / (4 / 3));
    if (aspect === "1:1") return baseWidth;
    if (aspect === "9:16") return Math.round(baseWidth / (9 / 16));
    return image ? Math.round(baseWidth / (image.naturalWidth / image.naturalHeight)) : Math.round(baseWidth / (16 / 9));
  })();

  const background = BACKGROUNDS.find((item) => item.id === backgroundId) ?? BACKGROUNDS[0];

  function resetAnnotations() {
    setAnnotations([]);
    setDraft(null);
    dragRef.current = null;
  }

  function loadImage(file: File) {
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    const url = URL.createObjectURL(file);
    const next = new Image();
    next.onload = () => {
      if (imageUrlRef.current) URL.revokeObjectURL(imageUrlRef.current);
      imageUrlRef.current = url;
      setImage(next);
      setImageName(file.name);
      setAnnotations([]);
      setDraft(null);
      setError("");
      setNotice("");
    };
    next.onerror = () => {
      URL.revokeObjectURL(url);
      setError("That image could not be opened.");
    };
    next.src = url;
  }

  async function blobToFile(blob: Blob, name: string) {
    return new File([blob], name, { type: blob.type || "image/png" });
  }

  async function captureScreen() {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setError("Screen capture is not supported in this browser.");
      return;
    }
    setCapturing(true);
    setError("");
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 1 },
        audio: false,
      });
      const video = document.createElement("video");
      video.srcObject = stream;
      video.muted = true;
      await video.play();
      await new Promise((resolve) => {
        if (video.videoWidth) resolve(undefined);
        else video.onloadedmetadata = () => resolve(undefined);
      });
      await new Promise((resolve) => setTimeout(resolve, 250));
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable.");
      context.drawImage(video, 0, 0);
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (value) => (value ? resolve(value) : reject(new Error("Capture failed."))),
          "image/png",
        ),
      );
      stream.getTracks().forEach((track) => track.stop());
      loadImage(await blobToFile(blob, "screenshot.png"));
      setNotice("Screenshot captured. Add annotations or a background.");
    } catch (err) {
      if ((err as Error).name !== "NotAllowedError")
        setError((err as Error).message);
    } finally {
      setCapturing(false);
    }
  }

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const item = Array.from(event.clipboardData?.items ?? []).find((entry) =>
        entry.type.startsWith("image/"),
      );
      const file = item?.getAsFile();
      if (file) {
        event.preventDefault();
        loadImage(file);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  useEffect(
    () => () => {
      if (imageUrlRef.current) URL.revokeObjectURL(imageUrlRef.current);
    },
    [],
  );

  function drawBase(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    scale: number,
  ) {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, background.colors[0]);
    gradient.addColorStop(1, background.colors[1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    if (!image) return;

    const pad = padding * scale;
    const contentW = width - pad * 2;
    const contentH = height - pad * 2;
    const frameBar = frame === "none" ? 0 : 38 * scale;
    const fitW = Math.max(40, contentW);
    const fitH = Math.max(40, contentH - frameBar);
    const ratio = Math.min(fitW / image.naturalWidth, fitH / image.naturalHeight);
    const drawW = image.naturalWidth * ratio;
    const drawH = image.naturalHeight * ratio;
    const x = pad + (contentW - drawW) / 2;
    const y = pad + (contentH - frameBar - drawH) / 2;
    const cardX = x;
    const cardY = y;
    const cardW = drawW;
    const cardH = drawH + frameBar;
    const cardRadius = (radius + (frame === "none" ? 0 : 6)) * scale;

    if (frame !== "none" || shadow !== "none") {
      ctx.save();
      if (shadow !== "none") {
        ctx.shadowColor = "rgba(28,24,19,0.24)";
        ctx.shadowBlur = (shadow === "strong" ? 54 : 28) * scale;
        ctx.shadowOffsetY = (shadow === "strong" ? 20 : 10) * scale;
      }
      ctx.fillStyle = frame === "dark" ? "#1c1813" : "#ffffff";
      roundRect(ctx, cardX, cardY, cardW, cardH, cardRadius);
      ctx.fill();
      ctx.restore();
    }

    if (frame !== "none") {
      ctx.save();
      roundRect(ctx, cardX, cardY, cardW, cardH, cardRadius);
      ctx.clip();
      ctx.fillStyle = frame === "dark" ? "#2f2820" : "#f4ede4";
      ctx.fillRect(cardX, cardY, cardW, frameBar);
      const dotY = cardY + frameBar / 2;
      const dotR = 4 * scale;
      ["#f87171", "#fbbf24", "#4ade80"].forEach((dot, index) => {
        ctx.beginPath();
        ctx.arc(cardX + (16 + index * 14) * scale, dotY, dotR, 0, Math.PI * 2);
        ctx.fillStyle = dot;
        ctx.fill();
      });
      ctx.fillStyle = frame === "dark" ? "#fbf8f3" : "#746c61";
      ctx.font = `${11 * scale}px "Instrument Sans", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("utils.sbs", cardX + cardW / 2, dotY);
      ctx.restore();
    }

    ctx.save();
    roundRect(
      ctx,
      x,
      y + frameBar,
      drawW,
      drawH,
      frame === "none" ? radius * scale : Math.max(0, radius * scale),
    );
    ctx.clip();
    ctx.drawImage(image, x, y + frameBar, drawW, drawH);
    ctx.restore();
  }

  function drawAnnotations(
    ctx: CanvasRenderingContext2D,
    base: HTMLCanvasElement,
    scale: number,
  ) {
    const all = draft ? [...annotations, draft] : annotations;
    for (const item of all) {
      ctx.save();
      ctx.strokeStyle = item.color;
      ctx.fillStyle = item.color;
      ctx.lineWidth = item.size * scale;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const x1 = Math.min(item.x1, item.x2) * scale;
      const y1 = Math.min(item.y1, item.y2) * scale;
      const x2 = Math.max(item.x1, item.x2) * scale;
      const y2 = Math.max(item.y1, item.y2) * scale;
      const w = Math.max(1, x2 - x1);
      const h = Math.max(1, y2 - y1);

      if (item.tool === "text") {
        ctx.font = `${item.size * scale}px "Instrument Sans", sans-serif`;
        ctx.textBaseline = "top";
        ctx.fillText(item.text ?? "", item.x1 * scale, item.y1 * scale);
      } else if (item.tool === "arrow") {
        const ax = item.x1 * scale;
        const ay = item.y1 * scale;
        const bx = item.x2 * scale;
        const by = item.y2 * scale;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
        const angle = Math.atan2(by - ay, bx - ax);
        const head = Math.max(8, item.size * 3) * scale;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(
          bx - head * Math.cos(angle - Math.PI / 6),
          by - head * Math.sin(angle - Math.PI / 6),
        );
        ctx.lineTo(
          bx - head * Math.cos(angle + Math.PI / 6),
          by - head * Math.sin(angle + Math.PI / 6),
        );
        ctx.closePath();
        ctx.fill();
      } else if (item.tool === "rect") {
        ctx.strokeRect(x1, y1, w, h);
      } else if (item.tool === "ellipse") {
        ctx.beginPath();
        ctx.ellipse(
          x1 + w / 2,
          y1 + h / 2,
          Math.max(1, w / 2),
          Math.max(1, h / 2),
          0,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      } else if (item.tool === "highlight") {
        ctx.fillStyle = "rgba(244, 207, 106, 0.42)";
        ctx.fillRect(x1, y1, w, h);
      } else if (item.tool === "blur" || item.tool === "pixelate") {
        ctx.beginPath();
        ctx.rect(x1, y1, w, h);
        ctx.clip();
        if (item.tool === "blur") {
          ctx.filter = `blur(${(item.strength ?? 12) * scale}px)`;
          ctx.drawImage(base, 0, 0);
          ctx.filter = "none";
        } else {
          const pixel = Math.max(6, (item.strength ?? 12) * scale);
          const small = document.createElement("canvas");
          small.width = Math.max(1, Math.round(base.width / pixel));
          small.height = Math.max(1, Math.round(base.height / pixel));
          const smallCtx = small.getContext("2d");
          if (smallCtx) {
            smallCtx.drawImage(base, 0, 0, small.width, small.height);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(small, 0, 0, base.width, base.height);
          }
        }
      }
      ctx.restore();
    }
  }

  function renderComposition(target: HTMLCanvasElement, scale: number) {
    target.width = Math.round(baseWidth * scale);
    target.height = Math.round(baseHeight * scale);
    const ctx = target.getContext("2d");
    if (!ctx) return;
    const base = document.createElement("canvas");
    base.width = target.width;
    base.height = target.height;
    const baseCtx = base.getContext("2d");
    if (!baseCtx) return;
    drawBase(baseCtx, target.width, target.height, scale);
    ctx.drawImage(base, 0, 0);
    drawAnnotations(ctx, base, scale);
  }

  useEffect(() => {
    if (!canvasRef.current) return;
    renderComposition(canvasRef.current, 1);
  }, [
    image,
    annotations,
    draft,
    backgroundId,
    padding,
    radius,
    shadow,
    frame,
    baseWidth,
    baseHeight,
  ]);

  function point(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function startAnnotation(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!image || tool === "move") return;
    const p = point(event);
    if (tool === "text") {
      if (!text.trim()) return;
      setAnnotations((current) => [
        ...current,
        {
          id: makeId(),
          tool: "text",
          x1: p.x,
          y1: p.y,
          x2: p.x,
          y2: p.y,
          text,
          color,
          size: fontSize,
        },
      ]);
      return;
    }
    const annotation: Annotation = {
      id: makeId(),
      tool,
      x1: p.x,
      y1: p.y,
      x2: p.x,
      y2: p.y,
      color,
      size: strokeWidth,
      strength,
    };
    dragRef.current = annotation;
    setDraft(annotation);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveAnnotation(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!dragRef.current) return;
    const p = point(event);
    const next = { ...dragRef.current, x2: p.x, y2: p.y };
    dragRef.current = next;
    setDraft(next);
  }

  function endAnnotation(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!dragRef.current) return;
    const p = point(event);
    const next = { ...dragRef.current, x2: p.x, y2: p.y };
    setAnnotations((current) => [...current, next]);
    setDraft(null);
    dragRef.current = null;
    event.currentTarget.releasePointerCapture(event.pointerId);
  }

  function undo() {
    setAnnotations((current) => current.slice(0, -1));
  }

  async function exportImage(action: "download" | "copy") {
    if (!image) return;
    setExporting(true);
    setError("");
    setNotice("");
    try {
      const canvas = document.createElement("canvas");
      const resolved = resolveBrowserExportScale(
        exportScale,
        baseWidth,
        baseHeight,
      );
      renderComposition(canvas, resolved.scale);
      const mime =
        action === "copy"
          ? "image/png"
          : format === "jpeg"
            ? "image/jpeg"
            : format === "webp"
              ? "image/webp"
              : "image/png";
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (value) => (value ? resolve(value) : reject(new Error("Export failed."))),
          mime,
          0.92,
        ),
      );
      if (action === "copy") {
        if (!navigator.clipboard || !("ClipboardItem" in window))
          throw new Error("Clipboard image copy is not supported in this browser.");
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
        setNotice(
          `Copied ${resolved.width}×${resolved.height}${
            resolved.reduced ? " (browser limit)" : ""
          }.`,
        );
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `screenshot.${format === "jpeg" ? "jpg" : format}`;
        link.click();
        URL.revokeObjectURL(url);
        setNotice(
          `Exported ${resolved.width}×${resolved.height}${
            resolved.reduced ? " (browser limit)" : ""
          }.`,
        );
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setExporting(false);
    }
  }

  async function exportWithOptions(selection: StudioExportSelection) {
    if (!image) throw new Error("Load a screenshot first.");
    const resolved = resolveBrowserExportScale(
      selection.size as ExportResolution,
      baseWidth,
      baseHeight,
    );
    const canvas = document.createElement("canvas");
    renderComposition(canvas, resolved.scale);
    const format = selection.format as CanvasExportFormat;
    const blob = await canvasToBlob(
      canvas,
      format,
      Number(selection.quality) || 0.92,
    );
    downloadBlob(blob, `screenshot.${canvasExtension(format)}`);
    setNotice(
      `Exported ${resolved.width}×${resolved.height} as ${format.toUpperCase()}.`,
    );
  }

  function clearAll() {
    if (imageUrlRef.current) URL.revokeObjectURL(imageUrlRef.current);
    imageUrlRef.current = null;
    setImage(null);
    setImageName(null);
    setAnnotations([]);
    setDraft(null);
    setError("");
    setNotice("");
  }

  const empty = !image;
  const toolPanel = (
    <StudioPanel
      eyebrow={tool === "move" ? "Canvas" : "Annotate"}
      title={
        tool === "move"
          ? "Choose an annotation"
          : TOOLS.find((item) => item.id === tool)?.label ?? "Annotate"
      }
      description={
        tool === "move"
          ? "Pick a tool on the left, then draw or click on the screenshot."
          : tool === "text"
            ? "Click the canvas to place the text."
            : "Drag on the canvas to draw the annotation."
      }
    >
      {tool === "text" && (
        <div className="space-y-3">
          <label className="block text-[11px] font-medium text-ink/75">
            Text
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              className="mt-1.5 h-9 w-full rounded-lg border border-line bg-card px-3 text-sm outline-none focus:border-ink/40"
            />
          </label>
          <label className="block text-[11px] font-medium text-ink/75">
            Font size
            <input
              type="range"
              min={12}
              max={96}
              value={fontSize}
              onChange={(event) => setFontSize(Number(event.target.value))}
              className="mt-1.5 w-full"
            />
          </label>
        </div>
      )}
      {tool !== "text" && tool !== "move" && (
        <div className="space-y-3">
          <label className="block text-[11px] font-medium text-ink/75">
            Stroke
            <input
              type="range"
              min={1}
              max={18}
              value={strokeWidth}
              onChange={(event) => setStrokeWidth(Number(event.target.value))}
              className="mt-1.5 w-full"
            />
          </label>
          {(tool === "blur" || tool === "pixelate") && (
            <label className="block text-[11px] font-medium text-ink/75">
              Strength
              <input
                type="range"
                min={4}
                max={32}
                value={strength}
                onChange={(event) => setStrength(Number(event.target.value))}
                className="mt-1.5 w-full"
              />
            </label>
          )}
        </div>
      )}
      {(tool === "text" || tool === "arrow") && (
        <label className="mt-3 flex items-center justify-between text-[11px] font-medium text-ink/75">
          Colour
          <input
            type="color"
            value={color}
            onChange={(event) => setColor(event.target.value)}
            className="h-7 w-9 rounded border border-line bg-card"
          />
        </label>
      )}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={undo}
          disabled={!annotations.length}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5 text-[10px] text-muted transition hover:border-ink/30 hover:text-ink disabled:opacity-40"
        >
          <Undo2 className="h-3 w-3" /> Undo
        </button>
        <button
          type="button"
          onClick={resetAnnotations}
          disabled={!annotations.length}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5 text-[10px] text-muted transition hover:border-ink/30 hover:text-ink disabled:opacity-40"
        >
          <RotateCcw className="h-3 w-3" /> Clear
        </button>
      </div>
    </StudioPanel>
  );

  const stylePanel = (
    <StudioPanel eyebrow="Style" title="Frame the screenshot">
      <div className="space-y-3">
        <div>
          <p className="text-[10px] font-medium text-ink/70">Background</p>
          <div className="mt-1.5 grid grid-cols-4 gap-1.5">
            {BACKGROUNDS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setBackgroundId(item.id)}
                aria-label={item.name}
                className={cn(
                  "h-8 rounded-lg border",
                  backgroundId === item.id ? "border-ink ring-1 ring-ink" : "border-line",
                )}
                style={{
                  background: `linear-gradient(135deg, ${item.colors[0]}, ${item.colors[1]})`,
                }}
              />
            ))}
          </div>
        </div>
        <label className="block text-[10px] font-medium text-ink/70">
          Aspect
          <select
            value={aspect}
            onChange={(event) => setAspect(event.target.value as (typeof ASPECTS)[number][0])}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
          >
            {ASPECTS.map(([value, label]) => (
              <option key={value} value={value}>
                {label} · {value}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-[10px] font-medium text-ink/70">
          Frame
          <select
            value={frame}
            onChange={(event) => setFrame(event.target.value as typeof frame)}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
          >
            <option value="none">None</option>
            <option value="light">Browser — light</option>
            <option value="dark">Browser — dark</option>
          </select>
        </label>
        <label className="block text-[10px] font-medium text-ink/70">
          Shadow
          <select
            value={shadow}
            onChange={(event) => setShadow(event.target.value as typeof shadow)}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
          >
            <option value="none">None</option>
            <option value="soft">Soft</option>
            <option value="strong">Strong</option>
          </select>
        </label>
        <label className="block text-[10px] font-medium text-ink/70">
          Padding · {padding}px
          <input
            type="range"
            min={0}
            max={160}
            value={padding}
            onChange={(event) => setPadding(Number(event.target.value))}
            className="mt-1 w-full"
          />
        </label>
        <label className="block text-[10px] font-medium text-ink/70">
          Corner radius · {radius}px
          <input
            type="range"
            min={0}
            max={48}
            value={radius}
            onChange={(event) => setRadius(Number(event.target.value))}
            className="mt-1 w-full"
          />
        </label>
      </div>
    </StudioPanel>
  );

  const exportPanel = (
    <StudioPanel eyebrow="Export" title="Download the result">
      <div className="grid grid-cols-2 gap-2">
        <label className="block text-[10px] font-medium text-ink/70">
          Format
          <select
            value={format}
            onChange={(event) => setFormat(event.target.value as typeof format)}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
          >
            {FORMATS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-[10px] font-medium text-ink/70">
          Scale
          <select
            value={exportScale}
            onChange={(event) =>
              setExportScale(event.target.value as ExportResolution)
            }
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
          >
            {EXPORT_RESOLUTIONS.map((resolution) => (
              <option key={resolution.id} value={resolution.id}>
                {resolution.label} · {resolution.detail}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-3 grid gap-2">
        <RunButton
          onClick={() => void exportImage("download")}
          loading={exporting}
          disabled={!image}
        >
          <Download className="h-3.5 w-3.5" /> Download
        </RunButton>
        <button
          type="button"
          onClick={() => void exportImage("copy")}
          disabled={!image || exporting}
          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-line bg-card text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink disabled:opacity-40"
        >
          <Copy className="h-3.5 w-3.5" /> Copy image
        </button>
      </div>
      {(notice || error) && (
        <div className="mt-2">
          <StatusLine error={error} success={notice || undefined} />
        </div>
      )}
    </StudioPanel>
  );

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) loadImage(file);
          event.target.value = "";
        }}
      />
      <StudioShell
        label="Screenshot studio"
        hint="Capture, annotate and frame a screenshot — locally."
        variant={variant}
        asset={
          image
            ? {
                name: imageName ?? "screenshot",
                detail: `${image.naturalWidth} × ${image.naturalHeight}`,
              }
            : null
        }
        onReplace={() => inputRef.current?.click()}
        exportConfig={{
          title: "Export screenshot",
          description: "Choose a file format, size and quality.",
          formats: IMAGE_EXPORT_FORMATS,
          sizes: IMAGE_EXPORT_SIZES,
          qualities: EXPORT_QUALITIES,
          defaultFormat: "png",
          defaultSize: "2",
          defaultQuality: "0.92",
        }}
        onExport={exportWithOptions}
        onClear={clearAll}
        rail={<ActionRail actions={TOOLS} active={tool} onSelect={(id) => setTool(id as Tool)} />}
        stage={
          empty ? (
            <div className="flex h-full min-h-[520px] flex-col justify-center gap-4 rounded-2xl border border-dashed border-ink/20 bg-card p-6">
              <FileDrop
                files={[]}
                onFiles={(files) => files[0] && loadImage(files[0])}
                accept="image/*"
                label="Drop a screenshot to start"
                hint="Paste from clipboard or capture your screen"
              />
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => void captureScreen()}
                  disabled={capturing}
                  className="depth-ink inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft disabled:opacity-50"
                >
                  <Camera className="h-3.5 w-3.5 text-lime" />
                  {capturing ? "Capturing…" : "Capture screen"}
                </button>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="depth-raised inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-[11px] font-medium text-muted hover:text-ink"
                >
                  <ImageIcon className="h-3.5 w-3.5" /> Upload image
                </button>
              </div>
              <p className="text-center text-[10px] text-muted">
                Or simply press ⌘V / Ctrl+V with a screenshot on your clipboard.
              </p>
            </div>
          ) : (
            <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
                <span className="mono-label text-muted">Canvas</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTool("move")}
                    className={cn(
                      "rounded-md border px-2 py-1 text-[10px] transition",
                      tool === "move"
                        ? "border-ink bg-ink text-paper"
                        : "border-line bg-card text-muted hover:text-ink",
                    )}
                  >
                    <MousePointer2 className="inline h-3 w-3" /> Browse
                  </button>
                  <button
                    type="button"
                    onClick={undo}
                    disabled={!annotations.length}
                    className="rounded-md border border-line bg-card p-1 text-muted transition hover:text-ink disabled:opacity-30"
                    aria-label="Undo"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={resetAnnotations}
                    disabled={!annotations.length}
                    className="rounded-md border border-line bg-card px-2 py-1 text-[10px] text-muted transition hover:text-ink disabled:opacity-30"
                  >
                    Clear marks
                  </button>
                  <button
                    type="button"
                    onClick={() => void captureScreen()}
                    disabled={capturing}
                    className="rounded-md border border-line bg-card p-1 text-muted transition hover:text-ink disabled:opacity-30"
                    aria-label="Capture another screenshot"
                  >
                    <Camera className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-paper-2/30 p-4">
                <canvas
                  ref={canvasRef}
                  onPointerDown={startAnnotation}
                  onPointerMove={moveAnnotation}
                  onPointerUp={endAnnotation}
                  className={cn(
                    "max-h-full max-w-full object-contain shadow-[0_12px_32px_-18px_rgba(28,24,19,0.4)]",
                    tool === "move" ? "cursor-default" : "cursor-crosshair",
                  )}
                />
              </div>
            </div>
          )
        }
        inspector={
          <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
            {empty && (
              <StudioPanel eyebrow="Start" title="Add a screenshot">
                <div className="grid gap-2">
                  <button
                    type="button"
                    onClick={() => void captureScreen()}
                    disabled={capturing}
                    className="depth-ink inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-ink text-[11px] font-medium text-paper hover:bg-ink-soft disabled:opacity-50"
                  >
                    <Camera className="h-3.5 w-3.5 text-lime" /> Capture screen
                  </button>
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-line bg-card text-[11px] font-medium text-muted hover:text-ink"
                  >
                    <ImageIcon className="h-3.5 w-3.5" /> Upload image
                  </button>
                  <p className="mt-1 text-[10px] leading-relaxed text-muted">
                    You can also paste a screenshot with ⌘V / Ctrl+V.
                  </p>
                </div>
              </StudioPanel>
            )}
            {!empty && toolPanel}
            {!empty && stylePanel}
            {!empty && exportPanel}
          </div>
        }
      />
    </>
  );
}
