"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Circle,
  Download,
  Film,
  Globe,
  Loader2,
  Mic,
  Monitor,
  Pause,
  PictureInPicture2,
  Play,
  Square,
  Video,
  Volume2,
  Wand2,
} from "lucide-react";
import type { Tool } from "@/lib/registry";
import {
  acquireScreenStream,
  processVideo,
  recordLiveStream,
  videoFields,
  type DisplaySurfacePreference,
  type VideoOutput,
} from "@/lib/ops/video-ops";
import { setPendingStudioVideo } from "@/lib/site/studio-handoff";
import {
  openRecordingPip,
  supportsRecordingPip,
  type RecordingPipController,
} from "@/lib/site/recording-pip";
import { defaultValues } from "@/lib/ops/forms";
import {
  FileDrop,
  FieldInput,
  OutputPanel,
  RunButton,
  StatusLine,
} from "../../shared/ui";
import { downloadBlob, formatBytes } from "@/lib/utils";

export function VideoTool({ tool }: { tool: Tool }) {
  const router = useRouter();
  const fields = videoFields[tool.op] ?? [];
  const isRecorder = tool.op === "record" || tool.op === "screen-record";
  const isScreenRecorder = tool.op === "screen-record";
  const isSlideshow = tool.op === "slideshow";
  const multiple = isSlideshow;
  const [files, setFiles] = useState<File[]>([]);
  const [values, setValues] = useState<
    Record<string, string | number | boolean>
  >(() => defaultValues(fields));
  const [result, setResult] = useState<VideoOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [recording, setRecording] = useState(false);
  const [paused, setPaused] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [surface, setSurface] = useState<DisplaySurfacePreference>("browser");
  const [includeSystemAudio, setIncludeSystemAudio] = useState(true);
  const [includeMic, setIncludeMic] = useState(false);
  const [pipOpen, setPipOpen] = useState(false);
  const [canPip, setCanPip] = useState(false);

  const previewRef = useRef<HTMLVideoElement>(null);
  const pipRef = useRef<RecordingPipController | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const blobPromiseRef = useRef<Promise<Blob> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const streamCleanupRef = useRef<(() => void) | null>(null);
  const finalizingRef = useRef(false);
  const resultUrlRef = useRef<string | null>(null);
  const secondsRef = useRef(0);

  useEffect(() => {
    setCanPip(supportsRecordingPip());
  }, []);

  useEffect(() => {
    pipRef.current?.update(seconds, paused);
  }, [seconds, paused]);

  useEffect(() => {
    if (stream && previewRef.current) {
      previewRef.current.srcObject = stream;
      void previewRef.current.play().catch(() => undefined);
    }
  }, [stream]);

  // Clean up active capture resources only on unmount so state changes
  // (like setStream(media)) never stop a freshly started MediaRecorder.
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        try {
          recorderRef.current.stop();
        } catch {
          // Ignore if already inactive.
        }
      }
      streamCleanupRef.current?.();
      pipRef.current?.close();
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    };
  }, []);

  function startTimer() {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      secondsRef.current += 1;
      setSeconds(secondsRef.current);
    }, 1000);
  }

  function beginRecordingFromStream(targetStream: MediaStream) {
    const { recorder, blob } = recordLiveStream(targetStream);
    recorderRef.current = recorder;
    blobPromiseRef.current = blob;
    setRecording(true);
    setPaused(false);
    secondsRef.current = 0;
    setSeconds(0);
    startTimer();
  }

  async function openPipControls() {
    if (pipRef.current) return;
    try {
      const controller = await openRecordingPip({
        seconds: secondsRef.current,
        paused,
        onPauseResume: () => pauseResumeRecording(),
        onStop: () => void stopRecording(),
        onClose: () => {
          pipRef.current = null;
          setPipOpen(false);
        },
      });
      if (controller) {
        pipRef.current = controller;
        setPipOpen(true);
      }
    } catch {
      // Browser may block PiP if not triggered directly by a user gesture.
    }
  }

  function openInStudio() {
    if (!result?.blob) return;
    const filename =
      result.filename ??
      (isScreenRecorder ? "screen-recording.webm" : "recording.webm");
    const file = new File([result.blob], filename, {
      type: result.blob.type || "video/webm",
    });
    setPendingStudioVideo(
      file,
      secondsRef.current > 0 ? secondsRef.current : undefined,
    );
    router.push("/studio/video");
  }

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
    setNotice("");
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
    setResult(null);
    streamCleanupRef.current?.();
    streamCleanupRef.current = null;
    finalizingRef.current = false;

    let media: MediaStream | null = null;
    let cleanup: (() => void) | null = null;
    try {
      if (isScreenRecorder) {
        const acquired = await acquireScreenStream({
          surface,
          includeSystemAudio,
          includeMic,
        });
        media = acquired.stream;
        cleanup = acquired.cleanup;
        if (acquired.micWarning) setNotice(acquired.micWarning);
      } else {
        media = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        const captured = media;
        cleanup = () => captured.getTracks().forEach((track) => track.stop());
      }

      streamCleanupRef.current = cleanup;

      // Finalize cleanly if the user clicks the browser's "Stop sharing" button.
      // Chromium may transition recorder.state to "inactive" before track.onended
      // fires, so check recorderRef/blobPromiseRef rather than recorder.state.
      media.getVideoTracks().forEach((track) => {
        track.onended = () => {
          if (recorderRef.current && blobPromiseRef.current) {
            void stopRecording();
          }
        };
      });

      setStream(media);
      beginRecordingFromStream(media);
    } catch (err) {
      cleanup?.();
      media?.getTracks().forEach((track) => track.stop());
      streamCleanupRef.current = null;
      setStream(null);
      const name = (err as DOMException)?.name;
      const detail = (err as Error)?.message;
      if (!window.isSecureContext) {
        setError("Screen and camera capture require HTTPS or localhost.");
      } else if (
        name === "NotAllowedError" ||
        name === "PermissionDeniedError"
      ) {
        if (isScreenRecorder) {
          const isSystemDenied =
            detail?.toLowerCase().includes("system") ?? false;
          setError(
            isSystemDenied
              ? `Screen recording is blocked by your OS (${detail}). Enable Screen Recording for your browser in System Settings (macOS) or check your desktop portal (Linux/Wayland).`
              : `Screen capture was cancelled or refused${detail ? ` (${detail})` : ""}. Allow browser permission and pick a tab, window, or screen.`,
          );
        } else {
          setError(
            "Camera access was refused. Check your browser permissions and try again.",
          );
        }
      } else if (name === "NotFoundError") {
        setError(
          isScreenRecorder
            ? "No screen, window, or tab was available to capture."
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

  function pauseResumeRecording() {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") return;
    if (recorder.state === "paused") {
      recorder.resume();
      setPaused(false);
      startTimer();
    } else {
      recorder.pause();
      setPaused(true);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }

  async function stopRecording() {
    if (finalizingRef.current) return;
    finalizingRef.current = true;

    const recorder = recorderRef.current;
    const promise = blobPromiseRef.current;
    if (timerRef.current) clearInterval(timerRef.current);
    setRecording(false);
    setPaused(false);

    if (!recorder || !promise) {
      streamCleanupRef.current?.();
      streamCleanupRef.current = null;
      setStream(null);
      finalizingRef.current = false;
      return;
    }

    setLoading(true);
    try {
      if (recorder.state === "paused") {
        recorder.resume();
      }
      if (recorder.state !== "inactive") {
        try {
          recorder.requestData();
        } catch {
          // Ignore if recorder is already finalizing.
        }
        recorder.stop();
      }
      // Wait for MediaRecorder to flush final chunks before stopping tracks.
      const blob = await promise;
      if (!blob.size) {
        throw new Error(
          "No recording data was captured. Try recording for a moment before stopping.",
        );
      }
      const previewUrl = URL.createObjectURL(blob);
      resultUrlRef.current = previewUrl;
      const ext = blob.type.includes("mp4") ? "mp4" : "webm";
      setResult({
        blob,
        filename: isScreenRecorder
          ? `screen-recording.${ext}`
          : `recording.${ext}`,
        previewUrl,
        meta: `${secondsRef.current}s`,
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      streamCleanupRef.current?.();
      streamCleanupRef.current = null;
      pipRef.current?.close();
      pipRef.current = null;
      setPipOpen(false);
      recorderRef.current = null;
      blobPromiseRef.current = null;
      setStream(null);
      setLoading(false);
      finalizingRef.current = false;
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
                  <Circle className="h-2 w-2 animate-pulse fill-current" />{" "}
                  {paused ? "PAUSED" : "REC"}{" "}
                  {String(Math.floor(seconds / 60)).padStart(2, "0")}:
                  {String(seconds % 60).padStart(2, "0")}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 p-3">
              <div>
                <p className="text-xs font-medium text-paper">
                  {isScreenRecorder
                    ? "Screen & tab recorder"
                    : "Camera recorder"}
                </p>
                <p className="mt-0.5 text-[10px] text-paper/40">
                  Exports WebM · recorded locally
                </p>
              </div>
              <div className="flex items-center gap-2">
                {recording && canPip && !pipOpen && (
                  <button
                    type="button"
                    onClick={() => void openPipControls()}
                    title="Pop out floating recording bar"
                    className="inline-flex items-center gap-1.5 rounded-full border border-paper/20 px-3 py-2 text-[11px] font-medium text-paper hover:bg-paper/10"
                  >
                    <PictureInPicture2 className="h-3 w-3" /> Float bar
                  </button>
                )}
                {recording && (
                  <button
                    type="button"
                    onClick={pauseResumeRecording}
                    className="inline-flex items-center gap-1.5 rounded-full border border-paper/20 px-3 py-2 text-[11px] font-medium text-paper hover:bg-paper/10"
                  >
                    {paused ? (
                      <>
                        <Play className="h-3 w-3" /> Resume
                      </>
                    ) : (
                      <>
                        <Pause className="h-3 w-3" /> Pause
                      </>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={
                    recording
                      ? () => void stopRecording()
                      : () => void startRecording()
                  }
                  className={
                    recording
                      ? "inline-flex items-center gap-1.5 rounded-full bg-coral px-4 py-2 text-[11px] font-medium text-white"
                      : "rounded-full bg-lime px-4 py-2 text-[11px] font-medium text-ink"
                  }
                >
                  {recording ? (
                    <>
                      <Square className="h-3 w-3 fill-current" /> Stop recording
                    </>
                  ) : isScreenRecorder ? (
                    "Share & record"
                  ) : (
                    "Start recording"
                  )}
                </button>
              </div>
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

        {isScreenRecorder && (
          <div className="space-y-3 rounded-xl border border-line bg-paper/50 p-3">
            <div>
              <p className="mono-label text-muted">Capture source</p>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {(
                  [
                    ["browser", "Single tab", Globe],
                    ["monitor", "Whole screen", Monitor],
                  ] as const
                ).map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    disabled={recording}
                    onClick={() => setSurface(id)}
                    className={
                      "flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-[11px] font-medium transition disabled:opacity-40 " +
                      (surface === id
                        ? "border-ink bg-ink text-paper"
                        : "border-line bg-card text-muted hover:text-ink")
                    }
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="flex items-center justify-between rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium text-ink/80">
                <span className="inline-flex items-center gap-1.5">
                  <Volume2 className="h-3.5 w-3.5 text-muted" />
                  Tab / system audio
                </span>
                <input
                  type="checkbox"
                  disabled={recording}
                  checked={includeSystemAudio}
                  onChange={(event) =>
                    setIncludeSystemAudio(event.target.checked)
                  }
                  className="h-4 w-4 accent-[#1c1813]"
                />
              </label>
              <label className="flex items-center justify-between rounded-lg border border-line bg-card px-3 py-2 text-[11px] font-medium text-ink/80">
                <span className="inline-flex items-center gap-1.5">
                  <Mic className="h-3.5 w-3.5 text-muted" />
                  Microphone
                </span>
                <input
                  type="checkbox"
                  disabled={recording}
                  checked={includeMic}
                  onChange={(event) => setIncludeMic(event.target.checked)}
                  className="h-4 w-4 accent-[#1c1813]"
                />
              </label>
            </div>
            <p className="text-[10px] leading-relaxed text-muted">
              Tab audio works in every browser; window and screen audio depend
              on your OS. Enable Microphone to record your voice with any
              source.
            </p>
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
          success={result ? "Recording saved locally." : notice || undefined}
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
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2.5">
              <p className="text-[10px] text-muted">
                {result.filename} · {formatBytes(blob?.size ?? 0)}
              </p>
              {isRecorder && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      blob &&
                      downloadBlob(blob, result.filename ?? "recording.webm")
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-[11px] font-medium text-ink hover:border-ink/30"
                  >
                    <Download className="h-3 w-3" /> Download raw video
                  </button>
                  <button
                    type="button"
                    onClick={openInStudio}
                    className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3.5 py-1.5 text-[11px] font-medium text-ink hover:bg-lime/90"
                  >
                    <Wand2 className="h-3 w-3" /> Open in Video Studio
                  </button>
                </div>
              )}
            </div>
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

        {!result && !loading && (
          <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-dashed border-ink/15 bg-paper/40 p-6">
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-ink/10 bg-card">
                {isScreenRecorder ? (
                  <Monitor className="h-5 w-5 text-muted" />
                ) : (
                  <Film className="h-5 w-5 text-muted" />
                )}
              </div>
              <p className="mt-3 text-xs text-muted">
                {isScreenRecorder
                  ? "Pick a browser tab, window, or screen and click Share & record."
                  : isRecorder
                    ? "Click Start recording to capture from your camera."
                    : "Load a video to extract, trim or convert it."}
              </p>
              <p className="mt-1 text-[10px] text-muted/70">
                {isScreenRecorder
                  ? "Supports switching tabs mid-recording · No extension or upload needed."
                  : "No upload. No watermark."}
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
