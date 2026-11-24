/** Shared by the editor previews and exported pixels. */
export const IMAGE_FILTERS = [
  { id: "original", label: "Original", css: "none" },
  {
    id: "editorial",
    label: "Editorial",
    css: "contrast(1.09) saturate(0.92) brightness(1.02) sepia(0.06)",
  },
  {
    id: "golden",
    label: "Golden hour",
    css: "saturate(1.18) sepia(0.22) brightness(1.04) contrast(1.04)",
  },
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
    id: "crisp",
    label: "Crisp studio",
    css: "contrast(1.16) saturate(1.1) brightness(1.03)",
  },
  {
    id: "matte",
    label: "Matte film",
    css: "contrast(0.86) brightness(1.08) saturate(0.88) sepia(0.08)",
  },
  {
    id: "moody",
    label: "Moody",
    css: "contrast(1.18) saturate(0.76) brightness(0.94) hue-rotate(-6deg)",
  },
  {
    id: "fade",
    label: "Faded",
    css: "contrast(0.9) brightness(1.1) saturate(0.82) sepia(0.12)",
  },
  {
    id: "high-key",
    label: "High key",
    css: "brightness(1.14) contrast(0.96) saturate(0.95)",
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
  const brightness = Number(values.brightness ?? 100) / 100;
  const contrast = Number(values.contrast ?? 100) / 100;
  const saturation = Number(values.saturation ?? 100) / 100;
  const warmth = Number(values.warmth ?? 0) / 100;
  const hue = Number(values.hue ?? 0);
  const parts = [
    `brightness(${brightness})`,
    `contrast(${contrast})`,
    `saturate(${saturation})`,
  ];
  if (warmth > 0) parts.push(`sepia(${warmth})`);
  if (hue !== 0) parts.push(`hue-rotate(${hue}deg)`);
  return parts.join(" ");
}
