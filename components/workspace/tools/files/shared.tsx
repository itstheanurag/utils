"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, FileUp, X } from "lucide-react";
import { cn, formatBytes } from "@/lib/utils";

export function OrderedFilePicker({
  files,
  onFiles,
  accept = "*/*",
  label = "Drop files here",
  hint,
}: {
  files: File[];
  onFiles: (files: File[]) => void;
  accept?: string;
  label?: string;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function add(list: FileList | null) {
    if (!list?.length) return;
    onFiles([...files, ...Array.from(list)]);
  }

  function move(index: number, direction: -1 | 1) {
    const next = [...files];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onFiles(next);
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple
        onChange={(event) => {
          add(event.target.files);
          event.target.value = "";
        }}
        className="sr-only"
      />
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          add(event.dataTransfer.files);
        }}
        className={cn(
          "depth-inset tool-panel flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-6 text-center transition",
          dragging
            ? "border-ink bg-lime/20"
            : "border-ink/20 bg-paper/60 hover:border-ink/40 hover:bg-paper",
        )}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 bg-card">
          <FileUp className="h-4 w-4" />
        </span>
        <p className="mt-2 text-sm font-medium">{label}</p>
        <p className="mt-1 text-[11px] text-muted">
          or{" "}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="underline decoration-lime decoration-2 underline-offset-2 hover:text-ink"
          >
            browse files
          </button>
          {hint ? ` · ${hint}` : ""}
        </p>
      </div>

      {files.length > 0 && (
        <ol className="space-y-1.5">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex items-center gap-2 rounded-lg border border-line bg-card px-2.5 py-2 text-xs"
            >
              <span className="w-5 shrink-0 font-mono text-[10px] text-muted">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <span className="shrink-0 font-mono text-[10px] text-muted">
                {formatBytes(file.size)}
              </span>
              <button
                type="button"
                onClick={() => move(index, -1)}
                disabled={index === 0}
                className="rounded p-1 text-muted transition hover:text-ink disabled:opacity-30"
                aria-label={`Move ${file.name} up`}
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => move(index, 1)}
                disabled={index === files.length - 1}
                className="rounded p-1 text-muted transition hover:text-ink disabled:opacity-30"
                aria-label={`Move ${file.name} down`}
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onFiles(files.filter((_, item) => item !== index))
                }
                className="rounded p-1 text-muted transition hover:text-ink"
                aria-label={`Remove ${file.name}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export function StatGrid({
  items,
  columns = 2,
}: {
  items: Array<{ label: string; value: string; mono?: boolean }>;
  columns?: 2 | 3;
}) {
  return (
    <dl
      className={cn(
        "grid gap-2",
        columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2",
      )}
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-lg border border-line bg-paper/50 px-3 py-2"
        >
          <dt className="mono-label text-muted">{item.label}</dt>
          <dd
            className={cn(
              "mt-1 break-words text-sm",
              item.mono && "font-mono text-[11px]",
            )}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function ResultCard({
  title,
  meta,
  children,
}: {
  title: string;
  meta?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="tool-panel depth-card overflow-hidden rounded-xl border border-ink/10 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
        <span className="mono-label text-muted">{title}</span>
        {meta && (
          <span className="rounded-full bg-lime/60 px-2 py-0.5 font-mono text-[9px] text-ink">
            {meta}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

export function EmptyHint({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-paper/40 px-4 py-8 text-center text-xs text-muted">
      {children}
    </div>
  );
}
