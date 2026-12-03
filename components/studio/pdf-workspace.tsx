"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import {
  Download,
  FilePlus2,
  FileText,
  LockKeyhole,
  Redo2,
  RefreshCw,
  Undo2,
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
  exportProgress?: number;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  onAddPdf?: () => void;
  extraHeader?: ReactNode;
};

export function PdfWorkspace({
  actions,
  active,
  onSelect,
  busy,
  exportProgress,
  asset,
  onReplace,
  onClear,
  onAddPdf,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  extraHeader,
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
      data-pdf-workspace
      data-layout={variant}
      className="flex min-h-[700px] flex-col bg-paper text-ink lg:data-[layout=page]:h-dvh lg:data-[layout=page]:min-h-0 lg:data-[layout=page]:overflow-hidden [&_button]:cursor-pointer [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-40"
    >
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-dashed border-line px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="depth-raised icon-bezel flex size-10 shrink-0 items-center justify-center rounded-xl border border-ink/10 bg-lime/30 text-brand">
            <FileText size={20} />
          </span>
          <div className="min-w-0">
            <h1 className="font-serif text-2xl leading-none">PDF studio</h1>
            <p className="mt-1 max-w-[42vw] truncate text-xs text-muted">
              {asset
                ? asset.detail
                  ? `${asset.name} · ${asset.detail}`
                  : asset.name
                : "Edit, annotate, sign, redact and organize PDFs locally."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="mr-2 hidden items-center gap-1.5 text-xs text-muted xl:flex">
            <LockKeyhole size={13} /> On your device
          </span>

          {asset && (
            <>
              <div className="flex items-center rounded-lg border border-line bg-card p-0.5">
                <button
                  type="button"
                  disabled={!canUndo || busy}
                  onClick={onUndo}
                  title="Undo (Ctrl/⌘+Z)"
                  aria-label="Undo"
                  className="rounded-md p-1.5 text-muted hover:bg-paper-2 hover:text-ink"
                >
                  <Undo2 size={14} />
                </button>
                <button
                  type="button"
                  disabled={!canRedo || busy}
                  onClick={onRedo}
                  title="Redo (Ctrl/⌘+Shift+Z)"
                  aria-label="Redo"
                  className="rounded-md p-1.5 text-muted hover:bg-paper-2 hover:text-ink"
                >
                  <Redo2 size={14} />
                </button>
              </div>

              {onAddPdf && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={onAddPdf}
                  title="Merge or append another PDF"
                  className="flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-2 text-xs text-ink hover:bg-paper-2"
                >
                  <FilePlus2 size={14} />
                  <span className="hidden sm:inline">Add PDF</span>
                </button>
              )}

              {onReplace && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={onReplace}
                  className="hidden items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs text-muted hover:bg-paper-2 sm:flex"
                >
                  <RefreshCw size={14} /> Replace
                </button>
              )}

              {onClear && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={onClear}
                  aria-label="Close document"
                  className="rounded-lg p-2 text-muted hover:bg-paper-2"
                >
                  <X size={16} />
                </button>
              )}
            </>
          )}

          {extraHeader}

          {exportConfig && onExport && (
            <button
              type="button"
              disabled={!asset || busy}
              onClick={() => setExportOpen(true)}
              className="depth-ink flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-xs font-medium text-paper hover:bg-ink-soft"
            >
              <Download size={15} className="text-lime" /> Export PDF
            </button>
          )}
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[232px_minmax(0,1fr)_300px] lg:grid-rows-[minmax(0,1fr)]">
        <aside
          aria-label="PDF tools"
          className="order-2 min-h-0 overflow-auto border-b border-dashed border-line bg-card lg:order-1 lg:border-r lg:border-b-0"
        >
          <div className="flex flex-wrap gap-1.5 px-3 py-2.5 lg:hidden">
            {actions.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={busy || item.disabled}
                aria-pressed={active === item.id}
                onClick={() => onSelect(item.id)}
                className={
                  "rounded-full border px-2.5 py-1 text-[11px] font-medium transition " +
                  (active === item.id
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-paper text-ink hover:border-ink/40")
                }
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="hidden lg:block">
            <VisualToolGallery
              medium="pdf"
              actions={actions}
              active={active}
              onSelect={onSelect}
              busy={busy}
            />
          </div>
        </aside>

        <main
          aria-label="PDF canvas"
          className="order-1 flex min-w-0 flex-col overflow-hidden lg:order-2 lg:min-h-0"
        >
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {stage}
          </div>
          {output && (
            <div className="mt-2 max-h-[30vh] shrink-0 overflow-auto border-t border-line bg-card">
              {output}
            </div>
          )}
        </main>

        <aside
          aria-label="PDF settings"
          className="order-3 min-h-0 overflow-y-auto border-t border-dashed border-line bg-card lg:border-t-0 lg:border-l [&>section]:min-h-full [&>section]:border-0 [&>section]:bg-transparent [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:leading-tight"
        >
          {inspector}
        </aside>
      </div>

      {exportConfig && onExport && (
        <StudioExportDialog
          open={exportOpen}
          config={exportConfig}
          progress={exportProgress}
          onClose={() => setExportOpen(false)}
          onExport={onExport}
        />
      )}
    </div>
  );
}
