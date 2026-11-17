"use client";

import { useEffect, useRef, useState } from "react";
import { AudioLines, Download, Loader2, Mic, Square } from "lucide-react";
import type { Tool } from "@/lib/registry";
import {
  audioBufferToWav,
  audioFields,
  processAudio,
  type AudioOutput,
} from "@/lib/ops/audio-ops";
import { defaultValues } from "@/lib/ops/forms";
import {
  FileDrop,
  FieldInput,
  OutputPanel,
  RunButton,
  StatusLine,
} from "../../shared/ui";
import { downloadBlob, formatBytes } from "@/lib/utils";

export function AudioTool({ tool }: { tool: Tool }) {
  const fields = audioFields[tool.op] ?? [];
  const isBase64 = tool.op === "from-base64";
  const isRecord = tool.op === "record";
  const multiple = tool.op === "join";
  const [files, setFiles] = useState<File[]>([]);
  const [textInput, setTextInput] = useState("");
  const [values, setValues] = useState<
    Record<string, string | number | boolean>
  >(() => defaultValues(fields));
  const [result, setResult] = useState<AudioOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(
    () => () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (timerRef.current) clearInterval(timerRef.current);
    },
    [],
  );

  async function run() {
    setError("");
    setLoading(true);
    try {
      const output = await processAudio(tool.op, files, values, textInput);
      setResult(output);
    } catch (err) {
      setResult(null);
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function startRecording() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        setRecording(false);
        if (timerRef.current) clearInterval(timerRef.current);
        setLoading(true);
        try {
          const recorded = new Blob(chunksRef.current, {
            type: recorder.mimeType,
          });
          const AudioContextClass =
            window.AudioContext ??
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
              .webkitAudioContext;
          if (!AudioContextClass) throw new Error("Web Audio is unavailable.");
          const context = new AudioContextClass();
          const buffer = await context.decodeAudioData(
            await recorded.arrayBuffer(),
          );
          await context.close();
          const wav = audioBufferToWav(buffer);
          setResult({
            blob: wav,
            filename: "recording.wav",
            previewUrl: URL.createObjectURL(wav),
            meta: `${buffer.duration.toFixed(1)} sec`,
          });
        } catch (err) {
          setError((err as Error).message);
        } finally {
          setLoading(false);
        }
      };
      recorder.start(100);
      setRecording(true);
      setRecordSeconds(0);
      timerRef.current = setInterval(
        () => setRecordSeconds((value) => value + 1),
        1000,
      );
    } catch {
      setError(
        "Microphone access was refused. Allow it in your browser settings and try again.",
      );
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
  }

  const resultBlob = result?.blob;
  const isImage = resultBlob?.type.startsWith("image/");
  const isAudioFile = resultBlob?.type.startsWith("audio/");

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      <div className="space-y-4">
        {isBase64 ? (
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-ink/75">
              Base64 audio string
            </label>
            <textarea
              value={textInput}
              onChange={(event) => setTextInput(event.target.value)}
              rows={9}
              placeholder="data:audio/mpeg;base64,…"
              className="w-full resize-y rounded-xl border border-ink/15 bg-card px-4 py-3 font-mono text-[11px] outline-none focus:border-ink/40"
            />
          </div>
        ) : isRecord ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-ink/20 bg-paper/40 p-8 text-center">
            <span
              className={
                recording
                  ? "relative flex h-16 w-16 items-center justify-center rounded-full bg-coral text-white"
                  : "flex h-16 w-16 items-center justify-center rounded-full bg-ink text-lime"
              }
            >
              {recording ? (
                <Square className="h-5 w-5 fill-current" />
              ) : (
                <Mic className="h-6 w-6" />
              )}
            </span>
            <p className="mt-4 font-mono text-2xl">
              {String(Math.floor(recordSeconds / 60)).padStart(2, "0")}:
              {String(recordSeconds % 60).padStart(2, "0")}
            </p>
            <p className="mt-1 text-[11px] text-muted">
              {recording
                ? "Recording from your microphone…"
                : "Ready when you are"}
            </p>
            <button
              onClick={recording ? stopRecording : () => void startRecording()}
              className="mt-5 rounded-full bg-ink px-5 py-2.5 text-xs font-medium text-paper hover:bg-ink-soft"
            >
              {recording ? "Stop & convert to WAV" : "Start recording"}
            </button>
          </div>
        ) : (
          <FileDrop
            files={files}
            onFiles={(next) => {
              setFiles(next);
              setResult(null);
            }}
            accept="audio/*"
            multiple={multiple}
            label={multiple ? "Drop audio files" : "Drop an audio file"}
            hint="MP3, WAV, M4A, OGG"
          />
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

        {!isRecord && (
          <RunButton
            onClick={() => void run()}
            loading={loading}
            disabled={!isBase64 && !files.length}
          >
            {tool.op === "metadata"
              ? "Inspect audio"
              : tool.op === "waveform"
                ? "Draw waveform"
                : tool.op === "join"
                  ? "Join audio"
                  : "Process audio"}
          </RunButton>
        )}
        <StatusLine
          loading={loading}
          error={error}
          success={result ? "Audio ready." : undefined}
        />
        <p className="text-[11px] leading-relaxed text-muted">
          Audio is decoded with the Web Audio API and exported as uncompressed
          WAV. MP3 export is intentionally avoided; WAV keeps the result
          lossless and local.
        </p>
      </div>

      <div className="space-y-3">
        {!isRecord && files[0] && !result && (
          <div className="rounded-xl border border-ink/10 bg-card p-4">
            <p className="mono-label mb-3 text-muted">Source</p>
            <audio
              controls
              src={URL.createObjectURL(files[0])}
              className="w-full"
            />
            <p className="mt-2 truncate text-[11px] text-muted">
              {files[0].name} · {formatBytes(files[0].size)}
            </p>
          </div>
        )}

        {result?.text && (
          <OutputPanel
            text={result?.text}
            filename={`${tool.slug}.txt`}
            label="Result"
            meta={result?.meta}
            rows={12}
          />
        )}

        {isAudioFile && result?.previewUrl && (
          <div className="rounded-xl border border-ink/10 bg-card p-4">
            <div className="flex items-center justify-between">
              <span className="mono-label text-muted">Output audio</span>
              {result?.meta && (
                <span className="rounded-full bg-lime/60 px-2 py-0.5 font-mono text-[9px]">
                  {result.meta}
                </span>
              )}
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-lg bg-ink p-3 text-paper">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lime text-ink">
                <AudioLines className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium">
                  {result?.filename}
                </p>
                <p className="font-mono text-[9px] text-paper/50">
                  {formatBytes(result?.blob?.size ?? 0)}
                </p>
              </div>
              <button
                onClick={() =>
                  result?.blob &&
                  downloadBlob(result.blob, result.filename ?? "audio.wav")
                }
                className="rounded-full bg-paper p-2 text-ink"
                aria-label="Download audio"
              >
                <Download className="h-3.5 w-3.5" />
              </button>
            </div>
            <audio controls src={result.previewUrl} className="mt-3 w-full" />
          </div>
        )}

        {isImage && result?.previewUrl && (
          <div className="overflow-hidden rounded-xl border border-ink/10 bg-card">
            <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-2">
              <span className="mono-label text-muted">Waveform</span>
              <button
                onClick={() =>
                  result?.blob &&
                  downloadBlob(result.blob, result.filename ?? "waveform.png")
                }
                className="inline-flex items-center gap-1 text-[10px] font-medium"
              >
                <Download className="h-3 w-3" /> PNG
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={result?.previewUrl}
              alt="Audio waveform"
              className="w-full"
            />
          </div>
        )}

        {result?.blob && !isAudioFile && !isImage && (
          <button
            onClick={() =>
              result.blob &&
              downloadBlob(result.blob, result.filename ?? "audio-output")
            }
            className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-xs font-medium text-paper"
          >
            <Download className="h-3.5 w-3.5" /> Download {result?.filename}
          </button>
        )}

        {!result && !loading && !isRecord && (
          <div className="flex min-h-[260px] items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper/40 p-6">
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-ink/10 bg-card">
                <AudioLines className="h-5 w-5 text-muted" />
              </div>
              <p className="mt-3 text-xs text-muted">
                Load audio, then process it on this device.
              </p>
            </div>
          </div>
        )}
        {loading && !isRecord && (
          <div className="flex min-h-[160px] items-center justify-center rounded-xl border border-line bg-card">
            <Loader2 className="h-6 w-6 animate-spin text-muted" />
          </div>
        )}
      </div>
    </div>
  );
}
