"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  Download,
  Eye,
  EyeOff,
  FileText,
  Image,
  Loader2,
  Lock,
  LockOpen,
  X,
} from "lucide-react";
import type {
  StudioExportConfig,
  StudioExportSelection,
} from "@/lib/ops/export-options";
import { cn } from "@/lib/utils";

export function StudioExportDialog({
  open,
  config,
  progress,
  onClose,
  onExport,
}: {
  open: boolean;
  config: StudioExportConfig;
  progress?: number;
  onClose: () => void;
  onExport: (selection: StudioExportSelection) => Promise<void> | void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [format, setFormat] = useState(
    config.defaultFormat ?? config.formats[0]?.id ?? "png",
  );
  const [size, setSize] = useState(
    config.defaultSize ?? config.sizes?.[0]?.id ?? "1",
  );
  const [quality, setQuality] = useState(
    config.defaultQuality ?? config.qualities?.[0]?.id ?? "0.92",
  );
  const [protectPdf, setProtectPdf] = useState(Boolean(config.defaultProtected));
  const [password, setPassword] = useState(config.defaultPassword ?? "");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setFormat(config.defaultFormat ?? config.formats[0]?.id ?? "png");
    setSize(config.defaultSize ?? config.sizes?.[0]?.id ?? "1");
    setQuality(config.defaultQuality ?? config.qualities?.[0]?.id ?? "0.92");
    setProtectPdf(Boolean(config.defaultProtected));
    setPassword(config.defaultPassword ?? "");
    setShowPassword(false);
    setError("");
    setBusy(false);
    const element = dialog.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      element?.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected)
        previousFocus.focus();
    };
    // Reset selections only when opening, not when the parent refreshes config.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  const supportsQuality =
    Boolean(config.qualities?.length) && format !== "png" && format !== "pdf";
  const selectedFormat = config.formats.find((item) => item.id === format);
  const selectedSize = config.sizes?.find((item) => item.id === size);
  const qualityValue =
    config.qualities?.find((item) => item.id === quality)?.value ??
    Number(quality);
  const qualityPercent = Math.round(qualityValue * 100);
  const choiceClass =
    "cursor-pointer rounded-xl border text-left transition-colors disabled:cursor-wait";
  const selectedClass =
    "border-brand/60 bg-brand-soft text-ink ring-1 ring-brand/15";
  const idleClass =
    "border-line bg-card text-ink hover:border-ink/30 hover:bg-paper-2/50";

  const isPdfOutput = format === "pdf" || format.startsWith("pdf-");
  const showPasswordOption = Boolean(config.supportsPassword && isPdfOutput);

  async function confirm() {
    if (busy) return;
    if (showPasswordOption && protectPdf && !password.trim()) {
      setError("Enter a password to protect this PDF, or choose Without protection.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onExport({
        format,
        size,
        quality,
        password: showPasswordOption && protectPdf ? password : undefined,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Export failed. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return createPortal(
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-describedby={config.description ? descriptionId : undefined}
      aria-busy={busy}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-2xl border border-line bg-paper p-0 text-ink shadow-2xl backdrop:bg-ink/50 backdrop:backdrop-blur-sm [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-brand"
    >
      <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-dashed border-line px-5 py-5 sm:px-8 sm:py-6">
          <div className="flex items-start gap-4">
            <span className="depth-raised hidden size-12 shrink-0 items-center justify-center rounded-xl border border-ink/10 bg-lime/30 text-brand sm:flex">
              <Download size={22} />
            </span>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-brand">
                The finishing touch
              </p>
              <h2
                id={titleId}
                className="mt-1 font-serif text-3xl leading-tight"
              >
                {config.title ?? "Export your work"}
              </h2>
              {config.description && (
                <p
                  id={descriptionId}
                  className="mt-2 text-sm leading-relaxed text-muted"
                >
                  {config.description}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close export dialog"
            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-paper-2 hover:text-ink disabled:opacity-40"
          >
            <X size={19} />
          </button>
        </header>

        <fieldset
          disabled={busy}
          className="min-h-0 space-y-4 overflow-y-auto border-0 px-5 py-4 sm:px-6"
        >
          <fieldset>
            <legend className="mb-2 text-xs font-medium text-ink">
              {config.formatLabel ?? "File format"}
            </legend>
            <div
              className={cn(
                "grid gap-2",
                config.formats.length === 3
                  ? "grid-cols-3"
                  : config.formats.length > 1 && "grid-cols-2",
              )}
            >
              {config.formats.map((item) => {
                const selected = format === item.id;
                const Icon =
                  item.id === "pdf" ||
                  item.id.startsWith("pdf-") ||
                  item.id === "split-zip" ||
                  item.id === "txt"
                    ? FileText
                    : Image;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setFormat(item.id)}
                    className={cn(
                      choiceClass,
                      "flex items-center gap-2.5 px-3 py-2.5",
                      selected ? selectedClass : idleClass,
                    )}
                  >
                    {!config.formatLabel && (
                      <Icon
                        size={17}
                        className={
                          selected
                            ? "shrink-0 text-brand"
                            : "shrink-0 text-muted"
                        }
                      />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold">
                        {item.label}
                      </span>
                      {item.detail && (
                        <span className="mt-0.5 block text-[11px] text-muted">
                          {item.detail}
                        </span>
                      )}
                    </span>
                    <span
                      className={cn(
                        "flex size-4 shrink-0 items-center justify-center rounded-full border",
                        selected
                          ? "border-brand bg-brand text-white"
                          : "border-line",
                      )}
                      aria-hidden="true"
                    >
                      {selected && <Check size={10} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {config.sizes?.length ? (
            <fieldset>
              <legend className="mb-2 text-xs font-medium text-ink">
                Export size
              </legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {config.sizes.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={size === item.id}
                    onClick={() => setSize(item.id)}
                    className={cn(
                      choiceClass,
                      "px-2.5 py-2",
                      size === item.id ? selectedClass : idleClass,
                    )}
                  >
                    <span className="block text-sm font-semibold">
                      {item.label}
                    </span>
                    {item.detail && (
                      <span className="mt-0.5 block text-[11px] text-muted">
                        {item.detail}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}

          {supportsQuality && config.qualities ? (
            <fieldset>
              <legend className="sr-only">Export quality</legend>
              <div className="mb-3 flex items-center justify-between">
                <label
                  htmlFor={`${titleId}-quality`}
                  className="text-sm font-medium"
                >
                  Quality
                </label>
                <output
                  htmlFor={`${titleId}-quality`}
                  className="font-mono text-sm text-brand"
                >
                  {qualityPercent}%
                </output>
              </div>
              <input
                id={`${titleId}-quality`}
                type="range"
                min={Math.min(...config.qualities.map((item) => item.value))}
                max={Math.max(...config.qualities.map((item) => item.value))}
                step="0.01"
                value={qualityValue}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  setQuality(
                    config.qualities?.find((item) => item.value === value)
                      ?.id ?? String(value),
                  );
                }}
                className="mb-3 h-6 w-full cursor-pointer accent-brand"
              />
              <div className="flex flex-wrap gap-2">
                {config.qualities.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={quality === item.id}
                    onClick={() => setQuality(item.id)}
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1.5 text-xs transition-colors",
                      quality === item.id
                        ? "border-brand/40 bg-brand-soft text-brand"
                        : "border-line bg-card text-muted hover:border-ink/30",
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted">
                Higher quality keeps more detail and creates a larger file.
              </p>
            </fieldset>
          ) : config.qualities?.length && format === "png" ? (
            <p className="rounded-xl border border-line bg-paper-2/50 px-4 py-3 text-xs leading-relaxed text-muted">
              PNG is lossless, so your image exports at full quality.
            </p>
          ) : null}
          {showPasswordOption && (
            <fieldset className="space-y-2.5">
              <legend className="mb-2 text-xs font-medium text-ink">
                PDF protection
              </legend>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={!protectPdf}
                  onClick={() => {
                    setProtectPdf(false);
                    setError("");
                  }}
                  className={cn(
                    choiceClass,
                    "flex items-center gap-2.5 px-3 py-2.5",
                    !protectPdf ? selectedClass : idleClass,
                  )}
                >
                  <LockOpen
                    size={16}
                    className={!protectPdf ? "shrink-0 text-brand" : "shrink-0 text-muted"}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold">
                      Without protection
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted">
                      Open freely, no password
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  aria-pressed={protectPdf}
                  onClick={() => {
                    setProtectPdf(true);
                    setError("");
                  }}
                  className={cn(
                    choiceClass,
                    "flex items-center gap-2.5 px-3 py-2.5",
                    protectPdf ? selectedClass : idleClass,
                  )}
                >
                  <Lock
                    size={16}
                    className={protectPdf ? "shrink-0 text-brand" : "shrink-0 text-muted"}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold">
                      Password protected
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted">
                      Encrypt with a password
                    </span>
                  </span>
                </button>
              </div>

              {protectPdf && (
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password for the exported PDF"
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-line bg-card py-2.5 pr-10 pl-3 text-sm text-ink outline-none focus:border-brand"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-muted hover:text-ink"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              )}
            </fieldset>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-coral/30 bg-coral/5 px-4 py-3 text-sm text-coral"
            >
              {error}
            </p>
          )}
        </fieldset>

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-t border-dashed border-line bg-card/60 px-5 py-5 sm:px-8">
          <p className="text-xs text-muted" aria-live="polite">
            {[
              selectedFormat?.label,
              selectedSize?.detail ?? selectedSize?.label,
              supportsQuality ? `${qualityPercent}% quality` : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <div className="ml-auto flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="cursor-pointer rounded-lg px-3 py-2.5 text-sm text-muted hover:bg-paper-2 hover:text-ink disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void confirm()}
              disabled={busy}
              className="depth-ink inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-ink px-5 py-3 text-sm font-medium text-paper transition hover:bg-ink-soft disabled:cursor-wait disabled:opacity-60"
            >
              {busy ? (
                <Loader2 size={16} className="animate-spin text-lime" />
              ) : (
                <Download size={16} className="text-lime" />
              )}
              {busy
                ? progress !== undefined && progress > 0
                  ? `Exporting ${Math.round(progress * 100)}%…`
                  : "Exporting…"
                : config.formatLabel
                  ? "Export video"
                  : `Export ${selectedFormat?.label ?? "file"}`}
            </button>
          </div>
        </footer>
      </div>
    </dialog>,
    document.body,
  );
}
