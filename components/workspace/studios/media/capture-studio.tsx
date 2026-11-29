"use client";

import { useEffect, useRef, useState } from "react";
import {
  AudioLines,
  Camera,
  Circle,
  Download,
  Loader2,
  Mic,
  Monitor,
  Pause,
  Play,
  RefreshCw,
  Square,
  Video,
} from "lucide-react";
import { StudioPanel, StudioShell } from "@/components/studio/studio-shell";
import { downloadBlob, formatBytes } from "@/lib/utils";
import type { StudioExportSelection } from "@/lib/ops/export-options";
import {
  acquireScreenStream,
  type DisplaySurfacePreference,
} from "@/lib/ops/video-ops";

type CaptureMode = "screen" | "camera" | "audio";
type RecordingState = "idle" | "recording" | "paused" | "ready";

function formatClock(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function CaptureStudio({
  variant = "page",
}: {
  variant?: "embedded" | "page";
}) {
  const [mode, setMode] = useState<CaptureMode>("screen");
  const [surface, setSurface] = useState<DisplaySurfacePreference>("browser");
  const [includeMic, setIncludeMic] = useState(true);
  const [includeSystemAudio, setIncludeSystemAudio] = useState(true);
  const [state, setState] = useState<RecordingState>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [mime, setMime] = useState("video/webm");
  const [supports, setSupports] = useState(true);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const streamCleanupRef = useRef<(() => void) | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const finalizingRef = useRef(false);

  useEffect(() => {
    setSupports("MediaRecorder" in window);
  }, []);

  // The video element only mounts after `streaming` becomes true, so attach the
  // stream in an effect instead of assuming the ref exists during prepare().
  useEffect(() => {
    if (mode === "audio" || !streaming) return;
    const element = videoRef.current;
    const stream = streamRef.current;
    if (!element || !stream) return;
    element.srcObject = stream;
    void element.play().catch(() => undefined);
  }, [streaming, mode]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      recorderRef.current?.state !== "inactive" && recorderRef.current?.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);

  function preferredMime(type: "video" | "audio") {
    const candidates =
      type === "video"
        ? [
            "video/webm;codecs=vp9,opus",
            "video/webm;codecs=vp8,opus",
            "video/webm",
          ]
        : ["audio/webm;codecs=opus", "audio/webm", "audio/ogg"];
    return (
      candidates.find(
        (candidate) =>
          typeof MediaRecorder !== "undefined" &&
          MediaRecorder.isTypeSupported(candidate),
      ) ?? (type === "video" ? "video/webm" : "audio/webm")
    );
  }

  async function attachStream(stream: MediaStream, type: "video" | "audio") {
    streamRef.current = stream;
    setStreaming(true);
    setMime(preferredMime(type));
    stream.getVideoTracks().forEach((track) => {
      track.onended = () => {
        // Chrome fires this when the user presses "Stop sharing".
        if (recorderRef.current && recorderRef.current.state !== "inactive") {
          stopRecording();
        } else {
          stopTracks();
          setNotice("Screen sharing stopped.");
        }
      };
    });
    if (type === "video" && videoRef.current) {
      videoRef.current.srcObject = stream;
      await videoRef.current.play().catch(() => undefined);
    }
  }

  async function prepare() {
    setError("");
    setNotice("");
    stopTracks();
    try {
      if (!navigator.mediaDevices) {
        throw new Error("Media capture is not available in this browser.");
      }
      if (mode === "screen") {
        const acquired = await acquireScreenStream({
          surface,
          includeSystemAudio,
          includeMic,
        });
        streamCleanupRef.current = acquired.cleanup;
        await attachStream(acquired.stream, "video");
        setNotice(
          acquired.micWarning ||
            "Tab or screen ready. Press record when you are ready.",
        );
      } else if (mode === "camera") {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: includeMic,
        });
        await attachStream(stream, "video");
        setNotice("Camera ready.");
      } else {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        await attachStream(stream, "audio");
        setNotice("Microphone ready.");
      }
    } catch (err) {
      setStreaming(false);
      setError((err as Error).message);
    }
  }

  function stopTracks() {
    streamCleanupRef.current?.();
    streamCleanupRef.current = null;
    streamRef.current?.getTracks().forEach((track) => {
      track.onended = null;
      track.stop();
    });
    streamRef.current = null;
    setStreaming(false);
    if (videoRef.current) videoRef.current.srcObject = null;
  }

  function startRecording() {
    const stream = streamRef.current;
    if (!stream) {
      setError("Prepare a source first.");
      return;
    }
    if (url) {
      URL.revokeObjectURL(url);
      setUrl("");
    }
    setBlob(null);
    setElapsed(0);
    chunksRef.current = [];
    try {
      const type = mode === "audio" ? "audio" : "video";
      const selectedMime = preferredMime(type);
      setMime(selectedMime);
      const recorder = new MediaRecorder(stream, {
        mimeType: selectedMime,
        videoBitsPerSecond: type === "video" ? 6_000_000 : undefined,
      });
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        if (finalizingRef.current) return;
        finalizingRef.current = true;
        const chunks = chunksRef.current;
        const next = new Blob(chunks, { type: selectedMime });
        if (!chunks.length || next.size === 0) {
          setBlob(null);
          setUrl("");
          setState("idle");
          setError(
            "No recording data was captured. Enable a source and try again.",
          );
        } else {
          setBlob(next);
          setUrl(URL.createObjectURL(next));
          setState("ready");
          setNotice(`Recording ready · ${formatBytes(next.size)}.`);
        }
        finalizingRef.current = false;
      };
      recorder.onerror = () => {
        setError("The browser stopped recording unexpectedly.");
      };
      recorder.start(500);
      recorderRef.current = recorder;
      setState("recording");
      setError("");
      setNotice("");
      timerRef.current = setInterval(() => {
        setElapsed((value) => value + 1);
        const active = streamRef.current;
        const tracks = active?.getVideoTracks().length
          ? active.getVideoTracks()
          : (active?.getAudioTracks() ?? []);
        if (
          tracks.length &&
          tracks.every((track) => track.readyState === "ended")
        ) {
          stopRecording();
        }
      }, 1000);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function pauseResume() {
    const recorder = recorderRef.current;
    if (!recorder) return;
    if (state === "recording") {
      recorder.pause();
      setState("paused");
      if (timerRef.current) clearInterval(timerRef.current);
    } else if (state === "paused") {
      recorder.resume();
      setState("recording");
      timerRef.current = setInterval(() => {
        setElapsed((value) => value + 1);
        const active = streamRef.current;
        const tracks = active?.getVideoTracks().length
          ? active.getVideoTracks()
          : (active?.getAudioTracks() ?? []);
        if (
          tracks.length &&
          tracks.every((track) => track.readyState === "ended")
        ) {
          stopRecording();
        }
      }, 1000);
    }
  }

  function stopRecording() {
    const recorder = recorderRef.current;
    if (timerRef.current) clearInterval(timerRef.current);
    if (!recorder || recorder.state === "inactive") {
      stopTracks();
      return;
    }
    try {
      recorder.stop();
    } catch {
      // The recorder may already have been stopped by the browser.
    }
    stopTracks();
  }

  function reset() {
    if (url) URL.revokeObjectURL(url);
    setUrl("");
    setBlob(null);
    setElapsed(0);
    setState("idle");
    setNotice("");
    setError("");
    stopTracks();
  }

  const recording = state === "recording" || state === "paused";

  async function exportWithOptions(_selection: StudioExportSelection) {
    if (!blob) throw new Error("Record something before exporting.");
    downloadBlob(blob, `capture-${makeId()}.webm`);
    setNotice("Recording downloaded.");
  }

  const inspector = (
    <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      <StudioPanel eyebrow="Source" title="What to capture">
        <div className="grid grid-cols-3 gap-1.5">
          {[
            ["screen", "Screen", Monitor],
            ["camera", "Camera", Camera],
            ["audio", "Audio", AudioLines],
          ].map(([id, label, Icon]) => {
            const ModeIcon = Icon as typeof Monitor;
            return (
              <button
                key={id as string}
                type="button"
                disabled={recording}
                onClick={() => {
                  setMode(id as CaptureMode);
                  reset();
                }}
                className={
                  "flex flex-col items-center gap-1 rounded-lg border px-1 py-2 text-[9px] transition disabled:opacity-40 " +
                  (mode === id
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-card text-muted hover:text-ink")
                }
              >
                <ModeIcon className="h-3.5 w-3.5" />
                {label as string}
              </button>
            );
          })}
        </div>
        {mode === "screen" && (
          <>
            <div className="mt-3 grid grid-cols-3 gap-1">
              {(
                [
                  ["browser", "Tab"],
                  ["window", "Window"],
                  ["monitor", "Screen"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  disabled={recording}
                  onClick={() => setSurface(id)}
                  className={
                    "rounded-md border px-1.5 py-1 text-[9px] font-medium transition disabled:opacity-40 " +
                    (surface === id
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-card text-muted hover:text-ink")
                  }
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="mt-3 flex items-center justify-between text-[10px] font-medium text-ink/70">
              Include tab / system audio
              <input
                type="checkbox"
                checked={includeSystemAudio}
                onChange={(event) =>
                  setIncludeSystemAudio(event.target.checked)
                }
                className="h-4 w-4 accent-[#1c1813]"
              />
            </label>
          </>
        )}
        {mode !== "audio" && (
          <label className="mt-2 flex items-center justify-between text-[10px] font-medium text-ink/70">
            Include microphone
            <input
              type="checkbox"
              checked={includeMic}
              onChange={(event) => setIncludeMic(event.target.checked)}
              className="h-4 w-4 accent-[#1c1813]"
            />
          </label>
        )}
        <button
          type="button"
          onClick={() => void prepare()}
          disabled={recording}
          className="mt-3 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink disabled:opacity-40"
        >
          {streaming ? (
            <RefreshCw className="h-3 w-3" />
          ) : (
            <Play className="h-3 w-3" />
          )}
          {streaming ? "Change source" : "Enable source"}
        </button>
        <p className="mt-2 text-[9px] leading-relaxed text-muted/70">
          Screen and camera capture requires permission. Nothing is uploaded.
        </p>
      </StudioPanel>

      <StudioPanel eyebrow="Record" title="Capture">
        <div className="rounded-xl border border-line bg-paper/40 p-3 text-center">
          <p className="font-mono text-2xl tracking-[0.08em]">
            {formatClock(elapsed)}
          </p>
          <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-muted/60">
            {state === "idle"
              ? "Ready"
              : state === "recording"
                ? "Recording"
                : state === "paused"
                  ? "Paused"
                  : "Recorded"}
          </p>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={recording ? stopRecording : startRecording}
            disabled={!streaming && !recording}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-ink text-[10px] font-medium text-paper hover:bg-ink-soft disabled:opacity-40"
          >
            {recording ? (
              <Square className="h-3 w-3 fill-coral text-coral" />
            ) : (
              <Circle className="h-3 w-3 fill-coral text-coral" />
            )}
            {recording ? "Stop" : "Record"}
          </button>
          <button
            type="button"
            onClick={pauseResume}
            disabled={!recording}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-card text-[10px] text-muted hover:text-ink disabled:opacity-40"
          >
            {state === "paused" ? (
              <Play className="h-3 w-3" />
            ) : (
              <Pause className="h-3 w-3" />
            )}
            {state === "paused" ? "Resume" : "Pause"}
          </button>
        </div>
        <button
          type="button"
          onClick={reset}
          disabled={recording}
          className="mt-2 inline-flex h-7 w-full items-center justify-center gap-1 rounded-md border border-line bg-card text-[9px] text-muted hover:text-ink disabled:opacity-40"
        >
          <RefreshCw className="h-3 w-3" /> Reset
        </button>
      </StudioPanel>

      <StudioPanel eyebrow="Output" title="Recording">
        <button
          type="button"
          onClick={() =>
            blob &&
            downloadBlob(
              blob,
              `capture-${makeId()}.${mode === "audio" ? "webm" : "webm"}`,
            )
          }
          disabled={!blob}
          className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-ink text-[10px] font-medium text-paper hover:bg-ink-soft disabled:opacity-40"
        >
          <Download className="h-3 w-3 text-lime" /> Download recording
        </button>
        <div className="mt-2 space-y-1 font-mono text-[9px] text-muted">
          <p>Format · {mime}</p>
          <p>Size · {blob ? formatBytes(blob.size) : "—"}</p>
          <p>Duration · {formatClock(elapsed)}</p>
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
        {!supports && (
          <p className="mt-2 text-[10px] text-coral">
            MediaRecorder is not available in this browser.
          </p>
        )}
      </StudioPanel>
    </div>
  );

  const stage = (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card">
      <div className="flex items-center justify-between border-b border-line bg-paper/60 px-3 py-2">
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted">
          {mode === "screen" ? (
            <Monitor className="h-3 w-3" />
          ) : mode === "camera" ? (
            <Video className="h-3 w-3" />
          ) : (
            <Mic className="h-3 w-3" />
          )}
          {mode === "screen"
            ? "Screen recording"
            : mode === "camera"
              ? "Camera recording"
              : "Audio recording"}
        </span>
        {recording && (
          <span className="flex items-center gap-1.5 font-mono text-[9px] text-coral">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-coral" />
            {state === "paused" ? "paused" : "recording"}
          </span>
        )}
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center bg-ink p-4">
        {url && state === "ready" ? (
          mode === "audio" ? (
            <div className="w-full max-w-xl rounded-xl border border-white/10 bg-white/5 p-5 text-center">
              <AudioLines className="mx-auto h-8 w-8 text-lime" />
              <audio src={url} controls className="mt-4 w-full" />
              <p className="mt-2 font-mono text-[9px] text-white/40">
                {formatBytes(blob?.size ?? 0)} · webm
              </p>
            </div>
          ) : (
            <video
              src={url}
              controls
              className="max-h-[60vh] w-full rounded-xl"
            />
          )
        ) : (
          <div className="relative flex min-h-[320px] w-full max-w-3xl flex-col items-center justify-center rounded-xl border border-dashed border-white/15 p-6 text-center">
            {streaming && mode !== "audio" ? (
              <video
                ref={videoRef}
                muted
                playsInline
                className="max-h-[56vh] w-full rounded-lg"
              />
            ) : streaming && mode === "audio" ? (
              <>
                <div className="flex items-end gap-1">
                  {Array.from({ length: 18 }, (_, index) => (
                    <span
                      key={index}
                      className="w-1.5 animate-pulse rounded-full bg-lime"
                      style={{
                        height: `${12 + ((index * 13) % 44)}px`,
                        animationDelay: `${index * 60}ms`,
                      }}
                    />
                  ))}
                </div>
                <p className="mt-4 text-[12px] text-white/70">
                  Microphone ready
                </p>
                <p className="mt-1 text-[10px] text-white/40">
                  Start recording to capture audio.
                </p>
              </>
            ) : (
              <>
                {mode === "screen" ? (
                  <Monitor className="h-10 w-10 text-white/25" />
                ) : mode === "camera" ? (
                  <Camera className="h-10 w-10 text-white/25" />
                ) : (
                  <AudioLines className="h-10 w-10 text-white/25" />
                )}
                <p className="mt-3 text-[12px] text-white/60">
                  Choose a source and press enable.
                </p>
                <p className="mt-1 max-w-sm text-[10px] leading-relaxed text-white/35">
                  The browser will ask which screen, window or device to use.
                  Recording stays on this device.
                </p>
                <button
                  type="button"
                  onClick={() => void prepare()}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-[10px] text-white/80 hover:bg-white/10"
                >
                  <Play className="h-3 w-3" /> Enable source
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const rail = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-dashed border-ink/20 px-3 py-2.5">
        <span className="mono-label text-[9px] text-muted/60">Capture</span>
      </div>
      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-2.5">
        {[
          ["screen", "Screen", "Window, tab or full display", Monitor],
          ["camera", "Camera", "Webcam with optional mic", Camera],
          ["audio", "Audio", "Microphone only", AudioLines],
        ].map(([id, label, hint, Icon]) => {
          const ModeIcon = Icon as typeof Monitor;
          return (
            <button
              key={id as string}
              type="button"
              disabled={recording}
              onClick={() => {
                setMode(id as CaptureMode);
                reset();
              }}
              className={
                "w-full rounded-lg border px-2 py-2 text-left transition disabled:opacity-40 " +
                (mode === id
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-card text-muted hover:border-ink/40 hover:text-ink")
              }
            >
              <span className="flex items-center gap-1.5 text-[10px] font-medium">
                <ModeIcon className="h-3 w-3" /> {label as string}
              </span>
              <span className="mt-0.5 block text-[8px] opacity-60">
                {hint as string}
              </span>
            </button>
          );
        })}
        <div className="rounded-lg border border-line bg-paper/40 p-2.5 text-[9px] leading-relaxed text-muted">
          Recording uses the browser MediaRecorder API and exports WebM. It is
          the highest-quality format Chrome and Brave can record locally.
        </div>
      </div>
    </div>
  );

  return (
    <StudioShell
      label="Capture studio"
      hint="Record a screen, camera or microphone — locally."
      variant={variant}
      asset={{
        name:
          mode === "screen"
            ? "Screen capture"
            : mode === "camera"
              ? "Camera capture"
              : "Audio capture",
        detail: `${formatClock(elapsed)} · ${state}`,
      }}
      exportConfig={{
        title: "Export recording",
        description: "Download the current recording as WebM.",
        formats: [{ id: "webm", label: "WebM", detail: "Video or audio" }],
        defaultFormat: "webm",
      }}
      onExport={exportWithOptions}
      onClear={reset}
      rail={rail}
      stage={stage}
      inspector={inspector}
    />
  );
}
