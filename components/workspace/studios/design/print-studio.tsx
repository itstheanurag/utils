"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  FileText,
  Image as ImageIcon,
  Printer,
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

type PrintFormat = {
  id: string;
  name: string;
  width: number;
  height: number;
  mmW: number;
  mmH: number;
  note: string;
};

const FORMATS: PrintFormat[] = [
  {
    id: "a4",
    name: "A4 poster",
    width: 1240,
    height: 1754,
    mmW: 210,
    mmH: 297,
    note: "2× = 300 DPI",
  },
  {
    id: "a3",
    name: "A3 poster",
    width: 1754,
    height: 2480,
    mmW: 297,
    mmH: 420,
    note: "2× = 300 DPI",
  },
  {
    id: "square",
    name: "Square print",
    width: 1500,
    height: 1500,
    mmW: 254,
    mmH: 254,
    note: "Poster or cover",
  },
  {
    id: "flyer",
    name: "Flyer",
    width: 1240,
    height: 1754,
    mmW: 210,
    mmH: 297,
    note: "A4 handbill",
  },
  {
    id: "postcard",
    name: "Postcard",
    width: 1800,
    height: 1200,
    mmW: 152,
    mmH: 102,
    note: "6×4 inch",
  },
  {
    id: "card",
    name: "Business card",
    width: 1050,
    height: 600,
    mmW: 89,
    mmH: 51,
    note: "3.5×2 inch",
  },
  {
    id: "label",
    name: "Label",
    width: 1200,
    height: 800,
    mmW: 102,
    mmH: 68,
    note: "4×2.7 inch",
  },
];

type PrintConfig = {
  formatId: string;
  layout: "poster" | "split" | "minimal";
  title: string;
  subtitle: string;
  badge: string;
  from: string;
  to: string;
  accent: string;
  text: string;
  showGuides: boolean;
  exportResolution: ExportResolution;
};

const STORAGE_KEY = "utils:print-studio-v1";

const STARTER: PrintConfig = {
  formatId: "a4",
  layout: "poster",
  title: "Small tools,\nbigger jobs.",
  subtitle: "A local-first workspace for the file tasks in between.",
  badge: "utils.sbs",
  from: "#fbf8f3",
  to: "#f4ede4",
  accent: "#c2410c",
  text: "#1c1813",
  showGuides: false,
  exportResolution: "2",
};

const FORMAT_BY_ID = Object.fromEntries(
  FORMATS.map((item) => [item.id, item]),
) as Record<string, PrintFormat>;

const STORAGE = "utils:print-studio-v1";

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

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
) {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (!words.length) {
      lines.push("");
      continue;
    }
    let line = "";
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

function renderPrint(
  config: PrintConfig,
  image: HTMLImageElement | null,
  renderScale = 1,
  includeGuides = false,
) {
  const format = FORMAT_BY_ID[config.formatId] ?? FORMATS[0];
  const W = format.width;
  const H = format.height;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(W * renderScale);
  canvas.height = Math.round(H * renderScale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable.");
  ctx.scale(renderScale, renderScale);
  const gradient = ctx.createLinearGradient(0, 0, W, H);
  gradient.addColorStop(0, config.from);
  gradient.addColorStop(1, config.to);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  const margin = W * 0.09;
  const badgeH = Math.round(H * 0.035);
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  ctx.fillStyle = config.accent;
  roundedRect(
    ctx,
    margin,
    margin,
    Math.max(60, W * 0.12),
    Math.max(8, H * 0.008),
    999,
  );
  ctx.fill();
  ctx.fillStyle = config.accent;
  ctx.font = `600 ${Math.round(W * 0.022)}px "Instrument Sans", sans-serif`;
  ctx.fillText(
    config.badge || "utils.sbs",
    margin,
    margin + Math.max(8, H * 0.008) + W * 0.035,
  );

  const contentTop = margin + H * 0.12;
  const contentWidth = W - margin * 2;

  if (config.layout === "split" && image) {
    const imageW = contentWidth * 0.46;
    const imageH = Math.min(H * 0.52, imageW * 1.2);
    const imageX = W - margin - imageW;
    const imageY = contentTop + H * 0.03;
    ctx.save();
    roundedRect(ctx, imageX, imageY, imageW, imageH, W * 0.025);
    ctx.clip();
    const ratio = Math.max(
      imageW / image.naturalWidth,
      imageH / image.naturalHeight,
    );
    const sw = imageW / ratio;
    const sh = imageH / ratio;
    ctx.drawImage(
      image,
      (image.naturalWidth - sw) / 2,
      (image.naturalHeight - sh) / 2,
      sw,
      sh,
      imageX,
      imageY,
      imageW,
      imageH,
    );
    ctx.restore();
  }

  const titleWidth =
    config.layout === "split" ? contentWidth * 0.52 : contentWidth;
  ctx.fillStyle = config.text;
  const titleSize =
    config.layout === "minimal"
      ? W * 0.11
      : config.layout === "split"
        ? W * 0.075
        : W * 0.1;
  ctx.font = `500 ${Math.round(titleSize)}px "Instrument Serif", Georgia, serif`;
  const titleLines = wrapText(ctx, config.title || "Your title", titleWidth);
  let y = contentTop + titleSize * 0.8;
  titleLines.slice(0, 5).forEach((line) => {
    ctx.fillText(line, margin, y);
    y += titleSize * 1.04;
  });

  y += H * 0.02;
  ctx.fillStyle = config.text;
  ctx.globalAlpha = 0.66;
  ctx.font = `400 ${Math.round(W * 0.026)}px "Instrument Sans", sans-serif`;
  const subtitleLines = wrapText(ctx, config.subtitle || "", titleWidth);
  subtitleLines.slice(0, 4).forEach((line) => {
    ctx.fillText(line, margin, y);
    y += W * 0.038;
  });
  ctx.globalAlpha = 1;

  if (image && config.layout !== "split") {
    const imageW = contentWidth;
    const imageH = Math.min(H * 0.34, imageW * 0.62);
    const imageY = H - margin - imageH - H * 0.1;
    ctx.save();
    roundedRect(ctx, margin, imageY, imageW, imageH, W * 0.025);
    ctx.clip();
    const ratio = Math.max(
      imageW / image.naturalWidth,
      imageH / image.naturalHeight,
    );
    const sw = imageW / ratio;
    const sh = imageH / ratio;
    ctx.drawImage(
      image,
      (image.naturalWidth - sw) / 2,
      (image.naturalHeight - sh) / 2,
      sw,
      sh,
      margin,
      imageY,
      imageW,
      imageH,
    );
    ctx.restore();
  }

  ctx.fillStyle = config.accent;
  ctx.font = `600 ${Math.round(W * 0.022)}px "Instrument Sans", sans-serif`;
  ctx.fillText(config.badge || "utils.sbs", margin, H - margin);

  if (includeGuides) {
    ctx.save();
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.setLineDash([10, 8]);
    ctx.lineWidth = 2;
    ctx.strokeRect(margin, margin, W - margin * 2, H - margin * 2);
    ctx.strokeStyle = "rgba(194,65,12,0.5)";
    const bleed = Math.max(12, W * 0.02);
    ctx.strokeRect(bleed, bleed, W - bleed * 2, H - bleed * 2);
    ctx.restore();
  }

  return { canvas, format, width: W, height: H };
}

export function PrintStudio({
  variant = "page",
}: {
  variant?: "embedded" | "page";
}) {
  const [config, setConfig] = useState<PrintConfig>(STARTER);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [imageName, setImageName] = useState("");
  const [preview, setPreview] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const format = FORMAT_BY_ID[config.formatId] ?? FORMATS[0];
  const outputSize = useMemo(
    () =>
      resolutionSizeLabel(config.exportResolution, format.width, format.height),
    [config.exportResolution, format.width, format.height],
  );

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<PrintConfig>;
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
      const rendered = renderPrint(config, image, 0.55, config.showGuides);
      setPreview(rendered.canvas.toDataURL("image/png"));
    } catch (err) {
      setError((err as Error).message);
    }
  }, [config, image]);

  function update(patch: Partial<PrintConfig>) {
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
        setNotice("Artwork loaded locally.");
        setError("");
      };
      element.onerror = () => setError("Could not read this image.");
      element.src = src;
    };
    reader.readAsDataURL(file);
  }

  async function exportPng() {
    try {
      const base = renderPrint(config, image, 1, false);
      const resolved = resolveBrowserExportScale(
        config.exportResolution,
        base.width,
        base.height,
      );
      const rendered = renderPrint(config, image, resolved.scale, false);
      const blob = await new Promise<Blob>((resolve, reject) =>
        rendered.canvas.toBlob(
          (value) =>
            value ? resolve(value) : reject(new Error("Export failed.")),
          "image/png",
        ),
      );
      downloadBlob(
        blob,
        `${slugify(config.title || "print")}-${format.id}.png`,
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

  async function exportPdf() {
    try {
      const base = renderPrint(config, image, 1.5, false);
      const { PDFDocument } = await import("pdf-lib");
      const pdf = await PDFDocument.create();
      const png = await pdf.embedPng(base.canvas.toDataURL("image/png"));
      const widthPt = (format.mmW / 25.4) * 72;
      const heightPt = (format.mmH / 25.4) * 72;
      const page = pdf.addPage([widthPt, heightPt]);
      page.drawImage(png, {
        x: 0,
        y: 0,
        width: widthPt,
        height: heightPt,
      });
      const bytes = await pdf.save();
      downloadBlob(
        new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }),
        `${slugify(config.title || "print")}-${format.id}.pdf`,
      );
      setNotice(`PDF exported at ${format.mmW}×${format.mmH} mm.`);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function exportWithOptions(selection: StudioExportSelection) {
    if (selection.format === "pdf") {
      await exportPdf();
      return;
    }
    const base = renderPrint(config, image, 1, false);
    const resolved = resolveBrowserExportScale(
      selection.size as ExportResolution,
      base.width,
      base.height,
    );
    const rendered = renderPrint(config, image, resolved.scale, false);
    const format = selection.format as CanvasExportFormat;
    const blob = await canvasToBlob(
      rendered.canvas,
      format,
      Number(selection.quality) || 0.92,
    );
    downloadBlob(
      blob,
      `${slugify(config.title || "print")}.${canvasExtension(format)}`,
    );
    setNotice(
      `Exported ${resolved.width}×${resolved.height} as ${format.toUpperCase()}.`,
    );
  }

  const inspector = (
    <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      <StudioPanel eyebrow="Paper" title="Print format">
        <select
          value={config.formatId}
          onChange={(event) => update({ formatId: event.target.value })}
          className="h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
        >
          {FORMATS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} · {item.mmW}×{item.mmH} mm
            </option>
          ))}
        </select>
        <p className="mt-1 font-mono text-[9px] text-muted">
          {format.width}×{format.height}px base · {format.note}
        </p>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {(["poster", "split", "minimal"] as const).map((layout) => (
            <button
              key={layout}
              type="button"
              onClick={() => update({ layout })}
              className={
                "rounded-lg border px-1 py-1.5 text-[9px] capitalize transition " +
                (config.layout === layout
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-card text-muted hover:text-ink")
              }
            >
              {layout}
            </button>
          ))}
        </div>
      </StudioPanel>

      <StudioPanel eyebrow="Content" title="Copy">
        <label className="block text-[10px] font-medium text-ink/70">
          Title
          <textarea
            value={config.title}
            onChange={(event) => update({ title: event.target.value })}
            rows={3}
            className="mt-1 w-full resize-y rounded-lg border border-line bg-card px-2.5 py-2 text-[11px] outline-none focus:border-ink/40"
          />
        </label>
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          Subtitle
          <textarea
            value={config.subtitle}
            onChange={(event) => update({ subtitle: event.target.value })}
            rows={3}
            className="mt-1 w-full resize-y rounded-lg border border-line bg-card px-2.5 py-2 text-[11px] outline-none focus:border-ink/40"
          />
        </label>
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          Badge / URL
          <input
            value={config.badge}
            onChange={(event) => update({ badge: event.target.value })}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2.5 text-[11px] outline-none"
          />
        </label>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-2 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
        >
          <Upload className="h-3 w-3" /> {imageName || "Add artwork"}
        </button>
      </StudioPanel>

      <StudioPanel eyebrow="Colour" title="Palette">
        <div className="grid grid-cols-2 gap-2">
          {[
            ["Background", "from", config.from],
            ["Background 2", "to", config.to],
            ["Accent", "accent", config.accent],
            ["Text", "text", config.text],
          ].map(([label, key, value]) => (
            <label
              key={key as string}
              className="block text-[10px] font-medium text-ink/70"
            >
              {label as string}
              <input
                type="color"
                value={value as string}
                onChange={(event) =>
                  update({ [key as string]: event.target.value })
                }
                className="mt-1 h-8 w-full rounded border border-line bg-card"
              />
            </label>
          ))}
        </div>
        <label className="mt-3 flex items-center justify-between text-[10px] font-medium text-ink/70">
          Show bleed and margin guides
          <input
            type="checkbox"
            checked={config.showGuides}
            onChange={(event) => update({ showGuides: event.target.checked })}
            className="h-4 w-4 accent-[#1c1813]"
          />
        </label>
      </StudioPanel>

      <StudioPanel eyebrow="Export" title="Print files">
        <label className="block text-[10px] font-medium text-ink/70">
          Raster resolution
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
          {outputSize} PNG · {format.mmW}×{format.mmH} mm PDF
        </p>
        <div className="mt-3 grid gap-2">
          <button
            type="button"
            onClick={() => void exportPng()}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-ink text-[10px] font-medium text-paper hover:bg-ink-soft"
          >
            <Download className="h-3 w-3 text-lime" /> Export PNG
          </button>
          <button
            type="button"
            onClick={() => void exportPdf()}
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
          >
            <FileText className="h-3 w-3" /> Export PDF
          </button>
        </div>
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
      <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-2">
        <span className="font-mono text-[10px] text-muted">
          {format.name} · {format.mmW}×{format.mmH} mm
        </span>
        <span className="font-mono text-[9px] text-muted">
          bleed + margin guides
        </span>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-paper-2/20 p-6">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt="Print preview"
            className="h-auto max-h-full max-w-full rounded-sm shadow-[0_18px_50px_-30px_rgba(20,21,15,0.5)]"
          />
        ) : (
          <div className="flex min-h-[280px] flex-col items-center justify-center text-center">
            <Printer className="h-9 w-9 text-muted/40" />
            <p className="mt-2 text-[11px] text-muted">
              Rendering print preview…
            </p>
          </div>
        )}
      </div>
    </div>
  );

  const rail = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-dashed border-ink/20 px-3 py-2.5">
        <span className="mono-label text-[9px] text-muted/60">Formats</span>
      </div>
      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2.5">
        {FORMATS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => update({ formatId: item.id })}
            className={
              "w-full rounded-lg border px-2 py-2 text-left text-[10px] transition " +
              (config.formatId === item.id
                ? "border-ink bg-ink text-paper"
                : "border-line bg-card text-muted hover:border-ink/40 hover:text-ink")
            }
          >
            <span className="block font-medium">{item.name}</span>
            <span className="mt-0.5 block font-mono text-[8px] opacity-60">
              {item.mmW}×{item.mmH} mm · {item.note}
            </span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-2 flex w-full items-center gap-1.5 rounded-lg border border-line bg-card px-2 py-2 text-[10px] text-muted hover:text-ink"
        >
          <ImageIcon className="h-3 w-3" /> {imageName || "Add artwork"}
        </button>
      </div>
    </div>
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
        label="Print studio"
        hint="Design posters, cards and labels with bleed guides — locally."
        variant={variant}
        asset={{
          name: format.name,
          detail: `${format.mmW}×${format.mmH} mm · ${outputSize} PNG`,
        }}
        exportConfig={{
          title: "Export print file",
          description:
            "Choose a file format, size and quality. PDF keeps the paper dimensions.",
          formats: IMAGE_EXPORT_FORMATS,
          sizes: IMAGE_EXPORT_SIZES,
          qualities: EXPORT_QUALITIES,
          defaultFormat: "png",
          defaultSize: "2",
          defaultQuality: "0.92",
        }}
        onExport={exportWithOptions}
        onClear={() => {
          setConfig(STARTER);
          setImage(null);
          setImageName("");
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
      .replace(/^-|-$/g, "") || "print"
  );
}
