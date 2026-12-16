"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import {
  Download,
  Image as ImageIcon,
  ImagePlus,
  Maximize2,
  RefreshCw,
  Sparkles,
  X,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import type { ImageOutput } from "@/lib/ops/image-ops";
import { FileDrop } from "@/components/workspace/shared/ui";
import { ToolEditorModal } from "@/components/workspace/shared/tool-editor-modal";
import { StudioOutputCard } from "@/components/studio/studio-output";
import { formatBytes, loadImage } from "@/lib/utils";
const ImageTool = dynamic(() =>
  import("./image-tool").then((m) => m.ImageTool),
);
const ImageCropTool = dynamic(() =>
  import("./image-crop-tool").then((m) => m.ImageCropTool),
);
const ImageResizeTool = dynamic(() =>
  import("./image-resize-tool").then((m) => m.ImageResizeTool),
);
const ImageRedactorTool = dynamic(() =>
  import("./image-redactor-tool").then((m) => m.ImageRedactorTool),
);

type ImageMeta = { width: number; height: number };

export function ImageFileTool({ tool }: { tool: Tool }) {
  const [files, setFiles] = useState<File[]>([]);
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<ImageOutput | null>(null);
  const [meta, setMeta] = useState<ImageMeta | null>(null);
  const [preview, setPreview] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const multiple = Boolean(tool.multiple);
  const first = files[0];
  const detail = meta
    ? `${meta.width}×${meta.height} · ${first ? formatBytes(first.size) : ""}`
    : first
      ? formatBytes(first.size)
      : undefined;

  useEffect(() => {
    return () => {
      if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
    };
  }, [result]);

  useEffect(() => {
    setResult(null);
    if (!first) {
      setPreview("");
      setMeta(null);
      setOpen(false);
      return;
    }
    const url = URL.createObjectURL(first);
    setPreview(url);
    setOpen(true);
    let cancelled = false;
    loadImage(first)
      .then((image) => {
        if (!cancelled) {
          setMeta({
            width: image.naturalWidth,
            height: image.naturalHeight,
          });
        }
      })
      .catch(() => {
        if (!cancelled) setMeta(null);
      });
    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [first]);

  function clear() {
    setFiles([]);
    setResult(null);
    setOpen(false);
  }

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept={
        tool.op === "image-to-pdf"
          ? "image/png,image/jpeg,image/webp"
          : "image/*"
      }
      multiple={multiple}
      className="sr-only"
      onChange={(event) => {
        const next = Array.from(event.target.files ?? []);
        if (next.length) {
          setFiles(next);
          setResult(null);
        }
        event.target.value = "";
      }}
    />
  );

  if (!first) {
    return (
      <div className="space-y-4">
        {fileInput}
        <FileDrop
          files={[]}
          onFiles={(next) => {
            if (next.length) setFiles(next);
          }}
          accept={
            tool.op === "image-to-pdf"
              ? "image/png,image/jpeg,image/webp"
              : "image/*"
          }
          multiple={multiple}
          label={
            tool.op === "watermark-image"
              ? "Drop the base image and logo"
              : multiple
                ? "Drop images to get started"
                : "Drop an image to get started"
          }
          hint={
            tool.op === "watermark-image"
              ? "first image, then logo · nothing is uploaded"
              : "PNG, JPG, WebP or GIF · nothing is uploaded"
          }
        />
        <div className="hidden gap-2 sm:grid sm:grid-cols-3">
          {[
            {
              icon: ImagePlus,
              title: "Load once",
              copy: "Your image stays on this device and is never uploaded.",
            },
            {
              icon: Maximize2,
              title: "Work in focus",
              copy: "The editor opens in a large modal with every control in view.",
            },
            {
              icon: Download,
              title: "Export clean",
              copy: "Preview the change, then download without an account or watermark.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-line bg-paper/50 p-3.5"
            >
              <item.icon className="h-3.5 w-3.5 text-muted" />
              <p className="mt-2 text-[11px] font-medium">{item.title}</p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-muted">
                {item.copy}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {fileInput}

      <div className="rounded-2xl border border-ink/10 bg-card p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="checkerboard flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-ink/10">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={preview}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <ImageIcon className="h-4 w-4 text-muted/60" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="mono-label text-muted">Image loaded</p>
            <p className="mt-1 truncate text-sm font-medium">{first.name}</p>
            <p className="mt-0.5 font-mono text-[10px] text-muted">{detail}</p>
          </div>
          <span className="hidden shrink-0 rounded-full bg-lime/70 px-2.5 py-1 font-mono text-[10px] text-ink sm:inline">
            Ready
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="depth-ink inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-[11px] font-medium text-paper transition hover:bg-ink-soft"
          >
            <Maximize2 className="h-3.5 w-3.5 text-lime" /> Open editor
          </button>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Replace image
          </button>
          <button
            type="button"
            onClick={clear}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium text-muted transition hover:border-coral/40 hover:text-ink"
          >
            <X className="h-3.5 w-3.5" /> Clear
          </button>
        </div>
      </div>

      {!open && result && <StudioOutputCard output={result} />}

      <ToolEditorModal
        open={open}
        onClose={() => setOpen(false)}
        title={tool.name}
        titleId="image-editor-title"
        subtitle={detail ? `${first.name} · ${detail}` : first.name}
        icon={<ImageIcon className="h-4 w-4" aria-hidden="true" />}
        onReplace={() => inputRef.current?.click()}
        replaceLabel="Replace"
        fitContent
        maxWidthClass="sm:w-[min(92vw,1280px)]"
        bodyClassName="overflow-y-auto p-3 sm:p-5"
      >
        {tool.op === "crop" ? (
          <ImageCropTool
            tool={tool}
            initialFile={first}
            hideUpload
            onResult={setResult}
          />
        ) : tool.op === "resize" ? (
          <ImageResizeTool
            tool={tool}
            initialFile={first}
            hideUpload
            onResult={setResult}
          />
        ) : tool.op === "redact" ? (
          <ImageRedactorTool
            initialFile={first}
            hideUpload
            onResult={setResult}
          />
        ) : (
          <ImageTool
            tool={tool}
            initialFiles={files}
            hideUpload
            onResult={setResult}
          />
        )}
      </ToolEditorModal>

      <p className="flex items-center gap-1.5 text-[10px] text-muted">
        <Sparkles className="h-3 w-3 text-lime-deep" />
        Everything is decoded and exported locally in this tab.
      </p>
    </div>
  );
}
