import type { Field } from "./forms";
import { toNumber } from "../utils";

export type Cue = { index: number; start: number; end: number; text: string };

export const SAMPLE_SRT = `1
00:00:01,005 --> 00:00:04,200
Olá, João!
こんにちは、世界！

2
00:00:04,400 --> 00:00:08,100
That is why everything here runs in your browser.

3
00:00:08,300 --> 00:00:12,000
No uploads. No accounts. Just the work.`;

export const SAMPLE_VTT = `WEBVTT

00:00:01.005 --> 00:00:04.200
Olá, João!
こんにちは、世界！

00:00:04.400 --> 00:00:08.100
That is why everything here runs in your browser.

00:00:08.300 --> 00:00:12.000
No uploads. No accounts. Just the work.`;

export const SAMPLE_SUBTITLE_JSON = `[
  {
    "index": 1,
    "start": 1.005,
    "end": 4.2,
    "text": "Olá, João!\\nこんにちは、世界！"
  },
  {
    "index": 2,
    "start": 4.4,
    "end": 8.1,
    "text": "That is why everything here runs in your browser."
  },
  {
    "index": 3,
    "start": 8.3,
    "end": 12,
    "text": "No uploads. No accounts. Just the work."
  }
]`;

export function subtitleSample(op: string): string {
  if (op === "from-json") return SAMPLE_SUBTITLE_JSON;
  if (op === "vtt-to-srt") return SAMPLE_VTT;
  return SAMPLE_SRT;
}

type Options = Record<string, string | number | boolean | undefined>;

export const subtitleFields: Record<string, Field[]> = {
  shift: [
    {
      key: "seconds",
      label: "Shift by",
      type: "number",
      defaultValue: 1,
      step: 0.1,
      suffix: "sec",
      help: "Use a negative value to shift earlier",
    },
  ],
  split: [
    {
      key: "maxChars",
      label: "Maximum characters",
      type: "number",
      defaultValue: 42,
      min: 10,
      max: 120,
    },
  ],
  replace: [
    { key: "find", label: "Find", type: "text", full: true },
    { key: "replace", label: "Replace with", type: "text", full: true },
  ],
  case: [
    {
      key: "mode",
      label: "Case",
      type: "select",
      defaultValue: "upper",
      options: [
        { value: "upper", label: "UPPERCASE" },
        { value: "lower", label: "lowercase" },
        { value: "title", label: "Title Case" },
      ],
    },
  ],
  fps: [
    {
      key: "from",
      label: "Source FPS",
      type: "number",
      defaultValue: 23.976,
      step: 0.001,
      min: 1,
    },
    {
      key: "to",
      label: "Target FPS",
      type: "number",
      defaultValue: 25,
      step: 0.001,
      min: 1,
    },
  ],
  wrap: [
    {
      key: "maxChars",
      label: "Max characters per line",
      type: "number",
      defaultValue: 42,
      min: 10,
      max: 120,
    },
  ],
  merge: [],
  "to-json": [],
  "from-json": [],
  "to-text": [],
  "srt-to-vtt": [],
  "vtt-to-srt": [],
  clean: [],
  stats: [],
};

function parseTime(value: string): number {
  const clean = value.trim().replace(",", ".");
  const parts = clean.split(":").map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return Number(clean) || 0;
}

export function formatSrtTime(seconds: number): string {
  const safe = Math.max(0, seconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = Math.floor(safe % 60);
  const ms = Math.round((safe - Math.floor(safe)) * 1000);
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

export function formatVttTime(seconds: number): string {
  return formatSrtTime(seconds).replace(",", ".");
}

export function parseSubtitles(text: string): Cue[] {
  const normalized = text.replace(/\r\n?/g, "\n").trim();
  if (!normalized) return [];
  // WebVTT
  if (
    /^WEBVTT/i.test(normalized) ||
    (!/^\d+\s*$/m.test(normalized.split("\n")[0] ?? "") &&
      normalized.includes("-->"))
  ) {
    const blocks = normalized.replace(/^WEBVTT[^\n]*\n+/, "").split(/\n{2,}/);
    return blocks
      .map((block, index) => {
        const lines = block.split("\n").filter(Boolean);
        const timingIndex = lines.findIndex((line) => line.includes("-->"));
        if (timingIndex === -1) return null;
        const [start, end] = lines[timingIndex]
          .split("-->")
          .map((part) => part.trim().split(/\s+/)[0]);
        return {
          index: index + 1,
          start: parseTime(start),
          end: parseTime(end),
          text: lines.slice(timingIndex + 1).join("\n"),
        };
      })
      .filter((cue): cue is Cue => Boolean(cue));
  }
  // SRT
  const blocks = normalized.split(/\n{2,}/);
  const cues: Cue[] = [];
  for (const block of blocks) {
    const lines = block
      .split("\n")
      .filter((line, index, all) => line.trim() || index < all.length - 1);
    const timingIndex = lines.findIndex((line) => line.includes("-->"));
    if (timingIndex === -1) continue;
    const [start, end] = lines[timingIndex]
      .split("-->")
      .map((part) => part.trim().split(/\s+/)[0]);
    cues.push({
      index: cues.length + 1,
      start: parseTime(start),
      end: parseTime(end),
      text: lines
        .slice(timingIndex + 1)
        .join("\n")
        .trim(),
    });
  }
  return cues;
}

function toSrt(cues: Cue[]): string {
  return cues
    .map(
      (cue, index) =>
        `${index + 1}\n${formatSrtTime(cue.start)} --> ${formatSrtTime(cue.end)}\n${cue.text}`,
    )
    .join("\n\n");
}

function toVtt(cues: Cue[]): string {
  return `WEBVTT\n\n${cues.map((cue) => `${formatVttTime(cue.start)} --> ${formatVttTime(cue.end)}\n${cue.text}`).join("\n\n")}`;
}

function wrapCue(cue: Cue, maxChars: number): Cue[] {
  const words = cue.text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > maxChars) {
      if (current) lines.push(current);
      current = word;
    } else current = `${current} ${word}`.trim();
  }
  if (current) lines.push(current);
  if (lines.length <= 2) return [{ ...cue, text: lines.join("\n") }];
  const chunks: string[][] = [];
  for (let i = 0; i < lines.length; i += 2) chunks.push(lines.slice(i, i + 2));
  const duration = cue.end - cue.start;
  return chunks.map((chunk, index) => ({
    ...cue,
    start: cue.start + (duration * index) / chunks.length,
    end: cue.start + (duration * (index + 1)) / chunks.length,
    text: chunk.join("\n"),
  }));
}

export async function processSubtitle(
  op: string,
  input: string,
  options: Options = {},
  second = "",
): Promise<{ text: string; meta?: string }> {
  if (op === "from-json") {
    const parsed = JSON.parse(input);
    if (!Array.isArray(parsed))
      throw new Error("Expected a JSON array of cues.");
    const cues: Cue[] = parsed.map(
      (cue: Record<string, unknown>, index: number) => ({
        index: index + 1,
        start:
          typeof cue.start === "number"
            ? cue.start
            : parseTime(String(cue.start ?? "0")),
        end:
          typeof cue.end === "number"
            ? cue.end
            : parseTime(String(cue.end ?? "0")),
        text: String(cue.text ?? ""),
      }),
    );
    return { text: toSrt(cues), meta: `${cues.length} cues` };
  }

  const cues = parseSubtitles(input);
  if (!cues.length) throw new Error("No valid SRT or VTT cues found.");

  if (op === "srt-to-vtt")
    return { text: toVtt(cues), meta: `${cues.length} cues` };
  if (op === "vtt-to-srt")
    return { text: toSrt(cues), meta: `${cues.length} cues` };
  if (op === "to-text")
    return {
      text: cues.map((cue) => cue.text.replace(/<[^>]+>/g, "")).join("\n"),
      meta: `${cues.length} cues`,
    };
  if (op === "to-json")
    return { text: JSON.stringify(cues, null, 2), meta: `${cues.length} cues` };
  if (op === "shift") {
    const offset = toNumber(options.seconds, 1);
    return {
      text: toSrt(
        cues.map((cue) => ({
          ...cue,
          start: Math.max(0, cue.start + offset),
          end: Math.max(0.01, cue.end + offset),
        })),
      ),
      meta: `Shifted ${offset > 0 ? "+" : ""}${offset}s`,
    };
  }
  if (op === "fps") {
    const from = toNumber(options.from, 23.976);
    const to = toNumber(options.to, 25);
    const factor = from / to;
    return {
      text: toSrt(
        cues.map((cue) => ({
          ...cue,
          start: cue.start * factor,
          end: cue.end * factor,
        })),
      ),
      meta: `${from} → ${to} FPS`,
    };
  }
  if (op === "replace") {
    const find = String(options.find ?? "");
    if (!find) throw new Error("Enter something to find.");
    const replace = String(options.replace ?? "");
    return {
      text: toSrt(
        cues.map((cue) => ({
          ...cue,
          text: cue.text.split(find).join(replace),
        })),
      ),
      meta: `${cues.length} cues`,
    };
  }
  if (op === "case") {
    const mode = String(options.mode ?? "upper");
    return {
      text: toSrt(
        cues.map((cue) => ({
          ...cue,
          text:
            mode === "upper"
              ? cue.text.toUpperCase()
              : mode === "lower"
                ? cue.text.toLowerCase()
                : cue.text.replace(/\b\w/g, (char) => char.toUpperCase()),
        })),
      ),
      meta: `${cues.length} cues`,
    };
  }
  if (op === "clean") {
    const seen = new Set<string>();
    const cleaned = cues
      .map((cue) => ({
        ...cue,
        text: cue.text
          .replace(/<[^>]+>/g, "")
          .replace(/\{\\[^}]+\}/g, "")
          .trim(),
      }))
      .filter((cue) => {
        const key = `${cue.text.toLowerCase()}|${Math.round(cue.start)}`;
        if (!cue.text || seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .filter(
        (cue, index, all) =>
          !(
            cue.text === all[index - 1]?.text &&
            Math.abs(cue.start - all[index - 1]?.end) < 0.2
          ),
      );
    return {
      text: toSrt(cleaned),
      meta: `${cues.length - cleaned.length} cues removed`,
    };
  }
  if (op === "split") {
    const maxChars = Math.max(10, toNumber(options.maxChars, 42));
    const split = cues.flatMap((cue) => wrapCue(cue, maxChars));
    return {
      text: toSrt(split),
      meta: `${cues.length} → ${split.length} cues`,
    };
  }
  if (op === "wrap") {
    const maxChars = Math.max(10, toNumber(options.maxChars, 42));
    return {
      text: toSrt(
        cues.map((cue) => ({
          ...cue,
          text: wrapCue(cue, maxChars)[0]?.text ?? cue.text,
        })),
      ),
      meta: `${cues.length} cues`,
    };
  }
  if (op === "merge") {
    const secondCues = parseSubtitles(second);
    const merged = [...cues, ...secondCues]
      .sort((a, b) => a.start - b.start)
      .map((cue, index) => ({ ...cue, index: index + 1 }));
    return { text: toSrt(merged), meta: `${merged.length} cues` };
  }
  if (op === "stats") {
    const words = cues.reduce(
      (sum, cue) => sum + (cue.text.match(/\b[\w'-]+\b/g) ?? []).length,
      0,
    );
    const duration = cues.reduce(
      (sum, cue) => sum + Math.max(0, cue.end - cue.start),
      0,
    );
    const longest = [...cues].sort(
      (a, b) => b.end - b.start - (a.end - a.start),
    )[0];
    return {
      text: `Cues: ${cues.length}\nWords: ${words}\nTotal cue time: ${duration.toFixed(1)} sec\nAverage cue: ${(duration / cues.length).toFixed(2)} sec\nAverage reading speed: ${((words / Math.max(1, duration)) * 60).toFixed(0)} wpm\nLongest cue: ${longest ? `${formatSrtTime(longest.start)} (${(longest.end - longest.start).toFixed(1)} sec)` : "—"}\nStart: ${formatSrtTime(cues[0].start)}\nEnd: ${formatSrtTime(cues[cues.length - 1].end)}`,
      meta: `${cues.length} cues`,
    };
  }
  return { text: toSrt(cues) };
}
