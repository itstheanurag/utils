"use client";

import { useRef, useState } from "react";
import { ThemedSelect } from "./themed-select";
import {
  Check,
  Copy,
  Download,
  FileUp,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import type { Field } from "@/lib/ops/forms";
import { cn, copyText, downloadText, formatBytes } from "@/lib/utils";

export function FieldInput({
  field,
  value,
  onChange,
}: {
  field: Field;
  value: unknown;
  onChange: (value: string | number | boolean) => void;
}) {
  const id = `field-${field.key}`;
  return (
    <div
      className={cn(
        "space-y-1.5",
        (field.full || field.type === "color") && "sm:col-span-2",
      )}
    >
      <label
        htmlFor={id}
        className="flex items-center justify-between gap-3 text-[11px] font-medium text-ink/75"
      >
        <span>{field.label}</span>
        {field.help && (
          <span className="max-w-[60%] text-right text-[10px] font-normal leading-snug text-muted/80">
            {field.help}
          </span>
        )}
        {field.type === "range" && (
          <span className="font-mono text-[10px] tabular-nums text-muted">
            {String(value ?? field.defaultValue)}
            {field.suffix ? ` ${field.suffix}` : ""}
          </span>
        )}
      </label>
      {field.type === "textarea" ? (
        <textarea
          id={id}
          value={String(value ?? "")}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
          rows={4}
          className="w-full resize-y rounded-lg border border-line bg-card px-3 py-2.5 text-sm leading-relaxed outline-none transition placeholder:text-muted/50 focus:border-ink/40"
        />
      ) : field.type === "select" ? (
        <ThemedSelect
          id={id}
          value={String(value ?? "")}
          options={field.options ?? []}
          onChange={onChange}
          ariaLabel={field.label}
        />
      ) : field.type === "checkbox" ? (
        <label className="flex h-10 cursor-pointer items-center gap-2.5 rounded-lg border border-line bg-card px-3 text-xs text-muted">
          <input
            id={id}
            type="checkbox"
            checked={Boolean(value)}
            onChange={(event) => onChange(event.target.checked)}
            className="h-4 w-4 rounded border-line accent-ink"
          />
          On
        </label>
      ) : field.type === "color" ? (
        <div className="space-y-2">
          <div className="flex h-10 items-center gap-2 rounded-lg border border-line bg-card px-2">
            <input
              id={id}
              type="color"
              value={String(value ?? "#000000")}
              onChange={(event) => onChange(event.target.value)}
              className="h-7 w-9 shrink-0 cursor-pointer rounded-md border-0 bg-transparent"
            />
            <input
              value={String(value ?? "")}
              onChange={(event) => onChange(event.target.value)}
              className="w-full bg-transparent font-mono text-xs uppercase outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              "#ffffff",
              "#000000",
              "#c8f04d",
              "#38bdf8",
              "#fb7185",
              "#f59e0b",
            ].map((swatch) => (
              <button
                key={swatch}
                type="button"
                aria-label={`Select ${swatch}`}
                onClick={() => onChange(swatch)}
                style={{ backgroundColor: swatch }}
                className={cn(
                  "h-5 w-5 rounded-full border transition hover:scale-110",
                  String(value ?? "").toLowerCase() === swatch
                    ? "border-ink ring-2 ring-ink/30"
                    : "border-ink/20",
                )}
              />
            ))}
          </div>
        </div>
      ) : field.type === "range" ? (
        <input
          id={id}
          type="range"
          value={Number(value ?? 0)}
          min={field.min}
          max={field.max}
          step={field.step}
          onChange={(event) => onChange(Number(event.target.value))}
          className="h-10 w-full"
        />
      ) : (
        <div className="relative">
          <input
            id={id}
            type={
              field.type === "number"
                ? "number"
                : field.type === "date"
                  ? "date"
                  : field.type === "time"
                    ? "time"
                    : "text"
            }
            inputMode={field.type === "number" ? "decimal" : undefined}
            value={String(value ?? "")}
            onChange={(event) =>
              onChange(
                field.type === "number"
                  ? Number(event.target.value)
                  : event.target.value,
              )
            }
            placeholder={field.placeholder}
            min={field.min}
            max={field.max}
            step={field.step}
            className="h-10 w-full rounded-lg border border-line bg-card px-3 text-sm outline-none transition placeholder:text-muted/50 focus:border-ink/40"
          />
          {field.suffix && (
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-muted">
              {field.suffix}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function FileDrop({
  files,
  onFiles,
  accept = "*/*",
  multiple = false,
  label = "Drop a file here",
  hint,
  compact = false,
  hideDropZone = false,
}: {
  files: File[];
  onFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  label?: string;
  hint?: string;
  compact?: boolean;
  hideDropZone?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function addFiles(list: FileList | null) {
    if (!list?.length) return;
    const next = Array.from(list);
    onFiles(multiple ? [...files, ...next] : [next[0]]);
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(event) => addFiles(event.target.files)}
        className="sr-only"
      />
      {!(hideDropZone && files.length > 0) && (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            addFiles(event.dataTransfer.files);
          }}
          className={cn(
            "depth-inset relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed text-center transition-[border-color,background-color,transform] duration-150 active:scale-[0.995]",
            compact ? "px-4 py-5" : "px-5 py-8 sm:py-10",
            dragging
              ? "border-ink bg-lime/20"
              : "border-ink/20 bg-paper/60 hover:border-ink/40 hover:bg-paper",
          )}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-card">
            <Upload className="h-4 w-4" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-medium">{label}</p>
          <p className="mt-1 text-[12px] text-muted sm:text-[11px]">
            Tap to{" "}
            <span className="font-medium text-ink underline decoration-lime decoration-2 underline-offset-2">
              browse files
            </span>
            {hint ? ` · ${hint}` : ""}
          </p>
          {multiple && (
            <p className="mt-1 text-[10.5px] text-muted">
              You can add more than one.
            </p>
          )}
        </div>
      )}
      {files.length > 0 && (
        <div className="space-y-1.5">
          {files.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-xs"
            >
              <FileUp
                className="h-3.5 w-3.5 shrink-0 text-muted"
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <span className="shrink-0 font-mono text-[10px] tabular-nums text-muted">
                {formatBytes(file.size)}
              </span>
              {hideDropZone && (
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="shrink-0 px-1 py-1 text-[11px] text-muted underline decoration-line underline-offset-2 hover:text-ink"
                >
                  Replace
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  onFiles(files.filter((_, itemIndex) => itemIndex !== index))
                }
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-paper-2 hover:text-ink"
                aria-label={`Remove ${file.name}`}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
          {multiple && (
            <button
              type="button"
              onClick={() => onFiles([])}
              className="py-1 text-[11px] text-muted underline decoration-line underline-offset-2 hover:text-ink"
            >
              Clear all
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function CopyButton({
  text,
  label = "Copy",
}: {
  text: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        const ok = await copyText(text);
        if (ok) {
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        }
      }}
      className="depth-raised inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-[11.5px] font-medium transition-[border-color,transform] duration-150 hover:border-ink/30 active:scale-[0.96] disabled:opacity-50 sm:min-h-0 sm:px-2.5 sm:text-[11px]"
      disabled={!text}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 sm:h-3 sm:w-3" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5 sm:h-3 sm:w-3" aria-hidden="true" />
      )}
      {copied ? "Copied" : label}
    </button>
  );
}

export function DownloadTextButton({
  text,
  filename,
  mime,
}: {
  text: string;
  filename: string;
  mime?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => downloadText(text, filename, mime)}
      disabled={!text}
      className="depth-raised inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-[11.5px] font-medium transition-[border-color,transform] duration-150 hover:border-ink/30 active:scale-[0.96] disabled:opacity-50 sm:min-h-0 sm:px-2.5 sm:text-[11px]"
    >
      <Download className="h-3.5 w-3.5 sm:h-3 sm:w-3" aria-hidden="true" />{" "}
      Download
    </button>
  );
}

export function OutputPanel({
  text,
  filename = "output.txt",
  mime,
  label = "Output",
  meta,
  previewHtml = false,
  actions,
  placeholder = "Your result will appear here.",
  rows = 12,
}: {
  text: string;
  filename?: string;
  mime?: string;
  label?: string;
  meta?: string;
  previewHtml?: boolean;
  actions?: React.ReactNode;
  placeholder?: string;
  rows?: number;
}) {
  const [tab, setTab] = useState<"text" | "preview">("text");
  return (
    <div className="tool-panel depth-card overflow-hidden rounded-xl border border-ink/10 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="mono-label text-muted">{label}</span>
          {meta && (
            <span className="rounded-full bg-lime/60 px-2 py-0.5 font-mono text-[9px] text-ink">
              {meta}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {previewHtml && text && (
            <div className="mr-1 flex rounded-md border border-line p-0.5">
              {(["text", "preview"] as const).map((item) => (
                <button
                  key={item}
                  onClick={() => setTab(item)}
                  className={cn(
                    "rounded px-2 py-0.5 text-[10px] capitalize",
                    tab === item ? "bg-ink text-paper" : "text-muted",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
          {actions}
          <DownloadTextButton text={text} filename={filename} mime={mime} />
          <CopyButton text={text} />
        </div>
      </div>
      {previewHtml && tab === "preview" && text ? (
        <div className="min-h-[220px] overflow-auto bg-white p-4">
          <div dangerouslySetInnerHTML={{ __html: text }} />
        </div>
      ) : (
        <textarea
          readOnly
          value={text}
          rows={rows}
          placeholder={placeholder}
          spellCheck={false}
          className="tool-output depth-inset block w-full resize-y bg-card px-4 py-3 font-mono text-[12px] leading-relaxed text-ink/85 outline-none placeholder:font-sans placeholder:text-muted/50"
        />
      )}
    </div>
  );
}

export function StatusLine({
  loading,
  error,
  success,
}: {
  loading?: boolean;
  error?: string;
  success?: string;
}) {
  if (!loading && !error && !success) return null;
  return (
    <div
      role={error ? "alert" : "status"}
      aria-live="polite"
      className={cn(
        "flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs leading-relaxed",
        error
          ? "border-coral/30 bg-coral/10 text-ink"
          : "border-line bg-paper/70 text-muted",
      )}
    >
      {loading ? (
        <Loader2
          className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin"
          aria-hidden="true"
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "mt-1 h-1.5 w-1.5 shrink-0 rounded-full",
            error ? "bg-coral" : "bg-lime-deep",
          )}
        />
      )}
      <span>{error || success || "Processing locally in your browser…"}</span>
    </div>
  );
}

export function RunButton({
  onClick,
  loading,
  children,
  disabled,
  progress,
}: {
  onClick: () => void;
  loading?: boolean;
  children: React.ReactNode;
  disabled?: boolean;
  progress?: number;
}) {
  const bar = typeof progress === "number" ? clamp01(progress) : null;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading || disabled}
      className="depth-ink relative inline-flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-ink px-5 text-sm font-medium text-paper transition-[background-color,transform] duration-150 hover:bg-ink-soft active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {bar !== null && bar > 0 && (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 bg-lime/25 transition-[width] duration-150"
          style={{ width: `${Math.round(bar * 100)}%` }}
        />
      )}
      <span className="relative flex items-center justify-center gap-2">
        {loading && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        )}
        {children}
      </span>
    </button>
  );
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function ToolPanel({
  title,
  eyebrow,
  children,
  className,
}: {
  title: string;
  eyebrow?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "depth-card rounded-2xl border border-ink/10 bg-card p-4 sm:p-5",
        className,
      )}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          {eyebrow && <p className="mono-label mb-1 text-muted">{eyebrow}</p>}
          <h2 className="text-sm font-medium">{title}</h2>
        </div>
      </div>
      {children}
    </section>
  );
}
