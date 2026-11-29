export type KokoroStage = "download" | "ready" | "synthesize" | "error";

export type KokoroStatus = {
  stage: KokoroStage;
  message: string;
  progress?: number;
};

type WorkerStatus = KokoroStatus & { type: "status" };
type WorkerResult = {
  type: "result";
  id: number;
  buffer: ArrayBuffer;
  duration: number;
};
type WorkerError = {
  type: "error";
  id: number;
  message: string;
  detail?: string;
};

export type SpeechResult = { blob: Blob; duration: number };

const listeners = new Set<(status: KokoroStatus) => void>();
const pending = new Map<
  number,
  {
    resolve: (result: SpeechResult) => void;
    reject: (error: Error) => void;
  }
>();

let worker: Worker | null = null;
let nextId = 1;
let lastStatus: KokoroStatus | null = null;

function emit(status: KokoroStatus) {
  lastStatus = status;
  listeners.forEach((listener) => listener(status));
}

export function getKokoroStatus(): KokoroStatus | null {
  return lastStatus;
}

function createWorker() {
  const instance = new Worker(new URL("./kokoro.worker.ts", import.meta.url), {
    type: "module",
  });
  instance.onmessage = (
    event: MessageEvent<WorkerStatus | WorkerResult | WorkerError>,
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
      request.resolve({
        blob: new Blob([data.buffer], { type: "audio/wav" }),
        duration: data.duration,
      });
    } else {
      request.reject(new Error(data.message));
    }
  };
  instance.onerror = () => {
    emit({
      stage: "error",
      message: "The local voice engine could not start in this browser.",
    });
    pending.forEach((request) =>
      request.reject(
        new Error("The local voice engine could not start in this browser."),
      ),
    );
    pending.clear();
  };
  return instance;
}

function getWorker() {
  if (!worker) worker = createWorker();
  return worker;
}

/**
 * Starts the one-time model download as soon as the tool opens. The worker is
 * reused for the rest of the session, so remounting the tool is instant.
 */
export function preloadKokoroModel() {
  getWorker().postMessage({ type: "preload" });
}

export function subscribeKokoro(listener: (status: KokoroStatus) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function generateKokoroSpeech(options: {
  text: string;
  voice: string;
  speed: number;
}): Promise<SpeechResult> {
  const instance = getWorker();
  const id = nextId++;
  return new Promise<SpeechResult>((resolve, reject) => {
    pending.set(id, { resolve, reject });
    instance.postMessage({ type: "generate", id, ...options });
  });
}
