export const POLAROID_PRESETS = [
  {
    id: "classic",
    label: "Classic",
    color: "#fbfaf5",
    ink: "#2a2a26",
    frame: 0.06,
    bottom: 4.5,
    filter: "none",
  },
  {
    id: "vintage",
    label: "Vintage",
    color: "#ead8b8",
    ink: "#594331",
    frame: 0.075,
    bottom: 4,
    filter: "sepia(0.25) saturate(0.85)",
  },
  {
    id: "midnight",
    label: "Midnight",
    color: "#292522",
    ink: "#f8f3e9",
    frame: 0.06,
    bottom: 4.5,
    filter: "none",
  },
  {
    id: "blush",
    label: "Blush",
    color: "#f4dcd9",
    ink: "#704344",
    frame: 0.06,
    bottom: 4.5,
    filter: "none",
  },
  {
    id: "sage",
    label: "Sage",
    color: "#dce5d5",
    ink: "#3d5038",
    frame: 0.06,
    bottom: 4.5,
    filter: "none",
  },
  {
    id: "minimal",
    label: "Minimal",
    color: "#ffffff",
    ink: "#2a2a26",
    frame: 0.035,
    bottom: 3,
    filter: "none",
  },
] as const;

type Options = Record<string, string | number | boolean | undefined>;

/** Render thumbnails, the live canvas and exports with the same frame geometry. */
export function renderPolaroid(
  image: HTMLImageElement,
  options: Options,
  maxSize?: number,
) {
  const preset =
    POLAROID_PRESETS.find((item) => item.id === options.preset) ??
    POLAROID_PRESETS[0];
  const frame = Math.max(
    1,
    Math.round(
      Math.min(image.naturalWidth, image.naturalHeight) * preset.frame,
    ),
  );
  const bottom = Math.round(frame * preset.bottom);
  const width = image.naturalWidth + frame * 2;
  const height = image.naturalHeight + frame + bottom;
  const scale = maxSize ? Math.min(1, maxSize / Math.max(width, height)) : 1;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available in this browser.");
  ctx.scale(canvas.width / width, canvas.height / height);
  // Retain support for older standalone tool callers with a custom colour.
  ctx.fillStyle =
    !options.preset && options.color ? String(options.color) : preset.color;
  ctx.fillRect(0, 0, width, height);
  ctx.filter = preset.filter;
  ctx.drawImage(image, frame, frame, image.naturalWidth, image.naturalHeight);
  ctx.filter = "none";
  const caption = String(options.caption ?? "");
  if (caption) {
    ctx.fillStyle = preset.ink;
    ctx.font = `${Math.max(10, Math.round(frame * 1.1))}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      caption,
      width / 2,
      image.naturalHeight + frame + bottom * 0.55,
      width - frame * 2,
    );
  }
  return canvas;
}
