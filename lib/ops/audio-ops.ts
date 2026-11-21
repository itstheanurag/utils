import type { Field } from "./forms";
import { canvasToBlob, clamp, formatBytes, toNumber } from "../utils";

export type AudioOutput = {
  blob?: Blob;
  filename?: string;
  text?: string;
  previewUrl?: string;
  meta?: string;
};

type Options = Record<string, string | number | boolean | undefined>;

export const audioFields: Record<string, Field[]> = {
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
      defaultValue: 30,
      min: 0,
      step: 0.1,
      suffix: "sec",
    },
  ],
  ringtone: [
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
      defaultValue: 30,
      min: 5,
      max: 30,
      step: 1,
      suffix: "sec",
    },
  ],
  speed: [
    {
      key: "rate",
      label: "Playback speed",
      type: "range",
      defaultValue: 1.25,
      min: 0.25,
      max: 4,
      step: 0.05,
      suffix: "×",
    },
  ],
  pitch: [
    {
      key: "semitones",
      label: "Pitch shift",
      type: "range",
      defaultValue: 2,
      min: -12,
      max: 12,
      step: 1,
      suffix: " st",
    },
  ],
  volume: [
    {
      key: "gain",
      label: "Volume",
      type: "range",
      defaultValue: 1.5,
      min: 0.1,
      max: 4,
      step: 0.1,
      suffix: "×",
    },
  ],
  fade: [
    {
      key: "in",
      label: "Fade in",
      type: "number",
      defaultValue: 1,
      min: 0,
      max: 30,
      step: 0.1,
      suffix: "sec",
    },
    {
      key: "out",
      label: "Fade out",
      type: "number",
      defaultValue: 1,
      min: 0,
      max: 30,
      step: 0.1,
      suffix: "sec",
    },
  ],
  normalize: [
    {
      key: "peak",
      label: "Target peak",
      type: "range",
      defaultValue: 0.95,
      min: 0.5,
      max: 1,
      step: 0.01,
    },
  ],
  mono: [],
  reverse: [],
  wav: [],
  mp3: [
    {
      key: "bitrate",
      label: "MP3 bitrate",
      type: "select",
      defaultValue: "192",
      options: [
        { value: "128", label: "128 kbps" },
        { value: "192", label: "192 kbps" },
        { value: "256", label: "256 kbps" },
        { value: "320", label: "320 kbps" },
      ],
    },
  ],
  join: [],
  "trim-silence": [
    {
      key: "threshold",
      label: "Silence threshold",
      type: "range",
      defaultValue: 0.01,
      min: 0.001,
      max: 0.1,
      step: 0.001,
    },
    {
      key: "padding",
      label: "Keep padding",
      type: "number",
      defaultValue: 0.2,
      min: 0,
      max: 3,
      step: 0.1,
      suffix: "sec",
    },
  ],
  equalizer: [
    {
      key: "low",
      label: "Low shelf",
      type: "range",
      defaultValue: 3,
      min: -12,
      max: 12,
      step: 1,
      suffix: "dB",
    },
    {
      key: "mid",
      label: "Mid gain",
      type: "range",
      defaultValue: 0,
      min: -12,
      max: 12,
      step: 1,
      suffix: "dB",
    },
    {
      key: "high",
      label: "High shelf",
      type: "range",
      defaultValue: 2,
      min: -12,
      max: 12,
      step: 1,
      suffix: "dB",
    },
  ],
  "noise-reduction": [
    {
      key: "threshold",
      label: "Noise threshold",
      type: "range",
      defaultValue: 0.02,
      min: 0.001,
      max: 0.15,
      step: 0.001,
    },
    {
      key: "amount",
      label: "Reduction amount",
      type: "range",
      defaultValue: 0.8,
      min: 0.1,
      max: 1,
      step: 0.05,
    },
    {
      key: "highpass",
      label: "High-pass filter",
      type: "range",
      defaultValue: 80,
      min: 20,
      max: 500,
      step: 10,
      suffix: "Hz",
    },
  ],
  "hum-removal": [
    {
      key: "frequency",
      label: "Hum frequency",
      type: "select",
      defaultValue: "50",
      options: [
        { value: "50", label: "50 Hz (Europe / Asia)" },
        { value: "60", label: "60 Hz (Americas)" },
      ],
    },
  ],
  compressor: [
    {
      key: "threshold",
      label: "Threshold",
      type: "range",
      defaultValue: -24,
      min: -60,
      max: 0,
      step: 1,
      suffix: "dB",
    },
    {
      key: "ratio",
      label: "Ratio",
      type: "range",
      defaultValue: 4,
      min: 1,
      max: 20,
      step: 0.5,
      suffix: ":1",
    },
    {
      key: "attack",
      label: "Attack",
      type: "range",
      defaultValue: 0.01,
      min: 0.001,
      max: 0.3,
      step: 0.001,
      suffix: "sec",
    },
    {
      key: "release",
      label: "Release",
      type: "range",
      defaultValue: 0.25,
      min: 0.05,
      max: 1,
      step: 0.05,
      suffix: "sec",
    },
  ],
  waveform: [
    {
      key: "color",
      label: "Waveform colour",
      type: "color",
      defaultValue: "#c6f24e",
    },
    {
      key: "background",
      label: "Background",
      type: "color",
      defaultValue: "#12130f",
    },
    {
      key: "width",
      label: "Width",
      type: "number",
      defaultValue: 1600,
      min: 400,
      max: 4000,
      suffix: "px",
    },
  ],
  metadata: [],
  base64: [],
  "from-base64": [],
  record: [],
};

async function decode(file: File): Promise<AudioBuffer> {
  const AudioContextClass =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioContextClass)
    throw new Error("Web Audio is not supported in this browser.");
  const context = new AudioContextClass();
  try {
    return await context.decodeAudioData(await file.arrayBuffer());
  } catch {
    throw new Error(
      "This browser could not decode the audio. Try MP3, WAV, M4A, OGG or FLAC.",
    );
  } finally {
    await context.close();
  }
}

function encodeWav(buffer: AudioBuffer): Blob {
  const channels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const samples = buffer.length;
  const bytesPerSample = 2;
  const dataSize = samples * channels * bytesPerSample;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);
  const writeString = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i++)
      view.setUint8(offset + i, value.charCodeAt(i));
  };
  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * channels * bytesPerSample, true);
  view.setUint16(32, channels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, dataSize, true);
  const channelData = Array.from({ length: channels }, (_, channel) =>
    buffer.getChannelData(channel),
  );
  let offset = 44;
  for (let i = 0; i < samples; i++) {
    for (let channel = 0; channel < channels; channel++) {
      const sample = clamp(channelData[channel][i], -1, 1);
      view.setInt16(
        offset,
        sample < 0 ? sample * 0x8000 : sample * 0x7fff,
        true,
      );
      offset += 2;
    }
  }
  return new Blob([arrayBuffer], { type: "audio/wav" });
}

function copyBuffer(
  buffer: AudioBuffer,
  channels = buffer.numberOfChannels,
): AudioBuffer {
  return new AudioBuffer({
    length: buffer.length,
    numberOfChannels: channels,
    sampleRate: buffer.sampleRate,
  });
}

function makeFilename(file: File, suffix: string): string {
  return `${file.name.replace(/\.[^.]+$/, "")}-${suffix}.wav`;
}

async function render(
  buffer: AudioBuffer,
  setup: (context: OfflineAudioContext, source: AudioBufferSourceNode) => void,
  duration = buffer.duration,
  channels = buffer.numberOfChannels,
): Promise<AudioBuffer> {
  const context = new OfflineAudioContext(
    channels,
    Math.max(1, Math.ceil(duration * buffer.sampleRate)),
    buffer.sampleRate,
  );
  const source = context.createBufferSource();
  source.buffer = buffer;
  setup(context, source);
  source.start(0);
  return context.startRendering();
}

export async function processAudio(
  op: string,
  files: File[],
  options: Options = {},
  textInput = "",
): Promise<AudioOutput> {
  if (op === "from-base64") {
    const source = textInput.trim();
    if (!source) throw new Error("Paste a Base64 audio string first.");
    const base64 = source
      .replace(/^data:audio\/[^;]+;base64,/, "")
      .replace(/\s/g, "");
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const blob = new Blob([bytes], { type: "audio/wav" });
    return {
      blob,
      filename: "decoded-audio.wav",
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (!files.length) throw new Error("Choose an audio file first.");
  const file = files[0];
  const buffer = await decode(file);

  if (op === "metadata") {
    return {
      text: `File: ${file.name}\nFormat: ${file.type || "unknown"}\nFile size: ${formatBytes(file.size)}\nDuration: ${buffer.duration.toFixed(2)} sec\nSample rate: ${buffer.sampleRate} Hz\nChannels: ${buffer.numberOfChannels}\nSamples: ${buffer.length}\nBit depth: 32-bit float (decoded)`,
      previewUrl: URL.createObjectURL(file),
    };
  }

  if (op === "base64") {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    return { text: dataUrl };
  }

  if (op === "waveform") {
    const width = clamp(toNumber(options.width, 1600), 400, 4000);
    const height = 420;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable.");
    context.fillStyle = String(options.background ?? "#12130f");
    context.fillRect(0, 0, width, height);
    const data = buffer.getChannelData(0);
    const step = Math.ceil(data.length / width);
    const middle = height / 2;
    context.strokeStyle = String(options.color ?? "#c6f24e");
    context.lineWidth = 2;
    context.beginPath();
    for (let x = 0; x < width; x++) {
      let min = 1;
      let max = -1;
      for (let i = 0; i < step; i++) {
        const sample = data[x * step + i] ?? 0;
        if (sample < min) min = sample;
        if (sample > max) max = sample;
      }
      context.moveTo(x + 0.5, middle + min * middle * 0.88);
      context.lineTo(x + 0.5, middle + max * middle * 0.88);
    }
    context.stroke();
    const blob = await canvasToBlob(canvas, "image/png");
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}-waveform.png`,
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (op === "trim" || op === "ringtone") {
    const start = clamp(toNumber(options.start, 0), 0, buffer.duration);
    const end =
      op === "ringtone"
        ? Math.min(buffer.duration, start + toNumber(options.duration, 30))
        : clamp(toNumber(options.end, buffer.duration), 0, buffer.duration);
    if (end <= start) throw new Error("End time must be after start time.");
    const length = Math.ceil((end - start) * buffer.sampleRate);
    const output = new AudioBuffer({
      length,
      numberOfChannels: buffer.numberOfChannels,
      sampleRate: buffer.sampleRate,
    });
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const source = buffer.getChannelData(channel);
      const target = output.getChannelData(channel);
      const offset = Math.floor(start * buffer.sampleRate);
      for (let index = 0; index < length; index++)
        target[index] = source[offset + index] ?? 0;
    }
    const blob = encodeWav(output);
    return {
      blob,
      filename: makeFilename(file, op),
      previewUrl: URL.createObjectURL(blob),
      meta: `${(end - start).toFixed(1)} sec`,
    };
  }

  if (op === "reverse") {
    const output = copyBuffer(buffer);
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const source = buffer.getChannelData(channel);
      const data = output.getChannelData(channel);
      for (let i = 0; i < source.length; i++)
        data[i] = source[source.length - 1 - i];
    }
    const blob = encodeWav(output);
    return {
      blob,
      filename: makeFilename(file, "reversed"),
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (op === "mono") {
    const output = new AudioBuffer({
      length: buffer.length,
      numberOfChannels: 1,
      sampleRate: buffer.sampleRate,
    });
    const mono = output.getChannelData(0);
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++)
        mono[i] += data[i] / buffer.numberOfChannels;
    }
    const blob = encodeWav(output);
    return {
      blob,
      filename: makeFilename(file, "mono"),
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (op === "normalize") {
    let peak = 0;
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < data.length; i++)
        peak = Math.max(peak, Math.abs(data[i]));
    }
    const gain = peak > 0 ? toNumber(options.peak, 0.95) / peak : 1;
    const output = await render(buffer, (context, source) => {
      const gainNode = context.createGain();
      gainNode.gain.value = gain;
      source.connect(gainNode).connect(context.destination);
    });
    const blob = encodeWav(output);
    return {
      blob,
      filename: makeFilename(file, "normalized"),
      previewUrl: URL.createObjectURL(blob),
      meta: `Gain ×${gain.toFixed(2)}`,
    };
  }

  if (op === "volume") {
    const gain = clamp(toNumber(options.gain, 1.5), 0, 8);
    const output = await render(buffer, (context, source) => {
      const gainNode = context.createGain();
      gainNode.gain.value = gain;
      source.connect(gainNode).connect(context.destination);
    });
    const blob = encodeWav(output);
    return {
      blob,
      filename: makeFilename(file, "louder"),
      previewUrl: URL.createObjectURL(blob),
      meta: `Gain ×${gain.toFixed(2)}`,
    };
  }

  if (op === "fade") {
    const fadeIn = Math.min(buffer.duration, toNumber(options.in, 1));
    const fadeOut = Math.min(buffer.duration, toNumber(options.out, 1));
    const output = await render(buffer, (context, source) => {
      const gain = context.createGain();
      gain.gain.setValueAtTime(0, 0);
      gain.gain.linearRampToValueAtTime(1, fadeIn);
      gain.gain.setValueAtTime(1, Math.max(fadeIn, buffer.duration - fadeOut));
      gain.gain.linearRampToValueAtTime(0, buffer.duration);
      source.connect(gain).connect(context.destination);
    });
    const blob = encodeWav(output);
    return {
      blob,
      filename: makeFilename(file, "faded"),
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (op === "speed" || op === "pitch") {
    const rate =
      op === "pitch"
        ? Math.pow(2, toNumber(options.semitones, 2) / 12)
        : clamp(toNumber(options.rate, 1.25), 0.1, 8);
    const output = await render(
      buffer,
      (context, source) => {
        source.playbackRate.value = rate;
        source.connect(context.destination);
      },
      buffer.duration / rate,
    );
    const blob = encodeWav(output);
    return {
      blob,
      filename: makeFilename(file, op === "pitch" ? "pitch" : "speed"),
      previewUrl: URL.createObjectURL(blob),
      meta: `${rate.toFixed(2)}× speed`,
    };
  }

  if (op === "noise-reduction") {
    const threshold = clamp(toNumber(options.threshold, 0.02), 0.0005, 0.4);
    const amount = clamp(toNumber(options.amount, 0.8), 0, 1);
    const highpass = clamp(toNumber(options.highpass, 80), 20, 600);
    const gated = new AudioBuffer({
      length: buffer.length,
      numberOfChannels: buffer.numberOfChannels,
      sampleRate: buffer.sampleRate,
    });
    const attack = Math.exp(-1 / Math.max(1, buffer.sampleRate * 0.008));
    const release = Math.exp(-1 / Math.max(1, buffer.sampleRate * 0.12));
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const source = buffer.getChannelData(channel);
      const target = gated.getChannelData(channel);
      let gain = 1;
      for (let index = 0; index < source.length; index++) {
        const level = Math.abs(source[index]);
        const targetGain = level >= threshold ? 1 : 1 - amount;
        const coefficient = targetGain < gain ? release : attack;
        gain = targetGain + (gain - targetGain) * coefficient;
        target[index] = source[index] * gain;
      }
    }
    const output = await render(gated, (context, source) => {
      const filter = context.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.value = highpass;
      source.connect(filter).connect(context.destination);
    });
    const blob = encodeWav(output);
    return {
      blob,
      filename: makeFilename(file, "denoised"),
      previewUrl: URL.createObjectURL(blob),
      meta: `${Math.round(amount * 100)}% reduction`,
    };
  }

  if (op === "hum-removal") {
    const fundamental = String(options.frequency ?? "50") === "60" ? 60 : 50;
    const output = await render(buffer, (context, source) => {
      let last: AudioNode = source;
      for (const frequency of [fundamental, fundamental * 2, fundamental * 3]) {
        const notch = context.createBiquadFilter();
        notch.type = "notch";
        notch.frequency.value = frequency;
        notch.Q.value = 30;
        last = last.connect(notch);
      }
      last.connect(context.destination);
    });
    const blob = encodeWav(output);
    return {
      blob,
      filename: makeFilename(file, "hum-removed"),
      previewUrl: URL.createObjectURL(blob),
      meta: `${fundamental} Hz`,
    };
  }

  if (op === "compressor") {
    const output = await render(buffer, (context, source) => {
      const compressor = context.createDynamicsCompressor();
      compressor.threshold.value = clamp(
        toNumber(options.threshold, -24),
        -100,
        0,
      );
      compressor.ratio.value = clamp(toNumber(options.ratio, 4), 1, 20);
      compressor.attack.value = clamp(toNumber(options.attack, 0.01), 0, 1);
      compressor.release.value = clamp(toNumber(options.release, 0.25), 0, 1);
      compressor.knee.value = 12;
      source.connect(compressor).connect(context.destination);
    });
    const blob = encodeWav(output);
    return {
      blob,
      filename: makeFilename(file, "compressed"),
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (op === "equalizer") {
    const output = await render(buffer, (context, source) => {
      const low = context.createBiquadFilter();
      low.type = "lowshelf";
      low.frequency.value = 250;
      low.gain.value = toNumber(options.low, 3);
      const mid = context.createBiquadFilter();
      mid.type = "peaking";
      mid.frequency.value = 1200;
      mid.Q.value = 0.8;
      mid.gain.value = toNumber(options.mid, 0);
      const high = context.createBiquadFilter();
      high.type = "highshelf";
      high.frequency.value = 4500;
      high.gain.value = toNumber(options.high, 2);
      source
        .connect(low)
        .connect(mid)
        .connect(high)
        .connect(context.destination);
    });
    const blob = encodeWav(output);
    return {
      blob,
      filename: makeFilename(file, "eq"),
      previewUrl: URL.createObjectURL(blob),
    };
  }

  if (op === "trim-silence") {
    const threshold = clamp(toNumber(options.threshold, 0.01), 0.0001, 0.5);
    const padding = toNumber(options.padding, 0.2);
    const data = buffer.getChannelData(0);
    let start = 0;
    while (start < data.length && Math.abs(data[start]) < threshold) start++;
    let end = data.length - 1;
    while (end > start && Math.abs(data[end]) < threshold) end--;
    const startTime = Math.max(0, start / buffer.sampleRate - padding);
    const endTime = Math.min(
      buffer.duration,
      end / buffer.sampleRate + padding,
    );
    if (endTime <= startTime)
      throw new Error("No audible audio found with this threshold.");
    return processAudio("trim", [file], { start: startTime, end: endTime });
  }

  if (op === "join") {
    if (files.length < 2)
      throw new Error("Choose at least two audio files to join.");
    const buffers = await Promise.all(files.map((item) => decode(item)));
    const sampleRate = Math.max(...buffers.map((item) => item.sampleRate));
    const channels = Math.max(...buffers.map((item) => item.numberOfChannels));
    const total = buffers.reduce(
      (sum, item) => sum + Math.ceil(item.duration * sampleRate),
      0,
    );
    const output = new AudioBuffer({
      length: total,
      numberOfChannels: channels,
      sampleRate,
    });
    let offset = 0;
    for (const item of buffers) {
      for (let channel = 0; channel < channels; channel++) {
        const data = output.getChannelData(channel);
        const source = item.getChannelData(
          Math.min(channel, item.numberOfChannels - 1),
        );
        for (
          let i = 0;
          i < Math.ceil(item.duration * sampleRate) && i < source.length;
          i++
        ) {
          if (offset + i < total) data[offset + i] = source[i];
        }
      }
      offset += Math.ceil(item.duration * sampleRate);
    }
    const blob = encodeWav(output);
    return {
      blob,
      filename: "joined-audio.wav",
      previewUrl: URL.createObjectURL(blob),
      meta: `${buffers.length} files`,
    };
  }

  if (op === "mp3") {
    const bitrate = clamp(Math.round(toNumber(options.bitrate, 192)), 64, 320);
    const blob = await encodeMp3(buffer, bitrate);
    return {
      blob,
      filename: `${file.name.replace(/\.[^.]+$/, "")}.mp3`,
      previewUrl: URL.createObjectURL(blob),
      meta: `${buffer.duration.toFixed(1)} sec · ${bitrate} kbps`,
    };
  }

  // Default: decode and re-encode as WAV.
  const output = await render(buffer, (context, source) =>
    source.connect(context.destination),
  );
  const blob = encodeWav(output);
  return {
    blob,
    filename: makeFilename(file, "converted"),
    previewUrl: URL.createObjectURL(blob),
    meta: `${buffer.duration.toFixed(1)} sec`,
  };
}

async function encodeMp3(buffer: AudioBuffer, bitrate: number): Promise<Blob> {
  const { Mp3Encoder } = await import("@breezystack/lamejs");
  const channels = Math.min(2, Math.max(1, buffer.numberOfChannels));
  const encoder = new Mp3Encoder(channels, buffer.sampleRate, bitrate);
  const left = buffer.getChannelData(0);
  const right =
    channels > 1 ? buffer.getChannelData(1) : buffer.getChannelData(0);
  const blockSize = 1152;
  const chunks: Uint8Array[] = [];

  for (let offset = 0; offset < buffer.length; offset += blockSize) {
    const length = Math.min(blockSize, buffer.length - offset);
    const leftBlock = new Int16Array(length);
    const rightBlock = channels > 1 ? new Int16Array(length) : undefined;
    for (let index = 0; index < length; index++) {
      const l = Math.max(-1, Math.min(1, left[offset + index]));
      leftBlock[index] = l < 0 ? l * 0x8000 : l * 0x7fff;
      if (rightBlock) {
        const r = Math.max(-1, Math.min(1, right[offset + index]));
        rightBlock[index] = r < 0 ? r * 0x8000 : r * 0x7fff;
      }
    }
    const encoded = rightBlock
      ? encoder.encodeBuffer(leftBlock, rightBlock)
      : encoder.encodeBuffer(leftBlock);
    if (encoded.length) chunks.push(new Uint8Array(encoded));
  }

  const tail = encoder.flush();
  if (tail.length) chunks.push(new Uint8Array(tail));
  return new Blob(chunks as BlobPart[], { type: "audio/mpeg" });
}

export function audioBufferToWav(buffer: AudioBuffer): Blob {
  return encodeWav(buffer);
}
