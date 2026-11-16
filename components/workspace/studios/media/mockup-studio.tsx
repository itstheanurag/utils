"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  Laptop,
  LayoutTemplate,
  Monitor,
  Smartphone,
  Tablet,
  Upload,
} from "lucide-react";
import { StudioPanel, StudioShell } from "@/components/studio/studio-shell";
import {
  EXPORT_RESOLUTIONS,
  resolutionSizeLabel,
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
import { downloadBlob } from "@/lib/utils";

type SceneId = "browser" | "phone" | "laptop" | "tablet" | "poster" | "card";

type Scene = {
  id: SceneId;
  name: string;
  width: number;
  height: number;
};

const SCENES: Scene[] = [
  { id: "browser", name: "Browser", width: 1600, height: 1000 },
  { id: "phone", name: "Phone", width: 1080, height: 1350 },
  { id: "laptop", name: "Laptop", width: 1600, height: 1000 },
  { id: "tablet", name: "Tablet", width: 1400, height: 1050 },
  { id: "poster", name: "Poster", width: 1200, height: 1500 },
  { id: "card", name: "Social card", width: 1200, height: 630 },
];

type Background = { id: string; name: string; colors: [string, string] };

const BACKGROUNDS: Background[] = [
  { id: "paper", name: "Paper", colors: ["#fbf8f3", "#f1e8db"] },
  { id: "peach", name: "Peach", colors: ["#fde7d6", "#f7c5a3"] },
  { id: "mint", name: "Mint", colors: ["#e9f7f2", "#cfeee2"] },
  { id: "sky", name: "Sky", colors: ["#eaf7ff", "#c4e9ff"] },
  { id: "lilac", name: "Lilac", colors: ["#f2ecff", "#ded1ff"] },
  { id: "ink", name: "Ink", colors: ["#23262d", "#111318"] },
  { id: "night", name: "Night", colors: ["#151c33", "#080c18"] },
  { id: "brand", name: "Brand", colors: ["#c2410c", "#ea580c"] },
];

const STORAGE_KEY = "utils:mockup-studio-v1";

type MockupConfig = {
  scene: SceneId;
  background: string;
  padding: number;
  radius: number;
  shadow: boolean;
  title: string;
  subtitle: string;
  url: string;
  exportResolution: ExportResolution;
};

const STARTER: MockupConfig = {
  scene: "browser",
  background: "peach",
  padding: 64,
  radius: 18,
  shadow: true,
  title: "Your product, framed.",
  subtitle: "Drop in a screenshot and export a clean marketing image.",
  url: "utils.sbs",
  exportResolution: "2",
};

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function backgroundCss(id: string) {
  const item =
    BACKGROUNDS.find((background) => background.id === id) ?? BACKGROUNDS[0];
  return `linear-gradient(135deg, ${item.colors[0]}, ${item.colors[1]})`;
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const ratio = Math.max(
    width / image.naturalWidth,
    height / image.naturalHeight,
  );
  const sourceW = width / ratio;
  const sourceH = height / ratio;
  ctx.drawImage(
    image,
    (image.naturalWidth - sourceW) / 2,
    (image.naturalHeight - sourceH) / 2,
    sourceW,
    sourceH,
    x,
    y,
    width,
    height,
  );
}

function drawContained(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const ratio = Math.min(
    width / image.naturalWidth,
    height / image.naturalHeight,
  );
  const w = image.naturalWidth * ratio;
  const h = image.naturalHeight * ratio;
  ctx.drawImage(image, x + (width - w) / 2, y + (height - h) / 2, w, h);
}

function renderMockup(
  config: MockupConfig,
  image: HTMLImageElement | null,
  renderScale = 1,
) {
  const scene = SCENES.find((item) => item.id === config.scene) ?? SCENES[0];
  const W = scene.width;
  const H = scene.height;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(W * renderScale);
  canvas.height = Math.round(H * renderScale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable.");
  ctx.scale(renderScale, renderScale);

  const background =
    BACKGROUNDS.find((item) => item.id === config.background) ?? BACKGROUNDS[0];
  const gradient = ctx.createLinearGradient(0, 0, W, H);
  gradient.addColorStop(0, background.colors[0]);
  gradient.addColorStop(1, background.colors[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  const pad = config.padding * (renderScale > 0 ? 1 : 1);
  const radius = config.radius;
  ctx.textBaseline = "middle";
  const context = ctx;

  function frame(x: number, y: number, w: number, h: number, r: number) {
    if (config.shadow) {
      context.save();
      context.shadowColor = "rgba(10,10,12,0.35)";
      context.shadowBlur = 44;
      context.shadowOffsetY = 22;
      context.fillStyle = "#111318";
      roundedRect(context, x, y, w, h, r);
      context.fill();
      context.restore();
    }
  }

  if (config.scene === "browser" || config.scene === "laptop") {
    const frameW = W - pad * 2;
    const screenH = config.scene === "laptop" ? frameW * 0.58 : H - pad * 2;
    const screenX = pad;
    const screenY = config.scene === "laptop" ? (H - screenH) / 2 - 20 : pad;
    const headerH = config.scene === "laptop" ? 0 : 54;
    frame(screenX, screenY, frameW, screenH + headerH, radius);
    ctx.save();
    roundedRect(ctx, screenX, screenY, frameW, screenH + headerH, radius);
    ctx.clip();
    ctx.fillStyle = "#111318";
    ctx.fillRect(screenX, screenY, frameW, screenH + headerH);
    if (headerH > 0) {
      ctx.fillStyle = "#1b1e25";
      ctx.fillRect(screenX, screenY, frameW, headerH);
      ["#ff5f57", "#febc2e", "#28c840"].forEach((color, index) => {
        ctx.beginPath();
        ctx.fillStyle = color;
        ctx.arc(
          screenX + 30 + index * 22,
          screenY + headerH / 2,
          6,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      });
      const pillX = screenX + 112;
      const pillW = Math.min(frameW - 180, 520);
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      roundedRect(ctx, pillX, screenY + 14, pillW, 26, 13);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.font = '500 12px "Instrument Sans", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(config.url || "utils.sbs", pillX + pillW / 2, screenY + 27);
    }
    if (image) {
      drawCover(ctx, image, screenX, screenY + headerH, frameW, screenH);
    } else {
      ctx.fillStyle = "#22262f";
      ctx.fillRect(screenX, screenY + headerH, frameW, screenH);
      ctx.fillStyle = "rgba(255,255,255,0.25)";
      ctx.font = '500 22px "Instrument Sans", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(
        "Drop a screenshot",
        screenX + frameW / 2,
        screenY + headerH + screenH / 2,
      );
    }
    ctx.restore();

    if (config.scene === "laptop") {
      ctx.fillStyle = "#22262e";
      roundedRect(
        ctx,
        screenX - 60,
        screenY + screenH + 10,
        frameW + 120,
        20,
        8,
      );
      ctx.fill();
      ctx.fillStyle = "#171a20";
      roundedRect(
        ctx,
        screenX + frameW * 0.3,
        screenY + screenH + 30,
        frameW * 0.4,
        8,
        4,
      );
      ctx.fill();
    }
  }

  if (config.scene === "phone" || config.scene === "tablet") {
    const isPhone = config.scene === "phone";
    const bodyW = isPhone ? W * 0.58 : W * 0.62;
    const bodyH = isPhone ? bodyW * 2.02 : bodyW * 1.36;
    const x = (W - bodyW) / 2;
    const y = (H - bodyH) / 2;
    const r = isPhone ? bodyW * 0.14 : bodyW * 0.045;
    frame(x, y, bodyW, bodyH, r);
    ctx.save();
    roundedRect(ctx, x, y, bodyW, bodyH, r);
    ctx.clip();
    ctx.fillStyle = "#111318";
    ctx.fillRect(x, y, bodyW, bodyH);
    const bezel = isPhone ? bodyW * 0.035 : bodyW * 0.035;
    const screenX = x + bezel;
    const screenY = y + bezel;
    const screenW = bodyW - bezel * 2;
    const screenH = bodyH - bezel * 2;
    roundedRect(ctx, screenX, screenY, screenW, screenH, r * 0.8);
    ctx.clip();
    if (image) {
      drawContained(ctx, image, screenX, screenY, screenW, screenH);
    } else {
      ctx.fillStyle = "#1d2129";
      ctx.fillRect(screenX, screenY, screenW, screenH);
      ctx.fillStyle = "rgba(255,255,255,0.25)";
      ctx.font = `500 ${isPhone ? 18 : 24}px "Instrument Sans", sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(
        "Drop a screenshot",
        screenX + screenW / 2,
        screenY + screenH / 2,
      );
    }
    ctx.restore();
    if (isPhone) {
      ctx.fillStyle = "#050608";
      roundedRect(
        ctx,
        x + bodyW * 0.35,
        y + bodyW * 0.03,
        bodyW * 0.3,
        bodyW * 0.05,
        bodyW * 0.025,
      );
      ctx.fill();
    }
  }

  if (config.scene === "poster") {
    const paperW = W - pad * 2;
    const paperH = H - pad * 2;
    const x = pad;
    const y = pad;
    frame(x, y, paperW, paperH, radius);
    ctx.save();
    roundedRect(ctx, x, y, paperW, paperH, radius);
    ctx.clip();
    ctx.fillStyle = "#fffdf8";
    ctx.fillRect(x, y, paperW, paperH);
    const inset = paperW * 0.07;
    const imageH = paperH * 0.58;
    if (image) {
      drawCover(ctx, image, x + inset, y + inset, paperW - inset * 2, imageH);
    } else {
      ctx.fillStyle = "#e7e1d8";
      ctx.fillRect(x + inset, y + inset, paperW - inset * 2, imageH);
      ctx.fillStyle = "#8a8177";
      ctx.font = '500 22px "Instrument Sans", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("Drop artwork", x + paperW / 2, y + inset + imageH / 2);
    }
    ctx.fillStyle = "#1c1813";
    ctx.textAlign = "left";
    ctx.font = '500 46px "Instrument Serif", Georgia, serif';
    ctx.fillText(
      config.title || "Poster title",
      x + inset,
      y + inset + imageH + 64,
    );
    ctx.fillStyle = "#746c61";
    ctx.font = '400 22px "Instrument Sans", sans-serif';
    ctx.fillText(config.subtitle || "", x + inset, y + inset + imageH + 112);
    ctx.fillStyle = "#c2410c";
    ctx.font = '600 16px "Instrument Sans", sans-serif';
    ctx.fillText(config.url || "utils.sbs", x + inset, y + paperH - inset);
    ctx.restore();
  }

  if (config.scene === "card") {
    const x = pad;
    const y = pad;
    const w = W - pad * 2;
    const h = H - pad * 2;
    frame(x, y, w, h, radius);
    ctx.save();
    roundedRect(ctx, x, y, w, h, radius);
    ctx.clip();
    if (image) {
      drawCover(ctx, image, x, y, w, h);
    } else {
      ctx.fillStyle = "#1d2129";
      ctx.fillRect(x, y, w, h);
    }
    const overlay = ctx.createLinearGradient(0, y + h * 0.35, 0, y + h);
    overlay.addColorStop(0, "rgba(10,10,12,0)");
    overlay.addColorStop(1, "rgba(10,10,12,0.82)");
    ctx.fillStyle = overlay;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.font = '500 54px "Instrument Serif", Georgia, serif';
    ctx.fillText(config.title || "Your headline", x + 48, y + h - 132);
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.font = '400 22px "Instrument Sans", sans-serif';
    ctx.fillText(config.subtitle || "", x + 48, y + h - 82);
    ctx.fillStyle = "#d8f36b";
    ctx.font = '600 16px "Instrument Sans", sans-serif';
    ctx.fillText(config.url || "utils.sbs", x + 48, y + h - 44);
    ctx.restore();
  }

  return { canvas, width: W, height: H };
}

export function MockupStudio({
  variant = "page",
}: {
  variant?: "embedded" | "page";
}) {
  const [config, setConfig] = useState<MockupConfig>(STARTER);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [imageName, setImageName] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewSize, setPreviewSize] = useState({ w: 0, h: 0 });
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scene = SCENES.find((item) => item.id === config.scene) ?? SCENES[0];
  const resolution = useMemo(
    () =>
      resolutionSizeLabel(config.exportResolution, scene.width, scene.height),
    [config.exportResolution, scene.width, scene.height],
  );

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<MockupConfig>;
        setConfig((current) => ({ ...current, ...parsed }));
      }
    } catch {
      // Ignore invalid stored sessions.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Storage may be unavailable.
    }
  }, [config, hydrated]);

  useEffect(() => {
    try {
      const rendered = renderMockup(config, image, 1.5);
      setPreviewUrl(rendered.canvas.toDataURL("image/png"));
      setPreviewSize({ w: rendered.width, h: rendered.height });
    } catch (err) {
      setError((err as Error).message);
    }
  }, [config, image]);

  function update(patch: Partial<MockupConfig>) {
    setConfig((current) => ({ ...current, ...patch }));
  }

  function loadImage(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result);
      const element = new Image();
      element.onload = () => {
        setImage(element);
        setImageName(file.name);
        setNotice("Image loaded locally.");
        setError("");
      };
      element.onerror = () => setError("Could not read this image.");
      element.src = src;
    };
    reader.readAsDataURL(file);
  }

  async function exportPng() {
    setError("");
    try {
      const base = renderMockup(config, image, 1);
      const resolved = resolveBrowserExportScale(
        config.exportResolution,
        base.width,
        base.height,
      );
      const rendered = renderMockup(config, image, resolved.scale);
      const blob = await new Promise<Blob>((resolve, reject) =>
        rendered.canvas.toBlob(
          (value) =>
            value ? resolve(value) : reject(new Error("Export failed.")),
          "image/png",
        ),
      );
      downloadBlob(
        blob,
        `${slugify(config.title || "mockup")}-${config.scene}.png`,
      );
      setNotice(
        `PNG exported at ${resolved.width}×${resolved.height}${
          resolved.reduced ? " (browser limit)" : ""
        }.`,
      );
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function exportWithOptions(selection: StudioExportSelection) {
    const base = renderMockup(config, image, 1);
    const resolved = resolveBrowserExportScale(
      selection.size as ExportResolution,
      base.width,
      base.height,
    );
    const rendered = renderMockup(config, image, resolved.scale);
    const format = selection.format as CanvasExportFormat;
    const blob = await canvasToBlob(
      rendered.canvas,
      format,
      Number(selection.quality) || 0.92,
    );
    downloadBlob(
      blob,
      `${slugify(config.title || "mockup")}-${config.scene}.${canvasExtension(format)}`,
    );
    setNotice(
      `Exported ${resolved.width}×${resolved.height} as ${format.toUpperCase()}.`,
    );
  }

  const inspector = (
    <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      <StudioPanel eyebrow="Scene" title="Mockup">
        <div className="grid grid-cols-2 gap-1.5">
          {SCENES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => update({ scene: item.id })}
              className={
                "flex items-center gap-1.5 rounded-lg border px-2 py-2 text-left text-[10px] transition " +
                (config.scene === item.id
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-card text-muted hover:text-ink")
              }
            >
              {item.id === "phone" ? (
                <Smartphone className="h-3 w-3" />
              ) : item.id === "laptop" ? (
                <Laptop className="h-3 w-3" />
              ) : item.id === "tablet" ? (
                <Tablet className="h-3 w-3" />
              ) : item.id === "browser" ? (
                <Monitor className="h-3 w-3" />
              ) : (
                <LayoutTemplate className="h-3 w-3" />
              )}
              {item.name}
            </button>
          ))}
        </div>
      </StudioPanel>

      <StudioPanel eyebrow="Content" title="Caption">
        <label className="block text-[10px] font-medium text-ink/70">
          Title
          <input
            value={config.title}
            onChange={(event) => update({ title: event.target.value })}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 text-[11px] outline-none focus:border-ink/40"
          />
        </label>
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          Subtitle
          <input
            value={config.subtitle}
            onChange={(event) => update({ subtitle: event.target.value })}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 text-[11px] outline-none focus:border-ink/40"
          />
        </label>
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          URL / label
          <input
            value={config.url}
            onChange={(event) => update({ url: event.target.value })}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 font-mono text-[11px] outline-none focus:border-ink/40"
          />
        </label>
      </StudioPanel>

      <StudioPanel eyebrow="Canvas" title="Style">
        <p className="text-[10px] font-medium text-ink/70">Background</p>
        <div className="mt-1.5 grid grid-cols-4 gap-1.5">
          {BACKGROUNDS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => update({ background: item.id })}
              aria-label={item.name}
              className={
                "h-8 rounded-lg border " +
                (config.background === item.id
                  ? "border-ink ring-1 ring-ink"
                  : "border-line")
              }
              style={{ background: backgroundCss(item.id) }}
            />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="block text-[10px] font-medium text-ink/70">
            Padding
            <input
              type="number"
              min={0}
              max={180}
              value={config.padding}
              onChange={(event) =>
                update({
                  padding: Math.max(0, Number(event.target.value) || 0),
                })
              }
              className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
            />
          </label>
          <label className="block text-[10px] font-medium text-ink/70">
            Radius
            <input
              type="number"
              min={0}
              max={80}
              value={config.radius}
              onChange={(event) =>
                update({ radius: Math.max(0, Number(event.target.value) || 0) })
              }
              className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
            />
          </label>
        </div>
        <label className="mt-3 flex items-center justify-between text-[10px] font-medium text-ink/70">
          Shadow
          <input
            type="checkbox"
            checked={config.shadow}
            onChange={(event) => update({ shadow: event.target.checked })}
            className="h-4 w-4 accent-[#1c1813]"
          />
        </label>
      </StudioPanel>

      <StudioPanel eyebrow="Export" title="Mockup image">
        <label className="block text-[10px] font-medium text-ink/70">
          Resolution
          <select
            value={config.exportResolution}
            onChange={(event) =>
              update({
                exportResolution: event.target.value as ExportResolution,
              })
            }
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
          >
            {EXPORT_RESOLUTIONS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label} · {item.detail}
              </option>
            ))}
          </select>
        </label>
        <p className="mt-1 font-mono text-[9px] text-muted">
          {resolution} · rendered locally
        </p>
        <button
          type="button"
          onClick={() => void exportPng()}
          className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-ink text-[10px] font-medium text-paper hover:bg-ink-soft"
        >
          <Download className="h-3 w-3 text-lime" /> Export PNG
        </button>
        {(notice || error) && (
          <p
            className={
              "mt-2 text-[10px] " + (error ? "text-coral" : "text-muted")
            }
          >
            {error || notice}
          </p>
        )}
      </StudioPanel>
    </div>
  );

  const stage = (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
        <span className="font-mono text-[10px] text-muted">
          {scene.name} · {scene.width}×{scene.height}
        </span>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-[10px] text-muted hover:text-ink"
        >
          <Upload className="h-3 w-3" /> {image ? "Replace image" : "Add image"}
        </button>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-paper-2/20 p-4">
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="Mockup preview"
            className="h-auto max-w-full rounded-lg"
            style={{
              width: "100%",
              maxWidth: previewSize.w,
              boxShadow: config.shadow
                ? "0 20px 50px -34px rgba(20,21,15,0.45)"
                : undefined,
            }}
          />
        ) : (
          <div className="flex min-h-[280px] w-full max-w-md flex-col items-center justify-center rounded-2xl border border-dashed border-ink/15 bg-paper/40 p-6 text-center">
            <ImageIcon className="h-8 w-8 text-muted/50" />
            <p className="mt-2 text-[11px] text-muted">
              Add a screenshot or artwork to build a mockup.
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[10px] text-paper"
            >
              <Upload className="h-3 w-3 text-lime" /> Choose image
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const rail = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-dashed border-ink/20 px-3 py-2.5">
        <span className="mono-label text-[9px] text-muted/60">Scenes</span>
      </div>
      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-2.5">
        {SCENES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => update({ scene: item.id })}
            className={
              "w-full rounded-lg border px-2 py-2 text-left text-[10px] transition " +
              (config.scene === item.id
                ? "border-ink bg-ink text-paper"
                : "border-line bg-card text-muted hover:border-ink/40 hover:text-ink")
            }
          >
            <span className="block font-medium">{item.name}</span>
            <span className="mt-0.5 block font-mono text-[8px] opacity-60">
              {item.width}×{item.height}
            </span>
          </button>
        ))}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full items-center gap-1.5 rounded-lg border border-line bg-card px-2 py-2 text-left text-[10px] text-muted hover:text-ink"
          >
            <Upload className="h-3 w-3" /> {imageName || "Add image"}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <input
        ref={fileInputRef}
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
        label="Mockup studio"
        hint="Frame screenshots and artwork in device and print scenes — locally."
        variant={variant}
        asset={{
          name: imageName || "Mockup project",
          detail: `${scene.name} · ${resolution}`,
        }}
        exportConfig={{
          title: "Export mockup",
          description: "Choose a file format, size and quality.",
          formats: IMAGE_EXPORT_FORMATS,
          sizes: IMAGE_EXPORT_SIZES,
          qualities: EXPORT_QUALITIES,
          defaultFormat: "png",
          defaultSize: "2",
          defaultQuality: "0.92",
        }}
        onExport={exportWithOptions}
        onClear={() => {
          setImage(null);
          setImageName("");
          setConfig(STARTER);
          setNotice("");
          setError("");
        }}
        rail={rail}
        stage={stage}
        inspector={inspector}
      />
    </>
  );
}

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "mockup"
  );
}
