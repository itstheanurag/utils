import { paintBackgroundPreset } from "../../studio/background-presets";
import { imageFilterCss } from "../image/filters";
import { parseSubtitles } from "../subtitle-ops";

export type Composition = {
  ratio: string;
  frame: string;
  padding: number;
  radius: number;
  shadow: number;
  filter: string;
  background: string;
  color: string;
  color2: string;
  blur: number;
  cropX: number;
  cropY: number;
  cropWidth: number;
  cropHeight: number;
  text: string;
  textStart: number;
  textEnd: number;
  textY: number;
  textSize: number;
  textColor: string;
  subtitles: string;
  subtitleSize: number;
  sourceVolume: number;
  musicVolume: number;
  musicStart: number;
};
export const DEFAULT_COMPOSITION: Composition = {
  ratio: "original",
  frame: "none",
  padding: 8,
  radius: 3,
  shadow: 45,
  filter: "original",
  background: "color",
  color: "#f4ede4",
  color2: "#c2410c",
  blur: 0,
  cropX: 0,
  cropY: 0,
  cropWidth: 100,
  cropHeight: 100,
  text: "",
  textStart: 0,
  textEnd: 3600,
  textY: 20,
  textSize: 5,
  textColor: "#ffffff",
  subtitles: "",
  subtitleSize: 4,
  sourceVolume: 100,
  musicVolume: 60,
  musicStart: 0,
};
export type CompositionAssets = {
  background?: HTMLImageElement | HTMLVideoElement;
};
export function compositionSize(
  width: number,
  height: number,
  ratio: string,
): [number, number] {
  const parts = ratio.split(":").map(Number);
  const aspect =
    parts.length === 2 && parts.every((n) => n > 0)
      ? parts[0] / parts[1]
      : width / height;
  const longest = Math.min(1920, Math.max(width, height));
  return aspect >= 1
    ? [Math.round(longest / 2) * 2, Math.round(longest / aspect / 2) * 2]
    : [Math.round((longest * aspect) / 2) * 2, Math.round(longest / 2) * 2];
}
export function cropRect(width: number, height: number, c: Composition) {
  const x = (Math.max(0, Math.min(99, c.cropX)) / 100) * width;
  const y = (Math.max(0, Math.min(99, c.cropY)) / 100) * height;
  return {
    x,
    y,
    width: Math.max(1, Math.min(width - x, (width * c.cropWidth) / 100)),
    height: Math.max(1, Math.min(height - y, (height * c.cropHeight) / 100)),
  };
}
function cover(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  sw: number,
  sh: number,
  w: number,
  h: number,
) {
  const scale = Math.max(w / sw, h / sh);
  ctx.drawImage(
    source,
    (w - sw * scale) / 2,
    (h - sh * scale) / 2,
    sw * scale,
    sh * scale,
  );
}
export function drawComposition(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  c: Composition,
  time: number,
  assets: CompositionAssets = {},
) {
  const { width: w, height: h } = ctx.canvas;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = c.color;
  ctx.fillRect(0, 0, w, h);
  if (c.background === "gradient") {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, c.color);
    g.addColorStop(1, c.color2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  if (c.background.startsWith("preset:"))
    paintBackgroundPreset(ctx, c.background.slice(7), w, h);
  ctx.save();
  ctx.filter = `blur(${(c.blur * w) / 100}px)`;
  if (c.background === "blur")
    cover(ctx, video, video.videoWidth, video.videoHeight, w, h);
  if (c.background === "media" && assets.background) {
    const bg = assets.background;
    const bw = bg instanceof HTMLVideoElement ? bg.videoWidth : bg.naturalWidth;
    const bh =
      bg instanceof HTMLVideoElement ? bg.videoHeight : bg.naturalHeight;
    if (bw && bh) cover(ctx, bg, bw, bh, w, h);
  }
  ctx.restore();
  const crop = cropRect(video.videoWidth, video.videoHeight, c);
  const framed = c.frame !== "none";
  const hasBackdrop =
    c.background !== "color" || c.ratio !== "original" || framed;
  const pad = hasBackdrop ? (Math.min(w, h) * c.padding) / 100 : 0;
  const chrome = c.frame === "browser" ? h * 0.045 : 0;
  const glass = c.frame === "glass" ? Math.max(8, Math.min(w, h) * 0.016) : 0;
  const scale = Math.min(
    (w - (pad + glass) * 2) / crop.width,
    (h - (pad + glass) * 2 - chrome) / crop.height,
  );
  const dw = crop.width * scale,
    dh = crop.height * scale,
    x = (w - dw) / 2,
    y = (h - dh - chrome) / 2 + chrome;
  const cornerRadius = hasBackdrop ? (Math.min(dw, dh) * c.radius) / 100 : 0;
  const shadowStrength = Math.max(0, Math.min(100, c.shadow ?? 45)) / 100;

  if (c.frame === "glass" && glass > 0) {
    ctx.save();
    if (shadowStrength > 0) {
      ctx.shadowColor = `rgba(0,0,0,${(0.38 * shadowStrength).toFixed(3)})`;
      ctx.shadowBlur = w * 0.03 * shadowStrength;
      ctx.shadowOffsetY = h * 0.016 * shadowStrength;
    }
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.roundRect(
      x - glass,
      y - glass,
      dw + glass * 2,
      dh + glass * 2,
      cornerRadius + glass,
    );
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.42)";
    ctx.lineWidth = Math.max(1.5, w * 0.0015);
    ctx.beginPath();
    ctx.roundRect(
      x - glass,
      y - glass,
      dw + glass * 2,
      dh + glass * 2,
      cornerRadius + glass,
    );
    ctx.stroke();
    ctx.restore();
  } else if (framed || (hasBackdrop && shadowStrength > 0)) {
    ctx.save();
    if (shadowStrength > 0) {
      ctx.shadowColor = `rgba(0,0,0,${(0.42 * shadowStrength).toFixed(3)})`;
      ctx.shadowBlur = w * 0.032 * shadowStrength;
      ctx.shadowOffsetY = h * 0.018 * shadowStrength;
    }
    ctx.fillStyle =
      c.frame === "browser"
        ? "#f7f5f0"
        : c.frame === "device"
          ? "#18181b"
          : "rgba(0,0,0,0.01)";
    const inset = c.frame === "device" ? 8 : c.frame === "browser" ? 0 : 0;
    ctx.beginPath();
    ctx.roundRect(
      x - inset,
      y - chrome - inset,
      dw + inset * 2,
      dh + chrome + inset * 2,
      cornerRadius + inset,
    );
    ctx.fill();
    ctx.restore();
    if (chrome) {
      ctx.fillStyle = "rgba(28,24,19,0.08)";
      ctx.fillRect(x, y - 1, dw, 1);
      ["#ed6a5e", "#f4bf50", "#61c554"].forEach((color, i) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x + 14 + i * 18, y - chrome / 2, 5, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, dw, dh, cornerRadius);
  ctx.clip();
  const videoFilter = imageFilterCss(c.filter ?? "original");
  if (videoFilter !== "none") ctx.filter = videoFilter;
  ctx.drawImage(video, crop.x, crop.y, crop.width, crop.height, x, y, dw, dh);
  ctx.restore();
  function text(content: string, y: number, size: number, color: string) {
    ctx.save();
    ctx.font = `600 ${(w * size) / 100}px system-ui`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.strokeStyle = "#000000b3";
    ctx.lineWidth = Math.max(2, w * 0.003);
    ctx.lineJoin = "round";
    const lines = content.split("\n");
    lines.forEach((line, i) => {
      const yy = y + (((i - (lines.length - 1) / 2) * w * size) / 100) * 1.25;
      ctx.strokeText(line, w / 2, yy, w * 0.9);
      ctx.fillText(line, w / 2, yy, w * 0.9);
    });
    ctx.restore();
  }
  if (c.text && time >= c.textStart && time < c.textEnd)
    text(c.text, (h * c.textY) / 100, c.textSize, c.textColor);
  const cue = parseSubtitles(c.subtitles).find(
    (cue) => time >= cue.start && time < cue.end,
  );
  if (cue)
    text(cue.text.replace(/<[^>]*>/g, ""), h * 0.88, c.subtitleSize, "#ffffff");
}

export async function loadCompositionBackground(
  file?: File,
): Promise<CompositionAssets> {
  if (!file) return {};
  const url = URL.createObjectURL(file);
  try {
    if (file.type.startsWith("video/")) {
      const v = document.createElement("video");
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.src = url;
      await new Promise<void>((resolve, reject) => {
        v.onloadeddata = () => resolve();
        v.onerror = () => reject(new Error("Cannot read background video."));
      });
      return { background: v };
    }
    const image = new Image();
    image.src = url;
    await image.decode();
    return { background: image };
  } finally {
    URL.revokeObjectURL(url);
  }
}
export async function renderComposition(
  file: File,
  c: Composition,
  start: number,
  end: number,
  background?: File,
  music?: File,
  onProgress?: (n: number) => void,
  signal?: AbortSignal,
) {
  const urls: string[] = [];
  const url = (f: File) => {
    const u = URL.createObjectURL(f);
    urls.push(u);
    return u;
  };
  const video = document.createElement("video");
  video.playsInline = true;
  video.src = url(file);
  let removeVisibilityListener = () => {};
  let audioContext: AudioContext | undefined;
  let recorder: MediaRecorder | undefined;
  let stream: MediaStream | undefined;
  let backgroundAssets: CompositionAssets = {};
  let musicElement: HTMLAudioElement | undefined;
  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadeddata = () => resolve();
      video.onerror = () => reject(new Error("Cannot decode video."));
    });
    const finish = Math.min(end, video.duration);
    if (finish <= start) throw new Error("Select a non-empty video range.");
    backgroundAssets = await loadCompositionBackground(background);
    const canvas = document.createElement("canvas");
    const visible = cropRect(video.videoWidth, video.videoHeight, c);
    [canvas.width, canvas.height] = compositionSize(
      visible.width,
      visible.height,
      c.ratio,
    );
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable.");
    audioContext = new AudioContext();
    await audioContext.resume();
    const destination = audioContext.createMediaStreamDestination();
    const source = audioContext.createMediaElementSource(video),
      gain = audioContext.createGain();
    gain.gain.value = c.sourceVolume / 100;
    source.connect(gain).connect(destination);
    if (music) {
      musicElement = new Audio(url(music));
      await new Promise<void>((resolve, reject) => {
        musicElement!.onloadeddata = () => resolve();
        musicElement!.onerror = () =>
          reject(new Error("Cannot decode audio file."));
      });
      const musicSource = audioContext.createMediaElementSource(musicElement),
        musicGain = audioContext.createGain();
      musicGain.gain.value = c.musicVolume / 100;
      musicSource.connect(musicGain).connect(destination);
    }
    stream = canvas.captureStream(30);
    const canvasTrack =
      stream.getVideoTracks()[0] as CanvasCaptureMediaStreamTrack;
    destination.stream.getAudioTracks().forEach((t) => stream!.addTrack(t));
    const mime = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
    ].find((type) => MediaRecorder.isTypeSupported(type));
    if (!mime)
      throw new Error("This browser cannot export WebM. Try Chrome or Edge.");
    recorder = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: 6_000_000,
    });
    const chunks: BlobPart[] = [];
    const done = new Promise<Blob>((resolve, reject) => {
      recorder!.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      recorder!.onstop = () => resolve(new Blob(chunks, { type: mime }));
      recorder!.onerror = () => reject(new Error("Video recording failed."));
    });
    video.currentTime = start;
    await new Promise<void>((resolve) => {
      if (start === 0) resolve();
      else video.onseeked = () => resolve();
    });
    const bg = backgroundAssets.background;
    if (bg instanceof HTMLVideoElement) await bg.play();
    drawComposition(ctx, video, c, start, backgroundAssets);
    recorder.start(100);
    await video.play();
    await new Promise<void>((resolve, reject) => {
      let frame = 0;
      const visibilityChanged = () => {
        if (document.hidden) {
          video.pause();
          musicElement?.pause();
          if (bg instanceof HTMLVideoElement) bg.pause();
          if (recorder?.state === "recording") recorder.pause();
        } else {
          if (recorder?.state === "paused") recorder.resume();
          void video.play().catch(reject);
          if (bg instanceof HTMLVideoElement) void bg.play().catch(reject);
        }
      };
      document.addEventListener("visibilitychange", visibilityChanged);
      removeVisibilityListener = () =>
        document.removeEventListener("visibilitychange", visibilityChanged);
      visibilityChanged();
      const abort = () => {
        clearTimeout(frame);
        reject(new DOMException("Export cancelled.", "AbortError"));
      };
      signal?.addEventListener("abort", abort, { once: true });
      const tick = () => {
        if (document.hidden) {
          frame = window.setTimeout(tick, 1000 / 30);
          return;
        }
        if (signal?.aborted) {
          abort();
          return;
        }
        drawComposition(ctx, video, c, video.currentTime, backgroundAssets);
        if (
          musicElement &&
          video.currentTime >= c.musicStart &&
          musicElement.paused &&
          !musicElement.ended
        ) {
          musicElement.currentTime = Math.max(
            0,
            video.currentTime - c.musicStart,
          );
          void musicElement.play().catch(reject);
        }
        onProgress?.((video.currentTime - start) / (finish - start));
        if (video.currentTime >= finish || video.ended) {
          signal?.removeEventListener("abort", abort);
          resolve();
        } else frame = window.setTimeout(tick, 1000 / 30);
      };
      tick();
    });
    recorder.stop();
    const blob = await done;
    if (!blob.size) throw new Error("The browser produced an empty video.");
    return {
      blob,
      filename: "edited-video.webm",
      previewUrl: URL.createObjectURL(blob),
      meta: `${canvas.width}×${canvas.height} · ${(finish - start).toFixed(1)} sec`,
    };
  } finally {
    removeVisibilityListener();
    video.pause();
    video.removeAttribute("src");
    video.load();
    musicElement?.pause();
    if (backgroundAssets.background instanceof HTMLVideoElement) {
      backgroundAssets.background.pause();
      backgroundAssets.background.removeAttribute("src");
      backgroundAssets.background.load();
    }
    if (recorder && recorder.state !== "inactive") recorder.stop();
    stream?.getTracks().forEach((t) => t.stop());
    await audioContext?.close();
    urls.forEach((u) => URL.revokeObjectURL(u));
  }
}
