"use client";
import { BackgroundPicker } from "./background-picker";
import { IMAGE_FILTERS } from "@/lib/ops/image/filters";
import type { Composition } from "@/lib/ops/video/composition";
import type { Field } from "@/lib/ops/forms";
import { FieldInput } from "@/components/workspace/shared/ui";
import { parseSubtitles } from "@/lib/ops/subtitle-ops";

export const COMPOSITION_TOOLS = new Set([
  "crop",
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
  crop: {
    title: "Crop the picture",
    description:
      "Choose the visible portion of your clip. The shaded areas are removed from the composition.",
    run: "Render composition",
    tip: "Crop and frame settings stay together when you switch tools.",
  },
  composition: {
    title: "Frame your video",
    description:
      "Fit your clip into a social format, browser window or device frame.",
    run: "Render composition",
    tip: "Padding leaves room for your background. Exports include every composition layer.",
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
      {
        key: "shadow",
        label: "Elevation shadow",
        type: "range",
        min: 0,
        max: 100,
        step: 5,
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
        <label className="block text-xs text-muted">
          Import subtitle file
          <input
            type="file"
            accept=".srt,.vtt,text/plain,text/vtt"
            className="mt-2 block w-full text-xs"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) onChange("subtitles", await f.text());
              e.target.value = "";
            }}
          />
        </label>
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
            onChange={(v) =>
              onChange(field.key as keyof Composition, v as string | number)
            }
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
        <label className="block text-xs text-muted">
          Background image or video
          <input
            type="file"
            accept="image/*,video/*"
            className="mt-2 block w-full text-xs"
            onChange={(e) => onBackground(e.target.files?.[0])}
          />
          <span className="mt-2 block">
            {background?.name ?? "No background selected"}
          </span>
        </label>
      )}
      {action === "sound" && (
        <>
          <label className="block text-xs text-muted">
            Music or voiceover
            <input
              type="file"
              accept="audio/*"
              className="mt-2 block w-full text-xs"
              onChange={(e) => onMusic(e.target.files?.[0])}
            />
            <span className="mt-2 block">
              {music?.name ?? "No added audio"}
            </span>
          </label>
          {music && (
            <button
              type="button"
              onClick={() => onMusic(undefined)}
              className="text-xs text-brand"
            >
              Remove added audio
            </button>
          )}
        </>
      )}
    </div>
  );
}
