export type StudioOutput = {
  blob?: Blob;
  filename?: string;
  text?: string;
  previewUrl?: string;
  meta?: string;
};

export type StudioAssetInfo = {
  name: string;
  detail?: string;
};

/**
 * Operations that read a range from the timeline. The studio keeps one range
 * per asset so switching actions never loses the in/out points.
 */
export const RANGE_OPS = new Set([
  "trim",
  "cut",
  "caption",
  "zoom",
  "crop",
  "compress",
  "resize",
  "rotate",
  "speed",
  "mute",
  "watermark",
  "webm",
  "gif",
]);

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}
