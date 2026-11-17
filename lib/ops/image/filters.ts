/** Shared by the editor previews and exported pixels. */
export const IMAGE_FILTERS = [
  { id: "original", label: "Original", css: "none" },
  {
    id: "warm",
    label: "Warm",
    css: "saturate(1.08) sepia(0.16) contrast(1.03)",
  },
  {
    id: "cool",
    label: "Cool",
    css: "saturate(1.05) hue-rotate(8deg) brightness(1.03)",
  },
  {
    id: "cinematic",
    label: "Cinema",
    css: "contrast(1.12) saturate(0.88) sepia(0.12)",
  },
  {
    id: "fade",
    label: "Faded",
    css: "contrast(0.9) brightness(1.1) saturate(0.82) sepia(0.12)",
  },
  {
    id: "noir",
    label: "Noir",
    css: "grayscale(1) contrast(1.25) brightness(0.95)",
  },
  { id: "vivid", label: "Vivid", css: "saturate(1.35) contrast(1.08)" },
  {
    id: "vintage",
    label: "Vintage",
    css: "sepia(0.45) contrast(0.92) brightness(1.08) saturate(0.85)",
  },
  { id: "grayscale", label: "Mono", css: "grayscale(1)" },
  { id: "sepia", label: "Sepia", css: "sepia(1)" },
] as const;

export function imageFilterCss(preset: string) {
  return IMAGE_FILTERS.find((filter) => filter.id === preset)?.css ?? "none";
}

export function imageAdjustmentCss(values: Record<string, unknown>) {
  return `brightness(${Number(values.brightness ?? 100) / 100}) contrast(${Number(values.contrast ?? 100) / 100}) saturate(${Number(values.saturation ?? 100) / 100})`;
}
