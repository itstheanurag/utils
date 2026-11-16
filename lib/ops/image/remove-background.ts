export function removeImageBackground(
  file: File,
  mode: string,
  onProgress?: (message: string) => void,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(
      new URL("./remove-background.worker.ts", import.meta.url),
      { type: "module" },
    );
    const cleanup = () => {
      clearTimeout(timeout);
      worker.terminate();
    };
    const fail = (message: string) => {
      cleanup();
      reject(
        new Error(
          `${message} Try again, or use Flat colour for a plain background.`,
        ),
      );
    };
    const timeout = setTimeout(
      () => fail("Background removal timed out."),
      300_000,
    );
    worker.onmessage = (
      event: MessageEvent<{
        type: string;
        message?: string;
        detail?: string;
        blob?: Blob;
      }>,
    ) => {
      if (event.data.type === "progress")
        onProgress?.(event.data.message ?? "Processing…");
      else if (event.data.type === "result" && event.data.blob) {
        cleanup();
        resolve(event.data.blob);
      } else if (event.data.type === "error") {
        console.warn("Local background removal failed:", event.data.detail);
        fail(
          event.data.message ??
            "Could not load the background model. Check your connection.",
        );
      }
    };
    worker.onerror = () =>
      fail("Could not start background removal in this browser.");
    onProgress?.(
      "Loading the background model. The first download may take a moment…",
    );
    worker.postMessage({ file, mode });
  });
}
