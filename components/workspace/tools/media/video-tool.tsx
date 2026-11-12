"use client";

import { useEffect, useRef, useState } from "react";
import { Circle, Download, Film, Loader2, Monitor, Video } from "lucide-react";
import type { Tool } from "@/lib/registry";
import {
  processVideo,
  recordLiveStream,
  videoFields,
  type VideoOutput,
} from "@/lib/ops/video-ops";
import { defaultValues } from "@/lib/ops/forms";
import { FileDrop, FieldInput, OutputPanel, RunButton, StatusLine } from "../../shared/ui";
import { downloadBlob, formatBytes } from "@/lib/utils";

export function VideoTool({ tool }: { tool: Tool }) {
  const fields = videoFields[tool.op] ?? [];
  const isRecorder = tool.op === "record" || tool.op === "screen-record";
  const isSlideshow = tool.op === "slideshow";
  const multiple = isSlideshow;
  const [files, setFiles] = useState<File[]>([]);
  const [values, setValues] = useState<
    Record<string, string | number | boolean>
  >(() => defaultValues(fields));
  const [result, setResult] = useState<VideoOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const previewRef = useRef<HTMLVideoElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const blobPromiseRef = useRef<Promise<Blob> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (stream && previewRef.current) {
      previewRef.current.srcObject = stream;
      void previewRef.current.play();
    }
  }, [stream]);

  useEffect(
    () => () => {
      stream?.getTracks().forEach((track) => track.stop());
      if (timerRef.current) clearInterval(timerRef.current);
      if (
        recorderRef.current &&
        recorderRef.current.state !== "inactive"
      ) {
        recorderRef.current.stop();
      }
    },
    [stream],
  );

  async function run() {
    setError("");
    setLoading(true);
    try {
      const output = await processVideo(tool.op, files, values);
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
    setResult(null);
    let media: MediaStream | null = null;
    try {
      if (isRecorder && tool.op === "screen-record") {
        try {
          media = await navigator.mediaDevices.getDisplayMedia({
            video: { frameRate: 30 },
            audio: true,
          });
        } catch (err) {
          // Some browsers reject the audio request before showing the picker.
          // Retry video-only instead of failing the whole capture.
          if (err instanceof TypeError) {
            media = await navigator.mediaDevices.getDisplayMedia({
              video: { frameRate: 30 },
              audio: false,
            });
          } else {
            throw err;
          }
        }
      } else {
        media = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
      }

      setStream(media);
      const { recorder, blob } = recordLiveStream(media);
      recorderRef.current = recorder;
      blobPromiseRef.current = blob;
      // recordLiveStream() already starts the recorder.
      setRecording(true);
      setSeconds(0);
      timerRef.current = setInterval(
        () => setSeconds((value) => value + 1),
        1000,
      );
    } catch (err) {
      media?.getTracks().forEach((track) => track.stop());
      setStream(null);
      const name = (err as DOMException)?.name;
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setError(
          "Camera or screen access was refused. Check your browser permissions and try again.",
        );
      } else if (name === "NotFoundError") {
        setError(
          isRecorder && tool.op === "screen-record"
            ? "No screen or window was available to capture."
            : "No camera was found on this device.",
        );
      } else {
        setError(
          (err as Error)?.message ||
            "Could not start recording. Check your browser permissions and try again.",
        );
      }
    }
  }

  async function stopRecording() {
    const recorder = recorderRef.current;
    const promise = blobPromiseRef.current;
    if (!recorder || !promise) return;
    recorder.stop();
    stream?.getTracks().forEach((track) => track.stop());
    setStream(null);
    setRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
    setLoading(true);
    try {
      const blob = await promise;
      setResult({
        blob,
        filename:
          tool.op === "screen-record"
            ? "screen-recording.webm"
            : "recording.webm",
        previewUrl: URL.createObjectURL(blob),
        meta: `${seconds}s`,
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const blob = result?.blob;
  const isVideoResult = blob?.type.startsWith("video/");
  const isImageResult = blob?.type.startsWith("image/");
  const isZip =
    blob?.type.includes("zip") || result?.filename?.endsWith(".zip");

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      <div className="space-y-4">
        {isRecorder ? (
          <div className="overflow-hidden rounded-xl border border-ink/15 bg-ink">
            <div className="relative flex aspect-video items-center justify-center bg-ink/90">
              {stream ? (
                <video
                  ref={previewRef}
                  muted
                  playsInline
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="text-center text-paper/60">
                  {tool.op === "screen-record" ? (
                    <Monitor className="mx-auto h-8 w-8" />
                  ) : (
                    <Video className="mx-auto h-8 w-8" />
                  )}
                  <p className="mt-3 text-xs">
                    {tool.op === "screen-record"
                      ? "Screen capture stays on your device"
                      : "Camera preview appears here"}
                  </p>
                </div>
              )}
              {recording && (
                <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-coral px-2 py-1 font-mono text-[9px] font-bold text-white">
                  <Circle className="h-2 w-2 animate-pulse fill-current" /> REC{" "}
                  {String(Math.floor(seconds / 60)).padStart(2, "0")}:
                  {String(seconds % 60).padStart(2, "0")}
                </span>
              )}
            </div>
            <div className="flex items-center justify-between gap-3 p-3">
              <div>
                <p className="text-xs font-medium text-paper">
                  {tool.op === "screen-record"
                    ? "Screen recorder"
                    : "Camera recorder"}
                </p>
                <p className="mt-0.5 text-[10px] text-paper/40">
                  Exports WebM · recorded locally
                </p>
              </div>
              <button
                onClick={
                  recording
                    ? () => void stopRecording()
                    : () => void startRecording()
                }
                className={
                  recording
                    ? "rounded-full bg-coral px-4 py-2 text-[11px] font-medium text-white"
                    : "rounded-full bg-lime px-4 py-2 text-[11px] font-medium text-ink"
                }
              >
                {recording ? "Stop recording" : "Start recording"}
              </button>
            </div>
          </div>
        ) : (
          <FileDrop
            files={files}
            onFiles={(next) => {
              setFiles(next);
              setResult(null);
            }}
            accept={isSlideshow ? "image/*" : "video/*"}
            multiple={multiple}
            label={
              isSlideshow
                ? "Drop images for the slideshow"
                : "Drop a video here"
            }
            hint={isSlideshow ? "2–12 images" : "MP4, WebM or MOV"}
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

        {!isRecorder && (
          <RunButton
            onClick={() => void run()}
            loading={loading}
            disabled={!files.length}
          >
            {tool.op === "metadata"
              ? "Inspect video"
              : tool.op === "gif"
                ? "Make GIF"
                : tool.op === "frames"
                  ? "Extract frames"
                  : tool.op === "frame" || tool.op === "thumbnail"
                    ? "Capture frame"
                    : "Process video"}
          </RunButton>
        )}
        <StatusLine
          loading={loading}
          error={error}
          success={result ? "Video processed locally." : undefined}
        />
        {[
          "trim",
          "compress",
          "resize",
          "rotate",
          "mute",
          "speed",
          "watermark",
          "webm",
        ].includes(tool.op) && (
          <p className="rounded-lg border border-line bg-paper/50 px-3 py-2 text-[11px] leading-relaxed text-muted">
            This operation re-records the video in real time using
            MediaRecorder. Keep the tab open while it exports to WebM.
          </p>
        )}
        {tool.op === "audio" && (
          <p className="text-[11px] leading-relaxed text-muted">
            The audio track is decoded with Web Audio and exported as WAV. Some
            video codecs may not be supported by your browser.
          </p>
        )}
      </div>

      <div className="space-y-3">
        {result?.text && (
          <OutputPanel
            text={result.text}
            filename={`${tool.slug}.txt`}
            label="Result"
            meta={result.meta}
            rows={14}
          />
        )}

        {isVideoResult && result?.previewUrl && (
          <div className="overflow-hidden rounded-xl border border-ink/10 bg-card">
            <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-2">
              <span className="mono-label text-muted">Output video</span>
              <button
                onClick={() =>
                  blob && downloadBlob(blob, result.filename ?? "video.webm")
                }
                className="inline-flex items-center gap-1 text-[10px] font-medium"
              >
                <Download className="h-3 w-3" /> Download
              </button>
            </div>
            <video
              src={result.previewUrl}
              controls
              className="max-h-[420px] w-full bg-ink"
            />
            <p className="px-3 py-2 text-[10px] text-muted">
              {result.filename} · {formatBytes(blob?.size ?? 0)}
            </p>
          </div>
        )}

        {isImageResult && result?.previewUrl && (
          <div className="overflow-hidden rounded-xl border border-ink/10 bg-card">
            <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-2">
              <span className="mono-label text-muted">
                {blob?.type === "image/gif" ? "Animated GIF" : "Image"}
              </span>
              <button
                onClick={() =>
                  blob && downloadBlob(blob, result.filename ?? "image.png")
                }
                className="inline-flex items-center gap-1 text-[10px] font-medium"
              >
                <Download className="h-3 w-3" /> Download
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={result.previewUrl}
              alt="Video output"
              className="max-h-[420px] w-full object-contain"
            />
          </div>
        )}

        {isZip && (
          <button
            onClick={() =>
              blob && downloadBlob(blob, result?.filename ?? "frames.zip")
            }
            className="flex w-full items-center gap-3 rounded-xl border border-ink/10 bg-card p-4 text-left hover:border-ink/25"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-lime">
              <Download className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">
                {result?.filename ?? "frames.zip"}
              </p>
              <p className="text-[10px] text-muted">
                {result?.meta} · click to download
              </p>
            </div>
          </button>
        )}

        {!result && !loading && !isRecorder && (
          <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper/40 p-6">
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-ink/10 bg-card">
                <Film className="h-5 w-5 text-muted" />
              </div>
              <p className="mt-3 text-xs text-muted">
                Load a video to extract, trim or convert it.
              </p>
              <p className="mt-1 text-[10px] text-muted/70">
                No upload. No watermark.
              </p>
            </div>
          </div>
        )}
        {loading && (
          <div className="flex min-h-[180px] items-center justify-center rounded-xl border border-line bg-card">
            <div className="text-center">
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted" />
              <p className="mt-3 text-[11px] text-muted">
                Processing in your browser…
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
