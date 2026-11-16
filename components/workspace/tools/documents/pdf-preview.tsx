"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type PreviewSource = {
  file?: File;
  blob?: Blob;
  label: string;
};

export function PdfPreview({
  sources,
  className,
}: {
  sources: PreviewSource[];
  className?: string;
}) {
  const [active, setActive] = useState(0);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [width, setWidth] = useState(640);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const current = sources[Math.min(active, Math.max(sources.length - 1, 0))];
  const currentSource = current?.file ?? current?.blob ?? null;

  useEffect(() => {
    setActive((value) => Math.min(value, Math.max(sources.length - 1, 0)));
  }, [sources.length]);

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
    if (!currentSource) {
      setDoc(null);
      setPageCount(0);
      return;
    }
    let cancelled = false;
    let loaded: PDFDocumentProxy | null = null;
    setLoading(true);
    setError("");
    setDoc(null);
    setPageCount(0);
    setPageNumber(1);

    const run = async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const next = await pdfjs.getDocument({
          data: new Uint8Array(await currentSource.arrayBuffer()),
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
  }, [currentSource]);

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
        const fit = Math.min(2.5, Math.max(0.15, (width - 48) / base.width));
        const viewport = page.getViewport({ scale: fit * zoom });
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
  }, [doc, pageNumber, zoom, width]);

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      {sources.length > 1 && (
        <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-line px-3 py-2">
          {sources.map((source, index) => (
            <button
              key={`${source.label}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              className={cn(
                "max-w-[180px] truncate rounded-md px-2.5 py-1 text-[10px] font-medium",
                index === active
                  ? "bg-ink text-paper"
                  : "bg-card text-muted hover:text-ink",
              )}
              title={source.label}
            >
              {index + 1}. {source.label}
            </button>
          ))}
        </div>
      )}

      <div
        ref={hostRef}
        className="hide-scrollbar relative flex min-h-0 flex-1 items-start justify-center overflow-auto bg-paper-2/60 p-4 sm:p-6"
      >
        {error ? (
          <div className="flex h-full items-center justify-center px-6 text-center">
            <p className="max-w-sm text-xs leading-relaxed text-muted">
              {error}
            </p>
          </div>
        ) : (
          <div className="relative shadow-[0_20px_60px_-30px_rgba(20,21,15,0.45)]">
            <canvas
              ref={canvasRef}
              className={cn(
                "block rounded-sm bg-white",
                loading && "opacity-60",
              )}
            />
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-muted" />
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-2 border-t border-line bg-card px-3 py-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((value) => Math.max(0.5, value - 0.25))}
            disabled={zoom <= 0.5}
            className="rounded-md border border-line p-1.5 text-muted transition hover:border-ink/30 hover:text-ink disabled:opacity-40"
            aria-label="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="w-10 text-center font-mono text-[10px] text-muted">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((value) => Math.min(3, value + 0.25))}
            disabled={zoom >= 3}
            className="rounded-md border border-line p-1.5 text-muted transition hover:border-ink/30 hover:text-ink disabled:opacity-40"
            aria-label="Zoom in"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPageNumber((value) => Math.max(1, value - 1))}
            disabled={pageNumber <= 1}
            className="rounded-md border border-line p-1.5 text-muted transition hover:border-ink/30 hover:text-ink disabled:opacity-40"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[74px] text-center font-mono text-[10px] text-muted">
            {pageCount ? `${pageNumber} / ${pageCount}` : "— / —"}
          </span>
          <button
            type="button"
            onClick={() =>
              setPageNumber((value) => Math.min(pageCount, value + 1))
            }
            disabled={!pageCount || pageNumber >= pageCount}
            className="rounded-md border border-line p-1.5 text-muted transition hover:border-ink/30 hover:text-ink disabled:opacity-40"
            aria-label="Next page"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
