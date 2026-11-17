"use client";

import { useEffect, useRef } from "react";
import { POLAROID_PRESETS, renderPolaroid } from "@/lib/ops/image/polaroid";

export function PolaroidPreview({
  image,
  preset,
  caption,
  thumbnail = false,
}: {
  image: HTMLImageElement;
  preset: string;
  caption: string;
  thumbnail?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const rendered = renderPolaroid(
      image,
      { preset, caption },
      thumbnail ? 240 : 1400,
    );
    canvas.width = rendered.width;
    canvas.height = rendered.height;
    canvas.getContext("2d")?.drawImage(rendered, 0, 0);
  }, [image, preset, caption, thumbnail]);
  return (
    <canvas
      ref={ref}
      role={thumbnail ? undefined : "img"}
      aria-hidden={thumbnail || undefined}
      aria-label={thumbnail ? undefined : "Polaroid frame preview"}
      className={
        thumbnail
          ? "max-h-32 max-w-full object-contain shadow-sm"
          : "h-auto max-h-[60dvh] w-auto max-w-full object-contain shadow-sm"
      }
    />
  );
}

export function PolaroidPresets({
  image,
  active,
  caption,
  onSelect,
}: {
  image: HTMLImageElement;
  active: string;
  caption: string;
  onSelect: (preset: string) => void;
}) {
  return (
    <div>
      <p className="mb-3 text-[11px] text-muted">Choose a ready-made frame</p>
      <div
        className="grid grid-cols-2 gap-3"
        aria-label="Polaroid frame presets"
      >
        {POLAROID_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            aria-pressed={active === preset.id}
            onClick={() => onSelect(preset.id)}
            className="group min-w-0 overflow-hidden rounded-lg border border-line bg-paper/50 p-2 text-left transition-colors hover:border-ink/30 aria-pressed:border-brand aria-pressed:bg-brand-soft"
          >
            <span className="flex h-32 items-center justify-center p-1">
              <PolaroidPreview
                image={image}
                preset={preset.id}
                caption={caption}
                thumbnail
              />
            </span>
            <span className="mt-2 block text-center text-[11px] font-medium text-ink group-aria-pressed:text-brand">
              {preset.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
