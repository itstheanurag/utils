import JSZip from "jszip";
import { GIFEncoder, applyPalette, quantize } from "gifenc";
import type { Field } from "./forms";
import {
  canvasToBlob,
  clamp,
  formatBytes,
  loadImage,
  toNumber,
} from "../utils";
import { audioBufferToWav } from "./audio-ops";
import { fastCropExport } from "./fast-video-export";

export type VideoOutput = {
  blob?: Blob;
  filename?: string;
  text?: string;
  previewUrl?: string;
  meta?: string;
};

type Options = Record<string, string | number | boolean | undefined>;

export const videoFields: Record<string, Field[]> = {
  trim: [],
  cut: [],
  caption: [
    {
      key: "text",
      label: "Caption",
      type: "text",
      defaultValue: "Add your caption",
      full: true,
    },
    {
      key: "position",
      label: "Position",
      type: "select",
      defaultValue: "bottom-center",
      options: [
        { value: "bottom-center", label: "Bottom centre" },
        { value: "bottom-left", label: "Bottom left" },
        { value: "top-center", label: "Top centre" },
        { value: "center", label: "Centre" },
      ],
    },
    {
      key: "color",
      label: "Text colour",
      type: "color",
      defaultValue: "#ffffff",
    },
    {
      key: "size",
      label: "Font size",
      type: "number",
      defaultValue: 34,
      min: 12,
      max: 96,
      suffix: "px",
    },
  ],
  zoom: [
    {
      key: "mode",
      label: "Motion",
      type: "select",
      defaultValue: "in",
      options: [
        { value: "in", label: "Zoom in" },
        { value: "out", label: "Zoom out" },
      ],
    },
    {
      key: "amount",
      label: "Intensity",
      type: "range",
      defaultValue: 15,
      min: 2,
      max: 40,
      step: 1,
      suffix: "%",
    },
  ],
  crop: [],
  compress: [
    {
      key: "maxWidth",
      label: "Max width",
      type: "select",
      defaultValue: "1280",
      options: [
        { value: "1920", label: "1920 px" },
        { value: "1280", label: "1280 px" },
        { value: "854", label: "854 px" },
        { value: "640", label: "640 px" },
      ],
    },
    {
      key: "bitrate",
      label: "Bitrate",
      type: "select",
      defaultValue: "1500000",
      options: [
        { value: "4000000", label: "4 Mbps — high" },
        { value: "1500000", label: "1.5 Mbps — balanced" },
        { value: "750000", label: "750 kbps — small" },
      ],
    },
  ],
  gif: [],
  frames: [
    {
      key: "count",
      label: "Number of frames",
      type: "number",
      defaultValue: 8,
      min: 1,
      max: 60,
    },
    {
      key: "width",
      label: "Frame width",
      type: "number",
      defaultValue: 1280,
      min: 100,
      max: 3840,
      suffix: "px",
    },
  ],
  frame: [],
  thumbnail: [],
  audio: [],
  resize: [],
  rotate: [
    {
      key: "angle",
      label: "Rotation",
      type: "select",
      defaultValue: "90",
      options: [
        { value: "90", label: "90°" },
        { value: "180", label: "180°" },
        { value: "270", label: "270°" },
      ],
    },
  ],
  speed: [
    {
      key: "rate",
      label: "Speed",
      type: "range",
      defaultValue: 1.5,
      min: 0.5,
      max: 3,
      step: 0.25,
      suffix: "×",
    },
  ],
  "contact-sheet": [
    {
      key: "count",
      label: "Frames",
      type: "number",
      defaultValue: 9,
      min: 4,
      max: 24,
    },
    {
      key: "cols",
      label: "Columns",
      type: "number",
      defaultValue: 3,
      min: 1,
      max: 6,
    },
    {
      key: "width",
      label: "Thumb width",
      type: "number",
      defaultValue: 480,
      min: 120,
      max: 960,
      suffix: "px",
    },
  ],
  watermark: [
    {
      key: "text",
      label: "Watermark text",
      type: "text",
      defaultValue: "© Your Name",
      full: true,
    },
    {
      key: "position",
      label: "Position",
      type: "select",
      defaultValue: "bottom-right",
      options: [
        { value: "bottom-right", label: "Bottom right" },
        { value: "bottom-left", label: "Bottom left" },
        { value: "top-right", label: "Top right" },
        { value: "top-left", label: "Top left" },
        { value: "center", label: "Centre" },
      ],
    },
    { key: "color", label: "Colour", type: "color", defaultValue: "#ffffff" },
    {
      key: "size",
      label: "Font size",
      type: "number",
      defaultValue: 36,
      min: 10,
      max: 160,
      suffix: "px",
    },
  ],
  webm: [
    {
      key: "fps",
      label: "Frame rate",
      type: "select",
      defaultValue: "30",
      options: [
        { value: "24", label: "24 fps" },
        { value: "30", label: "30 fps" },
        { value: "60", label: "60 fps" },
      ],
    },
  ],
  slideshow: [
    {
      key: "duration",
      label: "Seconds per image",
      type: "number",
      defaultValue: 2.5,
      min: 0.5,
      max: 10,
      step: 0.5,
    },
    {
      key: "width",
      label: "Width",
      type: "number",
      defaultValue: 1280,
      min: 320,
      max: 1920,
      suffix: "px",
    },
    {
      key: "height",
      label: "Height",
      type: "number",
      defaultValue: 720,
      min: 240,
      max: 1080,
      suffix: "px",
    },
  ],
  metadata: [],
  record: [],
  "screen-record": [],
};

const trackedVideos = new Set<HTMLVideoElement>();
let videoCleanupBound = false;

function stopTrackedVideos() {
  for (const video of trackedVideos) {
    try {
      video.pause();
      video.muted = true;
      video.removeAttribute("src");
      video.load();
    } catch {
      // Best-effort cleanup only.
    }
  }
  trackedVideos.clear();
}

function bindVideoCleanup() {
  if (typeof window === "undefined" || videoCleanupBound) return;
  videoCleanupBound = true;
  window.addEventListener("pagehide", stopTrackedVideos);
  window.addEventListener("beforeunload", stopTrackedVideos);
}

function makeVideo(): HTMLVideoElement {
  const video = document.createElement("video");
  video.playsInline = true;
  video.preload = "auto";
  video.crossOrigin = "anonymous";
  bindVideoCleanup();
  trackedVideos.add(video);
  return video;
}

function waitForMetadata(video: HTMLVideoElement): Promise<void> {
  return new Promise((resolve, reject) => {
    if (video.readyState >= 1) return resolve();
    video.onloadedmetadata = () => resolve();
    video.onerror = () =>
      reject(new Error("Could not read this video. Try MP4, WebM or MOV."));
  });
}

/**
 * Chromium MediaRecorder WebM files often report `duration === Infinity` until
 * seeked to the end. Probes the real duration and rewinds to 0.
 */
export async function resolveVideoDuration(
  video: HTMLVideoElement,
  fallback = 0,
): Promise<number> {
  if (Number.isFinite(video.duration) && video.duration > 0) {
    return video.duration;
  }
  return new Promise<number>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      video.removeEventListener("timeupdate", onUpdate);
      video.removeEventListener("seeked", onUpdate);
      video.removeEventListener("durationchange", onUpdate);
      const resolved =
        Number.isFinite(video.duration) && video.duration > 0
          ? video.duration
          : fallback;
      try {
        video.currentTime = 0;
      } catch {
        // Ignore seek reset errors.
      }
      resolve(resolved);
    };
    const onUpdate = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        finish();
      }
    };
    video.addEventListener("timeupdate", onUpdate);
    video.addEventListener("seeked", onUpdate);
    video.addEventListener("durationchange", onUpdate);
    try {
      video.currentTime = 1e101;
    } catch {
      finish();
    }
    setTimeout(finish, 1200);
  });
}

export async function loadVideoFile(file: File): Promise<HTMLVideoElement> {
  const video = makeVideo();
  video.src = URL.createObjectURL(file);
  video.muted = true;
  await waitForMetadata(video);
  await resolveVideoDuration(video);
  return video;
}

function seek(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const safeDuration =
      Number.isFinite(video.duration) && video.duration > 0
        ? video.duration
        : 0;
    const target = clamp(time, 0, Math.max(0, safeDuration - 0.01));
    if (Math.abs(video.currentTime - target) < 0.01 && video.readyState >= 2)
      return resolve();
    const done = () => {
      video.removeEventListener("seeked", done);
      resolve();
    };
    video.addEventListener("seeked", done);
    video.onerror = () => reject(new Error("Could not seek in this video."));
    video.currentTime = target;
  });
}

function drawFrame(
  video: HTMLVideoElement,
  width: number,
  height: number,
  filter = "none",
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable.");
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.filter = filter;
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  context.filter = "none";
  return canvas;
}

function supportMime(candidates: string[]): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  return candidates.find((type) => MediaRecorder.isTypeSupported(type));
}

async function seekAndDraw(
  video: HTMLVideoElement,
  time: number,
  width: number,
  height: number,
): Promise<HTMLCanvasElement> {
  await seek(video, time);
  return drawFrame(video, width, height);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

export async function recordCanvasVideo(
  video: HTMLVideoElement,
  options: {
    start?: number;
    end?: number;
    fps?: number;
    width?: number;
    height?: number;
    mute?: boolean;
    bitrate?: number;
    rate?: number;
    angle?: number;
    crop?: { x: number; y: number; width: number; height: number };
    watermark?: { text: string; position: string; color: string; size: number };
    caption?: {
      text: string;
      position: string;
      color: string;
      size: number;
    };
    zoom?: { mode: "in" | "out"; amount: number };
    onProgress?: (progress: number) => void;
    signal?: AbortSignal;
  },
): Promise<{ blob: Blob; meta: string }> {
  const start = clamp(options.start ?? 0, 0, video.duration);
  const end = clamp(options.end ?? video.duration, start + 0.1, video.duration);
  const fps = options.fps ?? 30;
  const angle = options.angle ?? 0;
  const swap = angle === 90 || angle === 270;
  const crop = options.crop;
  const cropWidth = crop
    ? Math.max(2, Math.round(video.videoWidth * crop.width))
    : 0;
  const cropHeight = crop
    ? Math.max(2, Math.round(video.videoHeight * crop.height))
    : 0;
  const baseWidth = options.width ?? (crop ? cropWidth : video.videoWidth);
  const baseHeight = options.height ?? (crop ? cropHeight : video.videoHeight);
  const width = swap ? baseHeight : baseWidth;
  const height = swap ? baseWidth : baseHeight;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable.");

  const canvasStream = canvas.captureStream(fps);
  const combined = new MediaStream(canvasStream.getVideoTracks());
  if (!options.mute) {
    try {
      const videoStream = (
        video as HTMLVideoElement & { captureStream?: () => MediaStream }
      ).captureStream?.();
      videoStream
        ?.getAudioTracks()
        .forEach((track) => combined.addTrack(track));
    } catch {
      // Audio capture is optional; exported video will be silent.
    }
  }
  const mimeType = supportMime([
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ]);
  if (!mimeType)
    throw new Error(
      "This browser does not support MediaRecorder video export. Try Chrome or Edge.",
    );
  const recorder = new MediaRecorder(combined, {
    mimeType,
    videoBitsPerSecond: options.bitrate ?? 2_500_000,
  });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data.size) chunks.push(event.data);
  };
  const done = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
  });

  if (options.signal?.aborted) {
    throw new DOMException("Export cancelled.", "AbortError");
  }
  video.muted = true;
  video.currentTime = start;
  await seek(video, start);
  video.playbackRate = options.rate ?? 1;
  recorder.start(100);
  await video.play().catch(() => undefined);

  await new Promise<void>((resolve) => {
    const draw = () => {
      if (options.signal?.aborted) {
        video.pause();
        resolve();
        return;
      }
      const current = (video.currentTime - start) / Math.max(0.01, end - start);
      if (current < 0) {
        video.currentTime = start;
      }
      const elapsed = video.currentTime;
      const progress = clamp(
        (elapsed - start) / Math.max(0.01, end - start),
        0,
        1,
      );
      context.save();
      context.clearRect(0, 0, canvas.width, canvas.height);
      if (angle === 90) {
        context.translate(canvas.width, 0);
        context.rotate(Math.PI / 2);
      } else if (angle === 180) {
        context.translate(canvas.width, canvas.height);
        context.rotate(Math.PI);
      } else if (angle === 270) {
        context.translate(0, canvas.height);
        context.rotate(-Math.PI / 2);
      }
      const zoomAmount = options.zoom ? clamp(options.zoom.amount, 0, 0.9) : 0;
      if (zoomAmount > 0) {
        const scale =
          1 +
          zoomAmount * (options.zoom?.mode === "out" ? 1 - progress : progress);
        context.translate(canvas.width / 2, canvas.height / 2);
        context.scale(scale, scale);
        context.translate(-canvas.width / 2, -canvas.height / 2);
      }
      if (crop) {
        context.drawImage(
          video,
          video.videoWidth * clamp(crop.x, 0, 1),
          video.videoHeight * clamp(crop.y, 0, 1),
          Math.max(1, video.videoWidth * clamp(crop.width, 0, 1)),
          Math.max(1, video.videoHeight * clamp(crop.height, 0, 1)),
          0,
          0,
          canvas.width,
          canvas.height,
        );
      } else {
        context.drawImage(
          video,
          0,
          0,
          swap ? canvas.height : canvas.width,
          swap ? canvas.width : canvas.height,
        );
      }
      context.restore();
      if (options.watermark) {
        const { text, position, color, size } = options.watermark;
        context.font = `600 ${size}px system-ui, sans-serif`;
        context.fillStyle = color;
        context.globalAlpha = 0.82;
        const margin = size * 0.6;
        const textWidth = context.measureText(text).width;
        const x = position.includes("right")
          ? canvas.width - textWidth - margin
          : position.includes("center")
            ? (canvas.width - textWidth) / 2
            : margin;
        const y = position.includes("bottom")
          ? canvas.height - margin
          : position.includes("center")
            ? canvas.height / 2
            : margin + size;
        context.fillText(text, x, y);
        context.globalAlpha = 1;
      }
      if (options.caption?.text.trim()) {
        const { text, position, color, size } = options.caption;
        const fontSize = clamp(size, 10, 160);
        context.save();
        context.font = `600 ${fontSize}px system-ui, sans-serif`;
        context.textBaseline = "middle";
        context.textAlign = "center";
        const maxWidth = canvas.width * 0.86;
        const textWidth = Math.min(maxWidth, context.measureText(text).width);
        const padX = fontSize * 0.55;
        const padY = fontSize * 0.34;
        const boxWidth = textWidth + padX * 2;
        const boxHeight = fontSize + padY * 2;
        const margin = fontSize * 0.8;
        const centerX = position.includes("left")
          ? margin + boxWidth / 2
          : position.includes("right")
            ? canvas.width - margin - boxWidth / 2
            : canvas.width / 2;
        const centerY = position.includes("top")
          ? margin + boxHeight / 2
          : position.includes("bottom")
            ? canvas.height - margin - boxHeight / 2
            : canvas.height / 2;
        context.fillStyle = "rgba(12, 14, 10, 0.72)";
        roundRect(
          context,
          centerX - boxWidth / 2,
          centerY - boxHeight / 2,
          boxWidth,
          boxHeight,
          boxHeight / 2,
        );
        context.fill();
        context.fillStyle = color;
        context.fillText(text, centerX, centerY + 1, maxWidth);
        context.restore();
      }
      options.onProgress?.(Math.min(1, Math.max(0, current)));
      if (elapsed >= end - 0.03 || video.ended) {
        resolve();
        return;
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  });

  video.pause();
  recorder.stop();
  combined.getTracks().forEach((track) => track.stop());
  const blob = await done;
  if (options.signal?.aborted) {
    throw new DOMException("Export cancelled.", "AbortError");
  }
  const realtime = (end - start) / (options.rate ?? 1);
  return {
    blob,
    meta: `${(end - start).toFixed(1)} sec source · exported in ~${realtime.toFixed(0)} sec`,
  };
}

export async function processVideo(
  op: string,
  files: File[],
  options: Options = {},
  textInput = "",
  onProgress?: (progress: number, label?: string) => void,
  signal?: AbortSignal,
): Promise<VideoOutput> {
  if (op === "record" || op === "screen-record") {
    throw new Error(
      "Use the recorder controls below to start and stop a recording.",
    );
  }

  if (op === "slideshow") {
    if (files.length < 2)
      throw new Error("Choose at least two images for a slideshow.");
    if (signal?.aborted)
      throw new DOMException("Export cancelled.", "AbortError");

    const width = clamp(toNumber(options.width, 1920), 160, 3840);
    const height = clamp(toNumber(options.height, 1080), 90, 2160);
    const seconds = clamp(toNumber(options.duration, 2.5), 0.5, 10);
    const fit = options.fit === "contain" ? "contain" : "cover";
    const format = options.format === "gif" ? "gif" : "webm";
    const images = await Promise.all(files.map((file) => loadImage(file)));

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width);
    canvas.height = Math.round(height);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable.");

    const drawImage = (image: HTMLImageElement) => {
      context.fillStyle = "#0b0c09";
      context.fillRect(0, 0, canvas.width, canvas.height);
      const scale =
        fit === "contain"
          ? Math.min(
              canvas.width / image.naturalWidth,
              canvas.height / image.naturalHeight,
            )
          : Math.max(
              canvas.width / image.naturalWidth,
              canvas.height / image.naturalHeight,
            );
      const drawWidth = image.naturalWidth * scale;
      const drawHeight = image.naturalHeight * scale;
      context.drawImage(
        image,
        (canvas.width - drawWidth) / 2,
        (canvas.height - drawHeight) / 2,
        drawWidth,
        drawHeight,
      );
    };

    if (format === "gif") {
      const framesPerImage = Math.min(
        30,
        Math.max(2, Math.round(seconds * 10)),
      );
      const delay = Math.round((seconds * 1000) / framesPerImage);
      const gif = GIFEncoder();
      let written = 0;
      for (let index = 0; index < images.length; index++) {
        if (signal?.aborted)
          throw new DOMException("Export cancelled.", "AbortError");
        drawImage(images[index]);
        const data = context.getImageData(
          0,
          0,
          canvas.width,
          canvas.height,
        ).data;
        const palette = quantize(data, 256);
        const indexed = applyPalette(data, palette);
        for (let frame = 0; frame < framesPerImage; frame++) {
          gif.writeFrame(indexed, canvas.width, canvas.height, {
            palette,
            delay,
          });
          written += 1;
        }
        onProgress?.(((index + 1) / images.length) * 0.95, "Rendering GIF");
      }
      gif.finish();
      const blob = new Blob([gif.bytes() as BlobPart], {
        type: "image/gif",
      });
      onProgress?.(1, "Done");
      return {
        blob,
        filename: "slideshow.gif",
        previewUrl: URL.createObjectURL(blob),
        meta: `${images.length} images · ${canvas.width}×${canvas.height} · ${written} frames`,
      };
    }

    const mimeType = supportMime([
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm",
    ]);
    if (!mimeType)
      throw new Error("MediaRecorder is not supported in this browser.");
    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: Math.min(
        40_000_000,
        Math.max(4_000_000, Math.round(canvas.width * canvas.height * 4)),
      ),
    });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data);
    };
    recorder.start(100);
    for (let index = 0; index < images.length; index++) {
      if (signal?.aborted) {
        recorder.stop();
        stream.getTracks().forEach((track) => track.stop());
        throw new DOMException("Export cancelled.", "AbortError");
      }
      drawImage(images[index]);
      onProgress?.(
        ((index + 0.5) / images.length) * 0.95,
        "Rendering slideshow",
      );
      await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
    }
    recorder.stop();
    stream.getTracks().forEach((track) => track.stop());
    const blob = await new Promise<Blob>((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
    });
    onProgress?.(1, "Done");
    return {
      blob,
      filename: "slideshow.webm",
      previewUrl: URL.createObjectURL(blob),
      meta: `${images.length} images · ${canvas.width}×${canvas.height}`,
    };
  }

  if (!files.length) throw new Error("Choose a video first.");
  const file = files[0];
  const video = await loadVideoFile(file);

  // The studio keeps one in/out range for the loaded asset. Any re-encoding
  // op can use it, so switching action never forces a re-upload.
  const range = {
    start: options.start === undefined ? undefined : toNumber(options.start, 0),
    end:
      options.end === undefined
        ? undefined
        : toNumber(options.end, video.duration),
  };

  const exportWidth =
    options.width === undefined
      ? undefined
      : Math.round(toNumber(options.width, video.videoWidth));
  const exportHeight =
    options.height === undefined
      ? undefined
      : Math.round(toNumber(options.height, video.videoHeight));

  if (
    [
      "trim",
      "cut",
      "caption",
      "zoom",
      "compress",
      "resize",
      "rotate",
      "mute",
      "speed",
      "watermark",
      "webm",
    ].includes(op)
  ) {
    onProgress?.(0, "Processing video");
  }

  if (op === "metadata") {
    return {
      text: `File: ${file.name}\nContainer: ${file.type || "unknown"}\nFile size: ${formatBytes(file.size)}\nDuration: ${video.duration.toFixed(2)} sec\nResolution: ${video.videoWidth}×${video.videoHeight}\nAspect ratio: ${(video.videoWidth / video.videoHeight).toFixed(2)}\nOrientation: ${video.videoWidth >= video.videoHeight ? "Landscape" : "Portrait"}\nAudio: ${options.hasAudio === false ? "No track detected" : "Track may be present"}\nMegapixels: ${((video.videoWidth * video.videoHeight) / 1_000_000).toFixed(2)} MP`,
      previewUrl: URL.createObjectURL(file),
    };
  }

  if (op === "frame" || op === "thumbnail") {
    const time = clamp(toNumber(options.time, 1), 0, video.duration);
    const canvas = await seekAndDraw(
      video,
      time,
      video.videoWidth,
      video.videoHeight,
    );
    const blob = await canvasToBlob(canvas, "image/png");
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-frame-${time.toFixed(1)}s.png`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${time.toFixed(1)} sec`,
    };
  }

  if (op === "frames") {
    const count = clamp(toNumber(options.count, 8), 1, 60);
    const targetWidth = clamp(toNumber(options.width, 1280), 100, 3840);
    const height = Math.round(
      targetWidth * (video.videoHeight / video.videoWidth),
    );
    const zip = new JSZip();
    for (let index = 0; index < count; index++) {
      const time = (video.duration * index) / Math.max(1, count - 1);
      const canvas = await seekAndDraw(
        video,
        Math.min(time, video.duration - 0.05),
        targetWidth,
        height,
      );
      const blob = await canvasToBlob(canvas, "image/png");
      zip.file(`frame-${String(index + 1).padStart(3, "0")}.png`, blob);
    }
    const blob = await zip.generateAsync({ type: "blob" });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-frames.zip`,
      meta: `${count} frames`,
    };
  }

  if (op === "contact-sheet") {
    const count = clamp(toNumber(options.count, 9), 4, 24);
    const cols = clamp(toNumber(options.cols, 3), 1, 6);
    const thumbWidth = clamp(toNumber(options.width, 480), 120, 960);
    const thumbHeight = Math.round(
      thumbWidth * (video.videoHeight / video.videoWidth),
    );
    const rows = Math.ceil(count / cols);
    const gap = 8;
    const canvas = document.createElement("canvas");
    canvas.width = cols * thumbWidth + (cols + 1) * gap;
    canvas.height = rows * thumbHeight + (rows + 1) * gap;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable.");
    context.fillStyle = "#12130f";
    context.fillRect(0, 0, canvas.width, canvas.height);
    for (let index = 0; index < count; index++) {
      const time = (video.duration * index) / Math.max(1, count - 1);
      await seek(video, Math.min(time, video.duration - 0.05));
      const x = gap + (index % cols) * (thumbWidth + gap);
      const y = gap + Math.floor(index / cols) * (thumbHeight + gap);
      context.drawImage(video, x, y, thumbWidth, thumbHeight);
    }
    const blob = await canvasToBlob(canvas, "image/png");
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-contact-sheet.png`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${count} frames`,
    };
  }

  if (op === "gif") {
    const start = clamp(toNumber(options.start, 0), 0, video.duration);
    const duration = clamp(toNumber(options.duration, 4), 0.5, 15);
    const fps = clamp(toNumber(options.fps, 10), 4, 20);
    const width = clamp(toNumber(options.width, 480), 160, 960);
    const height = Math.round(width * (video.videoHeight / video.videoWidth));
    const totalFrames = Math.min(150, Math.max(2, Math.round(duration * fps)));
    const gif = GIFEncoder();
    for (let index = 0; index < totalFrames; index++) {
      const time = Math.min(video.duration - 0.05, start + index / fps);
      const canvas = await seekAndDraw(video, time, width, height);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable.");
      const data = context.getImageData(0, 0, width, height).data;
      const palette = quantize(data, 256);
      const indexed = applyPalette(data, palette);
      gif.writeFrame(indexed, width, height, {
        palette,
        delay: Math.round(1000 / fps),
      });
    }
    gif.finish();
    const blob = new Blob([gif.bytes() as BlobPart], { type: "image/gif" });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}.gif`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${totalFrames} frames · ${width}×${height}`,
    };
  }

  if (op === "audio") {
    const AudioContextClass =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) throw new Error("Web Audio is unavailable.");
    const context = new AudioContextClass();
    try {
      const buffer = await context.decodeAudioData(await file.arrayBuffer());
      const blob = audioBufferToWav(buffer);
      return {
        blob,
        filename: `${file.name.replace(/\.[^.]+$/, "")}-audio.wav`,
        previewUrl: URL.createObjectURL(blob),
        meta: `${buffer.duration.toFixed(1)} sec`,
      };
    } catch {
      throw new Error(
        "Could not extract audio. The video may use an unsupported codec.",
      );
    } finally {
      await context.close();
    }
  }

  if (op === "crop") {
    const cropX = clamp(toNumber(options.cropX, 0), 0, 0.98);
    const cropY = clamp(toNumber(options.cropY, 0), 0, 0.98);
    const cropWidth = clamp(toNumber(options.cropWidth, 1), 0.02, 1 - cropX);
    const cropHeight = clamp(toNumber(options.cropHeight, 1), 0.02, 1 - cropY);
    const start = range.start ?? 0;
    const end = range.end ?? video.duration;
    const fps = toNumber(options.fps, 30);
    // Preserve the source's data rate instead of dropping every crop to a
    // generic 2.5 Mbps export. Re-encoding is unavoidable, but matching the
    // source bitrate keeps the visible quality close to the original.
    const sourceBitrate = Math.round(
      (file.size * 8) / Math.max(1, video.duration),
    );
    const exportBitrate = Math.min(
      200_000_000,
      Math.max(16_000_000, Math.round(sourceBitrate * 4)),
    );

    const fast = await fastCropExport(file, video, {
      start,
      end,
      fps,
      bitrate: exportBitrate,
      width: exportWidth,
      height: exportHeight,
      crop: {
        x: cropX,
        y: cropY,
        width: cropWidth,
        height: cropHeight,
      },
      onProgress,
      signal,
    }).catch((error) => {
      if ((error as DOMException)?.name === "AbortError") throw error;
      return null;
    });

    if (fast) {
      onProgress?.(1, "Done");
      return {
        blob: fast.blob,
        filename: `${file.name.replace(/\.[^.]+$/, "")}-cropped.webm`,
        previewUrl: URL.createObjectURL(fast.blob),
        meta: fast.meta,
      };
    }

    onProgress?.(0, "Recording in real time");
    const { blob, meta } = await recordCanvasVideo(video, {
      start,
      end,
      fps,
      bitrate: exportBitrate,
      width: exportWidth,
      height: exportHeight,
      crop: {
        x: cropX,
        y: cropY,
        width: cropWidth,
        height: cropHeight,
      },
      onProgress,
      signal,
    });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-cropped.webm`,
      previewUrl: URL.createObjectURL(blob),
      meta,
    };
  }

  if (op === "trim") {
    const start = clamp(toNumber(options.start, 0), 0, video.duration);
    const end = clamp(toNumber(options.end, 10), start + 0.1, video.duration);
    const { blob, meta } = await recordCanvasVideo(video, {
      start,
      end,
      fps: toNumber(options.fps, 30),
      width: exportWidth,
      height: exportHeight,
      onProgress,
      signal,
    });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-trimmed.webm`,
      previewUrl: URL.createObjectURL(blob),
      meta,
    };
  }

  if (op === "cut") {
    const start = clamp(
      options.start === undefined ? 0 : toNumber(options.start, 0),
      0,
      video.duration,
    );
    const end = clamp(
      options.end === undefined
        ? video.duration
        : toNumber(options.end, video.duration),
      start + 0.1,
      video.duration,
    );
    const { blob, meta } = await recordCanvasVideo(video, {
      start,
      end,
      fps: toNumber(options.fps, 30),
      width: exportWidth,
      height: exportHeight,
      onProgress,
      signal,
    });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-cut.webm`,
      previewUrl: URL.createObjectURL(blob),
      meta,
    };
  }

  if (op === "caption") {
    const start = range.start ?? 0;
    const end = range.end ?? video.duration;
    const { blob, meta } = await recordCanvasVideo(video, {
      start,
      end,
      caption: {
        text: String(options.text ?? "Add your caption"),
        position: String(options.position ?? "bottom-center"),
        color: String(options.color ?? "#ffffff"),
        size: toNumber(options.size, 34),
      },
      width: exportWidth,
      height: exportHeight,
      onProgress,
      signal,
    });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-captioned.webm`,
      previewUrl: URL.createObjectURL(blob),
      meta,
    };
  }

  if (op === "zoom") {
    const start = range.start ?? 0;
    const end = range.end ?? video.duration;
    const { blob, meta } = await recordCanvasVideo(video, {
      start,
      end,
      zoom: {
        mode: options.mode === "out" ? "out" : "in",
        amount: clamp(toNumber(options.amount, 15) / 100, 0.02, 0.4),
      },
      width: exportWidth,
      height: exportHeight,
      onProgress,
      signal,
    });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-zoom.webm`,
      previewUrl: URL.createObjectURL(blob),
      meta,
    };
  }

  if (op === "compress") {
    const maxWidth = toNumber(options.maxWidth, 1280);
    const scale = Math.min(1, maxWidth / video.videoWidth);
    const { blob, meta } = await recordCanvasVideo(video, {
      width: exportWidth ?? Math.round(video.videoWidth * scale),
      height: exportHeight ?? Math.round(video.videoHeight * scale),
      bitrate: toNumber(options.bitrate, 1_500_000),
      ...range,
      onProgress,
      signal,
    });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-compressed.webm`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${formatBytes(file.size)} → ${formatBytes(blob.size)} · ${meta}`,
    };
  }

  if (op === "resize") {
    const width = clamp(
      exportWidth ?? toNumber(options.width, 1280),
      120,
      7680,
    );
    const height = clamp(
      exportHeight ?? toNumber(options.height, 720),
      120,
      4320,
    );
    const { blob, meta } = await recordCanvasVideo(video, {
      width,
      height,
      ...range,
      onProgress,
      signal,
    });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-${width}x${height}.webm`,
      previewUrl: URL.createObjectURL(blob),
      meta,
    };
  }

  if (op === "rotate") {
    const angle = toNumber(options.angle, 90);
    const { blob, meta } = await recordCanvasVideo(video, {
      angle,
      width: exportWidth,
      height: exportHeight,
      ...range,
      onProgress,
      signal,
    });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-rotated.webm`,
      previewUrl: URL.createObjectURL(blob),
      meta,
    };
  }

  if (op === "mute") {
    const { blob, meta } = await recordCanvasVideo(video, {
      mute: true,
      width: exportWidth,
      height: exportHeight,
      ...range,
      onProgress,
      signal,
    });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-muted.webm`,
      previewUrl: URL.createObjectURL(blob),
      meta,
    };
  }

  if (op === "speed") {
    const rate = clamp(toNumber(options.rate, 1.5), 0.25, 4);
    const { blob, meta } = await recordCanvasVideo(video, {
      rate,
      width: exportWidth,
      height: exportHeight,
      ...range,
      onProgress,
      signal,
    });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-${rate}x.webm`,
      previewUrl: URL.createObjectURL(blob),
      meta,
    };
  }

  if (op === "watermark") {
    const { blob, meta } = await recordCanvasVideo(video, {
      watermark: {
        text: String(options.text ?? "© Your Name"),
        position: String(options.position ?? "bottom-right"),
        color: String(options.color ?? "#ffffff"),
        size: toNumber(options.size, 36),
      },
      width: exportWidth,
      height: exportHeight,
      ...range,
      onProgress,
      signal,
    });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-watermarked.webm`,
      previewUrl: URL.createObjectURL(blob),
      meta,
    };
  }

  if (op === "webm") {
    const { blob, meta } = await recordCanvasVideo(video, {
      fps: toNumber(options.fps, 30),
      width: exportWidth,
      height: exportHeight,
      ...range,
      onProgress,
      signal,
    });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}.webm`,
      previewUrl: URL.createObjectURL(blob),
      meta,
    };
  }

  const { blob, meta } = await recordCanvasVideo(video, {});
  return {
    blob,
    filename: `${file.name.replace(/\.[^.]+$/, "")}-output.webm`,
    previewUrl: URL.createObjectURL(blob),
    meta,
  };
}

export function recordLiveStream(
  stream: MediaStream,
  mimeCandidates?: string[],
): { blob: Promise<Blob>; mimeType: string; recorder: MediaRecorder } {
  const hasAudio = stream.getAudioTracks().length > 0;
  const candidates =
    mimeCandidates ??
    (hasAudio
      ? [
          "video/webm;codecs=vp8,opus",
          "video/webm;codecs=vp9,opus",
          "video/webm",
          "video/mp4",
        ]
      : [
          "video/webm;codecs=vp8",
          "video/webm;codecs=vp9",
          "video/webm",
          "video/mp4",
        ]);

  const mimeType = supportMime(candidates);
  const recorder = mimeType
    ? new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 16_000_000,
      })
    : new MediaRecorder(stream);
  const resolvedMime = recorder.mimeType || mimeType || "video/webm";

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      chunks.push(event.data);
    }
  };
  const blob = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: resolvedMime }));
    recorder.onerror = () =>
      reject(new Error("The browser stopped recording unexpectedly."));
  });
  recorder.start(250);
  return { mimeType: resolvedMime, blob, recorder };
}

export type DisplaySurfacePreference = "browser" | "window" | "monitor";

export interface NormalizedRegion {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Crops a live MediaStream to a normalized (0..1) sub-rectangle via an
 * offscreen canvas, preserving audio tracks and using a Worker timer so
 * capture stays at full frame rate even when another tab is focused.
 */
export async function createCroppedVideoStream(
  sourceStream: MediaStream,
  region: NormalizedRegion,
  fps = 30,
): Promise<{ stream: MediaStream; cleanup: () => void }> {
  const video = document.createElement("video");
  video.srcObject = sourceStream;
  video.muted = true;
  video.playsInline = true;
  // Keep the video element attached to the DOM so Chromium continues decoding
  // frames when drawing to an offscreen canvas.
  video.style.cssText =
    "position:fixed;left:-9999px;top:-9999px;width:2px;height:2px;opacity:0;pointer-events:none;";
  document.body.appendChild(video);

  try {
    await video.play();
  } catch {
    // Some browsers resolve dimensions even if autoplay is deferred.
  }

  if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
    await new Promise<void>((resolve) => {
      const done = () => resolve();
      video.addEventListener("loadeddata", done, { once: true });
      video.addEventListener("resize", done, { once: true });
      setTimeout(done, 1200);
    });
  }

  const trackSettings = sourceStream.getVideoTracks()[0]?.getSettings();
  const srcW = video.videoWidth || trackSettings?.width || 1280;
  const srcH = video.videoHeight || trackSettings?.height || 720;

  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
  const rx = clamp01(region.x);
  const ry = clamp01(region.y);
  const rw = clamp01(Math.min(region.width, 1 - rx));
  const rh = clamp01(Math.min(region.height, 1 - ry));

  const sx = Math.round(rx * srcW);
  const sy = Math.round(ry * srcH);
  // Keep output dimensions even for VP8/VP9/H264 encoders.
  const rawW = Math.max(64, Math.round(rw * srcW));
  const rawH = Math.max(64, Math.round(rh * srcH));
  const sw = rawW % 2 === 0 ? rawW : rawW - 1;
  const sh = rawH % 2 === 0 ? rawH : rawH - 1;

  const canvas = document.createElement("canvas");
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    video.remove();
    throw new Error("Canvas 2D context is not available.");
  }

  const canvasStream = canvas.captureStream(fps);
  const canvasTrack = canvasStream.getVideoTracks()[0] as
    (MediaStreamTrack & { requestFrame?: () => void }) | undefined;

  const draw = () => {
    if (video.readyState >= 2 && video.videoWidth > 0) {
      ctx.drawImage(video, sx, sy, sw, sh, 0, 0, sw, sh);
      canvasTrack?.requestFrame?.();
    }
  };
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, sw, sh);
  draw();

  let worker: Worker | null = null;
  let workerUrl: string | null = null;
  let fallbackTimer: ReturnType<typeof setInterval> | null = null;
  const intervalMs = Math.max(16, Math.round(1000 / fps));

  try {
    const tickerCode = `setInterval(() => postMessage(0), ${intervalMs});`;
    workerUrl = URL.createObjectURL(
      new Blob([tickerCode], { type: "application/javascript" }),
    );
    worker = new Worker(workerUrl);
    worker.onmessage = draw;
  } catch {
    fallbackTimer = setInterval(draw, intervalMs);
  }

  const outputStream = new MediaStream([
    ...canvasStream.getVideoTracks(),
    ...sourceStream.getAudioTracks(),
  ]);

  const cleanup = () => {
    if (worker) {
      worker.terminate();
      worker = null;
    }
    if (workerUrl) {
      URL.revokeObjectURL(workerUrl);
      workerUrl = null;
    }
    if (fallbackTimer) {
      clearInterval(fallbackTimer);
      fallbackTimer = null;
    }
    canvasStream.getTracks().forEach((t) => t.stop());
    video.pause();
    video.srcObject = null;
    video.remove();
  };

  return { stream: outputStream, cleanup };
}

interface ChromiumDisplayMediaOptions extends DisplayMediaStreamOptions {
  surfaceSwitching?: "include" | "exclude";
  selfBrowserSurface?: "include" | "exclude";
  systemAudio?: "include" | "exclude";
  windowAudio?: "exclude" | "window" | "system";
}

export interface AcquiredScreenStream {
  stream: MediaStream;
  micWarning?: string;
  cleanup: () => void;
}

/**
 * Prompts the browser for a tab/window/screen stream and optionally mixes
 * microphone audio with tab/system audio into a single MediaStream.
 */
export async function acquireScreenStream({
  surface = "browser",
  includeSystemAudio = true,
  includeMic = false,
}: {
  surface?: DisplaySurfacePreference;
  includeSystemAudio?: boolean;
  includeMic?: boolean;
}): Promise<AcquiredScreenStream> {
  if (!navigator.mediaDevices?.getDisplayMedia) {
    throw new Error("Screen capture is not supported in this browser.");
  }

  let displayStream: MediaStream;
  const options: ChromiumDisplayMediaOptions = {
    video: {
      frameRate: { ideal: 30 },
      displaySurface: surface,
    },
    audio: includeSystemAudio,
    surfaceSwitching: "include",
    selfBrowserSurface: "exclude",
    systemAudio: includeSystemAudio ? "include" : "exclude",
    windowAudio: includeSystemAudio ? "window" : "exclude",
  };

  try {
    displayStream = await navigator.mediaDevices.getDisplayMedia(options);
  } catch (err) {
    // Some browsers reject audio or experimental displaySurface hints.
    if (
      err instanceof TypeError ||
      (err as DOMException)?.name === "OverconstrainedError"
    ) {
      displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });
    } else {
      throw err;
    }
  }

  let micStream: MediaStream | null = null;
  let micWarning: string | undefined;
  if (includeMic) {
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      micWarning = "Microphone unavailable — recording screen only.";
    }
  }

  const displayAudioTracks = displayStream.getAudioTracks();
  const micAudioTracks = micStream?.getAudioTracks() ?? [];
  let audioCtx: AudioContext | null = null;
  let outputStream = displayStream;

  if (displayAudioTracks.length > 0 && micAudioTracks.length > 0) {
    // MediaRecorder only encodes one audio track reliably; mix both into one.
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    audioCtx = new AudioCtx();
    const destination = audioCtx.createMediaStreamDestination();
    audioCtx
      .createMediaStreamSource(new MediaStream(displayAudioTracks))
      .connect(destination);
    audioCtx
      .createMediaStreamSource(new MediaStream(micAudioTracks))
      .connect(destination);
    outputStream = new MediaStream([
      ...displayStream.getVideoTracks(),
      ...destination.stream.getAudioTracks(),
    ]);
  } else if (micAudioTracks.length > 0) {
    outputStream = new MediaStream([
      ...displayStream.getVideoTracks(),
      ...micAudioTracks,
    ]);
  }

  const cleanup = () => {
    displayStream.getTracks().forEach((track) => {
      track.onended = null;
      track.stop();
    });
    micStream?.getTracks().forEach((track) => track.stop());
    outputStream.getTracks().forEach((track) => track.stop());
    if (audioCtx && audioCtx.state !== "closed") {
      void audioCtx.close().catch(() => undefined);
    }
  };

  return { stream: outputStream, micWarning, cleanup };
}

export { seek as seekVideo };
