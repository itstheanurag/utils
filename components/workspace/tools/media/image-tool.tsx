"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  Image as ImageIcon,
  Loader2,
  MousePointer2,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import {
  imageFields,
  processImage,
  type ImageOutput,
} from "@/lib/ops/image-ops";
import { defaultValues } from "@/lib/ops/forms";
import {
  FileDrop,
  FieldInput,
  OutputPanel,
  RunButton,
  StatusLine,
  ToolPanel,
} from "../../shared/ui";
import { cn, downloadBlob, loadImage } from "@/lib/utils";

export function ImageTool({
  tool,
  initialFiles,
  hideUpload = false,
  onResult,
}: {
  tool: Tool;
  initialFiles?: File[];
  hideUpload?: boolean;
  onResult?: (result: ImageOutput | null) => void;
}) {
  const fields = tool.op === "image-to-pdf" ? [] : (imageFields[tool.op] ?? []);
  const isBase64Input = tool.op === "from-base64";
  const multiple = Boolean(tool.multiple);
  const [files, setFiles] = useState<File[]>(initialFiles ?? []);
  const [values, setValues] = useState<
    Record<string, string | number | boolean>
  >(() => defaultValues(fields));
  const [textInput, setTextInput] = useState("");
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState<ImageOutput | null>(null);
  const [showResult, setShowResult] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dimensions, setDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const autoPreview = [
    "compress",
    "convert",
    "webp",
    "to-jpg",
    "to-png",
    "to-webp",
    "to-ico",
    "from-heic",
    "strip-metadata",
    "metadata",
    "to-base64",
    "color-picker",
    "rotate",
    "flip",
    "grayscale",
    "blur",
    "brightness",
    "contrast",
  ].includes(tool.op);

  useEffect(() => {
    let cancelled = false;
    setDimensions(null);
    setValues((current) => ({ ...current, maxWidth: 0 }));
    if (files[0])
      void loadImage(files[0])
        .then((image) => {
          if (!cancelled)
            setDimensions({
              width: image.naturalWidth,
              height: image.naturalHeight,
            });
        })
        .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [files]);

  useEffect(() => {
    if (!autoPreview || !files.length) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    const timer = window.setTimeout(async () => {
      try {
        const output = await processImage(tool.op, files, values, textInput);
        if (cancelled) {
          if (output.previewUrl) URL.revokeObjectURL(output.previewUrl);
        } else setResult(output);
      } catch (err) {
        if (!cancelled) setError((err as Error).message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [autoPreview, tool.op, files, values, textInput]);

  useEffect(() => {
    return () => {
      if (!onResult && result?.previewUrl)
        URL.revokeObjectURL(result.previewUrl);
    };
  }, [result, onResult]);

  useEffect(() => {
    if (!initialFiles?.length) return;
    setFiles(initialFiles);
    setResult(null);
    setError("");
  }, [initialFiles]);

  useEffect(() => {
    onResult?.(result);
  }, [result, onResult]);

  useEffect(() => {
    if (result) setShowResult(true);
  }, [result]);

  useEffect(() => {
    if (!files.length) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(files[0]);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [files]);

  async function run() {
    setError("");
    setLoading(true);
    try {
      const output = await processImage(tool.op, files, values, textInput);
      setResult(output);
    } catch (err) {
      setResult(null);
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const resultUrl = result?.previewUrl;
  const isPdf =
    result?.blob?.type === "application/pdf" ||
    /\.pdf$/i.test(result?.filename ?? "");
  const isZip =
    result?.blob?.type === "application/zip" ||
    /\.zip$/i.test(result?.filename ?? "");
  const hasImageResult = Boolean(result?.blob && !isPdf && !isZip);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      <div className="space-y-4">
        {hideUpload ? null : isBase64Input ? (
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-ink/75">
              Base64 image string or data URI
            </label>
            <textarea
              value={textInput}
              onChange={(event) => setTextInput(event.target.value)}
              rows={9}
              placeholder="data:image/png;base64,iVBORw0KGgo…"
              className="w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 font-mono text-[11px] outline-none focus:border-ink/40"
            />
          </div>
        ) : (
          <FileDrop
            files={files}
            onFiles={(next) => {
              setFiles(next);
              setResult(null);
            }}
            accept={
              tool.op === "image-to-pdf"
                ? "image/png,image/jpeg,image/webp"
                : "image/*"
            }
            multiple={multiple}
            label={
              tool.op === "watermark-image"
                ? "Base image + logo"
                : multiple
                  ? "Drop images here"
                  : "Drop an image here"
            }
            hint={
              tool.op === "watermark-image"
                ? "first image, then logo"
                : "PNG, JPG, WebP"
            }
          />
        )}

        {fields.length > 0 && (
          <div className="rounded-xl border border-line bg-paper/50 p-3">
            <div className="grid gap-3 sm:grid-cols-2">
              {fields.map((field) => (
                <FieldInput
                  key={field.key}
                  field={
                    field.key === "maxWidth" && dimensions
                      ? {
                          ...field,
                          type: "range",
                          label: "Output width",
                          min: 1,
                          max: dimensions.width,
                          step: 1,
                          help: `Original: ${dimensions.width} × ${dimensions.height} px`,
                        }
                      : field
                  }
                  value={
                    field.key === "maxWidth" && dimensions
                      ? Number(values.maxWidth) || dimensions.width
                      : values[field.key]
                  }
                  onChange={(value) =>
                    setValues((current) => ({ ...current, [field.key]: value }))
                  }
                />
              ))}
            </div>
          </div>
        )}

        {!autoPreview && (
          <RunButton
            onClick={() => void run()}
            loading={loading}
            disabled={!isBase64Input && !files.length}
          >
            {tool.op === "metadata"
              ? "Inspect image"
              : tool.op === "to-base64"
                ? "Encode to Base64"
                : tool.op === "color-picker"
                  ? "Load sampler"
                  : tool.op === "to-pdf"
                    ? "Create PDF"
                    : tool.op === "collage"
                      ? "Compose collage"
                      : "Process image"}
          </RunButton>
        )}
        <StatusLine
          loading={loading}
          error={error}
          success={result && !loading ? "Preview ready." : undefined}
        />
        <p className="text-[11px] leading-relaxed text-muted">
          Images are decoded and transformed with the Canvas API in this tab.
          Nothing is sent over the network.
        </p>
      </div>

      <div className="space-y-3" aria-busy={loading}>
        {loading && (
          <p
            role="status"
            className="flex items-center gap-2 text-xs text-muted"
          >
            <Loader2 className="h-4 w-4 animate-spin" /> Updating preview…
          </p>
        )}
        {isBase64Input && !result && !loading && (
          <div className="flex min-h-[260px] items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper/40 p-6 text-center">
            <div>
              <ImageIcon className="mx-auto h-7 w-7 text-muted/50" />
              <p className="mt-3 text-xs text-muted">
                Paste a Base64 string to decode it.
              </p>
            </div>
          </div>
        )}
        {tool.op === "color-picker" && preview && (
          <ColorSampler src={preview} />
        )}
        {tool.op !== "color-picker" &&
          (preview || resultUrl || hasImageResult) && (
            <div className="overflow-hidden rounded-xl border border-ink/10 bg-card">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
                <div className="flex items-center gap-2">
                  <span className="mono-label text-muted">
                    {showResult && result ? "Result" : "Original"}
                  </span>
                  {result && (
                    <div className="flex rounded-full border border-line bg-card p-0.5 font-mono text-[9px]">
                      <button
                        type="button"
                        onClick={() => setShowResult(false)}
                        className={
                          showResult
                            ? "rounded-full px-2 py-0.5 text-muted hover:text-ink"
                            : "rounded-full bg-ink px-2 py-0.5 text-paper"
                        }
                      >
                        Original
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowResult(true)}
                        className={
                          showResult
                            ? "rounded-full bg-ink px-2 py-0.5 text-paper"
                            : "rounded-full px-2 py-0.5 text-muted hover:text-ink"
                        }
                      >
                        Result
                      </button>
                    </div>
                  )}
                </div>
                {result?.meta && showResult && (
                  <span className="rounded-full bg-lime/60 px-2 py-0.5 font-mono text-[9px]">
                    {result.meta}
                  </span>
                )}
              </div>
              <div className="checkerboard flex min-h-[160px] max-h-[40dvh] sm:min-h-[300px] sm:max-h-[560px] items-center justify-center overflow-auto p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={showResult && resultUrl ? resultUrl : preview}
                  alt={
                    showResult && result
                      ? "Processed image preview"
                      : "Original image preview"
                  }
                  className="max-h-[36dvh] sm:max-h-[530px] w-auto max-w-full rounded-lg object-contain shadow-sm ring-1 ring-ink/10"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2 text-[10px] text-muted">
                <span>
                  {showResult && result
                    ? "Processed image — compare it with the original"
                    : "Original image — not yet processed"}
                </span>
                <span className="font-mono">
                  {showResult && result ? (result.meta ?? "Result") : "Source"}
                </span>
              </div>
            </div>
          )}

        {result?.text && (
          <OutputPanel
            text={result.text}
            filename={`${tool.slug}.txt`}
            label={tool.op === "to-base64" ? "Base64" : "Result"}
            meta={result.meta}
            rows={tool.op === "to-base64" ? 10 : 14}
          />
        )}

        {result?.blob && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-ink/10 bg-card p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-lime">
              <Download className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">
                {result.filename ?? "download"}
              </p>
              <p className="font-mono text-[10px] text-muted">
                {(result.blob.size / 1024).toFixed(1)} KB · generated locally
              </p>
            </div>
            <button
              disabled={loading}
              onClick={() =>
                result.blob &&
                downloadBlob(result.blob, result.filename ?? "download")
              }
              className="rounded-lg bg-ink px-3 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft disabled:cursor-wait disabled:opacity-50"
            >
              Download
            </button>
          </div>
        )}

        {!preview &&
          !result &&
          tool.op !== "color-picker" &&
          !isBase64Input && (
            <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper/40 p-6">
              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-ink/10 bg-card">
                  <ImageIcon className="h-5 w-5 text-muted" />
                </div>
                <p className="mt-3 text-xs text-muted">
                  Your image preview will appear here.
                </p>
              </div>
            </div>
          )}

        {tool.op === "metadata" && !result && (
          <div className="rounded-xl border border-line bg-card p-4 text-[11px] leading-relaxed text-muted">
            We read the dimensions and file details directly from your image. No
            server involved.
          </div>
        )}
      </div>
    </div>
  );
}

function ColorSampler({ src }: { src: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState<{
    hex: string;
    rgb: string;
    hsl: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadImage(src).then((image) => {
      if (cancelled || !canvasRef.current) return;
      const max = 900;
      const scale = Math.min(
        1,
        max / Math.max(image.naturalWidth, image.naturalHeight),
      );
      const canvas = canvasRef.current;
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      const context = canvas.getContext("2d");
      context?.drawImage(image, 0, 0, canvas.width, canvas.height);
    });
    return () => {
      cancelled = true;
    };
  }, [src]);

  function pick(event: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(
      (event.clientX - rect.left) * (canvas.width / rect.width),
    );
    const y = Math.floor(
      (event.clientY - rect.top) * (canvas.height / rect.height),
    );
    const data = canvas.getContext("2d")?.getImageData(x, y, 1, 1).data;
    if (!data) return;
    const [r, g, b] = data;
    const hex = `#${[r, g, b].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
    const max = Math.max(r, g, b) / 255;
    const min = Math.min(r, g, b) / 255;
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h =
        max === r / 255
          ? (g - b) / 255 / d + (g < b ? 6 : 0)
          : max === g / 255
            ? (b - r) / 255 / d + 2
            : (r - g) / 255 / d + 4;
      h *= 60;
    }
    setColor({
      hex,
      rgb: `rgb(${r}, ${g}, ${b})`,
      hsl: `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`,
    });
  }

  return (
    <div className="overflow-hidden rounded-xl border border-ink/10 bg-card">
      <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-2">
        <span className="mono-label text-muted">Click to sample</span>
        {color && <span className="font-mono text-[10px]">{color.hex}</span>}
      </div>
      <div className="checkerboard flex max-h-[520px] cursor-crosshair items-center justify-center overflow-auto p-3">
        <canvas
          ref={canvasRef}
          onClick={pick}
          className="max-h-[500px] max-w-full rounded-lg shadow-sm"
        />
      </div>
      {color ? (
        <div className="flex flex-wrap items-center gap-3 border-t border-line p-3">
          <span
            className="h-10 w-10 rounded-lg border border-ink/10"
            style={{ background: color.hex }}
          />
          <div className="font-mono text-[11px] leading-relaxed">
            <p>{color.hex.toUpperCase()}</p>
            <p className="text-muted">{color.rgb}</p>
          </div>
          <p className="ml-auto font-mono text-[10px] text-muted">
            {color.hsl}
          </p>
        </div>
      ) : (
        <p className="flex items-center gap-2 border-t border-line px-3 py-2.5 text-[11px] text-muted">
          <MousePointer2 className="h-3.5 w-3.5" /> Click anywhere in the image.
        </p>
      )}
    </div>
  );
}
