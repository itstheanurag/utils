import { clamp } from "../utils";

export type FastExportCrop = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type FastExportOptions = {
  start: number;
  end: number;
  fps: number;
  crop: FastExportCrop;
  width?: number;
  height?: number;
  bitrate?: number;
  signal?: AbortSignal;
  onProgress?: (progress: number, label?: string) => void;
};

function waitForSeek(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve) => {
    if (Math.abs(video.currentTime - time) < 0.01) {
      resolve();
      return;
    }
    const done = () => {
      video.removeEventListener("seeked", done);
      resolve();
    };
    video.addEventListener("seeked", done);
    video.currentTime = time;
  });
}

function even(value: number): number {
  return Math.max(2, Math.round(value / 2) * 2);
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted)
    throw new DOMException("Export cancelled.", "AbortError");
}

/**
 * Faster-than-realtime crop export using WebCodecs + a WebM muxer.
 * Returns null when the browser cannot support the fast path, so callers can
 * fall back to the MediaRecorder pipeline.
 */
export async function fastCropExport(
  file: File,
  video: HTMLVideoElement,
  options: FastExportOptions,
): Promise<{ blob: Blob; meta: string } | null> {
  if (
    typeof window === "undefined" ||
    typeof VideoEncoder === "undefined" ||
    typeof AudioEncoder === "undefined"
  ) {
    return null;
  }

  throwIfAborted(options.signal);
  const { Muxer, ArrayBufferTarget } = await import("webm-muxer");

  const outWidth = even(
    options.width ?? video.videoWidth * clamp(options.crop.width, 0.01, 1),
  );
  const outHeight = even(
    options.height ?? video.videoHeight * clamp(options.crop.height, 0.01, 1),
  );
  const fps = clamp(options.fps, 8, 60);
  const bitrate = options.bitrate ?? 2_500_000;

  let muxerCodec = "";
  let videoConfig: VideoEncoderConfig | null = null;
  for (const candidate of [
    { codec: "vp09.00.10.08", muxer: "V_VP9" },
    { codec: "vp8", muxer: "V_VP8" },
  ]) {
    for (const bitrateMode of ["variable", "constant"] as const) {
      try {
        const config: VideoEncoderConfig = {
          codec: candidate.codec,
          width: outWidth,
          height: outHeight,
          bitrate,
          framerate: fps,
          bitrateMode,
          latencyMode: "quality",
        };
        const support = await VideoEncoder.isConfigSupported(config);
        if (support.supported) {
          videoConfig = config;
          muxerCodec = candidate.muxer;
          break;
        }
      } catch {
        // Try the next mode/codec.
      }
    }
    if (videoConfig) break;
  }
  if (!videoConfig) return null;

  // Decode the audio track up front so it can be encoded while the video plays.
  let audioBuffer: AudioBuffer | null = null;
  let audioChannels = 0;
  let audioSampleRate = 48_000;
  try {
    const AudioContextClass =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (AudioContextClass) {
      let context: AudioContext;
      try {
        context = new AudioContextClass({ sampleRate: 48_000 });
      } catch {
        context = new AudioContextClass();
      }
      audioBuffer = await context.decodeAudioData(await file.arrayBuffer());
      audioSampleRate = audioBuffer.sampleRate;
      audioChannels = Math.min(2, audioBuffer.numberOfChannels);
      await context.close();
    }
  } catch {
    audioBuffer = null;
  }
  if (!audioBuffer || audioChannels === 0) {
    audioBuffer = null;
    audioChannels = 0;
  }
  if (audioBuffer && audioSampleRate !== 48_000) {
    // Opus encoding in WebCodecs requires 48 kHz. Fall back to the recorder
    // pipeline rather than silently dropping the audio track.
    return null;
  }

  let audioConfig: AudioEncoderConfig | null = null;
  if (audioBuffer && audioChannels > 0) {
    const candidate: AudioEncoderConfig = {
      codec: "opus",
      sampleRate: audioSampleRate,
      numberOfChannels: audioChannels,
      bitrate: 128_000,
    };
    try {
      const support = await AudioEncoder.isConfigSupported(candidate);
      if (support.supported && support.config) audioConfig = support.config;
    } catch {
      audioConfig = null;
    }
  }
  if (audioBuffer && !audioConfig) return null;

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: {
      codec: muxerCodec,
      width: outWidth,
      height: outHeight,
      frameRate: fps,
    },
    audio: audioConfig
      ? {
          codec: "A_OPUS",
          sampleRate: audioSampleRate,
          numberOfChannels: audioChannels,
        }
      : undefined,
    firstTimestampBehavior: "offset",
  });

  let encoderError: Error | null = null;
  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (error) => {
      encoderError = error as Error;
    },
  });
  videoEncoder.configure(videoConfig);

  const audioEncoder = audioConfig
    ? new AudioEncoder({
        output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
        error: (error) => {
          encoderError = error as Error;
        },
      })
    : null;
  if (audioEncoder && audioConfig) audioEncoder.configure(audioConfig);

  async function encodeAudio() {
    if (!audioEncoder || !audioBuffer) return;
    const sampleRate = audioBuffer.sampleRate;
    const startSample = Math.floor(options.start * sampleRate);
    const endSample = Math.min(
      audioBuffer.length,
      Math.floor(options.end * sampleRate),
    );
    const block = 8192;

    for (let offset = startSample; offset < endSample; offset += block) {
      if (encoderError || options.signal?.aborted) return;
      const frames = Math.min(block, endSample - offset);
      const data = new Float32Array(frames * audioChannels);
      for (let channel = 0; channel < audioChannels; channel++) {
        const source = audioBuffer.getChannelData(
          Math.min(channel, audioBuffer.numberOfChannels - 1),
        );
        data.set(source.subarray(offset, offset + frames), channel * frames);
      }
      const audioData = new AudioData({
        format: "f32-planar",
        sampleRate,
        numberOfFrames: frames,
        numberOfChannels: audioChannels,
        timestamp: Math.round(((offset - startSample) / sampleRate) * 1e6),
        data,
      });
      audioEncoder.encode(audioData);
      audioData.close();
      while (audioEncoder.encodeQueueSize > 32) {
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
      if ((offset - startSample) % (block * 10) === 0) {
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }
  }

  throwIfAborted(options.signal);
  const audioPromise = encodeAudio();

  const canvas = document.createElement("canvas");
  canvas.width = outWidth;
  canvas.height = outHeight;
  const context = canvas.getContext("2d");
  if (!context) {
    videoEncoder.close();
    audioEncoder?.close();
    return null;
  }

  const cropX = video.videoWidth * clamp(options.crop.x, 0, 1);
  const cropY = video.videoHeight * clamp(options.crop.y, 0, 1);
  const cropW = Math.max(
    1,
    video.videoWidth * clamp(options.crop.width, 0.01, 1),
  );
  const cropH = Math.max(
    1,
    video.videoHeight * clamp(options.crop.height, 0.01, 1),
  );

  video.muted = true;
  const outPixels = outWidth * outHeight;
  video.playbackRate = outPixels > 1920 * 1080 ? 1 : 4;
  await waitForSeek(video, options.start);
  options.onProgress?.(0.05, "Encoding video");

  let lastTimestamp = -1;
  let encodedFrames = 0;
  let finished = false;
  let cancelFrame: (() => void) | null = null;
  let stopWatching: (() => void) | null = null;

  const waitForEnd = new Promise<void>((resolve, reject) => {
    const finish = () => {
      if (finished) return;
      finished = true;
      cancelFrame?.();
      stopWatching?.();
      video.pause();
      resolve();
    };
    const fail = (error: Error) => {
      if (finished) return;
      finished = true;
      cancelFrame?.();
      stopWatching?.();
      video.pause();
      reject(error);
    };

    const onEnded = () => finish();
    video.addEventListener("ended", onEnded);
    const interval = window.setInterval(() => {
      if (options.signal?.aborted) {
        finish();
        return;
      }
      if (encoderError) {
        fail(encoderError);
        return;
      }
      if (video.ended || video.currentTime >= options.end - 0.03) {
        finish();
      }
    }, 100);
    stopWatching = () => {
      window.clearInterval(interval);
      video.removeEventListener("ended", onEnded);
    };

    const drawFrame = () => {
      if (options.signal?.aborted) {
        finish();
        return;
      }
      if (encoderError) {
        fail(encoderError);
        return;
      }
      const time = video.currentTime;
      if (time >= options.end - 0.001 || video.ended) {
        finish();
        return;
      }
      if (time < options.start - 0.05) {
        schedule();
        return;
      }

      const timestamp = Math.round((time - options.start) * 1e6);
      if (
        lastTimestamp >= 0 &&
        timestamp - lastTimestamp < (1e6 / fps) * 0.55
      ) {
        schedule();
        return;
      }

      if (videoEncoder.encodeQueueSize > 60) {
        video.pause();
        const resume = () => {
          if (finished) return;
          if (options.signal?.aborted) {
            finish();
            return;
          }
          if (videoEncoder.encodeQueueSize > 20) {
            window.setTimeout(resume, 30);
            return;
          }
          void video.play();
          schedule();
        };
        window.setTimeout(resume, 30);
        return;
      }

      context.drawImage(
        video,
        cropX,
        cropY,
        cropW,
        cropH,
        0,
        0,
        outWidth,
        outHeight,
      );
      const frame = new VideoFrame(canvas, {
        timestamp,
        duration: Math.round(1e6 / fps),
      });
      videoEncoder.encode(frame, {
        keyFrame: encodedFrames % Math.max(1, fps * 2) === 0,
      });
      frame.close();
      lastTimestamp = timestamp;
      encodedFrames += 1;
      options.onProgress?.(
        0.05 +
          0.81 *
            clamp(
              (time - options.start) /
                Math.max(0.01, options.end - options.start),
              0,
              1,
            ),
        "Encoding video",
      );
      schedule();
    };

    const schedule = () => {
      if (finished) return;
      if (typeof video.requestVideoFrameCallback === "function") {
        const id = video.requestVideoFrameCallback(() => drawFrame());
        cancelFrame = () => video.cancelVideoFrameCallback(id);
      } else {
        const id = requestAnimationFrame(() => drawFrame());
        cancelFrame = () => cancelAnimationFrame(id);
      }
    };

    schedule();
  });

  try {
    await video.play();
    await waitForEnd;
    throwIfAborted(options.signal);
    options.onProgress?.(0.86, "Finishing video");
    await videoEncoder.flush();
    options.onProgress?.(0.9, "Finishing audio");
    await audioPromise;
    options.onProgress?.(0.94, "Writing file");
    await audioEncoder?.flush();
    if (encoderError) throw encoderError;
    options.onProgress?.(0.97, "Finalizing");
    muxer.finalize();
    const blob = new Blob([target.buffer], { type: "video/webm" });
    return {
      blob,
      meta: `${outWidth}×${outHeight} · ${Math.round(options.end - options.start)}s`,
    };
  } catch (error) {
    try {
      videoEncoder.close();
      audioEncoder?.close();
    } catch {
      // Ignore cleanup errors.
    }
    if (
      (error as DOMException)?.name === "AbortError" ||
      options.signal?.aborted
    ) {
      throw error;
    }
    return null;
  }
}
