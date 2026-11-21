"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Download,
  ExternalLink,
  FileText,
  Files,
  Loader2,
  X,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import { pdfFields, processPdf, type PdfOutput } from "@/lib/ops/pdf-ops";
import { defaultValues } from "@/lib/ops/forms";
import {
  FileDrop,
  FieldInput,
  OutputPanel,
  RunButton,
  StatusLine,
} from "../../shared/ui";
import { downloadBlob, formatBytes } from "@/lib/utils";
import { PdfPreview } from "./pdf-preview";

function isPdfFile(file: File) {
  return file.type === "application/pdf" || /\.pdf$/i.test(file.name);
}

function isImageFile(file: File) {
  return (
    file.type.startsWith("image/") || /\.(png|jpe?g|webp)$/i.test(file.name)
  );
}

function ImagePreview({ files }: { files: File[] }) {
  const [urls, setUrls] = useState<string[]>([]);

  useEffect(() => {
    const next = files.map((file) => URL.createObjectURL(file));
    setUrls(next);
    return () => next.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  return (
    <div className="hide-scrollbar grid min-h-0 flex-1 grid-cols-2 content-start gap-4 overflow-auto bg-paper-2/60 p-4 sm:grid-cols-3 sm:p-6">
      {files.map((file, index) => (
        <div
          key={`${file.name}-${index}`}
          className="overflow-hidden rounded-lg border border-line bg-card shadow-sm"
        >
          <div className="flex aspect-[3/4] items-center justify-center bg-paper">
            {urls[index] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={urls[index]}
                alt={file.name}
                className="h-full w-full object-contain"
              />
            ) : (
              <FileText className="h-6 w-6 text-muted" />
            )}
          </div>
          <div className="border-t border-line px-2 py-1.5">
            <p className="truncate text-[10px]">{file.name}</p>
            <p className="font-mono text-[9px] text-muted">
              {formatBytes(file.size)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

function ResultCard({
  result,
  onPreview,
}: {
  result: PdfOutput;
  onPreview: () => void;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-ink/10 bg-card">
      <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-2.5">
        <span className="mono-label text-muted">Output file</span>
        {result.meta && (
          <span className="rounded-full bg-lime/60 px-2 py-0.5 font-mono text-[9px]">
            {result.meta}
          </span>
        )}
      </div>
      <div className="flex flex-col items-center justify-center px-4 py-6">
        <div className="tool-dialog relative flex h-20 w-16 items-center justify-center rounded-lg border border-ink/15 bg-paper shadow-sm">
          <span className="absolute -top-2 rounded-full bg-coral px-2 py-0.5 font-mono text-[8px] font-bold text-white">
            {result.blob?.type.includes("zip") ? "ZIP" : "PDF"}
          </span>
          <FileText className="h-6 w-6 text-muted" />
        </div>
        <p className="mt-3 max-w-full truncate text-xs font-medium">
          {result.filename ?? "document.pdf"}
        </p>
        <p className="mt-1 font-mono text-[10px] text-muted">
          {result.blob ? `${formatBytes(result.blob.size)} · ` : ""}created on
          this device
        </p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() =>
              result.blob &&
              downloadBlob(result.blob, result.filename ?? "document.pdf")
            }
            className="inline-flex items-center gap-2 rounded-lg bg-ink px-3 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft"
          >
            <Download className="h-3.5 w-3.5" /> Download
          </button>
          {result.blob && !result.blob.type.includes("zip") && (
            <button
              type="button"
              onClick={onPreview}
              className="inline-flex items-center gap-2 rounded-lg border border-ink/15 px-3 py-2 text-[11px] font-medium hover:border-ink/30"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Preview
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function PdfTool({ tool }: { tool: Tool }) {
  const fields = pdfFields[tool.op] ?? [];
  const isTextInput = tool.op === "text-to-pdf" || tool.op === "from-base64";
  const isImages = tool.op === "images-to-pdf";
  const multiple =
    Boolean(tool.multiple) ||
    isImages ||
    tool.op === "sign" ||
    tool.op === "merge";
  const [files, setFiles] = useState<File[]>([]);
  const [textInput, setTextInput] = useState("");
  const [values, setValues] = useState<
    Record<string, string | number | boolean>
  >(() => defaultValues(fields));
  const [result, setResult] = useState<PdfOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const totalSize = files.reduce((sum, file) => sum + file.size, 0);

  async function run() {
    setError("");
    setLoading(true);
    try {
      const output = await processPdf(tool.op, files, values, textInput);
      setResult(output);
    } catch (err) {
      setResult(null);
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function openPreview() {
    if (!result?.blob) return;
    const url = URL.createObjectURL(result.blob);
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  function handleFiles(next: File[]) {
    const ordered =
      tool.op === "sign"
        ? [
            ...next.filter(isPdfFile),
            ...next.filter((file) => !isPdfFile(file) && isImageFile(file)),
          ]
        : next;
    if (tool.op === "sign" && ordered.length && !ordered.some(isPdfFile)) {
      setError("Choose a PDF first, then add the signature image.");
      return;
    }
    setFiles(ordered);
    setResult(null);
    setError("");
    if (ordered.length) setEditorOpen(true);
  }

  function updateSignature(next: File[]) {
    const pdfs = files.filter(isPdfFile);
    const images = next.filter(isImageFile);
    setFiles([...pdfs, ...images]);
    setResult(null);
  }

  useEffect(() => {
    if (!files.length) setEditorOpen(false);
  }, [files.length]);

  useEffect(() => {
    if (!editorOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setEditorOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [editorOpen]);

  const fileAccept = isImages
    ? "image/png,image/jpeg,image/webp"
    : tool.op === "sign"
      ? "application/pdf,image/png,image/jpeg"
      : "application/pdf";
  const fileLabel =
    tool.op === "merge"
      ? "Drop PDFs to merge"
      : tool.op === "images-to-pdf"
        ? "Drop images to combine"
        : tool.op === "sign"
          ? "Drop PDF, then signature image"
          : "Drop a PDF here";
  const fileHint = isImages ? "JPG, PNG, WebP" : "PDF files only";
  const modalFileAccept = tool.op === "sign" ? "application/pdf" : fileAccept;

  if (isTextInput) {
    return (
      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-ink/75">
              {tool.op === "from-base64" ? "Base64 PDF string" : "Text content"}
            </label>
            <textarea
              value={textInput}
              onChange={(event) => setTextInput(event.target.value)}
              rows={12}
              placeholder={
                tool.op === "from-base64"
                  ? "data:application/pdf;base64,JVBERi0xLjQ…"
                  : "Paste the text you want to turn into a PDF…"
              }
              className="w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 font-mono text-[11px] leading-relaxed outline-none focus:border-ink/40"
            />
          </div>

          {fields.length > 0 && (
            <div className="rounded-xl border border-line bg-paper/50 p-3">
              <div className="grid gap-3 sm:grid-cols-2">
                {fields.map((field) => (
                  <FieldInput
                    key={field.key}
                    field={field}
                    value={values[field.key]}
                    onChange={(value) =>
                      setValues((current) => ({
                        ...current,
                        [field.key]: value,
                      }))
                    }
                  />
                ))}
              </div>
            </div>
          )}

          <RunButton onClick={() => void run()} loading={loading}>
            Process PDF
          </RunButton>
          <StatusLine
            loading={loading}
            error={error}
            success={result ? "PDF processed locally." : undefined}
          />
          <p className="text-[11px] leading-relaxed text-muted">
            pdf-lib reads and writes the document in your browser. Large
            documents may take a moment; encrypted PDFs may not open.
          </p>
        </div>

        <div className="space-y-3">
          {result?.text && (
            <OutputPanel
              text={result.text}
              filename={`${tool.slug}.txt`}
              label="Result"
              meta={result.meta}
              rows={18}
            />
          )}
          {result?.blob && (
            <ResultCard result={result} onPreview={openPreview} />
          )}
          {!result && !loading && (
            <div className="flex min-h-[320px] items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper/40 p-6">
              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-ink/10 bg-card">
                  <FileText className="h-5 w-5 text-muted" />
                </div>
                <p className="mt-3 text-xs text-muted">
                  Your PDF result will appear here.
                </p>
                <p className="mt-1 text-[10px] text-muted/70">
                  No page is uploaded to create it.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto max-w-2xl space-y-4">
        <FileDrop
          files={files}
          onFiles={handleFiles}
          accept={fileAccept}
          multiple={multiple}
          label={fileLabel}
          hint={fileHint}
        />

        {files.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-card px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium">
                {files.length} {files.length === 1 ? "file" : "files"} ready
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-muted">
                {formatBytes(totalSize)} · stays on this device
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditorOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft"
            >
              <Files className="h-3.5 w-3.5" /> Open editor
            </button>
          </div>
        )}

        {error && (
          <p className="rounded-lg border border-coral/30 bg-coral/10 px-3 py-2 text-[11px] text-coral">
            {error}
          </p>
        )}

        <p className="text-[11px] leading-relaxed text-muted">
          pdf-lib reads and writes the document in your browser. Large documents
          may take a moment; encrypted PDFs may not open.
        </p>
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          editorOpen && files.length > 0 ? (
            <div className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6">
              <button
                type="button"
                aria-label="Close editor"
                onClick={() => setEditorOpen(false)}
                className="absolute inset-0 bg-ink/45 backdrop-blur-[3px]"
              />

              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="pdf-editor-title"
                className="tool-dialog relative flex h-[calc(100dvh-1.5rem)] w-full min-w-0 flex-col rounded-2xl overflow-hidden border border-ink/15 bg-paper shadow-[0_40px_120px_-30px_rgba(20,21,15,0.6)] sm:h-[min(88vh,940px)] sm:w-[min(92vw,1440px)] sm:rounded-2xl"
              >
                <header className="flex shrink-0 items-center justify-between gap-3 border-b border-ink/15 bg-card/80 px-3 py-2.5 sm:px-5">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink text-lime">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <h2
                        id="pdf-editor-title"
                        className="truncate text-[13px] font-medium"
                      >
                        {tool.name}
                      </h2>
                      <p className="truncate font-mono text-[10px] text-muted">
                        {files.map((file) => file.name).join(" · ")}
                      </p>
                    </div>
                  </div>
                  <button
                    ref={closeRef}
                    type="button"
                    onClick={() => setEditorOpen(false)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg p-2 text-muted transition hover:bg-paper-2 hover:text-ink"
                    aria-label="Close editor"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </header>

                <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_380px] lg:overflow-hidden">
                  <div className="flex min-h-[45vh] flex-col border-b border-line lg:min-h-0 lg:border-b-0 lg:border-r">
                    {isImages ? (
                      <ImagePreview files={files} />
                    ) : (
                      <PdfPreview
                        sources={(tool.op === "sign"
                          ? files.filter(isPdfFile)
                          : files
                        ).map((file) => ({
                          file,
                          label: file.name,
                        }))}
                      />
                    )}
                  </div>

                  <aside className="hide-scrollbar min-h-0 space-y-4 overflow-y-auto p-4">
                    <div className="space-y-2">
                      <p className="mono-label text-muted">
                        {tool.op === "sign"
                          ? "PDF and signature"
                          : "Input files"}
                      </p>
                      <FileDrop
                        files={files}
                        onFiles={handleFiles}
                        accept={modalFileAccept}
                        multiple={multiple}
                        label={fileLabel}
                        hint={fileHint}
                        compact
                        hideDropZone={!multiple}
                      />
                      {tool.op === "sign" && (
                        <div className="space-y-1.5 rounded-lg border border-line bg-paper/60 p-2.5">
                          <p className="text-[10px] text-muted">
                            Add the signature image after the PDF. A transparent
                            PNG works best.
                          </p>
                          <FileDrop
                            files={files.filter(isImageFile)}
                            onFiles={updateSignature}
                            accept="image/png,image/jpeg"
                            label="Add signature image"
                            compact
                          />
                        </div>
                      )}
                    </div>

                    {fields.length > 0 && (
                      <div className="rounded-xl border border-line bg-paper/50 p-3">
                        <div className="grid gap-3">
                          {fields.map((field) => (
                            <FieldInput
                              key={field.key}
                              field={field}
                              value={values[field.key]}
                              onChange={(value) =>
                                setValues((current) => ({
                                  ...current,
                                  [field.key]: value,
                                }))
                              }
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    <RunButton
                      onClick={() => void run()}
                      loading={loading}
                      disabled={!files.length}
                    >
                      {tool.op === "merge"
                        ? "Merge PDFs"
                        : tool.op === "page-count"
                          ? "Inspect PDF"
                          : tool.op === "to-text"
                            ? "Extract text"
                            : tool.op === "to-images"
                              ? "Render pages"
                              : "Process PDF"}
                    </RunButton>

                    <StatusLine
                      loading={loading}
                      error={error}
                      success={result ? "PDF processed locally." : undefined}
                    />

                    {loading && (
                      <div className="flex min-h-[120px] items-center justify-center rounded-xl border border-line bg-card">
                        <div className="text-center">
                          <Loader2 className="mx-auto h-5 w-5 animate-spin text-muted" />
                          <p className="mt-2 text-[11px] text-muted">
                            Working locally…
                          </p>
                        </div>
                      </div>
                    )}

                    {result?.text && (
                      <OutputPanel
                        text={result.text}
                        filename={`${tool.slug}.txt`}
                        label="Result"
                        meta={result.meta}
                        rows={12}
                      />
                    )}

                    {result?.blob && (
                      <ResultCard result={result} onPreview={openPreview} />
                    )}

                    <p className="text-[10px] leading-relaxed text-muted">
                      Processed on this device. Nothing is uploaded.
                    </p>
                  </aside>
                </div>
              </div>
            </div>
          ) : null,
          document.body,
        )}
    </>
  );
}
