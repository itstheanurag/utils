"use client";

import { Upload } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type StudioLandingFeature = {
  icon: LucideIcon;
  title: string;
  copy: string;
};

export function StudioLanding({
  eyebrow,
  title,
  description,
  accept,
  features,
  icon: Icon,
  iconBadge: IconBadge,
  chooseLabel,
  onChoose,
  onDrop,
  secondary,
  dragging,
  onDraggingChange,
  footnote = "Load once · apply any action · export",
  trailing = "Undo any step",
}: {
  eyebrow: string;
  title: string;
  description: string;
  accept: string;
  features: StudioLandingFeature[];
  icon: LucideIcon;
  iconBadge?: LucideIcon;
  chooseLabel: string;
  onChoose: () => void;
  onDrop: (files: FileList | null) => void;
  secondary?: ReactNode;
  dragging: boolean;
  onDraggingChange: (dragging: boolean) => void;
  footnote?: string;
  trailing?: string;
}) {
  const Badge = IconBadge ?? Upload;

  return (
    <div className="relative flex h-full min-h-[540px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-ink/10 bg-paper-2/20 px-4 py-10 sm:px-8">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(rgba(28,24,19,0.10) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[380px] w-[680px] -translate-x-1/2 rounded-full bg-lime/25 blur-[110px]"
      />
      <div className="relative w-full max-w-[600px]">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="mono-label text-muted/70">{eyebrow}</p>
            <h1 className="serif mt-2 text-[28px] leading-none tracking-[-0.03em] text-ink">
              {title}
            </h1>
          </div>
          <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" />
            Local only
          </span>
        </div>

        <div
          onDragOver={(event) => {
            event.preventDefault();
            onDraggingChange(true);
          }}
          onDragLeave={() => onDraggingChange(false)}
          onDrop={(event) => {
            event.preventDefault();
            onDraggingChange(false);
            onDrop(event.dataTransfer.files);
          }}
          className={cn(
            "group relative mt-5 rounded-2xl border bg-card p-1.5 shadow-[0_24px_60px_-40px_rgba(20,21,15,0.45)] transition",
            dragging ? "border-ink/40" : "border-ink/15",
          )}
        >
          <div
            className={cn(
              "relative flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-12 text-center transition",
              dragging
                ? "border-ink bg-lime/15"
                : "border-ink/15 bg-paper/50 group-hover:border-ink/25",
            )}
          >
            <span className="pointer-events-none absolute left-3 top-3 h-4 w-4 rounded-tl border-l border-t border-ink/25" />
            <span className="pointer-events-none absolute right-3 top-3 h-4 w-4 rounded-tr border-r border-t border-ink/25" />
            <span className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 rounded-bl border-b border-l border-ink/25" />
            <span className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 rounded-br border-b border-r border-ink/25" />

            <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-ink/10 bg-card shadow-[0_10px_24px_-16px_rgba(20,21,15,0.5)]">
              <Icon className="h-5 w-5 text-ink/70" />
              <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-lime text-ink">
                <Badge className="h-3 w-3" />
              </span>
            </span>
            <p className="mt-5 text-[15px] font-medium tracking-[-0.01em]">
              {dragging ? "Drop to open the studio" : `Drop ${accept} here`}
            </p>
            <p className="mt-1.5 max-w-[340px] text-[11.5px] leading-relaxed text-muted">
              {description}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={onChoose}
                className="depth-ink inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[11px] font-medium text-paper transition hover:bg-ink-soft"
              >
                <Upload className="h-3.5 w-3.5 text-lime" /> {chooseLabel}
              </button>
              {secondary}
            </div>
          </div>
        </div>

        <div className="mt-4 grid overflow-hidden rounded-xl border border-line bg-card/60 sm:grid-cols-3">
          {features.map((item, index) => (
            <div key={item.title} className="p-3.5">
              <div className="flex items-center justify-between">
                <item.icon className="h-3.5 w-3.5 text-muted" />
                <span className="font-mono text-[9px] text-muted/50">
                  0{index + 1}
                </span>
              </div>
              <p className="mt-3 text-[11px] font-medium">{item.title}</p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-muted">
                {item.copy}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted/70">
          <span>{footnote}</span>
          <span>{trailing}</span>
        </p>
      </div>
    </div>
  );
}
