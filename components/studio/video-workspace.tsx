"use client";

import { useState, type ComponentProps } from "react";
import {
  Clapperboard,
  Download,
  LockKeyhole,
  RefreshCw,
  X,
} from "lucide-react";
import type { StudioShell } from "./studio-shell";
import type { StudioAction } from "./action-rail";
import { StudioExportDialog } from "./export-dialog";
import { VisualToolGallery } from "./visual-studio-workspace";

type Props = Omit<ComponentProps<typeof StudioShell>, "rail" | "visualRail"> & {
  actions: StudioAction[];
  active: string;
  onSelect: (id: string) => void;
  busy?: boolean;
};

export function VideoWorkspace({
  actions,
  active,
  onSelect,
  busy,
  asset,
  onReplace,
  onClear,
  stage,
  inspector,
  output,
  exportConfig,
  onExport,
  variant = "embedded",
}: Props) {
  const [exportOpen, setExportOpen] = useState(false);
  return (
    <div
      data-video-workspace
      data-layout={variant}
      className="flex min-h-[700px] flex-col bg-paper text-ink lg:data-[layout=page]:h-dvh lg:data-[layout=page]:min-h-0 lg:data-[layout=page]:overflow-hidden [&_button]:cursor-pointer [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-brand"
    >
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-dashed border-line px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="depth-raised flex size-10 shrink-0 items-center justify-center rounded-xl border border-ink/10 bg-lime/30 text-brand">
            <Clapperboard size={21} />
          </span>
          <div className="min-w-0">
            <h1 className="font-serif text-2xl">Video studio</h1>
            <p className="mt-0.5 max-w-[45vw] truncate text-xs text-muted">
              {asset?.name ?? "A workspace for your next cut."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="mr-3 hidden items-center gap-1.5 text-xs text-muted xl:flex">
            <LockKeyhole size={13} /> On your device
          </span>
          {asset && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={onReplace}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-muted hover:bg-paper-2"
              >
                <RefreshCw size={14} /> Replace
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={onClear}
                aria-label="Close video"
                className="rounded-lg p-2 text-muted hover:bg-paper-2"
              >
                <X size={17} />
              </button>
            </>
          )}
          {exportConfig && onExport && (
            <button
              type="button"
              disabled={!asset || busy}
              onClick={() => setExportOpen(true)}
              className="depth-ink flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-xs font-medium text-paper hover:bg-ink-soft"
            >
              <Download size={15} className="text-lime" /> Export video
            </button>
          )}
        </div>
      </header>
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)_300px] lg:grid-rows-[minmax(0,1fr)]">
        <aside
          aria-label="Video tools"
          className="min-h-0 overflow-auto border-b border-dashed border-line bg-card lg:border-r lg:border-b-0"
        >
          <VisualToolGallery
            medium="video"
            actions={actions}
            active={active}
            onSelect={onSelect}
            busy={busy}
          />
        </aside>
        <main
          aria-label="Video canvas"
          className="flex min-h-[540px] min-w-0 flex-col overflow-hidden p-3 lg:min-h-0 lg:p-5"
        >
          <div className="flex shrink-0 items-center justify-between gap-3 pb-3 text-xs">
            <span className="font-medium">
              {actions.find((item) => item.id === active)?.label ?? "Preview"}
            </span>
            <span className="truncate font-mono text-[10px] text-muted">
              {asset?.detail}
            </span>
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-auto [&>div]:flex-1">
            {stage}
          </div>
          {output && (
            <div className="mt-3 max-h-[35vh] shrink-0 overflow-auto rounded-xl border border-line bg-card">
              {output}
            </div>
          )}
        </main>
        <aside
          aria-label="Video settings"
          className="min-h-0 overflow-y-auto border-t border-dashed border-line bg-card lg:border-t-0 lg:border-l [&>section]:min-h-full [&>section]:border-0 [&>section]:bg-transparent [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:leading-tight"
        >
          {inspector}
        </aside>
      </div>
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
