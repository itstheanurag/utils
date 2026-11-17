"use client";
import { fitScreenshotFrame } from "@/lib/studio/screenshot-frame";
import { BackgroundPicker } from "@/components/studio/background-picker";
import {
  BACKGROUND_PRESETS,
  backgroundPresetCss,
  paintBackgroundPreset,
} from "@/lib/studio/background-presets";

import { useEffect, useRef, useState } from "react";
import {
  AppWindow,
  ArrowUpRight,
  Camera,
  Check,
  Circle,
  Copy,
  Download,
  Globe,
  Image as ImageIcon,
  ImagePlus,
  Layers,
  MousePointer2,
  Palette,
  Redo2,
  RotateCcw,
  Square,
  Trash2,
  Type as TypeIcon,
  Undo2,
  Wand2,
  X,
} from "lucide-react";
import { RunButton, StatusLine } from "@/components/workspace/shared/ui";
import { ActionRail, type StudioAction } from "@/components/studio/action-rail";
import { StudioPanel, StudioShell } from "@/components/studio/studio-shell";
import {
  EXPORT_RESOLUTIONS,
  resolveBrowserExportScale,
  type ExportResolution,
} from "@/lib/ops/export-scale";
import {
  canvasExtension,
  canvasToBlob,
  type CanvasExportFormat,
} from "@/lib/ops/export-canvas";
import {
  EXPORT_QUALITIES,
  IMAGE_EXPORT_FORMATS,
  IMAGE_EXPORT_SIZES,
  type StudioExportSelection,
} from "@/lib/ops/export-options";
import { clamp, cn, downloadBlob } from "@/lib/utils";

type Tool =
  | "move"
  | "text"
  | "arrow"
  | "rect"
  | "ellipse"
  | "highlight"
  | "blur"
  | "pixelate"
  | "frame"
  | "backdrop"
  | "shadow"
  | "extras";

type DesignTool = "frame" | "backdrop" | "shadow" | "extras";

const isDesignTool = (tool: Tool): tool is DesignTool =>
  tool === "frame" ||
  tool === "backdrop" ||
  tool === "shadow" ||
  tool === "extras";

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
  preset?: string;
  id: string;
  name: string;
  colors: string[];
  angle?: number;
  kind?: "linear" | "radial" | "mesh" | "solid";
  group: string;
};

type Overlay = {
  id: string;
  name: string;
  image: HTMLImageElement;
  url: string;
  x: number;
  y: number;
  width: number;
  opacity: number;
};

const TOOLS: StudioAction[] = [
  {
    id: "move",
    label: "Move",
    group: "Annotate",
    icon: MousePointer2,
    hint: "Browse the screenshot",
  },
  {
    id: "text",
    label: "Text",
    group: "Annotate",
    icon: TypeIcon,
    hint: "Click to add text",
  },
  {
    id: "arrow",
    label: "Arrow",
    group: "Annotate",
    icon: ArrowUpRight,
    hint: "Point at something",
  },
  {
    id: "rect",
    label: "Rectangle",
    group: "Annotate",
    icon: Square,
    hint: "Draw a box",
  },
  {
    id: "ellipse",
    label: "Ellipse",
    group: "Annotate",
    icon: Circle,
    hint: "Draw a circle",
  },
  {
    id: "highlight",
    label: "Highlight",
    group: "Annotate",
    icon: Wand2,
    hint: "Draw attention",
  },
  {
    id: "blur",
    label: "Blur",
    group: "Redact",
    icon: ImageIcon,
    hint: "Blur a region",
  },
  {
    id: "pixelate",
    label: "Pixelate",
    group: "Redact",
    icon: Redo2,
    hint: "Pixelate a region",
  },
  {
    id: "frame",
    label: "Frame",
    group: "Design",
    icon: AppWindow,
    hint: "Browser chrome, aspect and URL",
  },
  {
    id: "backdrop",
    label: "Backdrop",
    group: "Design",
    icon: Palette,
    hint: "Gradient background",
  },
  {
    id: "shadow",
    label: "Shadow",
    group: "Design",
    icon: Layers,
    hint: "Shadow, padding and radius",
  },
  {
    id: "extras",
    label: "Images",
    group: "Design",
    icon: ImagePlus,
    hint: "Add logos and stickers",
  },
];

const BACKGROUNDS: Background[] = [
  // Neutral
  {
    id: "paper",
    name: "Paper",
    colors: ["#fbf8f3", "#f1e7d8"],
    angle: 135,
    group: "Neutral",
  },
  {
    id: "cream",
    name: "Cream",
    colors: ["#fff8ed", "#ffe3c2"],
    angle: 140,
    group: "Neutral",
  },
  {
    id: "sand",
    name: "Sand",
    colors: ["#fdeccd", "#f6d59b"],
    angle: 160,
    group: "Neutral",
  },
  {
    id: "gold",
    name: "Gold",
    colors: ["#fef3c7", "#fcd34d"],
    angle: 145,
    group: "Neutral",
  },
  {
    id: "halo",
    name: "Halo",
    colors: ["#fffdf5", "#f7d9a8", "#f3c98b"],
    kind: "radial",
    group: "Neutral",
  },
  {
    id: "linen",
    name: "Linen",
    colors: ["#f7f1e8", "#e7dccb", "#d9cbb5"],
    angle: 155,
    group: "Neutral",
  },
  // Pastel
  {
    id: "sunset",
    name: "Sunset",
    colors: ["#ffe9d6", "#fecaca"],
    angle: 150,
    group: "Pastel",
  },
  {
    id: "coral",
    name: "Coral",
    colors: ["#ffe4e6", "#fda4af"],
    angle: 135,
    group: "Pastel",
  },
  {
    id: "rose",
    name: "Rose",
    colors: ["#fdf2f8", "#fbcfe8"],
    angle: 125,
    group: "Pastel",
  },
  {
    id: "mint",
    name: "Mint",
    colors: ["#e9f7f2", "#c9f2df"],
    angle: 130,
    group: "Pastel",
  },
  {
    id: "emerald",
    name: "Emerald",
    colors: ["#d1fae5", "#6ee7b7"],
    angle: 140,
    group: "Pastel",
  },
  {
    id: "sky",
    name: "Sky",
    colors: ["#eaf7ff", "#bfe9ff"],
    angle: 135,
    group: "Pastel",
  },
  {
    id: "ocean",
    name: "Ocean",
    colors: ["#e0f2fe", "#7dd3fc"],
    angle: 150,
    group: "Pastel",
  },
  // Violet
  {
    id: "lilac",
    name: "Lilac",
    colors: ["#f2ecff", "#d8ccff"],
    angle: 130,
    group: "Violet",
  },
  {
    id: "violet",
    name: "Violet",
    colors: ["#ede9fe", "#c4b5fd"],
    angle: 145,
    group: "Violet",
  },
  {
    id: "glow",
    name: "Glow",
    colors: ["#f5f0ff", "#d9c8ff", "#ffffff"],
    kind: "radial",
    group: "Violet",
  },
  {
    id: "dusk",
    name: "Dusk",
    colors: ["#312e81", "#7c3aed"],
    angle: 140,
    group: "Violet",
  },
  // Vivid
  {
    id: "brand",
    name: "Brand",
    colors: ["#c2410c", "#ea580c"],
    angle: 135,
    group: "Vivid",
  },
  {
    id: "ember",
    name: "Ember",
    colors: ["#7c2d12", "#f97316"],
    angle: 155,
    group: "Vivid",
  },
  {
    id: "aurora",
    name: "Aurora",
    colors: ["#312e81", "#7c3aed", "#0ea5e9", "#22d3ee"],
    angle: 120,
    kind: "mesh",
    group: "Vivid",
  },
  // Dark
  {
    id: "ink",
    name: "Ink",
    colors: ["#1c1813", "#3a3026"],
    angle: 135,
    group: "Dark",
  },
  {
    id: "slate",
    name: "Slate",
    colors: ["#1e293b", "#475569"],
    angle: 145,
    group: "Dark",
  },
  {
    id: "midnight",
    name: "Midnight",
    colors: ["#0f172a", "#1e3a8a"],
    angle: 135,
    group: "Dark",
  },
  {
    id: "forest",
    name: "Forest",
    colors: ["#052e2b", "#0f766e"],
    angle: 150,
    group: "Dark",
  },
  // Solid
  {
    id: "white",
    name: "White",
    colors: ["#ffffff", "#ffffff"],
    kind: "solid",
    group: "Solid",
  },
  {
    id: "bone",
    name: "Bone",
    colors: ["#f6f1e7", "#f6f1e7"],
    kind: "solid",
    group: "Solid",
  },
  {
    id: "lime",
    name: "Lime",
    colors: ["#f4cf6a", "#f4cf6a"],
    kind: "solid",
    group: "Solid",
  },
  {
    id: "charcoal",
    name: "Charcoal",
    colors: ["#26231d", "#26231d"],
    kind: "solid",
    group: "Solid",
  },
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

BACKGROUNDS.push(
  ...BACKGROUND_PRESETS.map((p) => ({
    id: `preset:${p.id}`,
    preset: p.id,
    name: p.name,
    colors: [...p.colors],
    group: "Wallpapers",
  })),
);

function backgroundCss(background: Background): string {
  if (background.preset) return backgroundPresetCss(background.preset);
  const stops = background.colors.join(", ");
  if (background.kind === "solid") return background.colors[0];
  if (background.kind === "radial")
    return `radial-gradient(circle at 50% 32%, ${stops})`;
  if (background.kind === "mesh") {
    const layers = background.colors.map(
      (color, index) =>
        `radial-gradient(circle at ${20 + index * 20}% ${25 + (index % 2) * 40}%, ${color}, transparent 62%)`,
    );
    return `${layers.join(", ")}, ${background.colors[0]}`;
  }
  return `linear-gradient(${background.angle ?? 135}deg, ${stops})`;
}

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

function roundedRectCorners(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radii: [number, number, number, number],
) {
  const limit = Math.min(width, height) / 2;
  const [tl, tr, br, bl] = radii.map((value) =>
    Math.max(0, Math.min(value, limit)),
  );
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + width - tr, y);
  ctx.arcTo(x + width, y, x + width, y + tr, tr);
  ctx.lineTo(x + width, y + height - br);
  ctx.arcTo(x + width, y + height, x + width - br, y + height, br);
  ctx.lineTo(x + bl, y + height);
  ctx.arcTo(x, y + height, x, y + height - bl, bl);
  ctx.lineTo(x, y + tl);
  ctx.arcTo(x, y, x + tl, y, tl);
  ctx.closePath();
}

function annotationCenter(annotation: Annotation) {
  return {
    x: (annotation.x1 + annotation.x2) / 2,
    y: (annotation.y1 + annotation.y2) / 2,
  };
}

function ScreenshotThumbnail({
  src,
  backdrop,
  frame = "light",
  shadow = "soft",
  radius = 16,
  inset = 16,
  barHeight = 46,
}: {
  src?: string;
  backdrop: string;
  frame?: "none" | "light" | "dark";
  shadow?: "none" | "soft" | "strong";
  radius?: number;
  inset?: number;
  barHeight?: number;
}) {
  return (
    <span
      aria-hidden="true"
      className="flex aspect-[16/10] w-full items-center justify-center overflow-hidden"
      style={{ background: backdrop, padding: `${inset}%` }}
    >
      <span
        className="block w-full overflow-hidden bg-white"
        style={{
          borderRadius: radius / 4,
          boxShadow:
            shadow === "none"
              ? "none"
              : shadow === "strong"
                ? "0 8px 16px rgba(0,0,0,.45)"
                : "0 4px 8px rgba(0,0,0,.22)",
        }}
      >
        {frame !== "none" && (
          <span
            className="flex h-3 items-center gap-0.5 px-1.5"
            style={{
              background: frame === "dark" ? "#292929" : "#f0f0f0",
              height: Math.max(6, Math.min(40, barHeight / 4)),
            }}
          >
            {["#fb7185", "#fbbf24", "#4ade80"].map((color) => (
              <span
                key={color}
                className="h-1 w-1 rounded-full"
                style={{ background: color }}
              />
            ))}
            <span className="ml-1 h-1 w-1/2 rounded bg-black/10" />
          </span>
        )}
        {src ? (
          <span
            className="block aspect-[16/10] bg-cover bg-top"
            style={{ backgroundImage: `url(${JSON.stringify(src)})` }}
          />
        ) : (
          <span className="flex aspect-[16/10] gap-2 bg-[#faf9f6] p-2">
            <span className="w-1/5 rounded-sm bg-[#e7e5e0]" />
            <span className="flex-1 space-y-1.5">
              <span className="block h-1.5 w-2/3 rounded bg-[#b9b5ad]" />
              <span className="block h-1 w-full rounded bg-[#e7e5e0]" />
              <span className="grid grid-cols-2 gap-1 pt-1">
                <span className="h-5 rounded bg-[#ddd5f2]" />
                <span className="h-5 rounded bg-[#d5e7df]" />
              </span>
            </span>
          </span>
        )}
      </span>
    </span>
  );
}

export function ScreenshotStudio({
  variant = "page",
}: {
  variant?: "embedded" | "page";
}) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [tool, setTool] = useState<Tool>("frame");
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [draft, setDraft] = useState<Annotation | null>(null);
  const [text, setText] = useState("Add your note");
  const [color, setColor] = useState("#e11d48");
  const [fontSize, setFontSize] = useState(28);
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [strength, setStrength] = useState(12);
  const [backgroundId, setBackgroundId] = useState("paper");
  const [padding, setPadding] = useState(64);
  const [frameRadius, setFrameRadius] = useState(16);
  const [frameHeight, setFrameHeight] = useState(46);
  const [imageRadius, setImageRadius] = useState(10);
  const [imageScale, setImageScale] = useState(1);
  const [previewZoom, setPreviewZoom] = useState(0);
  const [shadow, setShadow] = useState<"none" | "soft" | "strong">("soft");
  const [frame, setFrame] = useState<"none" | "light" | "dark">("light");
  const [url, setUrl] = useState("utils.sbs");
  const [overlays, setOverlays] = useState<Overlay[]>([]);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(
    null,
  );
  const [aspect, setAspect] = useState<(typeof ASPECTS)[number][0]>("16:9");
  const [format, setFormat] = useState<(typeof FORMATS)[number][0]>("png");
  const [exportScale, setExportScale] = useState<ExportResolution>("2");
  const [capturing, setCapturing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [stageDragging, setStageDragging] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const baseCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const overlayInputRef = useRef<HTMLInputElement>(null);
  const imageUrlRef = useRef<string | null>(null);
  const dragRef = useRef<Annotation | null>(null);
  const overlayDragRef = useRef<{ id: string; dx: number; dy: number } | null>(
    null,
  );
  const overlaysRef = useRef<Overlay[]>([]);

  const aspectRatio = (() => {
    if (aspect === "16:9") return 16 / 9;
    if (aspect === "4:3") return 4 / 3;
    if (aspect === "1:1") return 1;
    if (aspect === "9:16") return 9 / 16;
    return image ? image.naturalWidth / image.naturalHeight : 16 / 9;
  })();

  const frameBarBase =
    frame === "none"
      ? 0
      : frameHeight * (image ? image.naturalWidth / 1000 : 1);

  // Size the composition so the screenshot can be drawn at its native
  // resolution. This keeps exports sharp instead of upscaling a fixed
  // 1200px canvas.
  const baseWidth = (() => {
    const fallback = aspect === "1:1" ? 1000 : aspect === "9:16" ? 675 : 1200;
    if (!image) return fallback;
    const widthForImage = image.naturalWidth + padding * 2;
    const widthForHeight =
      (image.naturalHeight + padding * 2 + frameBarBase) * aspectRatio;
    return Math.min(
      8192,
      Math.max(fallback, Math.ceil(Math.max(widthForImage, widthForHeight))),
    );
  })();

  const baseHeight = Math.max(1, Math.round(baseWidth / aspectRatio));

  const background: Background = backgroundId.startsWith("color:")
    ? { ...BACKGROUNDS[0], kind: "solid", colors: [backgroundId.slice(6)] }
    : (BACKGROUNDS.find((item) => item.id === backgroundId) ?? BACKGROUNDS[0]);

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

  function addOverlays(files: FileList | null) {
    Array.from(files ?? []).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const objectUrl = URL.createObjectURL(file);
      const next = new Image();
      next.onload = () => {
        setOverlays((current) => [
          ...current,
          {
            id: makeId(),
            name: file.name,
            image: next,
            url: objectUrl,
            x: 0.8,
            y: 0.78,
            width: 0.22,
            opacity: 1,
          },
        ]);
        setNotice("Extra image added. Drag it on the canvas to place it.");
      };
      next.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        setError("That extra image could not be opened.");
      };
      next.src = objectUrl;
    });
  }

  function removeOverlay(id: string) {
    setOverlays((current) => {
      const target = current.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return current.filter((item) => item.id !== id);
    });
    setSelectedOverlayId((current) => (current === id ? null : current));
  }

  function updateOverlay(
    id: string,
    patch: Partial<Pick<Overlay, "x" | "y" | "width" | "opacity">>,
  ) {
    setOverlays((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  function overlayMetrics(overlay: Overlay) {
    const width = overlay.width * baseWidth;
    const height =
      width *
      (overlay.image.naturalHeight / Math.max(1, overlay.image.naturalWidth));
    return {
      width,
      height,
      x: overlay.x * baseWidth - width / 2,
      y: overlay.y * baseHeight - height / 2,
    };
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
          (value) =>
            value ? resolve(value) : reject(new Error("Capture failed.")),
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

  useEffect(() => {
    overlaysRef.current = overlays;
  }, [overlays]);

  useEffect(
    () => () => {
      overlaysRef.current.forEach((item) => URL.revokeObjectURL(item.url));
    },
    [],
  );

  function drawBase(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    scale: number,
  ) {
    const kind = background.kind ?? "linear";
    if (background.preset) {
      paintBackgroundPreset(ctx, background.preset, width, height);
    } else if (kind === "solid") {
      ctx.fillStyle = background.colors[0];
      ctx.fillRect(0, 0, width, height);
    } else if (kind === "radial") {
      const radial = ctx.createRadialGradient(
        width / 2,
        height * 0.32,
        0,
        width / 2,
        height * 0.32,
        Math.max(width, height) * 0.78,
      );
      background.colors.forEach((color, index) => {
        radial.addColorStop(
          index / Math.max(1, background.colors.length - 1),
          color,
        );
      });
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, width, height);
    } else if (kind === "mesh") {
      ctx.fillStyle = background.colors[0];
      ctx.fillRect(0, 0, width, height);
      background.colors.forEach((color, index) => {
        const cx = width * (0.2 + index * 0.2);
        const cy = height * (0.25 + (index % 2) * 0.4);
        const glow = ctx.createRadialGradient(
          cx,
          cy,
          0,
          cx,
          cy,
          Math.max(width, height) * 0.7,
        );
        glow.addColorStop(0, color);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      });
    } else {
      const angle = ((background.angle ?? 135) * Math.PI) / 180;
      const centerX = width / 2;
      const centerY = height / 2;
      const length =
        Math.abs(width * Math.cos(angle)) + Math.abs(height * Math.sin(angle));
      const dx = (Math.cos(angle) * length) / 2;
      const dy = (Math.sin(angle) * length) / 2;
      const gradient = ctx.createLinearGradient(
        centerX - dx,
        centerY - dy,
        centerX + dx,
        centerY + dy,
      );
      const stops =
        background.colors.length > 1
          ? background.colors
          : [background.colors[0], background.colors[0]];
      stops.forEach((color, index) => {
        gradient.addColorStop(index / Math.max(1, stops.length - 1), color);
      });
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }

    if (!image) return;

    const pad = padding * scale;
    const contentW = width - pad * 2;
    const contentH = height - pad * 2;
    const fitted = fitScreenshotFrame(
      image.naturalWidth,
      image.naturalHeight,
      Math.max(40, contentW),
      Math.max(40, contentH),
      imageScale,
      frame === "none" ? 0 : frameHeight,
    );
    const drawW = fitted.width,
      drawH = fitted.height,
      frameBar = fitted.barHeight;
    const chromeScale = fitted.chromeScale;
    const x = pad + (contentW - drawW) / 2;
    const y = pad + (contentH - frameBar - drawH) / 2;
    const cardX = x;
    const cardY = y;
    const cardW = drawW;
    const cardH = drawH + frameBar;
    const cardRadius =
      frame === "none" ? imageRadius * scale : frameRadius * chromeScale;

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
      const chromeHeight = frameBar;
      ctx.save();
      roundRect(ctx, cardX, cardY, cardW, cardH, cardRadius);
      ctx.clip();
      ctx.fillStyle = frame === "dark" ? "#292b30" : "#f4f5f7";
      ctx.fillRect(cardX, cardY, cardW, chromeHeight);

      const dotY = cardY + chromeHeight / 2;
      const dotR = 3.6 * chromeScale;
      ["#f87171", "#fbbf24", "#4ade80"].forEach((dot, index) => {
        ctx.beginPath();
        ctx.arc(
          cardX + (16 + index * 13) * chromeScale,
          dotY,
          dotR,
          0,
          Math.PI * 2,
        );
        ctx.fillStyle = dot;
        ctx.fill();
      });

      const pillX = cardX + 76 * chromeScale;
      const pillW = Math.max(
        24 * chromeScale,
        cardW - (pillX - cardX) - 44 * chromeScale,
      );
      const pillH = Math.min(30 * chromeScale, chromeHeight - 14 * chromeScale);
      ctx.fillStyle = frame === "dark" ? "#17130f" : "#ffffff";
      roundRect(ctx, pillX, dotY - pillH / 2, pillW, pillH, 7 * chromeScale);
      ctx.fill();
      if (frame === "light") {
        ctx.strokeStyle = "rgba(28,24,19,0.08)";
        ctx.lineWidth = Math.max(1, chromeScale);
        ctx.stroke();
      }

      const mutedText = frame === "dark" ? "#b7ab9c" : "#8b8175";
      const lockX = pillX + 10 * chromeScale;
      const lockW = 7 * chromeScale;
      const lockH = 5.5 * chromeScale;
      ctx.strokeStyle = mutedText;
      ctx.lineWidth = Math.max(1, 1.1 * chromeScale);
      ctx.beginPath();
      ctx.arc(lockX + lockW / 2, dotY - lockH / 2, lockW * 0.36, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = mutedText;
      roundRect(
        ctx,
        lockX,
        dotY - 1 * chromeScale,
        lockW,
        lockH,
        1.2 * chromeScale,
      );
      ctx.fill();

      ctx.fillStyle = frame === "dark" ? "#f5f1eb" : "#332d26";
      ctx.font = `500 ${Math.min(13 * chromeScale, pillH * 0.65)}px "Instrument Sans", sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const textX = lockX + lockW + 7 * chromeScale;
      ctx.save();
      roundRect(ctx, pillX, dotY - pillH / 2, pillW, pillH, 7 * chromeScale);
      ctx.clip();
      ctx.fillText(
        url.trim() || "utils.sbs",
        textX,
        dotY,
        Math.max(10, pillX + pillW - textX - 10 * chromeScale),
      );
      ctx.restore();
      ctx.fillStyle = mutedText;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(
          cardX + cardW - (25 - i * 5) * chromeScale,
          dotY,
          1.3 * chromeScale,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.strokeStyle = frame === "dark" ? "#ffffff14" : "#0000000d";
      ctx.lineWidth = chromeScale;
      ctx.beginPath();
      ctx.moveTo(cardX, cardY + chromeHeight - 0.5 * chromeScale);
      ctx.lineTo(cardX + cardW, cardY + chromeHeight - 0.5 * chromeScale);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    if (frame !== "none") {
      roundRect(ctx, cardX, cardY, cardW, cardH, cardRadius);
      ctx.clip();
    }
    if (frame === "none") {
      roundedRectCorners(ctx, x, y, drawW, drawH, [
        imageRadius * scale,
        imageRadius * scale,
        imageRadius * scale,
        imageRadius * scale,
      ]);
    } else {
      roundedRectCorners(ctx, x, y + frameBar, drawW, drawH, [
        0,
        0,
        imageRadius * scale,
        imageRadius * scale,
      ]);
    }
    ctx.clip();
    ctx.drawImage(image, x, y + frameBar, drawW, drawH);
    ctx.restore();

    for (const overlay of overlays) {
      const oWidth = Math.max(8, overlay.width * width);
      const oHeight =
        oWidth *
        (overlay.image.naturalHeight / Math.max(1, overlay.image.naturalWidth));
      const oX = overlay.x * width - oWidth / 2;
      const oY = overlay.y * height - oHeight / 2;
      ctx.save();
      ctx.globalAlpha = clamp(overlay.opacity, 0, 1);
      ctx.shadowColor = "rgba(28,24,19,0.28)";
      ctx.shadowBlur = 18 * scale;
      ctx.shadowOffsetY = 8 * scale;
      ctx.drawImage(overlay.image, oX, oY, oWidth, oHeight);
      ctx.restore();
    }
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
    overlays,
    backgroundId,
    padding,
    frameRadius,
    frameHeight,
    imageRadius,
    imageScale,
    shadow,
    frame,
    url,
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
    if (!image || isDesignTool(tool)) return;
    const p = point(event);
    if (tool === "move") {
      for (let index = overlays.length - 1; index >= 0; index--) {
        const overlay = overlays[index];
        const metrics = overlayMetrics(overlay);
        if (
          p.x >= metrics.x &&
          p.x <= metrics.x + metrics.width &&
          p.y >= metrics.y &&
          p.y <= metrics.y + metrics.height
        ) {
          overlayDragRef.current = {
            id: overlay.id,
            dx: p.x - (metrics.x + metrics.width / 2),
            dy: p.y - (metrics.y + metrics.height / 2),
          };
          setSelectedOverlayId(overlay.id);
          event.currentTarget.setPointerCapture(event.pointerId);
          return;
        }
      }
      setSelectedOverlayId(null);
      return;
    }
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
    if (overlayDragRef.current) {
      const drag = overlayDragRef.current;
      const p = point(event);
      updateOverlay(drag.id, {
        x: clamp((p.x - drag.dx) / Math.max(1, baseWidth), 0, 1),
        y: clamp((p.y - drag.dy) / Math.max(1, baseHeight), 0, 1),
      });
      return;
    }
    if (!dragRef.current) return;
    const p = point(event);
    const next = { ...dragRef.current, x2: p.x, y2: p.y };
    dragRef.current = next;
    setDraft(next);
  }

  function endAnnotation(event: React.PointerEvent<HTMLCanvasElement>) {
    if (overlayDragRef.current) {
      overlayDragRef.current = null;
      event.currentTarget.releasePointerCapture(event.pointerId);
      return;
    }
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
          (value) =>
            value ? resolve(value) : reject(new Error("Export failed.")),
          mime,
          0.98,
        ),
      );
      if (action === "copy") {
        if (!navigator.clipboard || !("ClipboardItem" in window))
          throw new Error(
            "Clipboard image copy is not supported in this browser.",
          );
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
      Number(selection.quality) || 0.98,
    );
    downloadBlob(blob, `screenshot.${canvasExtension(format)}`);
    setNotice(
      `Exported ${resolved.width}×${resolved.height} as ${format.toUpperCase()}.`,
    );
  }

  function clearAll() {
    if (imageUrlRef.current) URL.revokeObjectURL(imageUrlRef.current);
    imageUrlRef.current = null;
    overlays.forEach((item) => URL.revokeObjectURL(item.url));
    setOverlays([]);
    setSelectedOverlayId(null);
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
          : (TOOLS.find((item) => item.id === tool)?.label ?? "Annotate")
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
        <div className="mt-3">
          <p className="mb-1.5 text-[11px] font-medium text-ink/75">Colour</p>
          <div className="flex flex-wrap gap-1.5">
            {[
              "#e11d48",
              "#f97316",
              "#facc15",
              "#4ade80",
              "#22d3ee",
              "#60a5fa",
              "#a78bfa",
              "#ffffff",
              "#1c1813",
            ].map((swatch) => (
              <button
                key={swatch}
                type="button"
                onClick={() => setColor(swatch)}
                aria-label={`Use colour ${swatch}`}
                className={cn(
                  "h-6 w-6 rounded-full border border-line transition",
                  color.toLowerCase() === swatch.toLowerCase()
                    ? "ring-2 ring-ink ring-offset-1 ring-offset-card"
                    : "hover:border-ink/40",
                )}
                style={{ background: swatch }}
              />
            ))}
          </div>
          <label className="mt-2 flex items-center justify-between text-[10px] text-muted">
            Custom
            <input
              type="color"
              value={color}
              onChange={(event) => setColor(event.target.value)}
              className="h-6 w-8 rounded border border-line bg-card"
            />
          </label>
        </div>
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

  const stylePresets: {
    id: string;
    name: string;
    frame: "none" | "light" | "dark";
    shadow: "none" | "soft" | "strong";
    radius: number;
  }[] = [
    {
      id: "default",
      name: "Default",
      frame: "light",
      shadow: "soft",
      radius: 16,
    },
    {
      id: "glass",
      name: "Glass",
      frame: "light",
      shadow: "strong",
      radius: 26,
    },
    {
      id: "midnight",
      name: "Midnight",
      frame: "dark",
      shadow: "strong",
      radius: 26,
    },
    {
      id: "outline",
      name: "Outline",
      frame: "none",
      shadow: "none",
      radius: 0,
    },
    { id: "bold", name: "Bold", frame: "light", shadow: "strong", radius: 12 },
    { id: "soft", name: "Soft", frame: "light", shadow: "soft", radius: 24 },
    {
      id: "emerald",
      name: "Emerald",
      frame: "light",
      shadow: "soft",
      radius: 18,
    },
    { id: "mono", name: "Mono", frame: "dark", shadow: "soft", radius: 8 },
  ];

  function applyPreset(preset: (typeof stylePresets)[number]) {
    setFrame(preset.frame);
    setShadow(preset.shadow);
    setFrameRadius(preset.radius);
  }

  const activePreset = stylePresets.find(
    (preset) =>
      preset.frame === frame &&
      preset.shadow === shadow &&
      preset.radius === frameRadius,
  );

  const backgroundGroups = Array.from(
    new Set(BACKGROUNDS.map((item) => item.group)),
  );

  const backdropPanel = (
    <StudioPanel
      eyebrow="Backdrop"
      title="Choose a background"
      description="Abstract wallpapers and gradients, shared across the studios."
    >
      <div className="space-y-4">
        <BackgroundPicker
          value={background.preset}
          color={background.colors[0]}
          onColor={(color) => setBackgroundId(`color:${color}`)}
          onChange={(id) => setBackgroundId(id ? `preset:${id}` : "paper")}
        />
        <details>
          <summary className="cursor-pointer text-xs text-muted">
            More backgrounds
          </summary>
          {backgroundGroups
            .filter((g) => g !== "Wallpapers")
            .map((group) => (
              <div key={group}>
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted/70">
                  {group}
                </p>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {BACKGROUNDS.filter((item) => item.group === group).map(
                    (item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setBackgroundId(item.id)}
                        aria-pressed={backgroundId === item.id}
                        aria-label={item.name}
                        className={cn(
                          "group relative overflow-hidden rounded-xl border text-left transition duration-150",
                          backgroundId === item.id
                            ? "border-ink ring-2 ring-ink"
                            : "border-line hover:border-ink/40",
                        )}
                      >
                        <ScreenshotThumbnail
                          src={image?.src}
                          backdrop={backgroundCss(item)}
                          frame={frame}
                          shadow={shadow}
                          radius={frameRadius}
                          barHeight={frameHeight}
                        />
                        <span className="flex items-center justify-between gap-2 border-t border-line/70 bg-card px-2 py-1.5">
                          <span className="truncate text-[10px] font-medium">
                            {item.name}
                          </span>
                          <span className="flex shrink-0 -space-x-0.5">
                            {item.colors.slice(0, 3).map((color, index) => (
                              <span
                                key={`${color}-${index}`}
                                className="h-2.5 w-2.5 rounded-full border border-white/70"
                                style={{ background: color }}
                              />
                            ))}
                          </span>
                        </span>
                        {backgroundId === item.id && (
                          <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-ink text-paper">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                        )}
                      </button>
                    ),
                  )}
                </div>
              </div>
            ))}
        </details>
      </div>
    </StudioPanel>
  );

  const framePanel = (
    <StudioPanel
      eyebrow="Frame"
      title="Browser window"
      description="Presets change the frame, corners and shadow only — your backdrop stays put."
    >
      <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted/70">
        Frame presets
      </p>
      <div className="mt-2 grid grid-cols-2 gap-2.5">
        {stylePresets.map((preset) => {
          const selected = activePreset?.id === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={selected}
              onClick={() => applyPreset(preset)}
              className={cn(
                "group relative overflow-hidden rounded-xl border text-left transition duration-150",
                selected
                  ? "border-ink ring-2 ring-ink"
                  : "border-line hover:border-ink/40",
              )}
            >
              <ScreenshotThumbnail
                src={image?.src}
                backdrop={backgroundCss(background)}
                frame={preset.frame}
                shadow={preset.shadow}
                radius={preset.radius}
              />
              <span className="flex items-center justify-between gap-2 bg-card px-2.5 py-2">
                <span className="text-[10px] font-medium">{preset.name}</span>
                <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-muted/60">
                  {preset.frame === "none" ? "flat" : preset.frame}
                </span>
              </span>
              {selected && (
                <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-ink text-paper">
                  <Check className="h-2.5 w-2.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="mt-5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted/70">
        Browser chrome
      </p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {(
          [
            { id: "none", label: "None" },
            { id: "light", label: "Light" },
            { id: "dark", label: "Dark" },
          ] as const
        ).map((option) => {
          const selected = frame === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setFrame(option.id)}
              className={cn(
                "relative rounded-xl border p-2 text-left transition duration-150",
                selected
                  ? "border-ink ring-2 ring-ink"
                  : "border-line hover:border-ink/40",
              )}
            >
              <span
                className={cn(
                  "flex h-9 items-center gap-0.5 rounded-md border px-1.5",
                  option.id === "dark"
                    ? "border-ink/40 bg-ink"
                    : "border-line bg-paper/70",
                )}
              >
                {option.id !== "none" && (
                  <>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#f87171]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#fbbf24]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" />
                    <span
                      className={cn(
                        "ml-1 h-2 flex-1 rounded-full",
                        option.id === "dark" ? "bg-paper/25" : "bg-line",
                      )}
                    />
                  </>
                )}
              </span>
              <span className="mt-1.5 flex items-center justify-between">
                <span className="text-[9px] font-medium">{option.label}</span>
                {selected && (
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-ink text-paper">
                    <Check className="h-2 w-2" />
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {frame !== "none" && (
        <label className="mt-4 block text-xs text-muted">
          Frame height{" "}
          <span className="float-right font-mono text-[10px]">
            {frameHeight}px
          </span>
          <input
            aria-label="Frame height"
            type="range"
            min={24}
            max={240}
            step={2}
            value={frameHeight}
            onChange={(e) => setFrameHeight(Number(e.target.value))}
            className="mt-3 h-5 w-full cursor-pointer accent-brand"
          />
          <span className="mt-1 block text-[10px] leading-relaxed text-muted">
            Scale the title bar and address text together. Your screenshot stays
            sharp.
          </span>
        </label>
      )}
      {frame !== "none" && (
        <label className="mt-4 block text-[10px] font-medium text-ink/70">
          Address bar
          <span className="relative mt-1 block">
            <Globe className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-muted/60" />
            <input
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="utils.sbs"
              className="h-9 w-full rounded-lg border border-line bg-card pl-7 pr-2 font-mono text-[11px] outline-none transition focus:border-ink/40"
            />
          </span>
        </label>
      )}

      <p className="mt-5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted/70">
        Frame radius
      </p>
      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {[0, 8, 16, 24].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setFrameRadius(value)}
            className={cn(
              "rounded-lg border py-2 text-center transition duration-150",
              frameRadius === value
                ? "border-ink ring-2 ring-ink"
                : "border-line hover:border-ink/40",
            )}
          >
            <span
              className="mx-auto block h-5 w-7 border border-ink/40 bg-paper/70"
              style={{ borderRadius: value / 2 }}
            />
            <span className="mt-1 block font-mono text-[9px] text-muted">
              {value}px
            </span>
          </button>
        ))}
      </div>
      <label className="mt-2 block text-[10px] text-muted">
        Custom · {frameRadius}px
        <input
          type="range"
          min={0}
          max={48}
          value={frameRadius}
          onChange={(event) => setFrameRadius(Number(event.target.value))}
          className="mt-1 w-full"
        />
      </label>

      <p className="mt-5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted/70">
        Image radius
      </p>
      <p className="mt-1 text-[10px] leading-relaxed text-muted">
        {frame === "none"
          ? "All four corners of the screenshot round independently of the frame."
          : "The frame is attached, so only the bottom corners of the image round."}
      </p>
      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {[0, 6, 12, 24].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setImageRadius(value)}
            className={cn(
              "rounded-lg border py-2 text-center transition duration-150",
              imageRadius === value
                ? "border-ink ring-2 ring-ink"
                : "border-line hover:border-ink/40",
            )}
          >
            <span
              className="mx-auto block h-5 w-7 border border-ink/40 bg-paper/70"
              style={{
                borderRadius:
                  frame === "none"
                    ? value / 2
                    : `0 0 ${value / 2}px ${value / 2}px`,
              }}
            />
            <span className="mt-1 block font-mono text-[9px] text-muted">
              {value}px
            </span>
          </button>
        ))}
      </div>
      <label className="mt-2 block text-[10px] text-muted">
        Custom · {imageRadius}px
        <input
          type="range"
          min={0}
          max={48}
          value={imageRadius}
          onChange={(event) => setImageRadius(Number(event.target.value))}
          className="mt-1 w-full"
        />
      </label>

      <p className="mt-5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted/70">
        Image size
      </p>
      <label className="mt-2 block text-[10px] text-muted">
        Scale · {Math.round(imageScale * 100)}%
        <input
          type="range"
          min={40}
          max={100}
          step={1}
          value={Math.round(imageScale * 100)}
          onChange={(event) => setImageScale(Number(event.target.value) / 100)}
          className="mt-1 w-full"
        />
      </label>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {[40, 60, 80, 100].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setImageScale(value / 100)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-[10px] font-medium transition",
              Math.round(imageScale * 100) === value
                ? "border-ink bg-ink text-paper"
                : "border-line bg-card text-muted hover:border-ink/30 hover:text-ink",
            )}
          >
            {value}%
          </button>
        ))}
      </div>

      <p className="mt-5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted/70">
        Aspect
      </p>
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        {ASPECTS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setAspect(value)}
            className={cn(
              "rounded-lg border px-2.5 py-2 text-left text-[10px] font-medium transition duration-150",
              aspect === value
                ? "border-ink ring-2 ring-ink"
                : "border-line hover:border-ink/40",
            )}
          >
            {label}
            <span className="ml-1 font-mono text-[9px] text-muted/70">
              {value}
            </span>
          </button>
        ))}
      </div>
    </StudioPanel>
  );

  const layoutPanel = (
    <StudioPanel
      eyebrow="Layout"
      title="Shadow and spacing"
      description="Control the depth of the window and the air around it."
    >
      <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted/70">
        Shadow
      </p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {(
          [
            { id: "none", label: "None", depth: "" },
            {
              id: "soft",
              label: "Soft",
              depth: "shadow-[0_4px_10px_-2px_rgba(20,21,15,0.35)]",
            },
            {
              id: "strong",
              label: "Strong",
              depth: "shadow-[0_8px_18px_-2px_rgba(20,21,15,0.5)]",
            },
          ] as const
        ).map((option) => {
          const selected = shadow === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setShadow(option.id)}
              className={cn(
                "relative rounded-xl border p-2 text-center transition duration-150",
                selected
                  ? "border-ink ring-2 ring-ink"
                  : "border-line hover:border-ink/40",
              )}
            >
              <ScreenshotThumbnail
                src={image?.src}
                backdrop={backgroundCss(background)}
                frame={frame}
                shadow={option.id}
                radius={frameRadius}
                barHeight={frameHeight}
              />
              <span className="mt-1.5 flex items-center justify-between">
                <span className="text-[9px] font-medium">{option.label}</span>
                {selected && (
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-ink text-paper">
                    <Check className="h-2 w-2" />
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <label className="mt-5 block text-[10px] font-medium text-ink/70">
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
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {[0, 32, 64, 96, 128].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setPadding(value)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-[10px] font-medium transition",
              padding === value
                ? "border-ink bg-ink text-paper"
                : "border-line bg-card text-muted hover:border-ink/30 hover:text-ink",
            )}
          >
            {value}px
          </button>
        ))}
      </div>
    </StudioPanel>
  );

  const extrasPanel = (
    <StudioPanel
      eyebrow="Extras"
      title="Add images"
      description="Drop a logo, badge or product shot onto the canvas. Switch to Move and drag it to place it."
    >
      <input
        ref={overlayInputRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        onChange={(event) => {
          addOverlays(event.target.files);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => overlayInputRef.current?.click()}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-line bg-card py-2 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
      >
        <ImagePlus className="h-3.5 w-3.5" /> Add image
      </button>

      {overlays.length === 0 ? (
        <p className="mt-2 text-[10px] leading-relaxed text-muted">
          Transparent PNGs work best for logos. Extras keep their own size,
          opacity and position.
        </p>
      ) : (
        <div className="mt-3 space-y-2">
          {overlays.map((overlay) => (
            <div
              key={overlay.id}
              className={cn(
                "rounded-xl border p-2.5 transition",
                selectedOverlayId === overlay.id
                  ? "border-ink/30 bg-paper/60"
                  : "border-line bg-paper/30",
              )}
            >
              <div className="flex items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={overlay.url}
                  alt=""
                  className="h-8 w-8 rounded-md border border-line bg-card object-contain"
                />
                <button
                  type="button"
                  onClick={() => setSelectedOverlayId(overlay.id)}
                  className="min-w-0 flex-1 truncate text-left text-[11px] font-medium"
                >
                  {overlay.name}
                </button>
                <button
                  type="button"
                  onClick={() => removeOverlay(overlay.id)}
                  aria-label={`Remove ${overlay.name}`}
                  className="rounded p-1 text-muted transition hover:text-ink"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>

              <label className="mt-2 block text-[9px] text-muted">
                Size · {Math.round(overlay.width * 100)}%
                <input
                  type="range"
                  min={5}
                  max={90}
                  value={Math.round(overlay.width * 100)}
                  onChange={(event) =>
                    updateOverlay(overlay.id, {
                      width: Number(event.target.value) / 100,
                    })
                  }
                  className="mt-1 w-full"
                />
              </label>
              <label className="mt-1 block text-[9px] text-muted">
                Opacity · {Math.round(overlay.opacity * 100)}%
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={Math.round(overlay.opacity * 100)}
                  onChange={(event) =>
                    updateOverlay(overlay.id, {
                      opacity: Number(event.target.value) / 100,
                    })
                  }
                  className="mt-1 w-full"
                />
              </label>

              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-[9px] text-muted">Position</span>
                <div className="grid grid-cols-3 gap-1">
                  {[0.12, 0.5, 0.88].map((y) =>
                    [0.12, 0.5, 0.88].map((x) => (
                      <button
                        key={`${x}-${y}`}
                        type="button"
                        aria-label={`Place at ${x} ${y}`}
                        onClick={() => updateOverlay(overlay.id, { x, y })}
                        className={cn(
                          "h-3 w-3 rounded-[3px] border transition",
                          Math.abs(overlay.x - x) < 0.02 &&
                            Math.abs(overlay.y - y) < 0.02
                            ? "border-ink bg-ink"
                            : "border-line bg-card hover:border-ink/40",
                        )}
                      />
                    )),
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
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
        visualRail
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
          defaultQuality: "1",
        }}
        onExport={exportWithOptions}
        onClear={clearAll}
        rail={
          <div className="bg-card">
            <div
              className="sticky top-0 z-10 grid grid-cols-4 gap-1 border-b border-line bg-card p-2"
              role="group"
              aria-label="Screenshot controls"
            >
              {(
                [
                  ["frame", "Style"],
                  ["backdrop", "Backdrop"],
                  ["shadow", "Layout"],
                  ["extras", "Layers"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={tool === id}
                  onClick={() => setTool(id)}
                  className={cn(
                    "rounded-md px-1 py-2 text-[10px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2",
                    tool === id
                      ? "bg-ink text-paper"
                      : "text-muted hover:bg-paper-2",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            {tool === "frame" && framePanel}
            {tool === "backdrop" && backdropPanel}
            {tool === "shadow" && layoutPanel}
            {tool === "extras" && extrasPanel}
            <details open className="border-b border-line">
              <summary className="cursor-pointer px-4 py-3 text-[11px] font-medium">
                Draw & mark up
              </summary>
              <ActionRail
                actions={TOOLS.filter(
                  (action) => !isDesignTool(action.id as Tool),
                )}
                active={tool}
                onSelect={(id) => setTool(id as Tool)}
              />
            </details>
            {!isDesignTool(tool) && toolPanel}
          </div>
        }
        stage={
          empty ? (
            <div className="relative flex h-full min-h-[540px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-ink/10 bg-paper-2/20 px-4 py-10 sm:px-8">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-60"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(28,24,19,0.10) 1px, transparent 1px)",
                  backgroundSize: "18px 18px",
                }}
              />
              <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-0 h-[380px] w-[680px] -translate-x-1/2 rounded-full bg-lime/25 blur-[110px]"
              />
              <div className="relative w-full max-w-[720px]">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="mono-label text-muted/70">
                      Screenshot studio
                    </p>
                    <h1 className="serif mt-2 text-[28px] leading-none tracking-[-0.03em] text-ink">
                      Frame it like a real browser
                    </h1>
                    <p className="mt-2 max-w-[460px] text-[11.5px] leading-relaxed text-muted">
                      Capture or drop a screenshot, annotate it, then wrap it in
                      a browser window with a gradient backdrop. Everything runs
                      in this tab.
                    </p>
                  </div>
                  <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted sm:inline-flex">
                    <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" />
                    Local only
                  </span>
                </div>

                <div
                  onDragOver={(event) => {
                    event.preventDefault();
                    setStageDragging(true);
                  }}
                  onDragLeave={() => setStageDragging(false)}
                  onDrop={(event) => {
                    event.preventDefault();
                    setStageDragging(false);
                    const file = event.dataTransfer.files?.[0];
                    if (file) loadImage(file);
                  }}
                  className={cn(
                    "group mt-5 overflow-hidden rounded-2xl border bg-card p-1.5 shadow-[0_28px_70px_-40px_rgba(20,21,15,0.5)] transition",
                    stageDragging ? "border-ink/40" : "border-ink/15",
                  )}
                >
                  <div className="overflow-hidden rounded-xl border border-line">
                    <div className="flex items-center gap-3 border-b border-line bg-paper/80 px-3 py-2.5">
                      <div className="flex shrink-0 gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#f87171]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#4ade80]" />
                      </div>
                      <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5">
                        <Globe className="h-3 w-3 shrink-0 text-muted/70" />
                        <input
                          value={url}
                          onChange={(event) => setUrl(event.target.value)}
                          placeholder="utils.sbs"
                          aria-label="Preview address bar"
                          className="min-w-0 flex-1 bg-transparent font-mono text-[10px] text-ink outline-none placeholder:text-muted/50"
                        />
                      </div>
                      <span className="hidden shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60 sm:inline">
                        Browser
                      </span>
                    </div>

                    <div
                      className="relative h-[230px] overflow-hidden sm:h-[260px]"
                      style={{
                        background: backgroundCss(background),
                      }}
                    >
                      <div className="absolute inset-0 p-6 opacity-40">
                        <div className="flex h-full gap-3">
                          <div className="hidden w-20 rounded-lg bg-ink/10 sm:block" />
                          <div className="min-w-0 flex-1">
                            <div className="h-2.5 w-1/3 rounded-full bg-ink/20" />
                            <div className="mt-2 h-2 w-2/3 rounded-full bg-ink/10" />
                            <div className="mt-4 grid grid-cols-3 gap-2">
                              <div className="h-14 rounded-lg bg-ink/10" />
                              <div className="h-14 rounded-lg bg-ink/10" />
                              <div className="h-14 rounded-lg bg-ink/10" />
                            </div>
                            <div className="mt-2 h-2 w-1/2 rounded-full bg-ink/10" />
                          </div>
                        </div>
                      </div>

                      <div
                        className={cn(
                          "absolute inset-0 flex flex-col items-center justify-center bg-card/55 px-6 text-center backdrop-blur-[1px] transition",
                          stageDragging && "bg-lime/25",
                        )}
                      >
                        <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-ink/10 bg-card shadow-[0_10px_24px_-16px_rgba(20,21,15,0.5)]">
                          <Camera className="h-5 w-5 text-ink/70" />
                          <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-lime text-ink">
                            <ImageIcon className="h-3 w-3" />
                          </span>
                        </span>
                        <p className="mt-3 text-[15px] font-medium tracking-[-0.01em]">
                          {stageDragging
                            ? "Drop to open the studio"
                            : "Drop your screenshot here"}
                        </p>
                        <p className="mt-1 max-w-[340px] text-[11px] leading-relaxed text-muted">
                          PNG, JPEG, WebP or GIF — or capture your screen. The
                          browser chrome and backdrop are applied after.
                        </p>
                        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => inputRef.current?.click()}
                            className="depth-ink inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[11px] font-medium text-paper transition hover:bg-ink-soft"
                          >
                            <ImagePlus className="h-3.5 w-3.5 text-lime" />{" "}
                            Upload screenshot
                          </button>
                          <button
                            type="button"
                            onClick={() => void captureScreen()}
                            disabled={capturing}
                            className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-2 text-[10px] font-medium text-muted transition hover:border-ink/30 hover:text-ink disabled:opacity-50"
                          >
                            <Camera className="h-3 w-3" />
                            {capturing ? "Capturing…" : "Capture screen"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <span className="mono-label shrink-0 text-muted/70">
                    Backdrop
                  </span>
                  <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pb-0.5">
                    <button
                      type="button"
                      onClick={() => setTool("backdrop")}
                      className="rounded-md border border-line bg-card px-3 py-1.5 text-xs text-muted hover:text-ink"
                    >
                      Choose background
                    </button>
                  </div>
                  <span className="hidden shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60 sm:inline">
                    {background.name}
                  </span>
                </div>

                <div className="mt-4 grid overflow-hidden rounded-xl border border-line bg-card/60 sm:grid-cols-3">
                  {[
                    {
                      icon: Camera,
                      title: "Capture",
                      copy: "Grab your screen or paste from the clipboard.",
                    },
                    {
                      icon: Wand2,
                      title: "Annotate",
                      copy: "Arrows, highlights, text, blur and pixelate.",
                    },
                    {
                      icon: ImageIcon,
                      title: "Frame & export",
                      copy: "Browser chrome, gradients, padding and shadow.",
                    },
                  ].map((item, index) => (
                    <div key={item.title} className="p-3.5">
                      <div className="flex items-center justify-between">
                        <item.icon className="h-3.5 w-3.5 text-muted" />
                        <span className="font-mono text-[9px] text-muted/50">
                          0{index + 1}
                        </span>
                      </div>
                      <p className="mt-3 text-[11px] font-medium">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[10px] leading-relaxed text-muted">
                        {item.copy}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted/70">
                  <span>Capture · annotate · frame · export</span>
                  <span>Undo any step</span>
                </p>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
                <span className="mono-label text-muted">Canvas</span>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="flex items-center gap-1.5 text-[10px] text-muted">
                    Preview zoom
                    <select
                      aria-label="Preview zoom"
                      value={previewZoom}
                      onChange={(e) => setPreviewZoom(Number(e.target.value))}
                      className="rounded-md border border-line bg-card px-2 py-1.5 text-xs text-ink"
                    >
                      <option value={0}>Fit</option>
                      <option value={50}>50%</option>
                      <option value={100}>100%</option>
                      <option value={150}>150%</option>
                      <option value={200}>200%</option>
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setImageScale(1);
                      setPadding(16);
                    }}
                    className="rounded-md border border-line bg-card px-2 py-1.5 text-[10px] text-ink hover:bg-paper-2"
                  >
                    Fill frame
                  </button>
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
              <div
                className={cn(
                  "min-h-0 flex-1 overflow-auto bg-paper-2/30 p-4",
                  previewZoom === 0 && "flex items-center justify-center",
                )}
              >
                <canvas
                  style={
                    previewZoom
                      ? {
                          width: (baseWidth * previewZoom) / 100,
                          height: (baseHeight * previewZoom) / 100,
                          maxWidth: "none",
                          maxHeight: "none",
                        }
                      : undefined
                  }
                  ref={canvasRef}
                  onPointerDown={startAnnotation}
                  onPointerMove={moveAnnotation}
                  onPointerUp={endAnnotation}
                  className={cn(
                    "max-h-full max-w-full object-contain shadow-[0_12px_32px_-18px_rgba(28,24,19,0.4)]",
                    tool === "move" || isDesignTool(tool)
                      ? "cursor-default"
                      : "cursor-crosshair",
                  )}
                />
              </div>
            </div>
          )
        }
        inspector={
          <div className="bg-card">
            <StudioPanel
              eyebrow="Compositions"
              title="Find your finish"
              description="A starting point. Make it yours."
            >
              <div className="grid grid-cols-2 gap-3 @7xl:grid-cols-1">
                {[
                  {
                    name: "Studio",
                    bg: "lilac",
                    pad: 64,
                    depth: "soft" as const,
                    chrome: "light" as const,
                    scale: 1,
                  },
                  {
                    name: "Midnight",
                    bg: "midnight",
                    pad: 96,
                    depth: "strong" as const,
                    chrome: "dark" as const,
                    scale: 0.9,
                  },
                  {
                    name: "Clean slate",
                    bg: "white",
                    pad: 64,
                    depth: "none" as const,
                    chrome: "none" as const,
                    scale: 1,
                  },
                  {
                    name: "Soft mint",
                    bg: "mint",
                    pad: 96,
                    depth: "soft" as const,
                    chrome: "light" as const,
                    scale: 0.9,
                  },
                  {
                    name: "Spotlight",
                    bg: "dusk",
                    pad: 128,
                    depth: "strong" as const,
                    chrome: "dark" as const,
                    scale: 0.8,
                  },
                  {
                    name: "Paper",
                    bg: "paper",
                    pad: 32,
                    depth: "soft" as const,
                    chrome: "light" as const,
                    scale: 1,
                  },
                ].map((scene) => {
                  const selected =
                    backgroundId === scene.bg &&
                    padding === scene.pad &&
                    shadow === scene.depth &&
                    frame === scene.chrome &&
                    imageScale === scene.scale;
                  return (
                    <button
                      key={scene.name}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setBackgroundId(scene.bg);
                        setPadding(scene.pad);
                        setShadow(scene.depth);
                        setFrame(scene.chrome);
                        setImageScale(scene.scale);
                      }}
                      className={cn(
                        "overflow-hidden rounded-lg border text-left transition focus-visible:outline-2 focus-visible:outline-offset-2",
                        selected
                          ? "border-ink ring-1 ring-ink"
                          : "border-line hover:border-ink/40",
                      )}
                    >
                      <ScreenshotThumbnail
                        src={image?.src}
                        backdrop={backgroundCss(
                          BACKGROUNDS.find((bg) => bg.id === scene.bg)!,
                        )}
                        frame={scene.chrome}
                        shadow={scene.depth}
                        radius={frameRadius}
                        barHeight={frameHeight}
                        inset={scene.pad / 12 + (1 - scene.scale) * 25}
                      />
                      <span className="flex items-center justify-between px-2.5 py-2 text-[10px] font-medium">
                        {scene.name}
                        {selected && <Check className="h-3 w-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </StudioPanel>
            {!empty && exportPanel}
          </div>
        }
      />
    </>
  );
}
