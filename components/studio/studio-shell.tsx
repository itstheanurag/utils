"use client";

import { useState, type ReactNode } from "react";
import { Clapperboard, Download, RefreshCw, X } from "lucide-react";
import { StudioExportDialog } from "@/components/studio/export-dialog";
import { cn } from "@/lib/utils";
import type { StudioAssetInfo } from "@/lib/ops/studio";
import type {
  StudioExportConfig,
  StudioExportSelection,
} from "@/lib/ops/export-options";

export function StudioShell({
  label,
  actionLabel,
  hint,
  asset,
  onReplace,
  onClear,
  stage,
  rail,
  inspector,
  output,
  exportConfig,
  onExport,
  variant = "embedded",
  visualRail = false,
  headerActions,
}: {
  label: string;
  actionLabel?: string;
  hint?: string;
  asset?: StudioAssetInfo | null;
  onReplace?: () => void;
  onClear?: () => void;
  stage: ReactNode;
  rail: ReactNode;
  inspector: ReactNode;
  output?: ReactNode;
  exportConfig?: StudioExportConfig;
  onExport?: (selection: StudioExportSelection) => Promise<void> | void;
  variant?: "embedded" | "page";
  visualRail?: boolean;
  headerActions?: ReactNode;
}) {
  const isPage = variant === "page";
  const [exportOpen, setExportOpen] = useState(false);
  return (
    <div
      data-studio-variant={variant}
      className={cn(
        "@container relative flex flex-col overflow-hidden bg-paper text-ink",
        isPage
          ? "h-dvh max-h-dvh"
          : "rounded-none border border-ink/10 shadow-[0_28px_80px_-48px_rgba(20,21,15,0.4)]",
      )}
    >
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-line bg-card/80 px-3 py-2.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-lime text-ink">
            <Clapperboard className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <p className="mono-label text-muted/80">{label}</p>
            {asset ? (
              <p className="mt-0.5 flex min-w-0 items-baseline gap-2 text-[11px]">
                <span className="truncate font-medium text-ink">
                  {asset.name}
                </span>
                {asset.detail && (
                  <span className="hidden shrink-0 font-mono text-[10px] text-muted sm:inline">
                    {asset.detail}
                  </span>
                )}
              </p>
            ) : (
              <p className="mt-0.5 text-[11px] text-muted">
                {hint ?? "Drop a file to begin."}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {headerActions}
          {exportConfig && onExport && (
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              disabled={!asset}
              title={asset ? "Export the edited image" : "Load an image first"}
              className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-1.5 text-[10px] font-medium text-paper transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download className="h-3 w-3 text-lime" /> Export
            </button>
          )}
          {actionLabel && (
            <span className="hidden items-center gap-1.5 rounded-full border border-line bg-paper/60 px-2.5 py-1 text-[10px] font-medium text-muted sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" />
              {actionLabel}
            </span>
          )}
          {asset && onReplace && (
            <button
              type="button"
              onClick={onReplace}
              className="inline-flex items-center gap-1 rounded-full border border-line bg-paper/60 px-2.5 py-1 text-[10px] font-medium text-muted transition hover:border-ink/30 hover:text-ink"
            >
              <RefreshCw className="h-3 w-3" /> Replace
            </button>
          )}
          {asset && onClear && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1 rounded-full border border-line bg-paper/60 px-2.5 py-1 text-[10px] font-medium text-muted transition hover:border-coral/50 hover:text-ink"
            >
              <X className="h-3 w-3" /> Clear
            </button>
          )}
        </div>
      </header>

      <div
        className={cn(
          "studio-canvas grid items-stretch",
          visualRail &&
            (output
              ? "@7xl:grid-rows-[minmax(0,1fr)_auto]"
              : "@7xl:grid-rows-[minmax(0,1fr)]"),
          isPage &&
            (visualRail
              ? "min-h-0 flex-1 overflow-y-auto @5xl:overflow-hidden"
              : "min-h-0 flex-1 overflow-hidden"),
          visualRail
            ? "@5xl:grid-cols-[260px_minmax(0,1fr)] @7xl:grid-cols-[280px_minmax(0,1fr)_300px]"
            : "@5xl:grid-cols-[minmax(0,1fr)_minmax(280px,0.42fr)] @7xl:grid-cols-[184px_minmax(0,1fr)_minmax(300px,0.4fr)]",
        )}
      >
        {" "}
        <div
          className={cn(
            visualRail
              ? "order-2 min-w-0 self-stretch border-r border-line bg-card -mt-px @5xl:order-1 @5xl:col-start-1 @5xl:row-start-1 @5xl:row-span-2 @7xl:row-span-1"
              : "order-1 min-w-0 -mt-px @5xl:col-span-2 @5xl:row-start-1 @7xl:col-span-1 @7xl:col-start-1 @7xl:row-start-1",
            isPage &&
              (visualRail
                ? "min-h-0 @5xl:overflow-y-auto"
                : "min-h-0 overflow-hidden"),
          )}
        >
          {rail}
        </div>
        <div
          className={cn(
            visualRail
              ? "order-1 min-w-0 -mt-px @5xl:order-2 @5xl:col-start-2 @5xl:row-start-1"
              : "order-2 min-w-0 space-y-3 -mt-px @5xl:col-start-1 @5xl:row-start-2 @7xl:col-start-2 @7xl:row-start-1 @7xl:-ml-px",
            isPage && "flex min-h-0 flex-col overflow-hidden",
          )}
        >
          {stage}
        </div>
        <div
          className={cn(
            visualRail && "self-stretch border-l border-line bg-card",
            "order-3 min-w-0 space-y-3 -mt-px @5xl:col-start-2 @5xl:row-start-2 @5xl:-ml-px @7xl:col-start-3 @7xl:row-start-1",
            output ? "@7xl:row-span-2" : "@7xl:row-span-1",
            isPage &&
              "flex min-h-0 flex-col overflow-y-auto [&>section]:min-h-full [&>div]:min-h-full [&>div>section]:min-h-full",
          )}
        >
          {inspector}
        </div>
        {output && (
          <div className="order-4 min-w-0 -mt-px @5xl:col-start-1 @5xl:row-start-3 @5xl:-ml-px @7xl:col-start-2 @7xl:row-start-2">
            {output}
          </div>
        )}
      </div>

      <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted/70">
        <span>Local session · nothing uploaded</span>
        <span>{asset ? "Ready" : "Waiting for a file"}</span>
      </footer>

      {exportConfig && onExport && (
        <StudioExportDialog
          open={exportOpen}
          config={exportConfig}
          onClose={() => setExportOpen(false)}
          onExport={onExport}
        />
      )}
    </div>
  );
}

export function StudioPanel({
  title,
  eyebrow,
  description,
  children,
  className,
  actions,
}: {
  title: string;
  eyebrow?: string;
  description?: string;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
}) {
  return (
    <section
      className={cn("rounded-none border border-ink/10 bg-card p-4", className)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {eyebrow && <p className="mono-label text-muted/80">{eyebrow}</p>}
          <h2 className="mt-1 text-sm font-medium tracking-[-0.01em]">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              {description}
            </p>
          )}
        </div>
        {actions}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function StudioEmpty({
  icon,
  title,
  hint,
  children,
}: {
  icon?: ReactNode;
  title: string;
  hint?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-h-[260px] items-center justify-center rounded-none border border-dashed border-ink/15 bg-paper/40 p-6">
      <div className="text-center">
        {icon && (
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-ink/10 bg-card text-muted">
            {icon}
          </div>
        )}
        <p className="mt-3 text-xs text-muted">{title}</p>
        {hint && <p className="mt-1 text-[10px] text-muted/70">{hint}</p>}
        {children && <div className="mt-4">{children}</div>}
      </div>
    </div>
  );
}

export function StudioHint({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "warn";
}) {
  return (
    <p
      className={cn(
        "rounded-lg border px-3 py-2 text-[10px] leading-relaxed",
        tone === "warn"
          ? "border-coral/30 bg-coral/10 text-ink"
          : "border-line bg-paper/60 text-muted",
      )}
    >
      {children}
    </p>
  );
}
