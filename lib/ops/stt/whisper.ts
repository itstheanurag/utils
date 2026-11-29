import type { WhisperChunk } from "./whisper.worker";

export type WhisperStatus = {
  stage: "download" | "ready" | "transcribe" | "error";
  message: string;
  progress?: number;
};

export type TranscriptionResult = {
  text: string;
  chunks: WhisperChunk[];
};

type WorkerResult = {
  type: "result";
  id: number;
  text: string;
  chunks: WhisperChunk[];
};
type WorkerError = { type: "error"; id: number; message: string };

const listeners = new Set<(status: WhisperStatus) => void>();
const pending = new Map<
  number,
  {
    resolve: (result: TranscriptionResult) => void;
    reject: (error: Error) => void;
  }
>();

let worker: Worker | null = null;
let nextId = 1;
let lastStatus: WhisperStatus | null = null;

function emit(status: WhisperStatus) {
  lastStatus = status;
  listeners.forEach((listener) => listener(status));
}

export function getWhisperStatus(): WhisperStatus | null {
  return lastStatus;
}

function createWorker() {
  const instance = new Worker(new URL("./whisper.worker.ts", import.meta.url), {
    type: "module",
  });
  instance.onmessage = (
    event: MessageEvent<
      WhisperStatus & { type: "status" } | WorkerResult | WorkerError
    >,
  ) => {
    const data = event.data;
    if (data.type === "status") {
      emit({
        stage: data.stage,
        message: data.message,
        progress: data.progress,
      });
      return;
    }
    const request = pending.get(data.id);
    if (!request) return;
    pending.delete(data.id);
    if (data.type === "result") {
      request.resolve({ text: data.text, chunks: data.chunks });
    } else {
      request.reject(new Error(data.message));
    }
  };
  instance.onerror = () => {
    const message = "The local speech engine could not start in this browser.";
    emit({ stage: "error", message });
    pending.forEach((request) => request.reject(new Error(message)));
    pending.clear();
  };
  return instance;
}

function getWorker() {
  if (!worker) worker = createWorker();
  return worker;
}

/**
 * Starts the one-time model download as soon as the studio opens. The worker is
 * reused for the rest of the session.
 */
export function preloadWhisperModel() {
  getWorker().postMessage({ type: "preload" });
}

export function subscribeWhisper(listener: (status: WhisperStatus) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function transcribeAudio(
  pcm: Float32Array,
  duration: number,
): Promise<TranscriptionResult> {
  const instance = getWorker();
  const id = nextId++;
  return new Promise<TranscriptionResult>((resolve, reject) => {
    pending.set(id, { resolve, reject });
    instance.postMessage(
      { type: "transcribe", id, pcm, duration },
      [pcm.buffer],
    );
  });
}

/**
 * Decodes audio or a video's audio track and resamples it to the 16 kHz mono
 * PCM that Whisper expects.
 */
export async function decodeAudioFileToPcm(
  file: File,
): Promise<{ pcm: Float32Array; duration: number }> {
  const AudioContextClass =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioContextClass) {
    throw new Error("This browser cannot decode audio files.");
  }

  let context: AudioContext;
  try {
    context = new AudioContextClass();
  } catch {
    throw new Error("This browser cannot decode audio files.");
  }

  try {
    const buffer = await context.decodeAudioData(await file.arrayBuffer());
    const duration = buffer.duration;

    if (buffer.sampleRate === 16_000 && buffer.numberOfChannels === 1) {
      return { pcm: new Float32Array(buffer.getChannelData(0)), duration };
    }

    const target = new OfflineAudioContext(
      1,
      Math.max(1, Math.ceil(duration * 16_000)),
      16_000,
    );
    const source = target.createBufferSource();
    source.buffer = buffer;
    source.connect(target.destination);
    source.start();
    const rendered = await target.startRendering();
    return {
      pcm: new Float32Array(rendered.getChannelData(0)),
      duration,
    };
  } catch {
    throw new Error(
      "Could not decode this file’s audio track. Try WAV, MP3, M4A or MP4.",
    );
  } finally {
    await context.close().catch(() => {});
  }
}
