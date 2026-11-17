/// <reference lib="webworker" />
import {
  AutoModel,
  ImageProcessor,
  env,
  pipeline,
  RawImage,
} from "@huggingface/transformers";

// Inference stays off the UI thread. Model downloads are cached by the browser.
env.allowLocalModels = false;
if (env.backends.onnx.wasm) env.backends.onnx.wasm.numThreads = 1;

function downloadProgress(progress: { status: string; progress?: number }) {
  if (progress.status === "progress" && progress.progress !== undefined) {
    self.postMessage({
      type: "progress",
      message: `Downloading background model: ${Math.round(progress.progress)}%`,
    });
  }
}

function processing() {
  self.postMessage({
    type: "progress",
    message: "Finding the subject and refining edges…",
  });
}

async function removeOnCpu(original: RawImage): Promise<RawImage> {
  // U²-Netp's 320px mask avoids the memory cost of large segmentation models
  // on CPU-only browsers. Preserve the original pixels at their full resolution.
  const modelId = "BritishWerewolf/U-2-Netp";
  const [model, processor] = await Promise.all([
    AutoModel.from_pretrained(modelId, {
      device: "wasm",
      dtype: "fp32",
      progress_callback: downloadProgress,
    }),
    ImageProcessor.from_pretrained(modelId),
  ]);
  try {
    processing();
    const { pixel_values } = await processor(original.clone());
    // Use the graph's input/output names: older U²-Net exports use "input.1".
    const session = model.sessions.model;
    const result = await model({ [session.inputNames[0]]: pixel_values });
    const mask = result[session.outputNames[0]];
    const matte = mask.dims.length === 4 ? mask[0] : mask;
    const pixels = matte.type === "uint8" ? matte : matte.mul(255).to("uint8");
    const alpha = await RawImage.fromTensor(pixels).resize(
      original.width,
      original.height,
    );
    const output = original.clone().rgba();
    for (let pixel = 0; pixel < alpha.data.length; pixel++) {
      output.data[pixel * 4 + 3] = Math.round(
        (output.data[pixel * 4 + 3] * alpha.data[pixel]) / 255,
      );
    }
    return output;
  } finally {
    await model.dispose();
  }
}

async function removeWithPipeline(
  original: RawImage,
  portrait: boolean,
): Promise<RawImage> {
  const segmenter = await pipeline(
    "background-removal",
    portrait ? "Xenova/modnet" : "shozebDev/birefnet-lite-512-onnx",
    {
      device: portrait ? "wasm" : "webgpu",
      dtype: "fp32",
      progress_callback: downloadProgress,
    },
  );
  try {
    processing();
    const output = await segmenter(original.clone());
    const rgba = original.rgba();
    for (let i = 3; i < output.data.length; i += 4) {
      output.data[i] = Math.round((output.data[i] * rgba.data[i]) / 255);
    }
    return output;
  } finally {
    await segmenter.dispose();
  }
}

self.onmessage = async (event: MessageEvent<{ file: File; mode: string }>) => {
  try {
    const original = await RawImage.fromBlob(event.data.file);
    let output: RawImage;
    if (event.data.mode === "portrait") {
      output = await removeWithPipeline(original, true);
    } else {
      const gpu = (
        navigator as unknown as {
          gpu?: { requestAdapter: () => Promise<unknown> };
        }
      ).gpu;
      const adapter = await gpu?.requestAdapter().catch(() => null);
      if (adapter) {
        try {
          output = await removeWithPipeline(original, false);
        } catch {
          output = await removeOnCpu(original);
        }
      } else {
        output = await removeOnCpu(original);
      }
    }
    self.postMessage({ type: "result", blob: await output.toBlob() });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "";
    const message = /fetch|network|download/i.test(detail)
      ? "Could not download the background model. Check your connection."
      : /memory|bad_alloc|allocation/i.test(detail)
        ? "This browser ran out of memory. Try a smaller image or People for a portrait."
        : "Background removal could not finish in this browser.";
    self.postMessage({ type: "error", message, detail });
  }
};
