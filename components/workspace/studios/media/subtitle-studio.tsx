"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Captions,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Film,
  Loader2,
  Plus,
  Scissors,
  Trash2,
  Upload,
} from "lucide-react";
import { StudioPanel, StudioShell } from "@/components/studio/studio-shell";
import {
  formatSrtTime,
  parseSubtitles,
  SAMPLE_SRT,
  type Cue,
} from "@/lib/ops/subtitle-ops";
import {
  decodeAudioFileToPcm,
  getWhisperStatus,
  preloadWhisperModel,
  subscribeWhisper,
  transcribeAudio,
  type WhisperStatus,
} from "@/lib/ops/stt/whisper";
import { whisperChunksToCues } from "@/lib/ops/stt/cues";
import { copyText, downloadBlob } from "@/lib/utils";
import type { StudioExportSelection } from "@/lib/ops/export-options";

type CaptionCue = Cue & { id: string };

const STORAGE_KEY = "utils:subtitle-studio-v1";

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function toCues(text: string): CaptionCue[] {
  return parseSubtitles(text)
    .map((cue) => ({ ...cue, id: makeId() }))
    .sort((a, b) => a.start - b.start);
}

function toSrt(cues: CaptionCue[]) {
  return cues
    .map(
      (cue, index) =>
        `${index + 1}\n${formatSrtTime(cue.start)} --> ${formatSrtTime(cue.end)}\n${cue.text}`,
    )
    .join("\n\n");
}

function toVtt(cues: CaptionCue[]) {
  return `WEBVTT\n\n${cues
    .map(
      (cue) =>
        `${formatSrtTime(cue.start).replace(",", ".")} --> ${formatSrtTime(cue.end).replace(",", ".")}\n${cue.text}`,
    )
    .join("\n\n")}`;
}

function toPlain(cues: CaptionCue[]) {
  return cues.map((cue) => cue.text).join("\n");
}

function timeLabel(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

function shiftCues(cues: CaptionCue[], seconds: number): CaptionCue[] {
  return cues.map((cue) => ({
    ...cue,
    start: Math.max(0, cue.start + seconds),
    end: Math.max(0.1, cue.end + seconds),
  }));
}

export function SubtitleStudio({
  variant = "page",
}: {
  variant?: "embedded" | "page";
}) {
  const [cues, setCues] = useState<CaptionCue[]>(() => toCues(SAMPLE_SRT));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mediaName, setMediaName] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaKind, setMediaKind] = useState<"video" | "audio">("video");
  const [duration, setDuration] = useState(12);
  const [currentTime, setCurrentTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [shiftValue, setShiftValue] = useState(0.5);
  const [exportFormat, setExportFormat] = useState<"srt" | "vtt" | "txt">(
    "srt",
  );
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [whisperStatus, setWhisperStatus] = useState<WhisperStatus | null>(() =>
    getWhisperStatus(),
  );
  const [whisperReady, setWhisperReady] = useState(
    () => getWhisperStatus()?.stage === "ready",
  );
  const [transcribing, setTranscribing] = useState(false);
  const mediaRef = useRef<HTMLVideoElement | HTMLAudioElement>(null);
  const mediaInputRef = useRef<HTMLInputElement>(null);
  const subtitleInputRef = useRef<HTMLInputElement>(null);
  const transcribeInputRef = useRef<HTMLInputElement>(null);

  const selected = cues.find((cue) => cue.id === selectedId) ?? null;
  const activeCue = cues.find(
    (cue) => currentTime >= cue.start && currentTime <= cue.end,
  );
  const timelineEnd = Math.max(duration, ...cues.map((cue) => cue.end), 1);
  const sortedCues = useMemo(
    () => [...cues].sort((a, b) => a.start - b.start),
    [cues],
  );

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as { cues?: CaptionCue[] };
        if (parsed.cues?.length) setCues(parsed.cues);
      }
    } catch {
      // Ignore invalid stored sessions.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ cues }));
    } catch {
      // Storage may be unavailable.
    }
  }, [cues, hydrated]);

  useEffect(() => {
    return () => {
      if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    };
  }, [mediaUrl]);

  useEffect(() => {
    const unsubscribe = subscribeWhisper((next) => {
      setWhisperStatus(next);
      if (next.stage === "ready") setWhisperReady(true);
    });
    if (!whisperReady) preloadWhisperModel();
    return unsubscribe;
  }, [whisperReady]);

  function updateCue(id: string, patch: Partial<CaptionCue>) {
    setCues((current) =>
      current.map((cue) => (cue.id === id ? { ...cue, ...patch } : cue)),
    );
  }

  function addCue() {
    const start = Math.max(0, currentTime);
    const cue: CaptionCue = {
      id: makeId(),
      index: cues.length + 1,
      start,
      end: start + 3,
      text: "New caption",
    };
    setCues((current) => [...current, cue]);
    setSelectedId(cue.id);
  }

  function deleteCue(id: string) {
    setCues((current) => current.filter((cue) => cue.id !== id));
    if (selectedId === id) setSelectedId(null);
  }

  function splitCue(id: string) {
    const cue = cues.find((item) => item.id === id);
    if (!cue) return;
    const midpoint = (cue.start + cue.end) / 2;
    const words = cue.text.split(/\s+/);
    const half = Math.max(1, Math.ceil(words.length / 2));
    const second: CaptionCue = {
      ...cue,
      id: makeId(),
      start: midpoint,
      end: cue.end,
      text: words.slice(half).join(" ") || cue.text,
    };
    setCues((current) =>
      current
        .map((item) =>
          item.id === id
            ? {
                ...item,
                end: midpoint,
                text: words.slice(0, half).join(" ") || cue.text,
              }
            : item,
        )
        .concat(second),
    );
    setSelectedId(second.id);
  }

  function mergeNext(id: string) {
    const ordered = [...cues].sort((a, b) => a.start - b.start);
    const index = ordered.findIndex((cue) => cue.id === id);
    const cue = ordered[index];
    const next = ordered[index + 1];
    if (!cue || !next) return;
    setCues((current) =>
      current
        .filter((item) => item.id !== next.id)
        .map((item) =>
          item.id === cue.id
            ? {
                ...item,
                end: next.end,
                text: `${item.text}\n${next.text}`.trim(),
              }
            : item,
        ),
    );
  }

  async function loadMedia(file: File) {
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    setMediaUrl(URL.createObjectURL(file));
    setMediaName(file.name);
    setMediaKind(file.type.startsWith("audio/") ? "audio" : "video");
    setCurrentTime(0);
    setDuration(12);
    setNotice("Media loaded locally.");
    setError("");
  }

  async function loadSubtitles(file: File) {
    try {
      const text = await file.text();
      const next = toCues(text);
      if (!next.length) throw new Error("No cues found in this file.");
      setCues(next);
      setSelectedId(next[0].id);
      setNotice(`${next.length} cues imported from ${file.name}.`);
      setError("");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function transcribeMedia(file: File) {
    if (transcribing) return;
    setTranscribing(true);
    setError("");
    setNotice("");
    try {
      const { pcm, duration: mediaDuration } = await decodeAudioFileToPcm(file);
      const result = await transcribeAudio(pcm, mediaDuration);
      const next = whisperChunksToCues(
        result.chunks,
        result.text,
        mediaDuration,
      ).map((cue) => ({ ...cue, id: makeId() }));
      if (!next.length) {
        throw new Error("No speech was detected in this file.");
      }
      void loadMedia(file);
      setCues(next);
      setSelectedId(next[0].id);
      setNotice(`${next.length} cues transcribed from ${file.name}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Transcription could not finish.",
      );
    } finally {
      setTranscribing(false);
    }
  }

  function seek(seconds: number) {
    setCurrentTime(seconds);
    if (mediaRef.current) mediaRef.current.currentTime = seconds;
  }

  function exportTextFor(format: string) {
    if (format === "vtt") return toVtt(sortedCues);
    if (format === "txt") return toPlain(sortedCues);
    return toSrt(sortedCues);
  }

  function exportText() {
    return exportTextFor(exportFormat);
  }

  async function exportWithOptions(selection: StudioExportSelection) {
    const text = exportTextFor(selection.format);
    downloadBlob(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
      `captions.${selection.format}`,
    );
    setNotice(`Captions exported as ${selection.format.toUpperCase()}.`);
  }

  function exportFile() {
    const text = exportText();
    downloadBlob(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
      `captions.${exportFormat}`,
    );
    setNotice(`Captions exported as ${exportFormat.toUpperCase()}.`);
  }

  async function copyCaptions() {
    const ok = await copyText(exportText());
    setCopied(ok);
    setNotice(ok ? "Captions copied." : "Clipboard unavailable.");
    setTimeout(() => setCopied(false), 1600);
  }

  const inspector = (
    <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      {selected ? (
        <StudioPanel
          eyebrow="Cue"
          title={`#${sortedCues.findIndex((cue) => cue.id === selected.id) + 1}`}
          actions={
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => splitCue(selected.id)}
                className="rounded border border-line bg-card p-1 text-muted hover:text-ink"
                aria-label="Split cue"
              >
                <Scissors className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => deleteCue(selected.id)}
                className="rounded border border-line bg-card p-1 text-muted hover:text-ink"
                aria-label="Delete cue"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          }
        >
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-[10px] font-medium text-ink/70">
              Start · sec
              <input
                type="number"
                step={0.1}
                min={0}
                value={Number(selected.start.toFixed(3))}
                onChange={(event) =>
                  updateCue(selected.id, {
                    start: Math.max(0, Number(event.target.value) || 0),
                  })
                }
                className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 font-mono text-[11px] outline-none"
              />
            </label>
            <label className="block text-[10px] font-medium text-ink/70">
              End · sec
              <input
                type="number"
                step={0.1}
                min={0.1}
                value={Number(selected.end.toFixed(3))}
                onChange={(event) =>
                  updateCue(selected.id, {
                    end: Math.max(0.1, Number(event.target.value) || 0.1),
                  })
                }
                className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 font-mono text-[11px] outline-none"
              />
            </label>
          </div>
          <label className="mt-2 block text-[10px] font-medium text-ink/70">
            Caption text
            <textarea
              value={selected.text}
              onChange={(event) =>
                updateCue(selected.id, { text: event.target.value })
              }
              rows={4}
              className="mt-1 w-full resize-y rounded-lg border border-line bg-card px-2.5 py-2 text-[12px] outline-none focus:border-ink/40"
            />
          </label>
          <div className="mt-2 flex gap-1.5">
            <button
              type="button"
              onClick={() => seek(selected.start)}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-line bg-card px-2 text-[10px] text-muted hover:text-ink"
            >
              <ChevronRight className="h-3 w-3" /> Play from cue
            </button>
            <button
              type="button"
              onClick={() => mergeNext(selected.id)}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-line bg-card px-2 text-[10px] text-muted hover:text-ink"
            >
              Merge next
            </button>
          </div>
          <p className="mt-2 font-mono text-[9px] text-muted">
            {selected.end > selected.start
              ? (selected.end - selected.start).toFixed(1)
              : "0.0"}
            s · {selected.text.length} chars
          </p>
        </StudioPanel>
      ) : (
        <StudioPanel eyebrow="Timeline" title="Captions">
          <p className="text-[11px] leading-relaxed text-muted">
            Select a cue to edit its timing and text, or add a cue at the
            current playhead.
          </p>
          <button
            type="button"
            onClick={addCue}
            className="mt-3 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-ink text-[10px] font-medium text-paper hover:bg-ink-soft"
          >
            <Plus className="h-3 w-3 text-lime" /> Add cue at playhead
          </button>
          <div className="mt-3 rounded-lg border border-line bg-paper/40 p-2 font-mono text-[9px] text-muted">
            {cues.length} cues · {timeLabel(timelineEnd)} total
          </div>
        </StudioPanel>
      )}

      <StudioPanel eyebrow="Retime" title="Shift all cues">
        <label className="block text-[10px] font-medium text-ink/70">
          Offset · seconds
          <input
            type="number"
            step={0.1}
            value={shiftValue}
            onChange={(event) => setShiftValue(Number(event.target.value) || 0)}
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 font-mono text-[11px] outline-none"
          />
        </label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setCues((current) => shiftCues(current, shiftValue))}
            className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
          >
            <ChevronRight className="h-3 w-3" /> Later
          </button>
          <button
            type="button"
            onClick={() =>
              setCues((current) => shiftCues(current, -shiftValue))
            }
            className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
          >
            <ChevronLeft className="h-3 w-3" /> Earlier
          </button>
        </div>
        <p className="mt-2 text-[9px] leading-relaxed text-muted/70">
          Negative values are clamped at zero.
        </p>
      </StudioPanel>

      <StudioPanel eyebrow="Generate" title="Auto captions">
        <p className="text-[10px] leading-relaxed text-muted">
          Whisper tiny transcribes audio or a video’s audio track on your device
          and turns it into timed cues you can edit here.
        </p>
        <input
          ref={transcribeInputRef}
          type="file"
          accept="audio/*,video/*,.mp3,.wav,.m4a,.mp4,.mov,.webm,.ogg,.flac"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void transcribeMedia(file);
          }}
        />
        <button
          type="button"
          onClick={() => transcribeInputRef.current?.click()}
          disabled={!whisperReady || transcribing}
          className="mt-3 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-ink text-[10px] font-medium text-paper hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-40"
        >
          {transcribing ? (
            <Loader2 className="h-3 w-3 animate-spin text-lime" />
          ) : (
            <Upload className="h-3 w-3 text-lime" />
          )}
          {transcribing ? "Transcribing…" : "Transcribe audio or video"}
        </button>
        {!whisperReady && (
          <div className="mt-2">
            <p className="text-[9px] leading-relaxed text-muted">
              {whisperStatus?.message ?? "Preparing the speech model…"}
            </p>
            <div
              role="progressbar"
              aria-label="Speech model download"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round((whisperStatus?.progress ?? 0) * 100)}
              className="mt-1.5 h-1 overflow-hidden rounded-full bg-ink/10"
            >
              <div
                className="h-full rounded-full bg-lime-deep transition-[width] duration-300"
                style={{
                  width: `${Math.max(
                    4,
                    Math.round((whisperStatus?.progress ?? 0) * 100),
                  )}%`,
                }}
              />
            </div>
            <p className="mt-1 text-[9px] leading-relaxed text-muted/70">
              Whisper tiny downloads once (~39 MB) and stays in your browser
              cache.
            </p>
          </div>
        )}
        {transcribing && whisperReady && (
          <p className="mt-1.5 text-[9px] leading-relaxed text-muted/70">
            Longer clips take a while on CPU. Keep this tab open.
          </p>
        )}
      </StudioPanel>

      <StudioPanel eyebrow="Export" title="Caption file">
        <label className="block text-[10px] font-medium text-ink/70">
          Format
          <select
            value={exportFormat}
            onChange={(event) =>
              setExportFormat(event.target.value as typeof exportFormat)
            }
            className="mt-1 h-8 w-full rounded-lg border border-line bg-card px-2 text-[11px] outline-none"
          >
            <option value="srt">SRT</option>
            <option value="vtt">WebVTT</option>
            <option value="txt">Plain text</option>
          </select>
        </label>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={exportFile}
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-ink text-[10px] font-medium text-paper hover:bg-ink-soft"
          >
            <Download className="h-3 w-3 text-lime" /> Download
          </button>
          <button
            type="button"
            onClick={() => void copyCaptions()}
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink"
          >
            {copied ? (
              <Check className="h-3 w-3" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
            Copy
          </button>
        </div>
        {(notice || error) && (
          <p
            className={
              "mt-2 text-[10px] " + (error ? "text-coral" : "text-muted")
            }
          >
            {error || notice}
          </p>
        )}
      </StudioPanel>
    </div>
  );

  const stage = (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted">
          <Captions className="h-3 w-3" />
          {mediaName || "Caption timeline"} · {cues.length} cues
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => mediaInputRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-[10px] text-muted hover:text-ink"
          >
            <Film className="h-3 w-3" /> Media
          </button>
          <button
            type="button"
            onClick={() => subtitleInputRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-card px-2 py-1 text-[10px] text-muted hover:text-ink"
          >
            <Upload className="h-3 w-3" /> SRT / VTT
          </button>
          <button
            type="button"
            onClick={addCue}
            className="inline-flex items-center gap-1 rounded-md bg-ink px-2 py-1 text-[10px] text-paper hover:bg-ink-soft"
          >
            <Plus className="h-3 w-3 text-lime" /> Cue
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 items-center justify-center bg-ink p-3">
          {mediaUrl ? (
            <div className="relative flex max-h-full w-full items-center justify-center">
              {mediaKind === "video" ? (
                <video
                  ref={mediaRef as React.RefObject<HTMLVideoElement>}
                  src={mediaUrl}
                  controls
                  className="max-h-[52vh] w-full rounded-lg"
                  onLoadedMetadata={(event) =>
                    setDuration(event.currentTarget.duration || 12)
                  }
                  onTimeUpdate={(event) =>
                    setCurrentTime(event.currentTarget.currentTime)
                  }
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                />
              ) : (
                <audio
                  ref={mediaRef as React.RefObject<HTMLAudioElement>}
                  src={mediaUrl}
                  controls
                  className="w-full max-w-xl"
                  onLoadedMetadata={(event) =>
                    setDuration(event.currentTarget.duration || 12)
                  }
                  onTimeUpdate={(event) =>
                    setCurrentTime(event.currentTarget.currentTime)
                  }
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                />
              )}
              {activeCue && (
                <div className="pointer-events-none absolute inset-x-6 bottom-14 flex justify-center">
                  <span className="whitespace-pre-wrap rounded bg-black/75 px-3 py-1.5 text-center text-sm leading-snug text-white shadow-lg">
                    {activeCue.text}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="flex min-h-[300px] w-full max-w-xl flex-col items-center justify-center rounded-xl border border-dashed border-white/15 p-6 text-center">
              <Film className="h-9 w-9 text-white/30" />
              <p className="mt-3 text-[12px] text-white/60">
                Load a video or audio file to preview captions.
              </p>
              <button
                type="button"
                onClick={() => mediaInputRef.current?.click()}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-[10px] text-white/80 hover:bg-white/10"
              >
                <Upload className="h-3 w-3" /> Choose file
              </button>
            </div>
          )}
        </div>

        <div className="border-t border-line bg-paper/50 px-3 py-3">
          <div className="mb-2 flex items-center justify-between font-mono text-[9px] text-muted">
            <span>{timeLabel(currentTime)}</span>
            <span>{playing ? "playing" : "paused"}</span>
            <span>{timeLabel(timelineEnd)}</span>
          </div>
          <div
            className="relative h-10 overflow-hidden rounded-lg border border-line bg-paper-2/60"
            onPointerDown={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              seek(
                Math.max(
                  0,
                  Math.min(1, (event.clientX - rect.left) / rect.width) *
                    timelineEnd,
                ),
              );
            }}
          >
            {sortedCues.map((cue) => (
              <button
                key={cue.id}
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setSelectedId(cue.id);
                  seek(cue.start);
                }}
                className={
                  "absolute top-2 h-6 overflow-hidden rounded px-1 text-left font-mono text-[8px] transition " +
                  (cue.id === selectedId
                    ? "bg-ink text-paper"
                    : activeCue?.id === cue.id
                      ? "bg-brand text-white"
                      : "bg-brand/20 text-ink hover:bg-brand/35")
                }
                style={{
                  left: `${(cue.start / timelineEnd) * 100}%`,
                  width: `${Math.max(1.5, ((cue.end - cue.start) / timelineEnd) * 100)}%`,
                }}
                title={`${timeLabel(cue.start)} · ${cue.text}`}
              >
                <span className="block truncate">{cue.text}</span>
              </button>
            ))}
            <div
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-coral"
              style={{ left: `${(currentTime / timelineEnd) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );

  const rail = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b border-dashed border-ink/20 px-3 py-2.5">
        <span className="mono-label text-[9px] text-muted/60">Cues</span>
        <button
          type="button"
          onClick={addCue}
          className="rounded border border-line bg-card p-1 text-muted hover:text-ink"
          aria-label="Add cue"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2.5">
        {sortedCues.map((cue, index) => (
          <button
            key={cue.id}
            type="button"
            onClick={() => {
              setSelectedId(cue.id);
              seek(cue.start);
            }}
            className={
              "w-full rounded-lg border px-2 py-1.5 text-left transition " +
              (cue.id === selectedId
                ? "border-ink bg-ink text-paper"
                : cue.id === activeCue?.id
                  ? "border-brand/40 bg-brand/10 text-ink"
                  : "border-line bg-card text-muted hover:border-ink/40 hover:text-ink")
            }
          >
            <span className="flex items-center justify-between gap-2">
              <span className="font-mono text-[8px] opacity-60">
                {index + 1} · {formatSrtTime(cue.start).slice(3, 8)}
              </span>
              <span className="font-mono text-[8px] opacity-40">
                {(cue.end - cue.start).toFixed(1)}s
              </span>
            </span>
            <span className="mt-0.5 block truncate text-[10px]">
              {cue.text.replace(/\n/g, " ")}
            </span>
          </button>
        ))}
        {!cues.length && (
          <p className="px-1 py-2 text-[10px] text-muted">
            No cues yet. Import a subtitle file or add a cue.
          </p>
        )}
      </div>
    </div>
  );

  return (
    <>
      <input
        ref={mediaInputRef}
        type="file"
        accept="video/*,audio/*"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void loadMedia(file);
          event.target.value = "";
        }}
      />
      <input
        ref={subtitleInputRef}
        type="file"
        accept=".srt,.vtt,text/plain"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void loadSubtitles(file);
          event.target.value = "";
        }}
      />
      <StudioShell
        label="Subtitle studio"
        hint="Edit SRT and VTT captions against your media — locally."
        variant={variant}
        asset={{
          name: mediaName || "Caption project",
          detail: `${cues.length} cues`,
        }}
        exportConfig={{
          title: "Export captions",
          description: "Choose the caption file format.",
          formats: [
            { id: "srt", label: "SRT", detail: "SubRip" },
            { id: "vtt", label: "VTT", detail: "WebVTT" },
            { id: "txt", label: "TXT", detail: "Plain text" },
          ],
          defaultFormat: "srt",
        }}
        onExport={exportWithOptions}
        onClear={() => {
          if (mediaUrl) URL.revokeObjectURL(mediaUrl);
          setMediaUrl("");
          setMediaName("");
          setCues(toCues(SAMPLE_SRT));
          setSelectedId(null);
          setCurrentTime(0);
          setDuration(12);
          setNotice("");
          setError("");
        }}
        rail={rail}
        stage={stage}
        inspector={inspector}
      />
    </>
  );
}
