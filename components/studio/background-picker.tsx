"use client";
import { useState } from "react";
import { Check } from "lucide-react";
import {
  BACKGROUND_PRESETS,
  backgroundFamily,
  backgroundPresetCss,
  findBackgroundPreset,
} from "@/lib/studio/background-presets";
import { cn } from "@/lib/utils";
export function BackgroundPicker({
  value,
  onChange,
  color,
  onColor,
}: {
  value?: string;
  onChange: (id: string) => void;
  color?: string;
  onColor?: (color: string) => void;
}) {
  const [tab, setTab] = useState<"wallpaper" | "gradient" | "color">(
    findBackgroundPreset(value ?? "")?.kind ?? "wallpaper",
  );
  const [family, setFamily] = useState(() => {
    const selected = findBackgroundPreset(value ?? "");
    return selected?.kind === "wallpaper"
      ? backgroundFamily(selected)
      : "Studio";
  });
  return (
    <section aria-label="Background presets" className="space-y-3">
      <div
        role="group"
        aria-label="Background type"
        className="flex rounded-xl bg-paper-2 p-1"
      >
        {(
          [
            ["wallpaper", "Wallpapers"],
            ["gradient", "Gradients"],
            ...(onColor ? [["color", "Color"]] : []),
          ] as [typeof tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => {
              setTab(id);
              if (id === "color") onChange("");
            }}
            className={cn(
              "min-w-0 flex-1 rounded-lg px-2 py-2 text-xs font-medium transition",
              tab === id
                ? "bg-card text-ink shadow-sm"
                : "text-muted hover:text-ink",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "wallpaper" && (
        <div
          role="group"
          aria-label="Wallpaper style"
          className="flex flex-wrap gap-1"
        >
          {["Studio", "Ribbons", "Aurora", "Mesh", "Landscape"].map((f) => (
            <button
              type="button"
              key={f}
              aria-pressed={family === f}
              onClick={() => setFamily(f)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[10px] transition-colors active:scale-[0.96]",
                family === f
                  ? "border-brand/30 bg-brand-soft text-brand"
                  : "border-line text-muted hover:text-ink",
              )}
            >
              {f}
            </button>
          ))}
        </div>
      )}
      {tab === "color" ? (
        <div className="flex flex-wrap gap-2">
          {[
            "#141311",
            "#1c212b",
            "#172521",
            "#2a1c17",
            "#f4ede4",
            "#ffffff",
            "#e7b6c7",
            "#b8d6cf",
            "#c8cff4",
          ].map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Background ${c}`}
              onClick={() => onColor?.(c)}
              className={cn(
                "size-8 rounded-full border border-line transition-transform duration-150 active:scale-[0.94]",
                color?.toLowerCase() === c && "ring-2 ring-brand ring-offset-2 ring-offset-paper",
              )}
              style={{ background: c }}
            />
          ))}
          <label className="flex items-center gap-2 text-xs text-muted">
            Custom
            <input
              aria-label="Custom background color"
              type="color"
              value={color ?? "#f4ede4"}
              onChange={(e) => onColor?.(e.target.value)}
              className="size-8 cursor-pointer"
            />
          </label>
        </div>
      ) : (
        <div className="grid grid-cols-5 gap-2.5">
          {BACKGROUND_PRESETS.filter(
            (p) =>
              p.kind === tab &&
              (tab !== "wallpaper" || backgroundFamily(p) === family),
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              aria-label={p.name}
              title={p.name}
              aria-pressed={value === p.id}
              onClick={() => onChange(p.id)}
              className={cn(
                "relative aspect-square rounded-lg border border-ink/10 bg-cover transition-transform duration-150 hover:scale-105 active:scale-[0.95]",
                value === p.id &&
                  "ring-2 ring-brand ring-offset-2 ring-offset-paper",
              )}
              style={{ backgroundImage: backgroundPresetCss(p.id) }}
            >
              {value === p.id && (
                <span className="absolute right-0.5 bottom-0.5 rounded-full bg-white p-0.5 text-brand">
                  <Check size={10} />
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
