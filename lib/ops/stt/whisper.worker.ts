/// <reference lib="webworker" />
import { env, pipeline } from "@huggingface/transformers";

// Whisper tiny runs on the CPU through onnxruntime-web. Its files are cached
// by the browser, so the ~39 MB download only happens on the first visit.
env.allowLocalModels = false;
if (env.backends.onnx.wasm) env.backends.onnx.wasm.numThreads = 1;

const MODEL_ID = "onnx-community/whisper-tiny.en";

export type WhisperChunk = {
  text: string;
  timestamp: [number | null, number | null];
};

type Status = {
  type: "status";
  stage: "download" | "ready" | "transcribe" | "error";
  message: string;
  progress?: number;
};

type Request =
  | { type: "preload" }
  | {
      type: "transcribe";
      id: number;
      pcm: Float32Array;
      duration: number;
    };

type ModelProgress = {
  status: string;
  file?: string;
  loaded?: number;
  total?: number;
};

const fileProgress = new Map<string, { loaded: number; total: number }>();
let lastFraction = 0;

function post(status: Status) {
  self.postMessage(status);
}

function describeBytes(value: number) {
  if (value >= 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(value / 1024))} KB`;
}

function reportDownload(event: ModelProgress) {
  if (event.status !== "progress" || !event.file || !event.total) return;
  fileProgress.set(event.file, {
    loaded: event.loaded ?? 0,
    total: event.total,
  });

  let loaded = 0;
  let total = 0;
  for (const file of fileProgress.values()) {
    loaded += Math.min(file.loaded, file.total);
    total += file.total;
  }
  if (total < 1024 * 1024) return;

  // Files arrive one after another, so keep the bar monotonic as the total grows.
  lastFraction = Math.max(lastFraction, loaded / total);
  post({
    type: "status",
    stage: "download",
    message: `Downloading the speech model — ${describeBytes(
      loaded,
    )} of ${describeBytes(total)}`,
    progress: lastFraction,
  });
}

let transcriberPromise: Promise<
  (audio: Float32Array, options: Record<string, unknown>) => Promise<unknown>
> | null = null;

function ensureTranscriber() {
  if (transcriberPromise) return transcriberPromise;

  transcriberPromise = (async () => {
    post({
      type: "status",
      stage: "download",
      message: "Downloading the speech model. This happens once…",
      progress: 0,
    });
    const transcriber = await pipeline(
      "automatic-speech-recognition",
      MODEL_ID,
      {
        device: "wasm",
        dtype: "q8",
        progress_callback: reportDownload,
      },
    );
    post({
      type: "status",
      stage: "ready",
      message: "Speech model ready.",
      progress: 1,
    });
    return transcriber as unknown as (
      audio: Float32Array,
      options: Record<string, unknown>,
    ) => Promise<unknown>;
  })().catch((error) => {
    transcriberPromise = null;
    throw error;
  });

  return transcriberPromise;
}

async function transcribe(pcm: Float32Array) {
  const transcriber = await ensureTranscriber();
  post({
    type: "status",
    stage: "transcribe",
    message: "Transcribing audio. Keep this tab open…",
  });

  const output = (await transcriber(pcm, {
    chunk_length_s: 30,
    stride_length_s: 5,
    return_timestamps: true,
    language: "en",
    task: "transcribe",
  })) as { text?: string; chunks?: WhisperChunk[] };

  return {
    text: output.text ?? "",
    chunks: output.chunks ?? [],
  };
}

self.onmessage = async (event: MessageEvent<Request>) => {
  const request = event.data;
  try {
    if (request.type === "preload") {
      await ensureTranscriber();
      return;
    }
    if (request.type !== "transcribe") return;

    const result = await transcribe(request.pcm);
    self.postMessage({
      type: "result",
      id: request.id,
      text: result.text,
      chunks: result.chunks,
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    const message = /fetch|network|download|401|403|404/i.test(detail)
      ? "Could not download the speech model. Check your connection and try again."
      : /memory|bad_alloc|allocation/i.test(detail)
        ? "This browser ran out of memory. Try a shorter clip."
        : "Transcription could not finish in this browser.";
    post({ type: "status", stage: "error", message });
    if (request.type === "transcribe") {
      self.postMessage({ type: "error", id: request.id, message, detail });
    }
  }
};
