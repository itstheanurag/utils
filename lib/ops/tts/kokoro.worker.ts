/// <reference lib="webworker" />
import {
  AutoTokenizer,
  StyleTextToSpeech2Model,
  Tensor,
  env,
} from "@huggingface/transformers";
import { phonemize } from "phonemizer";

// The model runs on the CPU through onnxruntime-web. Files are cached by the
// browser, so the ~88 MB download only happens on the first visit.
env.allowLocalModels = false;
if (env.backends.onnx.wasm) env.backends.onnx.wasm.numThreads = 1;

const MODEL_ID = "onnx-community/Kokoro-82M-v1.0-ONNX";
const VOICE_CACHE = "utils-kokoro-voices-v1";
const SAMPLE_RATE = 24_000;
const STYLE_DIM = 256;
const MAX_CHUNK_CHARS = 360;
const SILENCE_BETWEEN_CHUNKS = 0.12;

type Status = {
  type: "status";
  stage: "download" | "ready" | "synthesize" | "error";
  message: string;
  progress?: number;
};

type Request =
  | { type: "preload" }
  | {
      type: "generate";
      id: number;
      text: string;
      voice: string;
      speed: number;
    };

type ModelProgress = {
  status: string;
  file?: string;
  loaded?: number;
  total?: number;
  progress?: number;
};

const modelPromise = createModelPromise();
const voicePromises = new Map<string, Promise<Float32Array>>();

function post(status: Status) {
  self.postMessage(status);
}

function describeBytes(value: number) {
  if (value >= 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(value / 1024))} KB`;
}

function createModelPromise() {
  let promise: Promise<{
    model: Awaited<ReturnType<typeof StyleTextToSpeech2Model.from_pretrained>>;
    tokenizer: Awaited<ReturnType<typeof AutoTokenizer.from_pretrained>>;
  }> | null = null;

  return () => {
    if (promise) return promise;
    promise = (async () => {
      post({
        type: "status",
        stage: "download",
        message: "Downloading the voice model. This happens once…",
        progress: 0,
      });

      const onProgress = (event: ModelProgress) => {
        if (event.status !== "progress") return;
        if (!event.total || !event.loaded) return;
        // Only report the big weights file; metadata downloads are noise.
        if (event.total < 512 * 1024) return;
        const fraction = Math.min(1, event.loaded / event.total);
        post({
          type: "status",
          stage: "download",
          message: `Downloading the voice model — ${describeBytes(
            event.loaded,
          )} of ${describeBytes(event.total)}`,
          progress: fraction,
        });
      };

      const [model, tokenizer] = await Promise.all([
        StyleTextToSpeech2Model.from_pretrained(MODEL_ID, {
          dtype: "q8",
          device: "wasm",
          progress_callback: onProgress,
        }),
        AutoTokenizer.from_pretrained(MODEL_ID, {
          progress_callback: onProgress,
        }),
      ]);

      post({
        type: "status",
        stage: "ready",
        message: "Voice model ready. A download that has finished is cached.",
        progress: 1,
      });
      return { model, tokenizer };
    })().catch((error) => {
      promise = null;
      throw error;
    });
    return promise;
  };
}

async function loadVoice(voice: string): Promise<Float32Array> {
  const existing = voicePromises.get(voice);
  if (existing) return existing;

  const promise = (async () => {
    const url = `https://huggingface.co/${MODEL_ID}/resolve/main/voices/${voice}.bin`;
    const cache = "caches" in self ? await caches.open(VOICE_CACHE) : null;
    const hit = await cache?.match(url);
    if (hit) return new Float32Array(await hit.arrayBuffer());

    const response = await fetch(url);
    if (!response.ok)
      throw new Error(`Voice download failed (${response.status})`);
    const buffer = await response.arrayBuffer();
    if (cache) {
      try {
        await cache.put(url, new Response(buffer.slice(0)));
      } catch {
        // Private-mode browsers can refuse Cache Storage; the voice still works.
      }
    }
    return new Float32Array(buffer);
  })();

  voicePromises.set(voice, promise);
  promise.catch(() => voicePromises.delete(voice));
  return promise;
}

// Text normalisation ported from kokoro-js (Apache-2.0), which Kokoro expects.
function normalizeText(text: string): string {
  return text
    .replace(/[‘’]/g, "'")
    .replace(/«/g, "“")
    .replace(/»/g, "”")
    .replace(/[“”]/g, '"')
    .replace(/\(/g, "«")
    .replace(/\)/g, "»")
    .replace(/、/g, ", ")
    .replace(/。/g, ". ")
    .replace(/！/g, "! ")
    .replace(/，/g, ", ")
    .replace(/：/g, ": ")
    .replace(/；/g, "; ")
    .replace(/？/g, "? ")
    .replace(/[^\S \n]/g, " ")
    .replace(/  +/g, " ")
    .replace(/\bD[Rr]\.(?= [A-Z])/g, "Doctor")
    .replace(/\b(?:Mr\.|MR\.(?= [A-Z]))/g, "Mister")
    .replace(/\b(?:Ms\.|MS\.(?= [A-Z]))/g, "Miss")
    .replace(/\b(?:Mrs\.|MRS\.(?= [A-Z]))/g, "Mrs")
    .replace(/\betc\.(?! [A-Z])/gi, "etc")
    .replace(/\b(y)eah?\b/gi, "$1e'a")
    .replace(/(?<=\d),(?=\d)/g, "")
    .trim();
}

function splitIntoChunks(text: string): string[] {
  const sentences = text
    .replace(/\s+/g, " ")
    .match(/[^.!?…]+[.!?…]*/g)
    ?.map((sentence) => sentence.trim())
    .filter(Boolean) ?? [text];

  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    if (sentence.length > MAX_CHUNK_CHARS) {
      if (current) {
        chunks.push(current);
        current = "";
      }
      const words = sentence.split(/\s+/);
      let piece = "";
      for (const word of words) {
        if (piece && piece.length + word.length + 1 > MAX_CHUNK_CHARS) {
          chunks.push(piece);
          piece = "";
        }
        piece = piece ? `${piece} ${word}` : word;
      }
      if (piece) current = piece;
      continue;
    }
    if (current && current.length + sentence.length + 1 > MAX_CHUNK_CHARS) {
      chunks.push(current);
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current) chunks.push(current);
  return chunks.length ? chunks : [text];
}

function encodeWav(samples: Float32Array): ArrayBuffer {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const write = (offset: number, value: string) => {
    for (let index = 0; index < value.length; index++) {
      view.setUint8(offset + index, value.charCodeAt(index));
    }
  };
  write(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, samples.length * 2, true);
  for (let index = 0; index < samples.length; index++) {
    const clamped = Math.max(-1, Math.min(1, samples[index]));
    view.setInt16(44 + index * 2, Math.round(clamped * 32767), true);
  }
  return buffer;
}

async function synthesize(text: string, voice: string, speed: number) {
  const [{ model, tokenizer }, voiceData] = await Promise.all([
    modelPromise(),
    loadVoice(voice),
  ]);

  const chunks = splitIntoChunks(text);
  const phonemeLanguage = voice.startsWith("b") ? "en" : "en-us";
  const pieces: Float32Array[] = [];

  for (const [index, chunk] of chunks.entries()) {
    post({
      type: "status",
      stage: "synthesize",
      message: `Speaking ${index + 1} of ${chunks.length}…`,
      progress: index / chunks.length,
    });

    const rawPhones = await phonemize(normalizeText(chunk), phonemeLanguage);
    const phones = (Array.isArray(rawPhones) ? rawPhones.join(" ") : rawPhones)
      .replace(/\s+/g, " ")
      .trim();
    if (!phones) continue;

    const { input_ids } = tokenizer(phones, { truncation: true });
    const tokenCount = Math.min(
      Math.max(Number(input_ids.dims.at(-1)) - 2, 0),
      509,
    );
    const maxOffset = Math.max(0, voiceData.length - STYLE_DIM);
    const offset = Math.min(tokenCount * STYLE_DIM, maxOffset);
    const style = voiceData.slice(offset, offset + STYLE_DIM);

    const { waveform } = await model({
      input_ids,
      style: new Tensor("float32", style, [1, STYLE_DIM]),
      speed: new Tensor("float32", new Float32Array([speed]), [1]),
    });

    const data = waveform.data as Float32Array;
    pieces.push(new Float32Array(data));
  }

  if (!pieces.length) {
    throw new Error("No speakable text was found.");
  }

  const gap = Math.round(SAMPLE_RATE * SILENCE_BETWEEN_CHUNKS);
  const totalLength =
    pieces.reduce((sum, piece) => sum + piece.length, 0) +
    Math.max(0, pieces.length - 1) * gap;
  const samples = new Float32Array(totalLength);
  let cursor = 0;
  pieces.forEach((piece, index) => {
    samples.set(piece, cursor);
    cursor += piece.length;
    if (index < pieces.length - 1) cursor += gap;
  });

  return {
    buffer: encodeWav(samples),
    duration: totalLength / SAMPLE_RATE,
  };
}

self.onmessage = async (event: MessageEvent<Request>) => {
  const request = event.data;
  try {
    if (request.type === "preload") {
      await modelPromise();
      return;
    }
    if (request.type !== "generate") return;

    const result = await synthesize(request.text, request.voice, request.speed);
    self.postMessage(
      {
        type: "result",
        id: request.id,
        buffer: result.buffer,
        duration: result.duration,
      },
      [result.buffer],
    );
  } catch (error) {
    console.error("[kokoro.worker]", error);
    const detail = error instanceof Error ? error.message : String(error);
    const message = /fetch|network|download|401|403|404/i.test(detail)
      ? "Could not download the voice model. Check your connection and try again."
      : /memory|bad_alloc|allocation/i.test(detail)
        ? "This browser ran out of memory. Try a shorter piece of text."
        : `The local voice could not finish${detail ? ` (${detail})` : ""}. Try again with shorter text.`;
    post({ type: "status", stage: "error", message });
    if (request.type === "generate") {
      self.postMessage({ type: "error", id: request.id, message, detail });
    }
  }
};
