import type { Cue } from "../subtitle-ops";
import type { WhisperChunk } from "./whisper.worker";

const MAX_CUE_CHARS = 84;
const MAX_CUE_SECONDS = 7;
const MIN_CUE_SECONDS = 1.1;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Whisper segment timestamps are often 5–15 seconds long. Split each segment
 * into two-line, caption-sized cues and distribute its time by text length.
 */
export function whisperChunksToCues(
  chunks: WhisperChunk[],
  text: string,
  duration: number,
): Cue[] {
  const source: WhisperChunk[] = chunks.length
    ? chunks
    : [{ text, timestamp: [0, duration] }];
  const cues: Cue[] = [];
  let previousEnd = 0;

  for (const chunk of source) {
    const spoken = chunk.text.replace(/\s+/g, " ").trim();
    if (
      !spoken ||
      /^\[[^\]]*\]$/.test(spoken) ||
      /^\((?:music|applause|laughter|inaudible)[^)]*\)$/i.test(spoken)
    ) {
      continue;
    }

    const [rawStart, rawEnd] = chunk.timestamp ?? [null, null];
    const start = clamp(
      Number.isFinite(rawStart) ? (rawStart as number) : previousEnd,
      0,
      Math.max(0, duration),
    );
    const fallbackEnd = start + Math.max(1.5, spoken.length / 15);
    const end = Math.max(
      start + 0.3,
      clamp(
        Number.isFinite(rawEnd) ? (rawEnd as number) : fallbackEnd,
        0,
        duration || fallbackEnd,
      ),
    );
    const cueStart = Math.max(start, previousEnd);
    const spokenDuration = Math.max(0.3, end - cueStart);
    const secondsPerChar = spokenDuration / Math.max(1, spoken.length);

    // Greedily pack words into cues that fit two caption lines and stay short.
    const pieces: string[] = [];
    let current: string[] = [];
    for (const word of spoken.split(" ")) {
      const candidate = [...current, word].join(" ");
      if (
        current.length &&
        (candidate.length > MAX_CUE_CHARS ||
          candidate.length * secondsPerChar > MAX_CUE_SECONDS)
      ) {
        pieces.push(current.join(" "));
        current = [word];
      } else {
        current.push(word);
      }
    }
    if (current.length) pieces.push(current.join(" "));

    // Merge small leftovers into the previous piece instead of flashing them.
    const merged: string[] = [];
    for (const piece of pieces) {
      const last = merged[merged.length - 1];
      if (last) {
        const combined = `${last} ${piece}`;
        if (
          combined.length <= MAX_CUE_CHARS &&
          combined.length * secondsPerChar <= MAX_CUE_SECONDS &&
          piece.length * secondsPerChar < MIN_CUE_SECONDS
        ) {
          merged[merged.length - 1] = combined;
          continue;
        }
      }
      merged.push(piece);
    }

    const totalChars = merged.reduce((sum, piece) => sum + piece.length, 0);
    let cursor = cueStart;
    for (const [index, piece] of merged.entries()) {
      const share = (piece.length / Math.max(1, totalChars)) * spokenDuration;
      const cueEnd =
        index === merged.length - 1
          ? Math.max(cursor + 0.3, end)
          : Math.max(cursor + 0.4, cursor + share);
      cues.push({
        index: cues.length + 1,
        start: Math.round(cursor * 1000) / 1000,
        end: Math.round(Math.min(cueEnd, duration || cueEnd) * 1000) / 1000,
        text: piece,
      });
      cursor = cueEnd;
    }
    previousEnd = Math.max(previousEnd, end);
  }

  return cues;
}
