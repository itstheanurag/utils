"use client";

import { useState } from "react";
import { Captions } from "lucide-react";
import type { Tool } from "@/lib/registry";
import { processSubtitle, subtitleFields } from "@/lib/ops/subtitle-ops";
import { defaultValues } from "@/lib/ops/forms";
import {
  FieldInput,
  OutputPanel,
  RunButton,
  StatusLine,
} from "../../shared/ui";
import { readFileAsText } from "@/lib/utils";

const SAMPLE_SRT = `1
00:00:01,000 --> 00:00:04,200
A good tool should get out of the way.

2
00:00:04,400 --> 00:00:08,100
That is why everything here runs in your browser.

3
00:00:08,300 --> 00:00:12,000
No uploads. No accounts. Just the work.`;

const SAMPLE_JSON = `[
  {
    "index": 1,
    "start": 1,
    "end": 4.2,
    "text": "A good tool should get out of the way."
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

export function SubtitleTool({ tool }: { tool: Tool }) {
  const fields = subtitleFields[tool.op] ?? [];
  const isJsonInput = tool.op === "from-json";
  const [input, setInput] = useState(isJsonInput ? SAMPLE_JSON : SAMPLE_SRT);
  const [second, setSecond] = useState("");
  const [values, setValues] = useState<
    Record<string, string | number | boolean>
  >(() => defaultValues(fields));
  const [output, setOutput] = useState("");
  const [meta, setMeta] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function run() {
    setError("");
    setLoading(true);
    try {
      const result = await processSubtitle(tool.op, input, values, second);
      setOutput(result.text);
      setMeta(result.meta ?? "");
    } catch (err) {
      setOutput("");
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function loadFile(file: File | undefined) {
    if (!file) return;
    setInput(await readFileAsText(file));
    setOutput("");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-medium text-ink/75">
            {tool.op === "merge"
              ? "First subtitle file"
              : isJsonInput
                ? "Subtitle JSON"
                : "Subtitle input"}
          </label>
          <label className="cursor-pointer text-[10px] text-muted underline decoration-line underline-offset-2 hover:text-ink">
            {isJsonInput ? "Load .json" : "Load .srt / .vtt"}
            <input
              type="file"
              accept={
                isJsonInput
                  ? ".json,application/json,text/plain"
                  : ".srt,.vtt,text/plain"
              }
              className="sr-only"
              onChange={(event) => void loadFile(event.target.files?.[0])}
            />
          </label>
        </div>
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          rows={tool.op === "merge" ? 11 : 18}
          spellCheck={false}
          className="tool-output w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 font-mono text-[11px] leading-relaxed outline-none focus:border-ink/40"
        />
        {tool.op === "merge" && (
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-ink/75">
              Second subtitle file
            </label>
            <textarea
              value={second}
              onChange={(event) => setSecond(event.target.value)}
              rows={11}
              spellCheck={false}
              className="tool-output w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 font-mono text-[11px] outline-none focus:border-ink/40"
            />
          </div>
        )}
        {fields.length > 0 && (
          <div className="rounded-xl border border-line bg-paper/50 p-3">
            <div className="grid gap-3 sm:grid-cols-2">
              {fields.map((field) => (
                <FieldInput
                  key={field.key}
                  field={field}
                  value={values[field.key]}
                  onChange={(value) =>
                    setValues((current) => ({ ...current, [field.key]: value }))
                  }
                />
              ))}
            </div>
          </div>
        )}
        <RunButton onClick={() => void run()} loading={loading}>
          {tool.op === "merge"
            ? "Merge subtitles"
            : isJsonInput
              ? "Convert to SRT"
              : "Process subtitles"}
        </RunButton>
        <StatusLine
          error={error}
          success={output ? "Captions processed locally." : undefined}
        />
        <div className="flex items-start gap-2 rounded-xl border border-line bg-paper/40 p-3 text-[11px] leading-relaxed text-muted">
          <Captions className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <p>
            {isJsonInput
              ? "Paste or load a JSON array of cues with start, end and text fields. Times can be seconds (4.2) or timestamps (00:00:04,200)."
              : "Supports SRT and WebVTT. Cue times are parsed to the millisecond and rebuilt without touching your video."}
          </p>
        </div>
      </div>
      <div>
        <OutputPanel
          text={output}
          filename={
            tool.op === "srt-to-vtt"
              ? "captions.vtt"
              : tool.op === "to-json"
                ? "captions.json"
                : "captions.srt"
          }
          mime={tool.op === "to-json" ? "application/json" : "text/plain"}
          label={tool.op === "to-json" ? "JSON" : "Captions"}
          meta={meta}
          rows={26}
          placeholder={
            tool.op === "to-json"
              ? "Your JSON cues will appear here."
              : "Your converted captions will appear here."
          }
        />
      </div>
    </div>
  );
}
