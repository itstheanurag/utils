"use client";

import { useEffect, useRef, useState } from "react";
import {
  AudioLines,
  Code2,
  Combine,
  Eraser,
  FileText,
  Gauge,
  ListChecks,
  Mic2,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Scissors,
  SlidersHorizontal,
  Square,
  Volume2,
  Wand2,
  Waves,
  Zap,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import {
  audioFields,
  processAudio,
  type AudioOutput,
} from "@/lib/ops/audio-ops";
import { defaultValues } from "@/lib/ops/forms";
import {
  FileDrop,
  FieldInput,
  RunButton,
  StatusLine,
} from "@/components/workspace/shared/ui";
import type { StudioAction } from "@/components/studio/action-rail";
import { VisualStudioWorkspace } from "@/components/studio/visual-studio-workspace";
import { StudioLanding } from "@/components/studio/studio-landing";
import { StudioHint, StudioPanel } from "@/components/studio/studio-shell";
import { StudioOutputCard } from "@/components/studio/studio-output";
import type { StudioExportSelection } from "@/lib/ops/export-options";
import { cn, downloadBlob, formatBytes } from "@/lib/utils";

type Values = Record<string, string | number | boolean>;

const ACTIONS: StudioAction[] = [
  {
    id: "trim",
    label: "Trim",
    group: "Edit",
    icon: Scissors,
    hint: "Keep a selection",
  },
  {
    id: "fade",
    label: "Fade",
    group: "Edit",
    icon: Waves,
    hint: "Fade in and out",
  },
  {
    id: "normalize",
    label: "Normalize",
    group: "Edit",
    icon: Gauge,
    hint: "Raise the peak level",
  },
  {
    id: "volume",
    label: "Volume",
    group: "Edit",
    icon: Volume2,
    hint: "Change gain",
  },
  {
    id: "speed",
    label: "Speed",
    group: "Edit",
    icon: Gauge,
    hint: "Change playback speed",
  },
  {
    id: "pitch",
    label: "Pitch",
    group: "Edit",
    icon: AudioLines,
    hint: "Shift pitch",
  },
  {
    id: "noise-reduction",
    label: "Noise reduction",
    group: "Clean",
    icon: Eraser,
    hint: "Suppress background noise",
  },
  {
    id: "hum-removal",
    label: "Hum removal",
    group: "Clean",
    icon: Radio,
    hint: "Notch out 50/60 Hz",
  },
  {
    id: "compressor",
    label: "Compressor",
    group: "Clean",
    icon: SlidersHorizontal,
    hint: "Even out dynamics",
  },
  {
    id: "equalizer",
    label: "Equalizer",
    group: "Clean",
    icon: AudioLines,
    hint: "Shape the tone",
  },
  {
    id: "mono",
    label: "Mono",
    group: "Convert",
    icon: Combine,
    hint: "Mix to one channel",
  },
  {
    id: "reverse",
    label: "Reverse",
    group: "Convert",
    icon: RotateCcw,
    hint: "Play backwards",
  },
  {
    id: "trim-silence",
    label: "Trim silence",
    group: "Convert",
    icon: Zap,
    hint: "Remove quiet edges",
  },
  {
    id: "join",
    label: "Join clips",
    group: "Convert",
    icon: Combine,
    hint: "Combine audio files",
  },
  {
    id: "metadata",
    label: "Inspect",
    group: "Export",
    icon: ListChecks,
    hint: "Read audio details",
  },
  {
    id: "base64",
    label: "Base64",
    group: "Export",
    icon: Code2,
    hint: "Encode as data URI",
  },
  {
    id: "wav",
    label: "Export WAV",
    group: "Export",
    icon: FileText,
    hint: "Re-encode the audio",
  },
];

const ACTION_DETAILS: Record<
  string,
  { title: string; description: string; run: string; tip: string }
> = {
  trim: {
    title: "Trim the clip",
    description:
      "Drag across the waveform to choose the part to keep, then export it.",
    run: "Trim audio",
    tip: "The selection is shown in seconds above the waveform.",
  },
  fade: {
    title: "Fade the edges",
    description:
      "Add a linear fade-in and fade-out to avoid hard starts and stops.",
    run: "Apply fade",
    tip: "Fade lengths are measured in seconds from each edge.",
  },
  normalize: {
    title: "Normalize the level",
    description:
      "Raise the whole clip so its loudest peak reaches the target level.",
    run: "Normalize",
    tip: "Normalizing changes gain only; it does not compress dynamics.",
  },
  volume: {
    title: "Adjust volume",
    description: "Apply a fixed gain to the whole clip.",
    run: "Apply gain",
    tip: "Values above 1× can clip; normalize or compress afterwards if needed.",
  },
  speed: {
    title: "Change the speed",
    description: "Speed up or slow down the clip. Pitch moves with the speed.",
    run: "Change speed",
    tip: "Speed changes are applied by resampling the decoded audio.",
  },
  pitch: {
    title: "Shift the pitch",
    description: "Shift pitch in semitones using playback-rate resampling.",
    run: "Shift pitch",
    tip: "This changes duration as well; true time-preserving pitch shift needs a dedicated DSP model.",
  },
  "noise-reduction": {
    title: "Reduce background noise",
    description:
      "A gate and high-pass filter suppress quiet hiss, rumble and room tone.",
    run: "Reduce noise",
    tip: "Lower the threshold if quiet speech is being cut. This is a local gate, not an AI source separator.",
  },
  "hum-removal": {
    title: "Remove electrical hum",
    description:
      "Notch out the fundamental and first two harmonics of 50 Hz or 60 Hz mains hum.",
    run: "Remove hum",
    tip: "Choose the frequency used in your region; 50 Hz is common in Europe and Asia.",
  },
  compressor: {
    title: "Even out dynamics",
    description:
      "Reduce the gap between quiet and loud parts with a gentle compressor.",
    run: "Compress",
    tip: "Lower thresholds compress more. Add gain afterwards if the result is quiet.",
  },
  equalizer: {
    title: "Shape the tone",
    description:
      "Adjust low, mid and high bands with shelf and peaking filters.",
    run: "Apply EQ",
    tip: "Small moves are usually better. Use hum removal for narrow mains noise.",
  },
  mono: {
    title: "Mix to mono",
    description: "Average all channels into a single mono track.",
    run: "Convert to mono",
    tip: "Useful for voice, podcasts and compatibility checks.",
  },
  reverse: {
    title: "Reverse the audio",
    description: "Play the clip backwards sample by sample.",
    run: "Reverse audio",
    tip: "Reverse is useful for sound design and verifying edits.",
  },
  "trim-silence": {
    title: "Trim quiet edges",
    description:
      "Detect leading and trailing silence and keep a little padding.",
    run: "Trim silence",
    tip: "Scanned audio with a noisy floor may need a higher threshold.",
  },
  join: {
    title: "Join audio clips",
    description: "Combine the loaded audio with additional files, in order.",
    run: "Join clips",
    tip: "Every clip is decoded and concatenated at the highest available sample rate.",
  },
  metadata: {
    title: "Inspect the audio",
    description: "Read duration, sample rate, channels and file details.",
    run: "Inspect audio",
    tip: "This is read-only and does not modify the file.",
  },
  base64: {
    title: "Encode as Base64",
    description: "Turn the audio file into a data URI for embedding or APIs.",
    run: "Encode audio",
    tip: "Base64 is larger than the original file.",
  },
  wav: {
    title: "Re-encode as WAV",
    description: "Decode the audio and export a clean, uncompressed WAV file.",
    run: "Export WAV",
    tip: "WAV is larger than MP3 but universally compatible.",
  },
};

export function AudioStudio({
  variant = "page",
}: {
  tool?: Tool;
  variant?: "embedded" | "page";
}) {
  const [file, setFile] = useState<File | null>(null);
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [duration, setDuration] = useState(0);
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const [playhead, setPlayhead] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [action, setAction] = useState("trim");
  const [values, setValues] = useState<Record<string, Values>>({});
  const [extras, setExtras] = useState<File[]>([]);
  const [result, setResult] = useState<AudioOutput | null>(null);
  const [stageDragging, setStageDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [viewerWidth, setViewerWidth] = useState(900);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const startedAtRef = useRef(0);
  const startOffsetRef = useRef(0);
  const draggingRef = useRef<{ start: number } | null>(null);

  const fields = audioFields[action] ?? [];
  const activeValues: Values = {
    ...defaultValues(fields),
    ...(values[action] ?? {}),
  };
  const details = ACTION_DETAILS[action] ?? ACTION_DETAILS.trim;
  const selectedDuration = Math.max(0, selection.end - selection.start);

  useEffect(() => {
    const element = viewerRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width) setViewerWidth(width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!canvasRef.current || !buffer) return;
    const canvas = canvasRef.current;
    const width = Math.max(320, viewerWidth);
    const height = 240;
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) return;

    context.clearRect(0, 0, width, height);
    context.fillStyle = "#fbf8f3";
    context.fillRect(0, 0, width, height);
    context.fillStyle = "rgba(28,24,19,0.04)";
    for (let x = 0; x < width; x += 44) context.fillRect(x, 0, 1, height);

    const data = buffer.getChannelData(0);
    const step = Math.max(1, Math.ceil(data.length / width));
    const middle = height / 2;
    context.strokeStyle = "#c2410c";
    context.lineWidth = 1.5;
    context.beginPath();
    for (let x = 0; x < width; x++) {
      let min = 1;
      let max = -1;
      for (let i = 0; i < step; i++) {
        const sample = data[x * step + i] ?? 0;
        if (sample < min) min = sample;
        if (sample > max) max = sample;
      }
      context.moveTo(x + 0.5, middle + min * middle * 0.88);
      context.lineTo(x + 0.5, middle + max * middle * 0.88);
    }
    context.stroke();

    const startX = (selection.start / duration) * width;
    const endX = (selection.end / duration) * width;
    if (endX > startX) {
      context.fillStyle = "rgba(244,207,106,0.22)";
      context.fillRect(startX, 0, endX - startX, height);
      context.fillStyle = "#d9a521";
      context.fillRect(startX, 0, 1, height);
      context.fillRect(endX - 1, 0, 1, height);
    }

    const playX = (playhead / duration) * width;
    context.fillStyle = "#1c1813";
    context.fillRect(playX, 0, 1.5, height);
    context.beginPath();
    context.arc(playX, 10, 4, 0, Math.PI * 2);
    context.fill();
  }, [buffer, duration, playhead, selection, viewerWidth]);

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      sourceRef.current?.stop();
      void audioContextRef.current?.close();
    },
    [],
  );

  async function decodeFile(next: File) {
    if (
      !next.type.startsWith("audio/") &&
      !/\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(next.name)
    ) {
      setError("Choose an audio file.");
      return;
    }
    setError("");
    setResult(null);
    setPlaying(false);
    sourceRef.current?.stop();
    try {
      const context = new AudioContext();
      const decoded = await context.decodeAudioData(await next.arrayBuffer());
      await context.close();
      setFile(next);
      setBuffer(decoded);
      setDuration(decoded.duration);
      setSelection({ start: 0, end: decoded.duration });
      setPlayhead(0);
      setValues({});
      setExtras([]);
    } catch {
      setError("This browser could not decode that audio file.");
    }
  }

  function stopPlayback(reset = false) {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    try {
      sourceRef.current?.stop();
    } catch {
      // already stopped
    }
    sourceRef.current = null;
    setPlaying(false);
    if (reset) setPlayhead(selection.start);
  }

  function play(fromSelection = false) {
    if (!buffer) return;
    if (playing) {
      stopPlayback();
      return;
    }
    const context = audioContextRef.current ?? new AudioContext();
    audioContextRef.current = context;
    void context.resume();
    const start = fromSelection
      ? selection.start
      : playhead >= duration
        ? 0
        : playhead;
    const end =
      fromSelection && selectedDuration > 0 ? selection.end : duration;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    sourceRef.current = source;
    startedAtRef.current = context.currentTime;
    startOffsetRef.current = start;
    source.start(0, start);
    setPlaying(true);

    const tick = () => {
      const now =
        startOffsetRef.current + (context.currentTime - startedAtRef.current);
      if (now >= end) {
        setPlayhead(end);
        stopPlayback();
        return;
      }
      setPlayhead(now);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }

  function setValue(key: string, value: string | number | boolean) {
    setValues((current) => ({
      ...current,
      [action]: { ...(current[action] ?? {}), [key]: value },
    }));
  }

  function timeFromPointer(event: React.PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return Math.max(
      0,
      Math.min(duration, ((event.clientX - rect.left) / rect.width) * duration),
    );
  }

  function startSelection(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!buffer) return;
    stopPlayback();
    const time = timeFromPointer(event);
    draggingRef.current = { start: time };
    setSelection({ start: time, end: time });
    setPlayhead(time);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveSelection(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!draggingRef.current || !buffer) return;
    const time = timeFromPointer(event);
    setSelection({
      start: Math.min(draggingRef.current.start, time),
      end: Math.max(draggingRef.current.start, time),
    });
    setPlayhead(time);
  }

  function endSelection(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!draggingRef.current || !buffer) return;
    const time = timeFromPointer(event);
    setSelection({
      start: Math.min(draggingRef.current.start, time),
      end: Math.max(draggingRef.current.start, time),
    });
    draggingRef.current = null;
    event.currentTarget.releasePointerCapture(event.pointerId);
  }

  async function run() {
    if (!file) return;
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const options: Record<string, string | number | boolean | undefined> = {
        ...activeValues,
      };
      if (action === "trim") {
        options.start = selection.start;
        options.end = selection.end;
      }
      const files = action === "join" ? [file, ...extras] : [file];
      const output = await processAudio(action, files, options);
      setResult(output);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function useAsSource(blob: Blob, filename: string) {
    const next = new File([blob], filename, { type: "audio/wav" });
    void decodeFile(next);
  }

  const canRun =
    Boolean(file) &&
    (action !== "join" || extras.length > 0) &&
    (action !== "trim" || selectedDuration > 0.05);

  const selectionLabel = `${selection.start.toFixed(2)}s → ${selection.end.toFixed(2)}s`;

  const stage = !file ? (
    <StudioLanding
      eyebrow="Audio studio"
      title="Start with a sound"
      description="MP3, WAV, OGG, M4A or FLAC. Trimming, cleanup and levels all run in this tab."
      accept="an audio file"
      features={[
        {
          icon: Scissors,
          title: "Edit",
          copy: "Trim, fade, normalize, change speed or pitch.",
        },
        {
          icon: Eraser,
          title: "Clean",
          copy: "Noise gate, hum removal, compressor and EQ.",
        },
        {
          icon: FileText,
          title: "Export",
          copy: "Clean WAV output, plus metadata and Base64.",
        },
      ]}
      icon={AudioLines}
      iconBadge={Waves}
      chooseLabel="Choose audio"
      onChoose={() => inputRef.current?.click()}
      onDrop={(files) => files?.[0] && void decodeFile(files[0])}
      dragging={stageDragging}
      onDraggingChange={setStageDragging}
      secondary={
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1.5 text-[10px] text-muted">
          waveform preview · WAV export
        </span>
      }
    />
  ) : (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/60 px-3 py-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => play()}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-paper hover:bg-ink-soft"
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              stopPlayback(true);
            }}
            className="flex h-7 w-7 items-center justify-center rounded-md border border-line bg-card text-muted hover:text-ink"
            aria-label="Stop"
          >
            <Square className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => play(true)}
            disabled={!selectedDuration}
            className="rounded-md border border-line bg-card px-2 py-1 text-[10px] text-muted transition hover:text-ink disabled:opacity-30"
          >
            Play selection
          </button>
          <span className="font-mono text-[10px] text-muted">
            {playhead.toFixed(2)} / {duration.toFixed(2)}s
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-[10px] text-muted">
          <span>{selectionLabel}</span>
          <span className="text-muted/40">·</span>
          <span>{selectedDuration.toFixed(2)}s selected</span>
        </div>
      </div>
      <div
        ref={viewerRef}
        className="min-h-0 flex-1 overflow-hidden bg-paper-2/30 p-3"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={startSelection}
          onPointerMove={moveSelection}
          onPointerUp={endSelection}
          className="block w-full cursor-crosshair rounded-lg border border-line bg-paper"
          aria-label="Audio waveform selection"
        />
        <div className="mt-2 flex justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-muted/60">
          <span>0:00</span>
          <span>Drag to select · click to seek</span>
          <span>{duration.toFixed(1)}s</span>
        </div>
      </div>
    </div>
  );

  const inspector = (
    <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      <StudioPanel
        eyebrow={ACTIONS.find((item) => item.id === action)?.group ?? "Edit"}
        title={details.title}
        description={details.description}
      >
        {action === "trim" && (
          <div className="rounded-xl border border-line bg-paper/50 p-3">
            <p className="mono-label text-[9px] text-muted">Selection</p>
            <p className="mt-1 font-mono text-[13px] text-ink">
              {selectionLabel}
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-muted">
              Drag the waveform to mark the part to keep.
            </p>
          </div>
        )}

        {fields.length > 0 && action !== "trim" && (
          <div className="mt-3 grid gap-3">
            {fields.map((field) => (
              <FieldInput
                key={field.key}
                field={field}
                value={activeValues[field.key]}
                onChange={(value) => setValue(field.key, value)}
              />
            ))}
          </div>
        )}

        {action === "join" && (
          <div className="mt-3">
            <FileDrop
              files={extras}
              onFiles={setExtras}
              accept="audio/*"
              multiple
              compact
              label="Add more audio clips"
              hint="joined after the loaded file"
            />
          </div>
        )}

        <div className="mt-4">
          <RunButton
            onClick={() => void run()}
            loading={loading}
            disabled={!canRun}
          >
            {details.run}
          </RunButton>
        </div>
        <div className="mt-2">
          <StatusLine
            loading={loading}
            error={error}
            success={result ? "Finished locally in this tab." : undefined}
          />
        </div>
        <div className="mt-2">
          <StudioHint>{details.tip}</StudioHint>
        </div>
        {result && (
          <div className="mt-3">
            <StudioOutputCard
              output={result}
              onUseAsSource={(blob, filename) => useAsSource(blob, filename)}
            />
          </div>
        )}
      </StudioPanel>
    </div>
  );

  const overview = (
    <div>
      {buffer && (
        <StudioPanel eyebrow="Clip" title="Audio details">
          <dl className="grid grid-cols-2 gap-3 text-[11px]">
            {[
              ["Duration", `${buffer.duration.toFixed(2)}s`],
              ["Sample rate", `${buffer.sampleRate} Hz`],
              ["Channels", String(buffer.numberOfChannels)],
              ["File size", file ? formatBytes(file.size) : "—"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="mono-label text-[9px] text-muted/60">{label}</dt>
                <dd className="mt-0.5 text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </StudioPanel>
      )}
    </div>
  );

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        className="sr-only"
        onChange={(event) => {
          const next = event.target.files?.[0];
          if (next) void decodeFile(next);
          event.target.value = "";
        }}
      />
      <VisualStudioWorkspace
        medium="audio"
        busy={loading}
        exportConfig={{
          title: "Export audio",
          description: "Download the current processed audio.",
          formats: [
            {
              id: "original",
              label: "Audio file",
              detail: "Current result",
            },
          ],
          defaultFormat: "original",
        }}
        onExport={async (_selection: StudioExportSelection) => {
          if (!result?.blob) {
            throw new Error("Run an audio action before exporting.");
          }
          downloadBlob(result.blob, result.filename ?? "audio.wav");
        }}
        label="Audio studio"
        actionLabel={ACTIONS.find((item) => item.id === action)?.label}
        hint="Load audio, clean it, edit it and export — locally."
        variant={variant}
        asset={
          file
            ? {
                name: file.name,
                detail: buffer
                  ? `${buffer.duration.toFixed(1)}s · ${buffer.sampleRate} Hz`
                  : undefined,
              }
            : null
        }
        onReplace={() => inputRef.current?.click()}
        onClear={() => {
          stopPlayback();
          setFile(null);
          setBuffer(null);
          setResult(null);
          setError("");
          setExtras([]);
        }}
        actions={ACTIONS}
        active={action}
        onSelect={(id) => {
          stopPlayback();
          setAction(id);
          setResult(null);
          setError("");
        }}
        stage={stage}
        inspector={inspector}
        overview={overview}
      />
    </>
  );
}
