import JSZip from "jszip";
import { GIFEncoder, applyPalette, quantize } from "gifenc";
import type { Field } from "./forms";
import { canvasToBlob, clamp, formatBytes, loadImage, toNumber } from "./utils";
import { audioBufferToWav } from "./audio-ops";

export type VideoOutput = {
  blob?: Blob;
  filename?: string;
  text?: string;
  previewUrl?: string;
  meta?: string;
};

type Options = Record<string, string | number | boolean | undefined>;

export const videoFields: Record<string, Field[]> = {
  trim: [
    {
      key: "start",
      label: "Start",
      type: "number",
      defaultValue: 0,
      min: 0,
      step: 0.1,
      suffix: "sec",
    },
    {
      key: "end",
      label: "End",
      type: "number",
      defaultValue: 10,
      min: 0.1,
      step: 0.1,
      suffix: "sec",
    },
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
  gif: [
    {
      key: "start",
      label: "Start",
      type: "number",
      defaultValue: 0,
      min: 0,
      step: 0.1,
      suffix: "sec",
    },
    {
      key: "duration",
      label: "Duration",
      type: "number",
      defaultValue: 4,
      min: 0.5,
      max: 15,
      step: 0.5,
      suffix: "sec",
    },
    {
      key: "fps",
      label: "Frame rate",
      type: "select",
      defaultValue: "10",
      options: [
        { value: "8", label: "8 fps" },
        { value: "10", label: "10 fps" },
        { value: "15", label: "15 fps" },
      ],
    },
    {
      key: "width",
      label: "Width",
      type: "select",
      defaultValue: "480",
      options: [
        { value: "320", label: "320 px" },
        { value: "480", label: "480 px" },
        { value: "640", label: "640 px" },
      ],
    },
  ],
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
  frame: [
    {
      key: "time",
      label: "Timestamp",
      type: "number",
      defaultValue: 1,
      min: 0,
      step: 0.1,
      suffix: "sec",
    },
  ],
  thumbnail: [
    {
      key: "time",
      label: "Timestamp",
      type: "number",
      defaultValue: 1,
      min: 0,
      step: 0.1,
      suffix: "sec",
    },
  ],
  audio: [],
  resize: [
    {
      key: "width",
      label: "Width",
      type: "number",
      defaultValue: 1280,
      min: 120,
      suffix: "px",
    },
    {
      key: "height",
      label: "Height",
      type: "number",
      defaultValue: 720,
      min: 120,
      suffix: "px",
    },
  ],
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

function makeVideo(): HTMLVideoElement {
  const video = document.createElement("video");
  video.playsInline = true;
  video.preload = "auto";
  video.crossOrigin = "anonymous";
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

export async function loadVideoFile(file: File): Promise<HTMLVideoElement> {
  const video = makeVideo();
  video.src = URL.createObjectURL(file);
  video.muted = true;
  await waitForMetadata(video);
  return video;
}

function seek(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const target = clamp(time, 0, Math.max(0, video.duration - 0.01));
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
    watermark?: { text: string; position: string; color: string; size: number };
    onProgress?: (progress: number) => void;
  },
): Promise<{ blob: Blob; meta: string }> {
  const start = clamp(options.start ?? 0, 0, video.duration);
  const end = clamp(options.end ?? video.duration, start + 0.1, video.duration);
  const fps = options.fps ?? 30;
  const angle = options.angle ?? 0;
  const swap = angle === 90 || angle === 270;
  const baseWidth = options.width ?? video.videoWidth;
  const baseHeight = options.height ?? video.videoHeight;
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

  video.muted = options.mute ?? false;
  video.currentTime = start;
  await seek(video, start);
  video.playbackRate = options.rate ?? 1;
  recorder.start(100);
  await video.play().catch(() => undefined);

  await new Promise<void>((resolve) => {
    const draw = () => {
      const current = (video.currentTime - start) / Math.max(0.01, end - start);
      if (current < 0) {
        video.currentTime = start;
      }
      const elapsed = video.currentTime;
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
      context.drawImage(
        video,
        0,
        0,
        swap ? canvas.height : canvas.width,
        swap ? canvas.width : canvas.height,
      );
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
): Promise<VideoOutput> {
  if (op === "record" || op === "screen-record") {
    throw new Error(
      "Use the recorder controls below to start and stop a recording.",
    );
  }

  if (op === "slideshow") {
    if (files.length < 2)
      throw new Error("Choose at least two images for a slideshow.");
    const width = clamp(toNumber(options.width, 1280), 320, 1920);
    const height = clamp(toNumber(options.height, 720), 240, 1080);
    const seconds = clamp(toNumber(options.duration, 2.5), 0.5, 10);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable.");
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
      videoBitsPerSecond: 2_500_000,
    });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data);
    };
    recorder.start(100);
    const images = await Promise.all(files.map((file) => loadImage(file)));
    for (const image of images) {
      const scale = Math.max(
        width / image.naturalWidth,
        height / image.naturalHeight,
      );
      const sw = width / scale;
      const sh = height / scale;
      context.drawImage(
        image,
        (image.naturalWidth - sw) / 2,
        (image.naturalHeight - sh) / 2,
        sw,
        sh,
        0,
        0,
        width,
        height,
      );
      await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
    }
    recorder.stop();
    stream.getTracks().forEach((track) => track.stop());
    const blob = await new Promise<Blob>((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
    });
    return {
      blob,
      filename: "slideshow.webm",
      previewUrl: URL.createObjectURL(blob),
      meta: `${images.length} images`,
    };
  }

  if (!files.length) throw new Error("Choose a video first.");
  const file = files[0];
  const video = await loadVideoFile(file);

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

  if (op === "trim") {
    const start = clamp(toNumber(options.start, 0), 0, video.duration);
    const end = clamp(toNumber(options.end, 10), start + 0.1, video.duration);
    const { blob, meta } = await recordCanvasVideo(video, {
      start,
      end,
      fps: toNumber(options.fps, 30),
    });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-trimmed.webm`,
      previewUrl: URL.createObjectURL(blob),
      meta,
    };
  }

  if (op === "compress") {
    const maxWidth = toNumber(options.maxWidth, 1280);
    const scale = Math.min(1, maxWidth / video.videoWidth);
    const { blob, meta } = await recordCanvasVideo(video, {
      width: Math.round(video.videoWidth * scale),
      height: Math.round(video.videoHeight * scale),
      bitrate: toNumber(options.bitrate, 1_500_000),
    });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-compressed.webm`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${formatBytes(file.size)} → ${formatBytes(blob.size)} · ${meta}`,
    };
  }

  if (op === "resize") {
    const width = clamp(toNumber(options.width, 1280), 120, 3840);
    const height = clamp(toNumber(options.height, 720), 120, 2160);
    const { blob, meta } = await recordCanvasVideo(video, { width, height });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-${width}x${height}.webm`,
      previewUrl: URL.createObjectURL(blob),
      meta,
    };
  }

  if (op === "rotate") {
    const angle = toNumber(options.angle, 90);
    const { blob, meta } = await recordCanvasVideo(video, { angle });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-rotated.webm`,
      previewUrl: URL.createObjectURL(blob),
      meta,
    };
  }

  if (op === "mute") {
    const { blob, meta } = await recordCanvasVideo(video, { mute: true });
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-muted.webm`,
      previewUrl: URL.createObjectURL(blob),
      meta,
    };
  }

  if (op === "speed") {
    const rate = clamp(toNumber(options.rate, 1.5), 0.25, 4);
    const { blob, meta } = await recordCanvasVideo(video, { rate });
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
  mimeCandidates: string[] = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ],
): { blob: Promise<Blob>; mimeType: string; recorder: MediaRecorder } {
  const mimeType = supportMime(mimeCandidates);
  if (!mimeType)
    throw new Error("MediaRecorder is not supported in this browser.");
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 3_000_000,
  });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data.size) chunks.push(event.data);
  };
  const blob = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
  });
  recorder.start(200);
  return { mimeType, blob, recorder };
}

export { seek as seekVideo };
