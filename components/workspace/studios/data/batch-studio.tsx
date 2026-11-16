"use client";

import { useRef, useState } from "react";
import {
  Archive,
  Check,
  Download,
  FileImage,
  Image as ImageIcon,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { StudioPanel, StudioShell } from "@/components/studio/studio-shell";
import { processImage } from "@/lib/ops/image-ops";
import { downloadBlob, formatBytes } from "@/lib/utils";
import type { StudioExportSelection } from "@/lib/ops/export-options";

type BatchFile = {
  id: string;
  file: File;
  previewUrl: string;
  status: "queued" | "working" | "done" | "error";
  output?: { blob: Blob; filename: string };
  error?: string;
};

type BatchConfig = {
  format: "png" | "jpeg" | "webp";
  quality: number;
  maxWidth: number;
  suffix: string;
};

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function baseName(name: string) {
  return name.replace(/\.[^.]+$/, "");
}

export function BatchStudio({
  variant = "page",
}: {
  variant?: "embedded" | "page";
}) {
  const [files, setFiles] = useState<BatchFile[]>([]);
  const [config, setConfig] = useState<BatchConfig>({
    format: "webp",
    quality: 0.82,
    maxWidth: 0,
    suffix: "-min",
  });
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const doneCount = files.filter((item) => item.status === "done").length;
  const totalSize = files.reduce((sum, item) => sum + item.file.size, 0);

  function addFiles(next: FileList | File[]) {
    const images = Array.from(next).filter((file) =>
      file.type.startsWith("image/"),
    );
    if (!images.length) {
      setError("Choose image files for this batch.");
      return;
    }
    setFiles((current) => [
      ...current,
      ...images.map((file) => ({
        id: makeId(),
        file,
        previewUrl: URL.createObjectURL(file),
        status: "queued" as const,
      })),
    ]);
    setError("");
    setNotice(`${images.length} image${images.length === 1 ? "" : "s"} added.`);
  }

  function removeFile(id: string) {
    setFiles((current) => {
      const target = current.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return current.filter((item) => item.id !== id);
    });
  }

  async function run() {
    if (!files.length) {
      setError("Add at least one image first.");
      return;
    }
    setRunning(true);
    setError("");
    setNotice("");
    setProgress(0);
    const next = [...files];
    for (let index = 0; index < next.length; index++) {
      const item = next[index];
      if (item.status === "done" && item.output) {
        setProgress(Math.round(((index + 1) / next.length) * 100));
        continue;
      }
      setFiles((current) =>
        current.map((entry) =>
          entry.id === item.id ? { ...entry, status: "working" } : entry,
        ),
      );
      try {
        const output = await processImage("compress", [item.file], {
          format: config.format,
          quality: config.quality,
          maxWidth: config.maxWidth,
          watermark: "",
        });
        if (!output.blob) throw new Error("No output produced.");
        const extension = config.format === "jpeg" ? "jpg" : config.format;
        const filename = `${baseName(item.file.name)}${config.suffix}.${extension}`;
        setFiles((current) =>
          current.map((entry) =>
            entry.id === item.id
              ? {
                  ...entry,
                  status: "done",
                  output: { blob: output.blob as Blob, filename },
                }
              : entry,
          ),
        );
      } catch (err) {
        setFiles((current) =>
          current.map((entry) =>
            entry.id === item.id
              ? { ...entry, status: "error", error: (err as Error).message }
              : entry,
          ),
        );
      }
      setProgress(Math.round(((index + 1) / next.length) * 100));
    }
    setRunning(false);
    setNotice("Batch finished.");
  }

  async function downloadZip() {
    const outputs = files.filter((item) => item.output);
    if (!outputs.length) {
      setError("Run the batch before downloading.");
      return;
    }
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      outputs.forEach((item) => {
        if (item.output) zip.file(item.output.filename, item.output.blob);
      });
      const blob = await zip.generateAsync({ type: "blob" });
      downloadBlob(blob, "batch-images.zip");
      setNotice(`ZIP created with ${outputs.length} files.`);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function exportWithOptions(selection: StudioExportSelection) {
    if (selection.format === "zip") {
      await downloadZip();
      return;
    }
    downloadAll();
    setNotice("Files downloaded.");
  }

  function downloadAll() {
    files.forEach((item) => {
      if (item.output) downloadBlob(item.output.blob, item.output.filename);
    });
  }

  const inspector = (
    <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      <StudioPanel eyebrow="Settings" title="One operation, every file">
        <label className="block text-[10px] font-medium text-ink/70">
          Output format
          <select
            value={config.format}
            onChange={(event) =>
              setConfig((current) => ({
                ...current,
                format: event.target.value as BatchConfig["format"],
              }))
            }
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
          >
            <option value="webp">WebP</option>
            <option value="jpeg">JPEG</option>
            <option value="png">PNG</option>
          </select>
        </label>
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          Quality · {Math.round(config.quality * 100)}%
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.01}
            value={config.quality}
            onChange={(event) =>
              setConfig((current) => ({
                ...current,
                quality: Number(event.target.value),
              }))
            }
            className="mt-1 w-full"
          />
        </label>
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          Max width · 0 keeps original
          <input
            type="number"
            min={0}
            value={config.maxWidth}
            onChange={(event) =>
              setConfig((current) => ({
                ...current,
                maxWidth: Math.max(0, Number(event.target.value) || 0),
              }))
            }
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
          />
        </label>
        <label className="mt-2 block text-[10px] font-medium text-ink/70">
          Filename suffix
          <input
            value={config.suffix}
            onChange={(event) =>
              setConfig((current) => ({
                ...current,
                suffix: event.target.value,
              }))
            }
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 font-mono text-[11px] outline-none"
          />
        </label>
      </StudioPanel>

      <StudioPanel eyebrow="Run" title="Batch">
        <div className="flex items-center justify-between text-[10px] text-muted">
          <span>{files.length} files</span>
          <span>{doneCount} done</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
          <div
            className="h-full rounded-full bg-brand transition"
            style={{ width: `${progress}%` }}
          />
        </div>
        <button
          type="button"
          onClick={() => void run()}
          disabled={running || !files.length}
          className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-ink text-[10px] font-medium text-paper hover:bg-ink-soft disabled:opacity-40"
        >
          {running ? (
            <Loader2 className="h-3 w-3 animate-spin text-lime" />
          ) : (
            <ImageIcon className="h-3 w-3 text-lime" />
          )}
          {running ? `Processing ${progress}%` : "Process all images"}
        </button>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={downloadAll}
            disabled={!doneCount}
            className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink disabled:opacity-40"
          >
            <Download className="h-3 w-3" /> Files
          </button>
          <button
            type="button"
            onClick={() => void downloadZip()}
            disabled={!doneCount}
            className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink disabled:opacity-40"
          >
            <Archive className="h-3 w-3" /> ZIP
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

      <StudioPanel eyebrow="Session" title="Summary">
        <div className="space-y-1 font-mono text-[9px] text-muted">
          <p>Input · {formatBytes(totalSize)}</p>
          <p>
            Output ·{" "}
            {formatBytes(
              files.reduce(
                (sum, item) => sum + (item.output?.blob.size ?? 0),
                0,
              ),
            )}
          </p>
          <p>Local · nothing uploaded</p>
        </div>
      </StudioPanel>
    </div>
  );

  const stage = (
    <div
      className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        addFiles(event.dataTransfer.files);
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
        <span className="font-mono text-[10px] text-muted">
          {files.length} images · {formatBytes(totalSize)}
        </span>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-[10px] text-muted hover:text-ink"
        >
          <Plus className="h-3 w-3" /> Add images
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-3">
        {files.length ? (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {files.map((item) => (
              <div
                key={item.id}
                className="group overflow-hidden rounded-xl border border-line bg-card"
              >
                <div className="relative flex h-36 items-center justify-center bg-paper-2/40 p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="max-h-full max-w-full object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => removeFile(item.id)}
                    className="absolute right-1.5 top-1.5 rounded-full bg-ink/80 p-1 text-white opacity-0 transition group-hover:opacity-100"
                    aria-label={`Remove ${item.file.name}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
                <div className="border-t border-line p-2">
                  <p className="truncate text-[10px] font-medium">
                    {item.file.name}
                  </p>
                  <div className="mt-1 flex items-center justify-between font-mono text-[8px] text-muted">
                    <span>{formatBytes(item.file.size)}</span>
                    <span
                      className={
                        item.status === "done"
                          ? "text-lime-deep"
                          : item.status === "error"
                            ? "text-coral"
                            : ""
                      }
                    >
                      {item.status === "done"
                        ? `${formatBytes(item.output?.blob.size ?? 0)}`
                        : item.status === "working"
                          ? "working…"
                          : item.status === "error"
                            ? item.error
                            : "queued"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-ink/15 bg-paper/40 p-6 text-center">
            <FileImage className="h-10 w-10 text-muted/40" />
            <p className="mt-3 text-[12px] text-muted">
              Drop many images here, or choose files.
            </p>
            <p className="mt-1 text-[10px] text-muted/70">
              Convert, compress and resize in one pass, then download a ZIP.
            </p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[10px] text-paper"
            >
              <Upload className="h-3 w-3 text-lime" /> Choose images
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const rail = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-dashed border-ink/20 px-3 py-2.5">
        <span className="mono-label text-[9px] text-muted/60">Batch</span>
      </div>
      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-2.5">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full items-center gap-1.5 rounded-lg border border-line bg-card px-2 py-2 text-left text-[10px] text-muted hover:text-ink"
        >
          <Upload className="h-3 w-3" /> Add images
        </button>
        {files.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-1.5 rounded-lg border border-line bg-card px-2 py-1.5"
          >
            {item.status === "done" ? (
              <Check className="h-3 w-3 shrink-0 text-lime-deep" />
            ) : item.status === "working" ? (
              <Loader2 className="h-3 w-3 shrink-0 animate-spin text-brand" />
            ) : (
              <FileImage className="h-3 w-3 shrink-0 text-muted" />
            )}
            <span className="min-w-0 flex-1 truncate text-[9px]">
              {item.file.name}
            </span>
            <button
              type="button"
              onClick={() => removeFile(item.id)}
              className="text-muted/50 hover:text-coral"
              aria-label={`Remove ${item.file.name}`}
            >
              <Trash2 className="h-2.5 w-2.5" />
            </button>
          </div>
        ))}
        {!files.length && (
          <p className="px-1 text-[10px] leading-relaxed text-muted">
            Add images to start a local batch.
          </p>
        )}
      </div>
    </div>
  );

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        onChange={(event) => {
          if (event.target.files) addFiles(event.target.files);
          event.target.value = "";
        }}
      />
      <StudioShell
        label="Batch studio"
        hint="Run one image operation across many files — locally."
        variant={variant}
        asset={{
          name: `${files.length} image${files.length === 1 ? "" : "s"}`,
          detail: `${doneCount} done · ${formatBytes(totalSize)}`,
        }}
        exportConfig={{
          title: "Export batch",
          description: "Download the finished files individually or as a ZIP.",
          formats: [
            { id: "zip", label: "ZIP", detail: "One archive" },
            { id: "files", label: "Files", detail: "Separate downloads" },
          ],
          defaultFormat: "zip",
        }}
        onExport={exportWithOptions}
        onClear={() => {
          files.forEach((item) => URL.revokeObjectURL(item.previewUrl));
          setFiles([]);
          setProgress(0);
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
