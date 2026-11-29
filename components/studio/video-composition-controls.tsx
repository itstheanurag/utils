"use client";
import Link from "next/link";
import { ExternalLink, Upload } from "lucide-react";
import { BackgroundPicker } from "./background-picker";
import { IMAGE_FILTERS } from "@/lib/ops/image/filters";
import {
  MAX_BACKGROUND_SIZE,
  type Composition,
} from "@/lib/ops/video/composition";
import type { Field } from "@/lib/ops/forms";
import { FieldInput } from "@/components/workspace/shared/ui";
import { parseSubtitles } from "@/lib/ops/subtitle-ops";

export const COMPOSITION_TOOLS = new Set([
  "trim",
  "crop",
  "resize",
  "speed",
  "mute",
  "watermark",
  "composition",
  "background",
  "text",
  "subtitles",
  "sound",
]);
export const COMPOSITION_DETAILS: Record<
  string,
  { title: string; description: string; run: string; tip: string }
> = {
  trim: {
    title: "Trim to a selection",
    description:
      "Drag the in and out handles on the timeline — Export video will only render the selected range.",
    run: "Export video",
    tip: "Your trim range stays active across Frame, Background, Crop, and Speed.",
  },
  resize: {
    title: "Resize output",
    description:
      "Pick the output resolution for Export video. Live preview stays sharp.",
    run: "Export video",
    tip: "Choose Original to keep your recording's exact native pixels.",
  },
  mute: {
    title: "Mute clip audio",
    description:
      "Silence the original recording audio in real time — applied when you export.",
    run: "Export video",
    tip: "You can still layer a Soundtrack even when original audio is muted.",
  },
  watermark: {
    title: "Live watermark",
    description:
      "Add a corner or centered watermark that previews live on the video.",
    run: "Export video",
    tip: "Watermarks are burned into the exported video when you click Export video.",
  },
  speed: {
    title: "Playback speed",
    description:
      "Preview speed changes live — applied when you export the video.",
    run: "Export video",
    tip: "2× plays twice as fast and halves the exported duration.",
  },
  crop: {
    title: "Crop the picture",
    description:
      "Drag the box directly on the preview or pick an aspect preset.",
    run: "Render composition",
    tip: "Crop and frame settings stay together when you switch tools.",
  },
  composition: {
    title: "Frame your video",
    description:
      "Preview frame, size, roundness, and shadow live — export only when ready.",
    run: "Render composition",
    tip: "All frame and background changes preview in real time.",
  },
  background: {
    title: "Set the scene",
    description:
      "Use a colour, gradient, blurred clip, image or video behind your footage.",
    run: "Render composition",
    tip: "Choose a frame and add padding to reveal the background. Background video loops silently.",
  },
  text: {
    title: "Add timed text",
    description:
      "Place a title over your video, with its own start and end times.",
    run: "Render composition",
    tip: "Times refer to the source timeline. Text stays editable until you render.",
  },
  subtitles: {
    title: "Subtitles that stay",
    description: "Import SRT or WebVTT captions, or paste and edit them here.",
    run: "Render composition",
    tip: "Subtitles are burned into the video at their cue times. Speech transcription is not included.",
  },
  sound: {
    title: "Mix your soundtrack",
    description:
      "Keep, lower or mute the clip audio and layer a music or voiceover file.",
    run: "Render composition",
    tip: "The added track starts at its timeline offset and stops when the clip ends.",
  },
};
export function VideoCompositionControls({
  action,
  value,
  onChange,
  background,
  music,
  onBackground,
  onMusic,
}: {
  action: string;
  value: Composition;
  onChange: (key: keyof Composition, value: string | number) => void;
  background?: File;
  music?: File;
  onBackground: (f?: File) => void;
  onMusic: (f?: File) => void;
}) {
  const fields: Record<string, Field[]> = {
    watermark: [
      {
        key: "watermarkText",
        label: "Watermark text",
        type: "text",
        placeholder: "e.g. Created with utils.sbs",
      },
      {
        key: "watermarkPosition",
        label: "Position",
        type: "select",
        options: [
          { value: "bottom-right", label: "Bottom right" },
          { value: "bottom-left", label: "Bottom left" },
          { value: "top-right", label: "Top right" },
          { value: "top-left", label: "Top left" },
          { value: "center", label: "Center" },
        ],
      },
      { key: "watermarkColor", label: "Colour", type: "color" },
      {
        key: "watermarkSize",
        label: "Size",
        type: "range",
        min: 14,
        max: 64,
        step: 2,
        suffix: "px",
      },
    ],
    speed: [
      {
        key: "speed",
        label: "Speed",
        type: "range",
        min: 0.25,
        max: 4,
        step: 0.25,
        suffix: "×",
      },
    ],
    crop: [
      ...["cropX", "cropY"].map((key, i) => ({
        key,
        label: i ? "Top offset" : "Left offset",
        type: "range" as const,
        min: 0,
        max: 95,
        step: 1,
        suffix: "%",
      })),
      ...["cropWidth", "cropHeight"].map((key, i) => ({
        key,
        label: i ? "Visible height" : "Visible width",
        type: "range" as const,
        min: 5,
        max: 100,
        step: 1,
        suffix: "%",
      })),
    ],
    composition: [
      {
        key: "ratio",
        label: "Canvas format",
        type: "select",
        options: ["original", "16:9", "9:16", "1:1", "4:3", "4:5", "16:10"].map(
          (value) => ({
            value,
            label: value === "original" ? "Original" : value,
          }),
        ),
      },
      {
        key: "outputSize",
        label: "Background size",
        type: "range",
        min: 640,
        max: MAX_BACKGROUND_SIZE,
        step: 10,
        suffix: "px",
      },
      {
        key: "frame",
        label: "Frame style",
        type: "select",
        options: [
          { value: "none", label: "Clean" },
          { value: "rounded", label: "Rounded frame" },
          { value: "glass", label: "Glass bezel" },
          { value: "browser", label: "Browser window" },
          { value: "device", label: "Device bezel" },
        ],
      },
      {
        key: "filter",
        label: "Colour look",
        type: "select",
        options: IMAGE_FILTERS.map(({ id, label }) => ({
          value: id,
          label,
        })),
      },
      {
        key: "padding",
        label: "Padding",
        type: "range",
        min: 0,
        max: 30,
        step: 1,
        suffix: "%",
      },
      {
        key: "radius",
        label: "Corner roundness",
        type: "range",
        min: 0,
        max: 20,
        step: 1,
        suffix: "%",
      },
    ],
    background: [
      {
        key: "background",
        label: "Background",
        type: "select",
        options: [
          { value: "color", label: "Solid colour" },
          { value: "gradient", label: "Gradient" },
          { value: "blur", label: "Blurred video" },
          { value: "media", label: "Image or video file" },
        ],
      },
      { key: "color", label: "Background colour", type: "color" },
      ...(value.background === "gradient"
        ? [{ key: "color2", label: "Second colour", type: "color" as const }]
        : []),
      {
        key: "blur",
        label: "Background blur",
        type: "range",
        min: 0,
        max: 5,
        step: 0.1,
        suffix: "%",
      },
    ],
    text: [
      { key: "text", label: "Text", type: "textarea" },
      {
        key: "textStart",
        label: "Show from",
        type: "number",
        min: 0,
        step: 0.1,
        suffix: "sec",
      },
      {
        key: "textEnd",
        label: "Hide at",
        type: "number",
        min: 0,
        step: 0.1,
        suffix: "sec",
      },
      {
        key: "textY",
        label: "Vertical position",
        type: "range",
        min: 5,
        max: 95,
        step: 1,
        suffix: "%",
      },
      {
        key: "textSize",
        label: "Text size",
        type: "range",
        min: 1,
        max: 12,
        step: 0.5,
        suffix: "%",
      },
      { key: "textColor", label: "Text colour", type: "color" },
    ],
    subtitles: [
      { key: "subtitles", label: "SRT / WebVTT cues", type: "textarea" },
      {
        key: "subtitleSize",
        label: "Subtitle size",
        type: "range",
        min: 1,
        max: 8,
        step: 0.5,
        suffix: "%",
      },
    ],
    sound: [
      {
        key: "sourceVolume",
        label: "Original audio",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        suffix: "%",
      },
      {
        key: "musicVolume",
        label: "Added audio",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        suffix: "%",
      },
      {
        key: "musicStart",
        label: "Added audio starts at",
        type: "number",
        min: 0,
        step: 0.1,
        suffix: "sec",
      },
    ],
  };
  return (
    <div className="mt-4 space-y-4">
      {action === "subtitles" && (
        <div className="space-y-2">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-ink/25 bg-paper/70 px-3 py-2.5 text-xs font-medium text-ink transition hover:border-ink/50 hover:bg-paper">
            <Upload className="h-3.5 w-3.5 text-muted" />
            <span>Import .SRT or .VTT file</span>
            <input
              type="file"
              accept=".srt,.vtt,text/plain,text/vtt"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) onChange("subtitles", await f.text());
                e.target.value = "";
              }}
            />
          </label>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <Link
              href="/studio/subtitles"
              className="inline-flex items-center gap-1 font-medium text-brand hover:underline"
            >
              Open Subtitle Studio <ExternalLink className="h-3 w-3" />
            </Link>
            <span className="text-line">·</span>
            <Link
              href="/category/subtitle"
              className="text-muted hover:text-ink hover:underline"
            >
              Subtitle tools
            </Link>
          </div>
        </div>
      )}
      {action === "watermark" && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted">Style</span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                ["pill", "Pill badge"],
                ["clean", "Clean"],
                ["glass", "Glass"],
                ["outline", "Outlined"],
                ["diagonal", "Diagonal"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => onChange("watermarkStyle", id)}
                className={
                  "rounded-lg border py-1.5 text-[10px] font-medium transition " +
                  ((value.watermarkStyle || "pill") === id
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-card text-muted hover:text-ink")
                }
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
      {action === "mute" && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                ["Keep audio", 100],
                ["Muted", 0],
              ] as const
            ).map(([label, vol]) => {
              const active =
                vol === 0 ? value.sourceVolume === 0 : value.sourceVolume > 0;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => onChange("sourceVolume", vol)}
                  className={
                    "rounded-lg border py-2 text-[11px] font-medium transition " +
                    (active
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-card text-muted hover:text-ink")
                  }
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}
      {action === "resize" && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted">Output resolution</span>
            <span className="font-mono text-[10px] text-ink">
              {value.outputSize > 0 ? `${value.outputSize}px` : "Original"}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {(
              [
                [0, "Orig"],
                [1280, "720p"],
                [1920, "1080p"],
                [2560, "2K"],
              ] as const
            ).map(([px, label]) => (
              <button
                key={px}
                type="button"
                onClick={() => onChange("outputSize", px)}
                className={
                  "rounded-lg border py-1.5 font-mono text-[10px] font-medium transition " +
                  (value.outputSize === px
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-card text-muted hover:text-ink")
                }
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
      {action === "speed" && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted">Quick speed</span>
            <span className="font-mono text-[10px] text-ink">
              {value.speed}×
            </span>
          </div>
          <div className="grid grid-cols-6 gap-1">
            {[0.5, 1, 1.25, 1.5, 2, 3].map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => onChange("speed", rate)}
                className={
                  "rounded-lg border py-1.5 font-mono text-[10px] font-medium transition " +
                  (value.speed === rate
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-card text-muted hover:text-ink")
                }
              >
                {rate}×
              </button>
            ))}
          </div>
        </div>
      )}
      {action === "crop" && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted">Crop aspect</span>
            <button
              type="button"
              onClick={() => {
                onChange("cropX", 0);
                onChange("cropY", 0);
                onChange("cropWidth", 100);
                onChange("cropHeight", 100);
              }}
              className="text-[10px] font-medium text-brand hover:underline"
            >
              Reset crop
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                ["free", "Free", null],
                ["16:9", "16:9", 16 / 9],
                ["9:16", "9:16", 9 / 16],
                ["1:1", "1:1", 1],
                ["4:3", "4:3", 4 / 3],
                ["4:5", "4:5", 4 / 5],
              ] as const
            ).map(([id, label, targetAspect]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (!targetAspect) {
                    onChange("cropX", 0);
                    onChange("cropY", 0);
                    onChange("cropWidth", 100);
                    onChange("cropHeight", 100);
                    return;
                  }
                  let w = 100;
                  let h = 100 / targetAspect;
                  if (h > 100) {
                    h = 100;
                    w = 100 * targetAspect;
                  }
                  onChange("cropWidth", Math.round(w));
                  onChange("cropHeight", Math.round(h));
                  onChange("cropX", Math.round((100 - w) / 2));
                  onChange("cropY", Math.round((100 - h) / 2));
                }}
                className="rounded-lg border border-line bg-card py-1.5 font-mono text-[10px] font-medium text-ink transition hover:border-ink/40"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
      {action === "composition" && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-muted">Shadow</span>
              <span className="font-mono text-[10px] text-ink">
                {value.shadow}%
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {(
                [
                  ["None", 0],
                  ["Soft", 20],
                  ["Med", 45],
                  ["Deep", 70],
                  ["Max", 95],
                ] as const
              ).map(([label, amount]) => {
                const active = Math.abs(value.shadow - amount) < 10;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => onChange("shadow", amount)}
                    className={
                      "rounded-lg border py-1.5 text-[10px] font-medium transition " +
                      (active
                        ? "border-ink bg-ink text-paper"
                        : "border-line bg-card text-muted hover:text-ink")
                    }
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-muted">Size preset</span>
              <span className="font-mono text-[10px] text-ink">
                {value.outputSize > 0
                  ? `${value.outputSize}px max`
                  : "Original"}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {(
                [
                  [0, "Orig"],
                  [1280, "1280"],
                  [1920, "1920"],
                  [2560, "2560"],
                  [3650, "3650"],
                ] as const
              ).map(([px, label]) => (
                <button
                  key={px}
                  type="button"
                  onClick={() => onChange("outputSize", px)}
                  className={
                    "rounded-lg border py-1.5 font-mono text-[10px] font-medium transition " +
                    (value.outputSize === px
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-card text-muted hover:text-ink")
                  }
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-muted">Video space</span>
              <span className="font-mono text-[10px] text-ink">
                {Math.max(40, Math.round(100 - value.padding * 2))}%
              </span>
            </div>
            <div className="grid grid-cols-6 gap-1">
              {[50, 60, 70, 80, 90, 100].map((size) => {
                const targetPadding = (100 - size) / 2;
                const active = Math.abs(value.padding - targetPadding) < 0.5;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => onChange("padding", targetPadding)}
                    className={
                      "rounded-lg border py-1.5 font-mono text-[10px] font-medium transition " +
                      (active
                        ? "border-ink bg-ink text-paper"
                        : "border-line bg-card text-muted hover:text-ink")
                    }
                  >
                    {size}%
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {action === "background" && (
        <BackgroundPicker
          value={
            value.background.startsWith("preset:")
              ? value.background.slice(7)
              : ""
          }
          onChange={(id) => {
            onChange("background", id ? `preset:${id}` : "color");
            if (id && value.padding === 0) onChange("padding", 8);
          }}
          color={value.color}
          onColor={(color) => {
            onChange("background", "color");
            onChange("color", color);
          }}
        />
      )}
      {fields[action]
        ?.filter(
          (field) =>
            !(
              action === "background" &&
              value.background.startsWith("preset:") &&
              ["background", "color"].includes(field.key)
            ),
        )
        .map((field) => (
          <FieldInput
            key={field.key}
            field={field}
            value={value[field.key as keyof Composition]}
            onChange={(v) => {
              onChange(field.key as keyof Composition, v as string | number);
              if (
                field.key === "frame" &&
                v !== "none" &&
                value.padding === 0
              ) {
                onChange("padding", 8);
              }
            }}
          />
        ))}
      {action === "subtitles" && (
        <p className="text-xs text-muted">
          {parseSubtitles(value.subtitles).length} timed cues
          {value.subtitles && !parseSubtitles(value.subtitles).length
            ? " — no valid cues found. Use timestamps such as 00:00:01,000 --> 00:00:03,000."
            : ""}
        </p>
      )}
      {action === "background" && value.background === "media" && (
        <div className="space-y-1.5">
          <span className="block text-[11px] font-medium text-ink/75">
            Background image or video
          </span>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-ink/25 bg-paper/70 px-3 py-2.5 text-xs font-medium text-ink transition hover:border-ink/50 hover:bg-paper">
            <Upload className="h-3.5 w-3.5 text-muted" />
            <span className="truncate">
              {background?.name ?? "Choose image or video"}
            </span>
            <input
              type="file"
              accept="image/*,video/*"
              className="sr-only"
              onChange={(e) => onBackground(e.target.files?.[0])}
            />
          </label>
        </div>
      )}
      {action === "sound" && (
        <div className="space-y-2">
          <span className="block text-[11px] font-medium text-ink/75">
            Music or voiceover
          </span>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-ink/25 bg-paper/70 px-3 py-2.5 text-xs font-medium text-ink transition hover:border-ink/50 hover:bg-paper">
            <Upload className="h-3.5 w-3.5 text-muted" />
            <span className="truncate">
              {music?.name ?? "Choose audio file"}
            </span>
            <input
              type="file"
              accept="audio/*"
              className="sr-only"
              onChange={(e) => onMusic(e.target.files?.[0])}
            />
          </label>
          {music && (
            <button
              type="button"
              onClick={() => onMusic(undefined)}
              className="text-xs text-brand hover:underline"
            >
              Remove added audio
            </button>
          )}
        </div>
      )}
    </div>
  );
}
