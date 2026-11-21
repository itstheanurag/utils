"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { PDFDocumentProxy } from "pdfjs-dist";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  MousePointer2,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { FileDrop, RunButton, StatusLine } from "../../shared/ui";
import {
  redactPdf,
  type RedactionMap,
  type RedactionRect,
} from "@/lib/ops/pdf-redact";
import { downloadBlob, formatBytes } from "@/lib/utils";

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function normaliseRect(
  start: { x: number; y: number },
  end: { x: number; y: number },
): RedactionRect {
  return {
    x: Math.min(start.x, end.x),
    y: Math.min(start.y, end.y),
    width: Math.abs(end.x - start.x),
    height: Math.abs(end.y - start.y),
  };
}

export function PdfRedactor() {
  const [file, setFile] = useState<File | null>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [rects, setRects] = useState<RedactionMap>({});
  const [draft, setDraft] = useState<RedactionRect | null>(null);
  const [width, setWidth] = useState(720);
  const [loading, setLoading] = useState(false);
  const [working, setWorking] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [result, setResult] = useState<{
    blob: Blob;
    filename: string;
  } | null>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const totalBoxes = Object.values(rects).reduce(
    (sum, pageRects) => sum + pageRects.length,
    0,
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const observer = new ResizeObserver(([entry]) => {
      const next = entry?.contentRect.width;
      if (next) setWidth(next);
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!file) {
      setDoc(null);
      setPageCount(0);
      setPageNumber(1);
      setRects({});
      setResult(null);
      return;
    }
    let cancelled = false;
    let loaded: PDFDocumentProxy | null = null;
    setLoading(true);
    setError("");
    setResult(null);
    setPageNumber(1);
    setRects({});

    const run = async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const next = await pdfjs.getDocument({
          data: new Uint8Array(await file.arrayBuffer()),
        }).promise;
        if (cancelled) {
          void next.cleanup();
          return;
        }
        loaded = next;
        setDoc(next);
        setPageCount(next.numPages);
      } catch (err) {
        if (!cancelled) setError((err as Error).message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void run();

    return () => {
      cancelled = true;
      if (loaded) void loaded.cleanup();
    };
  }, [file]);

  useEffect(() => {
    if (!doc || !canvasRef.current) return;
    let cancelled = false;
    const task = { cancel: () => {} };

    const run = async () => {
      try {
        setLoading(true);
        const page = await doc.getPage(pageNumber);
        if (cancelled) return;
        const base = page.getViewport({ scale: 1 });
        const fit = Math.min(2.5, Math.max(0.2, (width - 48) / base.width));
        const viewport = page.getViewport({ scale: fit });
        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        canvas.style.width = `${Math.ceil(viewport.width)}px`;
        canvas.style.height = `${Math.ceil(viewport.height)}px`;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas unavailable.");
        const render = page.render({
          canvas,
          canvasContext: context,
          viewport,
        });
        task.cancel = () => render.cancel();
        await render.promise;
      } catch (err) {
        if (
          !cancelled &&
          (err as Error).name !== "RenderingCancelledException"
        ) {
          setError((err as Error).message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void run();

    return () => {
      cancelled = true;
      task.cancel();
    };
  }, [doc, pageNumber, width]);

  useEffect(() => {
    if (!file) setEditorOpen(false);
  }, [file]);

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

  function handleFile(files: File[]) {
    const next = files[0] ?? null;
    setFile(next);
    if (next) setEditorOpen(true);
  }

  function pointFromEvent(event: React.PointerEvent<HTMLDivElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: clamp((event.clientX - rect.left) / rect.width),
      y: clamp((event.clientY - rect.top) / rect.height),
    };
  }

  function startDrawing(event: React.PointerEvent<HTMLDivElement>) {
    if (!doc || working || loading) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = pointFromEvent(event);
    dragStart.current = point;
    setDraft({ x: point.x, y: point.y, width: 0, height: 0 });
  }

  function drawBox(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragStart.current) return;
    setDraft(normaliseRect(dragStart.current, pointFromEvent(event)));
  }

  function finishDrawing(event?: React.PointerEvent<HTMLDivElement>) {
    if (!dragStart.current) {
      setDraft(null);
      return;
    }
    const box = event
      ? normaliseRect(dragStart.current, pointFromEvent(event))
      : draft;
    dragStart.current = null;
    setDraft(null);
    if (!box || box.width < 0.005 || box.height < 0.005) return;
    setRects((current) => ({
      ...current,
      [pageNumber]: [...(current[pageNumber] ?? []), box],
    }));
    setResult(null);
  }

  function undoLast() {
    setRects((current) => ({
      ...current,
      [pageNumber]: (current[pageNumber] ?? []).slice(0, -1),
    }));
    setResult(null);
  }

  function clearPage() {
    setRects((current) => ({ ...current, [pageNumber]: [] }));
    setResult(null);
  }

  function clearAll() {
    setRects({});
    setResult(null);
  }

  async function applyRedactions() {
    if (!file) return;
    if (!totalBoxes) {
      setError("Draw at least one redaction box first.");
      return;
    }
    setWorking(true);
    setError("");
    setResult(null);
    setProgress("Preparing pages…");
    try {
      const output = await redactPdf(file, rects, (page, total) => {
        setProgress(`Redacting page ${page} of ${total}…`);
      });
      setResult(output);
      setProgress("");
    } catch (err) {
      setError((err as Error).message);
      setProgress("");
    } finally {
      setWorking(false);
    }
  }

  function openPreview() {
    if (!result) return;
    const url = URL.createObjectURL(result.blob);
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  const currentRects = rects[pageNumber] ?? [];

  return (
    <>
      <div className="mx-auto max-w-2xl space-y-4">
        <FileDrop
          files={file ? [file] : []}
          onFiles={handleFile}
          accept="application/pdf"
          label="Drop a PDF to redact"
          hint="PDF files only · nothing is uploaded"
        />

        {file && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-card px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium">{file.name}</p>
              <p className="mt-0.5 font-mono text-[10px] text-muted">
                {formatBytes(file.size)} · {totalBoxes} box
                {totalBoxes === 1 ? "" : "es"} marked
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditorOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft"
            >
              <MousePointer2 className="h-3.5 w-3.5" /> Open editor
            </button>
          </div>
        )}

        <div className="rounded-xl border border-line bg-paper/50 p-4 text-[11px] leading-relaxed text-muted">
          <p className="font-medium text-ink">How redaction works</p>
          <p className="mt-1">
            Draw black boxes over anything sensitive. The document is then
            flattened into new pages, so hidden text underneath cannot be
            selected, copied or searched.
          </p>
        </div>
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          editorOpen && file ? (
            <div className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6">
              <button
                type="button"
                aria-label="Close redactor"
                onClick={() => setEditorOpen(false)}
                className="absolute inset-0 bg-ink/45 backdrop-blur-[3px]"
              />

              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="pdf-redactor-title"
                className="tool-dialog relative flex h-[calc(100dvh-1.5rem)] w-full min-w-0 flex-col rounded-2xl overflow-hidden border border-ink/15 bg-paper shadow-[0_40px_120px_-30px_rgba(20,21,15,0.6)] sm:h-[min(88vh,940px)] sm:w-[min(92vw,1440px)] sm:rounded-2xl"
              >
                <header className="flex shrink-0 items-center justify-between gap-3 border-b border-ink/15 bg-card/80 px-3 py-2.5 sm:px-5">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink text-lime">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <h2
                        id="pdf-redactor-title"
                        className="truncate text-[13px] font-medium"
                      >
                        Redact PDF
                      </h2>
                      <p className="truncate font-mono text-[10px] text-muted">
                        {file.name}
                      </p>
                    </div>
                  </div>
                  <button
                    ref={closeRef}
                    type="button"
                    onClick={() => setEditorOpen(false)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg p-2 text-muted transition hover:bg-paper-2 hover:text-ink"
                    aria-label="Close redactor"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </header>

                <div className="hide-scrollbar min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
                  <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-card px-3 py-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <FileText className="h-3.5 w-3.5 shrink-0 text-muted" />
                          <span className="truncate text-[11px] font-medium">
                            {file.name}
                          </span>
                          <span className="shrink-0 font-mono text-[9px] text-muted">
                            {formatBytes(file.size)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setPageNumber((value) => Math.max(1, value - 1))
                            }
                            disabled={pageNumber <= 1}
                            className="rounded-md border border-line p-1 text-muted transition hover:text-ink disabled:opacity-30"
                            aria-label="Previous page"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[60px] text-center font-mono text-[10px] text-muted">
                            {pageNumber} / {pageCount || "…"}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setPageNumber((value) =>
                                Math.min(pageCount, value + 1),
                              )
                            }
                            disabled={!pageCount || pageNumber >= pageCount}
                            className="rounded-md border border-line p-1 text-muted transition hover:text-ink disabled:opacity-30"
                            aria-label="Next page"
                          >
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div
                        ref={hostRef}
                        className="hide-scrollbar relative min-h-[420px] overflow-auto rounded-xl border border-ink/10 bg-paper-2/50 p-4"
                      >
                        <div className="relative mx-auto w-fit select-none">
                          <canvas
                            ref={canvasRef}
                            className="block max-w-none bg-white shadow-[0_16px_40px_-24px_rgba(28,24,19,0.45)]"
                          />
                          <div
                            className="absolute inset-0 cursor-crosshair touch-none"
                            onPointerDown={startDrawing}
                            onPointerMove={drawBox}
                            onPointerUp={finishDrawing}
                            onPointerCancel={() => finishDrawing()}
                          >
                            {currentRects.map((rect, index) => (
                              <div
                                key={`${index}-${rect.x}-${rect.y}`}
                                className="pointer-events-none absolute bg-black"
                                style={{
                                  left: `${rect.x * 100}%`,
                                  top: `${rect.y * 100}%`,
                                  width: `${rect.width * 100}%`,
                                  height: `${rect.height * 100}%`,
                                }}
                              />
                            ))}
                            {draft && (
                              <div
                                className="pointer-events-none absolute border border-white/80 bg-black/80"
                                style={{
                                  left: `${draft.x * 100}%`,
                                  top: `${draft.y * 100}%`,
                                  width: `${draft.width * 100}%`,
                                  height: `${draft.height * 100}%`,
                                }}
                              />
                            )}
                          </div>
                          {loading && (
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-paper/40">
                              <Loader2 className="h-6 w-6 animate-spin text-muted" />
                            </div>
                          )}
                        </div>
                      </div>

                      <p className="flex items-center gap-2 text-[11px] text-muted">
                        <MousePointer2 className="h-3.5 w-3.5" />
                        Drag on the page to draw a redaction box.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <FileDrop
                        files={[file]}
                        onFiles={(files) => setFile(files[0] ?? null)}
                        accept="application/pdf"
                        label="PDF to redact"
                        compact
                        hideDropZone
                      />

                      <div className="rounded-xl border border-line bg-card p-3">
                        <div className="flex items-center justify-between">
                          <p className="mono-label text-muted">Redactions</p>
                          <span className="rounded-full bg-lime/60 px-2 py-0.5 font-mono text-[9px]">
                            {totalBoxes} total
                          </span>
                        </div>
                        <p className="mt-2 text-[11px] text-muted">
                          {currentRects.length} box
                          {currentRects.length === 1 ? "" : "es"} on this page.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={undoLast}
                            disabled={!currentRects.length}
                            className="inline-flex items-center gap-1 rounded-full border border-line bg-paper px-2.5 py-1 text-[10px] text-muted transition hover:text-ink disabled:opacity-40"
                          >
                            <Undo2 className="h-3 w-3" /> Undo
                          </button>
                          <button
                            type="button"
                            onClick={clearPage}
                            disabled={!currentRects.length}
                            className="inline-flex items-center gap-1 rounded-full border border-line bg-paper px-2.5 py-1 text-[10px] text-muted transition hover:text-ink disabled:opacity-40"
                          >
                            <Trash2 className="h-3 w-3" /> Clear page
                          </button>
                          <button
                            type="button"
                            onClick={clearAll}
                            disabled={!totalBoxes}
                            className="inline-flex items-center gap-1 rounded-full border border-line bg-paper px-2.5 py-1 text-[10px] text-muted transition hover:text-ink disabled:opacity-40"
                          >
                            Clear all
                          </button>
                        </div>
                      </div>

                      <RunButton
                        onClick={() => void applyRedactions()}
                        loading={working}
                        disabled={!totalBoxes || working || loading}
                      >
                        Apply redactions
                      </RunButton>

                      <StatusLine
                        loading={working}
                        error={error}
                        success={
                          result ? "Redacted PDF created locally." : undefined
                        }
                      />

                      {progress && (
                        <p className="font-mono text-[10px] text-muted">
                          {progress}
                        </p>
                      )}

                      {result && (
                        <div className="overflow-hidden rounded-xl border border-ink/10 bg-card">
                          <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-2.5">
                            <span className="mono-label text-muted">
                              Redacted copy
                            </span>
                            <span className="rounded-full bg-lime/60 px-2 py-0.5 font-mono text-[9px]">
                              {formatBytes(result.blob.size)}
                            </span>
                          </div>
                          <div className="flex flex-col items-center px-4 py-5">
                            <div className="flex h-16 w-14 items-center justify-center rounded-lg border border-ink/15 bg-paper">
                              <FileText className="h-5 w-5 text-muted" />
                            </div>
                            <p className="mt-3 max-w-full truncate text-xs font-medium">
                              {result.filename}
                            </p>
                            <div className="mt-4 flex gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  downloadBlob(result.blob, result.filename)
                                }
                                className="inline-flex items-center gap-2 rounded-lg bg-ink px-3 py-2 text-[11px] font-medium text-paper hover:bg-ink-soft"
                              >
                                <Download className="h-3.5 w-3.5" /> Download
                              </button>
                              <button
                                type="button"
                                onClick={openPreview}
                                className="inline-flex items-center gap-2 rounded-lg border border-ink/15 px-3 py-2 text-[11px] font-medium hover:border-ink/30"
                              >
                                <ExternalLink className="h-3.5 w-3.5" /> Preview
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      <p className="rounded-xl border border-coral/30 bg-coral/10 px-3 py-2 text-[10px] leading-relaxed text-ink/75">
                        Redaction flattens every page into an image. Text
                        underneath the boxes is removed, but the PDF also loses
                        selectable text. Always check the downloaded copy before
                        sharing it.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null,
          document.body,
        )}
    </>
  );
}
