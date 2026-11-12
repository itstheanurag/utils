import type { CategoryTheme } from "./category-theme";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function hexToHsl(hex: string): [number, number, number] {
  const raw = hex.replace("#", "");
  const value =
    raw.length === 3
      ? raw
          .split("")
          .map((character) => character + character)
          .join("")
      : raw;

  const red = Number.parseInt(value.slice(0, 2), 16) / 255;
  const green = Number.parseInt(value.slice(2, 4), 16) / 255;
  const blue = Number.parseInt(value.slice(4, 6), 16) / 255;

  if ([red, green, blue].some((channel) => Number.isNaN(channel))) {
    return [28, 60, 52];
  }

  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  const lightness = (max + min) / 2;

  let hue = 0;
  if (delta !== 0) {
    if (max === red) hue = ((green - blue) / delta) % 6;
    else if (max === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }

  const saturation =
    delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));

  return [
    Math.round(hue),
    Math.round(saturation * 100),
    Math.round(lightness * 100),
  ];
}

/**
 * A quiet, top-left tint for a tool card. Cards in the same shelf keep the
 * category's hue family but shift a few degrees per position, so a long grid
 * never looks stamped from one gradient.
 */
export function toolCardBackground(
  theme: CategoryTheme,
  index: number,
): string {
  const [hue, saturation, lightness] = hexToHsl(theme.tile);
  const shiftedHue = (hue + (((index * 7) % 31) - 15) + 360) % 360;
  const shiftedSaturation = clamp(saturation + (((index * 3) % 9) - 4), 32, 88);
  const shiftedLightness = clamp(lightness + (((index * 5) % 7) - 3), 36, 68);
  const tint = `hsl(${shiftedHue} ${shiftedSaturation}% ${shiftedLightness}% /`;

  return `radial-gradient(85% 85% at 0% 0%, ${tint} 0.09) 0%, ${tint} 0.035) 42%, ${tint} 0) 72%)`;
}
