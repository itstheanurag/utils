"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Loader2, X } from "lucide-react";
import type {
  StudioExportConfig,
  StudioExportSelection,
} from "@/lib/ops/export-options";
import { cn } from "@/lib/utils";

export function StudioExportDialog({
  open,
  config,
  onClose,
  onExport,
}: {
  open: boolean;
  config: StudioExportConfig;
  onClose: () => void;
  onExport: (selection: StudioExportSelection) => Promise<void> | void;
}) {
  const [format, setFormat] = useState(
    config.defaultFormat ?? config.formats[0]?.id ?? "png",
  );
  const [size, setSize] = useState(
    config.defaultSize ?? config.sizes?.[0]?.id ?? "1",
  );
  const [quality, setQuality] = useState(
    config.defaultQuality ?? config.qualities?.[0]?.id ?? "0.92",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setFormat(config.defaultFormat ?? config.formats[0]?.id ?? "png");
    setSize(config.defaultSize ?? config.sizes?.[0]?.id ?? "1");
    setQuality(config.defaultQuality ?? config.qualities?.[0]?.id ?? "0.92");
    setError("");
    setBusy(false);
    // Reset only when the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const supportsQuality = useMemo(
    () =>
      Boolean(config.qualities?.length) && format !== "png" && format !== "pdf",
    [config.qualities, format],
  );

  if (!open) return null;

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await onExport({ format, size, quality });
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-ink/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="studio-export-title"
        className="w-full max-w-lg rounded-none border border-ink/20 bg-card shadow-[0_30px_90px_-30px_rgba(10,10,10,0.6)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-4 py-3">
          <div>
            <p className="mono-label text-muted/70">Export</p>
            <h2
              id="studio-export-title"
              className="mt-1 text-sm font-medium tracking-[-0.01em]"
            >
              {config.title ?? "Export your work"}
            </h2>
            {config.description && (
              <p className="mt-1 max-w-sm text-[11px] leading-relaxed text-muted">
                {config.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-none border border-line bg-card p-1.5 text-muted hover:text-ink"
            aria-label="Close export dialog"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="space-y-4 px-4 py-4">
          <section>
            <p className="text-[10px] font-medium text-ink/70">File format</p>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {config.formats.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFormat(item.id)}
                  className={cn(
                    "rounded-none border px-2.5 py-2 text-left transition",
                    format === item.id
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-card text-muted hover:border-ink/40 hover:text-ink",
                  )}
                >
                  <span className="block text-[11px] font-medium">
                    {item.label}
                  </span>
                  {item.detail && (
                    <span
                      className={cn(
                        "mt-0.5 block text-[9px]",
                        format === item.id ? "text-paper/60" : "text-muted/60",
                      )}
                    >
                      {item.detail}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </section>

          {config.sizes?.length ? (
            <section>
              <p className="text-[10px] font-medium text-ink/70">Size</p>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {config.sizes.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSize(item.id)}
                    className={cn(
                      "rounded-none border px-2 py-1.5 text-left transition",
                      size === item.id
                        ? "border-ink bg-ink text-paper"
                        : "border-line bg-card text-muted hover:border-ink/40 hover:text-ink",
                    )}
                  >
                    <span className="block text-[10px] font-medium">
                      {item.label}
                    </span>
                    {item.detail && (
                      <span
                        className={cn(
                          "mt-0.5 block text-[8px]",
                          size === item.id
                            ? "text-paper/60"
                            : "text-muted/60",
                        )}
                      >
                        {item.detail}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          {config.qualities?.length ? (
            <section className={supportsQuality ? "" : "opacity-45"}>
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-medium text-ink/70">Quality</p>
                <span className="font-mono text-[9px] text-muted">
                  {Math.round(Number(quality) * 100)}%
                </span>
              </div>
              <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                {config.qualities.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!supportsQuality}
                    onClick={() => setQuality(item.id)}
                    className={cn(
                      "rounded-none border px-1.5 py-1.5 text-[9px] transition disabled:cursor-not-allowed",
                      quality === item.id
                        ? "border-ink bg-ink text-paper"
                        : "border-line bg-card text-muted hover:border-ink/40 hover:text-ink",
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              {!supportsQuality && (
                <p className="mt-1 text-[9px] text-muted/60">
                  Quality applies to JPEG and WebP.
                </p>
              )}
            </section>
          ) : null}

          {error && <p className="text-[10px] text-coral">{error}</p>}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-line px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-none border border-line bg-card px-3 py-1.5 text-[10px] font-medium text-muted hover:text-ink disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void confirm()}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-none bg-ink px-4 py-1.5 text-[10px] font-medium text-paper hover:bg-ink-soft disabled:opacity-50"
          >
            {busy ? (
              <Loader2 className="h-3 w-3 animate-spin text-lime" />
            ) : (
              <Download className="h-3 w-3 text-lime" />
            )}
            {busy ? "Exporting…" : "Export"}
          </button>
        </div>
      </div>
    </div>
  );
}
