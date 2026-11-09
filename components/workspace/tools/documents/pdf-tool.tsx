"use client";

import { useState } from "react";
import { Download, FileText, ExternalLink, Loader2 } from "lucide-react";
import type { Tool } from "@/lib/registry";
import { pdfFields, processPdf, type PdfOutput } from "@/lib/pdf-ops";
import { defaultValues } from "@/lib/forms";
import { FileDrop, FieldInput, OutputPanel, RunButton, StatusLine } from "../../shared/ui";
import { downloadBlob, formatBytes } from "@/lib/utils";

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

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="space-y-4">
        {isTextInput ? (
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
        ) : (
          <FileDrop
            files={files}
            onFiles={(next) => {
              setFiles(next);
              setResult(null);
            }}
            accept={
              isImages
                ? "image/png,image/jpeg,image/webp"
                : tool.op === "sign"
                  ? "application/pdf,image/png,image/jpeg"
                  : "application/pdf"
            }
            multiple={multiple}
            label={
              tool.op === "merge"
                ? "Drop PDFs to merge"
                : tool.op === "images-to-pdf"
                  ? "Drop images to combine"
                  : tool.op === "sign"
                    ? "Drop PDF, then signature image"
                    : "Drop a PDF here"
            }
            hint={isImages ? "JPG, PNG, WebP" : "PDF files only"}
          />
        )}

        {tool.op === "sign" && (
          <p className="rounded-lg border border-line bg-paper/60 px-3 py-2 text-[11px] leading-relaxed text-muted">
            Add the PDF first, then the signature image (transparent PNG works
            best).
          </p>
        )}

        {fields.length > 0 && (
          <div className="rounded-xl border border-line bg-paper/50 p-3">
            <div className="grid gap-3 sm:grid-cols-2">
              {fields.map((field) => (
                <FieldInput
                  key={field.key}
                  field={field}
                  value={values[field.key]}
                  onChange={(value) =>
                    setValues((current) => ({ ...current, [field.key]: value }))
                  }
                />
              ))}
            </div>
          </div>
        )}

        <RunButton
          onClick={() => void run()}
          loading={loading}
          disabled={!isTextInput && !files.length}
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
        <p className="text-[11px] leading-relaxed text-muted">
          pdf-lib reads and writes the document in your browser. Large documents
          may take a moment; encrypted PDFs may not open.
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
          <div className="overflow-hidden rounded-xl border border-ink/10 bg-card">
            <div className="flex items-center justify-between border-b border-line bg-paper/60 px-4 py-3">
              <span className="mono-label text-muted">Output file</span>
              {result.meta && (
                <span className="rounded-full bg-lime/60 px-2 py-0.5 font-mono text-[9px]">
                  {result.meta}
                </span>
              )}
            </div>
            <div className="flex flex-col items-center justify-center px-6 py-12">
              <div className="relative flex h-24 w-20 items-center justify-center rounded-lg border border-ink/15 bg-paper shadow-sm">
                <span className="absolute -top-2 rounded-full bg-coral px-2 py-0.5 font-mono text-[8px] font-bold text-white">
                  {result.blob.type.includes("zip") ? "ZIP" : "PDF"}
                </span>
                <FileText className="h-7 w-7 text-muted" />
              </div>
              <p className="mt-4 max-w-full truncate text-sm font-medium">
                {result.filename ?? "document.pdf"}
              </p>
              <p className="mt-1 font-mono text-[10px] text-muted">
                {formatBytes(result.blob.size)} · created on this device
              </p>
              <div className="mt-5 flex gap-2">
                <button
                  onClick={() =>
                    result.blob &&
                    downloadBlob(result.blob, result.filename ?? "document.pdf")
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-xs font-medium text-paper hover:bg-ink-soft"
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </button>
                {!result.blob.type.includes("zip") && (
                  <button
                    onClick={openPreview}
                    className="inline-flex items-center gap-2 rounded-lg border border-ink/15 px-4 py-2.5 text-xs font-medium hover:border-ink/30"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Preview
                  </button>
                )}
              </div>
            </div>
          </div>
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
        {loading && (
          <div className="flex min-h-[320px] items-center justify-center rounded-xl border border-line bg-card">
            <div className="text-center">
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted" />
              <p className="mt-3 text-xs text-muted">Working locally…</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
