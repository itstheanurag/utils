"use client";

import {
  ChevronLeft,
  ChevronRight,
  Copy,
  FilePlus2,
  Plus,
  RotateCw,
  Trash2,
} from "lucide-react";
import type { PdfPageItem } from "@/lib/ops/pdf/studio-types";
import { cn } from "@/lib/utils";

type Props = {
  pages: PdfPageItem[];
  activeIndex: number;
  selectedIds: Set<string>;
  thumbs: Record<string, string>;
  onSelectPage: (index: number) => void;
  onToggleSelect: (id: string) => void;
  onMovePage: (index: number, delta: -1 | 1) => void;
  onRotatePage: (index: number) => void;
  onDuplicatePage: (index: number) => void;
  onDeletePage: (index: number) => void;
  onAddBlankPage: () => void;
  onMergePdf: () => void;
};

export function PdfPageStrip({
  pages,
  activeIndex,
  selectedIds,
  thumbs,
  onSelectPage,
  onToggleSelect,
  onMovePage,
  onRotatePage,
  onDuplicatePage,
  onDeletePage,
  onAddBlankPage,
  onMergePdf,
}: Props) {
  return (
    <div className="shrink-0 border-t border-line bg-paper/70 px-3 py-2">
      <div className="flex items-stretch gap-2 overflow-x-auto pb-1">
        {pages.map((page, index) => {
          const isActive = index === activeIndex;
          const isSelected = selectedIds.has(page.id);
          const thumbKey = `${page.sourceId}:${page.sourcePageIndex}`;
          const thumbUrl = page.sourceId === "blank" ? null : thumbs[thumbKey];

          return (
            <div
              key={page.id}
              className={cn(
                "group relative flex w-[84px] shrink-0 flex-col overflow-hidden rounded-lg border bg-card transition",
                isActive
                  ? "border-brand ring-1 ring-brand/40"
                  : isSelected
                    ? "border-ink/50"
                    : "border-line hover:border-ink/30",
              )}
            >
              <button
                type="button"
                onClick={() => onSelectPage(index)}
                className="relative flex h-[92px] w-full items-center justify-center overflow-hidden bg-paper-2/40 p-1.5"
                aria-label={`Open page ${index + 1}`}
              >
                {thumbUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={thumbUrl}
                    alt={`Page ${index + 1}`}
                    style={{
                      transform: page.rotation
                        ? `rotate(${page.rotation}deg)`
                        : undefined,
                    }}
                    className="max-h-full max-w-full bg-white object-contain shadow-sm transition-transform"
                  />
                ) : (
                  <span className="flex h-[74px] w-[54px] items-center justify-center rounded-[2px] border border-line bg-white font-mono text-[8px] text-muted/60 shadow-sm">
                    {page.sourceId === "blank" ? "BLANK" : `P${index + 1}`}
                  </span>
                )}

                {page.annotations.length > 0 && (
                  <span
                    title={`${page.annotations.length} annotation(s)`}
                    className="absolute right-1 bottom-1 rounded-full bg-brand px-1.5 py-0.5 font-mono text-[8px] font-semibold text-white"
                  >
                    {page.annotations.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSelect(page.id);
                }}
                aria-pressed={isSelected}
                aria-label={`Select page ${index + 1}`}
                className={cn(
                  "absolute top-1 left-1 flex h-4 w-4 items-center justify-center rounded border text-[9px] transition",
                  isSelected
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-card/90 text-transparent group-hover:text-muted/60",
                )}
              >
                ✓
              </button>

              <div className="flex items-center justify-between border-t border-line bg-card px-1.5 py-1">
                <span className="font-mono text-[9px] text-muted">
                  {index + 1}
                  {page.rotation ? `·${page.rotation}°` : ""}
                </span>
                <div className="flex items-center gap-0.5 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onMovePage(index, -1)}
                    aria-label="Move page left"
                    className="rounded p-0.5 text-muted hover:text-ink"
                  >
                    <ChevronLeft className="h-2.5 w-2.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === pages.length - 1}
                    onClick={() => onMovePage(index, 1)}
                    aria-label="Move page right"
                    className="rounded p-0.5 text-muted hover:text-ink"
                  >
                    <ChevronRight className="h-2.5 w-2.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRotatePage(index)}
                    aria-label="Rotate page 90 degrees"
                    className="rounded p-0.5 text-muted hover:text-ink"
                  >
                    <RotateCw className="h-2.5 w-2.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicatePage(index)}
                    aria-label="Duplicate page"
                    className="rounded p-0.5 text-muted hover:text-ink"
                  >
                    <Copy className="h-2.5 w-2.5" />
                  </button>
                  <button
                    type="button"
                    disabled={pages.length <= 1}
                    onClick={() => onDeletePage(index)}
                    aria-label="Delete page"
                    className="rounded p-0.5 text-muted hover:text-coral"
                  >
                    <Trash2 className="h-2.5 w-2.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        <div className="flex shrink-0 flex-col gap-1.5">
          <button
            type="button"
            onClick={onAddBlankPage}
            className="flex flex-1 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-line bg-card/70 px-3 text-[10px] text-muted transition hover:border-ink/40 hover:text-ink"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Blank</span>
          </button>
          <button
            type="button"
            onClick={onMergePdf}
            className="flex flex-1 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-line bg-card/70 px-3 text-[10px] text-muted transition hover:border-ink/40 hover:text-ink"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            <span>Merge</span>
          </button>
        </div>
      </div>
    </div>
  );
}
