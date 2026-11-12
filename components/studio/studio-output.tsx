"use client";

import {
  Archive,
  Download,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  Music,
  RotateCw,
} from "lucide-react";
import type { StudioOutput } from "@/lib/ops/studio";
import { OutputPanel } from "@/components/workspace/shared/ui";
import { downloadBlob, formatBytes } from "@/lib/utils";

function KindIcon({ type }: { type: string }) {
  if (type.startsWith("image/")) return <ImageIcon className="h-4 w-4" />;
  if (type.startsWith("audio/")) return <Music className="h-4 w-4" />;
  if (type.startsWith("video/")) return <Film className="h-4 w-4" />;
  if (type === "application/pdf") return <FileText className="h-4 w-4" />;
  return <Archive className="h-4 w-4" />;
}

export function StudioOutputCard({
  output,
  onUseAsSource,
}: {
  output: StudioOutput | null;
  onUseAsSource?: (blob: Blob, filename: string) => void;
}) {
  if (!output) return null;

  if (output.text) {
    return (
      <OutputPanel
        text={output.text}
        filename={output.filename ?? "result.txt"}
        label="Result"
        meta={output.meta}
        rows={12}
      />
    );
  }

  const blob = output.blob;
  if (!blob) return null;

  const type = blob.type;
  const name = output.filename ?? "output";
  const isVideo = type.startsWith("video/");
  const isImage = type.startsWith("image/");
  const isAudio = type.startsWith("audio/");
  const isPdf = type === "application/pdf" || /\.pdf$/i.test(name);
  const isZip =
    type === "application/zip" ||
    type.includes("zip") ||
    /\.zip$/i.test(name);
  const preview = output.previewUrl;

  return (
    <div className="overflow-hidden rounded-2xl border border-ink/10 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
        <span className="mono-label flex items-center gap-1.5 text-muted">
          <KindIcon type={isPdf ? "application/pdf" : type} /> Output
        </span>
        <div className="flex items-center gap-1.5">
          {output.meta && (
            <span className="rounded-full bg-lime/70 px-2 py-0.5 font-mono text-[9px] text-ink">
              {output.meta}
            </span>
          )}
          <span className="font-mono text-[10px] text-muted">
            {formatBytes(blob.size)}
          </span>
        </div>
      </div>

      {isVideo && preview && (
        <video src={preview} controls className="max-h-[340px] w-full bg-ink" />
      )}
      {isImage && preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview}
          alt="Studio output"
          className="max-h-[340px] w-full bg-paper-2 object-contain"
        />
      )}
      {isAudio && preview && (
        <div className="bg-paper/60 p-4">
          <audio src={preview} controls className="w-full" />
        </div>
      )}
      {isPdf && (
        <div className="flex items-center gap-3 bg-paper/50 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink text-lime">
            <FileText className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium">{name}</p>
            <p className="font-mono text-[10px] text-muted">
              PDF · open, inspect or download
            </p>
          </div>
        </div>
      )}
      {isZip && (
        <div className="flex items-center gap-3 bg-paper/50 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-lime text-ink">
            <Archive className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium">{name}</p>
            <p className="font-mono text-[10px] text-muted">
              ZIP archive · saved locally
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-line p-3">
        <button
          type="button"
          onClick={() => downloadBlob(blob, name)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-[11px] font-medium text-paper transition hover:bg-ink-soft"
        >
          <Download className="h-3.5 w-3.5" /> Save
        </button>

        {isPdf && (
          <button
            type="button"
            onClick={() => {
              const url = preview ?? URL.createObjectURL(blob);
              window.open(url, "_blank", "noopener,noreferrer");
              if (!preview) setTimeout(() => URL.revokeObjectURL(url), 60000);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Open
          </button>
        )}

        {onUseAsSource && (isVideo || isImage || isPdf || isAudio) && (
          <button
            type="button"
            onClick={() => onUseAsSource(blob, name)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
          >
            <RotateCw className="h-3.5 w-3.5" /> Keep editing
          </button>
        )}

        <span className="ml-auto truncate font-mono text-[10px] text-muted">
          {name}
        </span>
      </div>
    </div>
  );
}
