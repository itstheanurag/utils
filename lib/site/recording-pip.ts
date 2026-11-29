export interface RecordingPipController {
  update: (seconds: number, paused: boolean) => void;
  close: () => void;
}

interface DocumentPictureInPictureApi {
  requestWindow: (options?: {
    width?: number;
    height?: number;
  }) => Promise<Window>;
}

function formatClock(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function supportsRecordingPip(): boolean {
  return (
    typeof window !== "undefined" &&
    "documentPictureInPicture" in window &&
    Boolean(
      (
        window as unknown as {
          documentPictureInPicture?: DocumentPictureInPictureApi;
        }
      ).documentPictureInPicture,
    )
  );
}

/**
 * Opens an always-on-top Document Picture-in-Picture control bar with a live
 * recording timer, Pause/Resume button, and Stop button.
 */
export async function openRecordingPip({
  seconds,
  paused,
  onPauseResume,
  onStop,
  onClose,
}: {
  seconds: number;
  paused: boolean;
  onPauseResume: () => void;
  onStop: () => void;
  onClose?: () => void;
}): Promise<RecordingPipController | null> {
  const api = (
    window as unknown as {
      documentPictureInPicture?: DocumentPictureInPictureApi;
    }
  ).documentPictureInPicture;
  if (!api) return null;

  const pipWindow = await api.requestWindow({ width: 340, height: 68 });
  const doc = pipWindow.document;

  doc.title = "utils.sbs · Recording";
  doc.body.style.cssText =
    "margin:0;padding:10px 12px;background:#1c1813;color:#f7f4ed;font-family:system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:space-between;gap:10px;height:100vh;box-sizing:border-box;user-select:none;";

  const statusWrap = doc.createElement("div");
  statusWrap.style.cssText =
    "display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;";

  const dot = doc.createElement("span");
  dot.style.cssText =
    "width:8px;height:8px;border-radius:9999px;background:#e05a47;display:inline-block;";

  const clock = doc.createElement("span");
  statusWrap.append(dot, clock);

  const actions = doc.createElement("div");
  actions.style.cssText = "display:flex;align-items:center;gap:6px;";

  const pauseBtn = doc.createElement("button");
  pauseBtn.type = "button";
  pauseBtn.style.cssText =
    "border:1px solid rgba(247,244,237,0.22);background:transparent;color:#f7f4ed;border-radius:9999px;padding:6px 12px;font-size:11px;font-weight:600;cursor:pointer;";
  pauseBtn.onclick = () => onPauseResume();

  const stopBtn = doc.createElement("button");
  stopBtn.type = "button";
  stopBtn.textContent = "Stop";
  stopBtn.style.cssText =
    "border:none;background:#e05a47;color:#ffffff;border-radius:9999px;padding:6px 14px;font-size:11px;font-weight:700;cursor:pointer;";
  stopBtn.onclick = () => onStop();

  actions.append(pauseBtn, stopBtn);
  doc.body.append(statusWrap, actions);

  const update = (nextSeconds: number, nextPaused: boolean) => {
    clock.textContent = `${nextPaused ? "PAUSED" : "REC"} ${formatClock(nextSeconds)}`;
    dot.style.background = nextPaused ? "#c8f04d" : "#e05a47";
    pauseBtn.textContent = nextPaused ? "Resume" : "Pause";
  };

  update(seconds, paused);

  let closed = false;
  pipWindow.addEventListener("pagehide", () => {
    closed = true;
    onClose?.();
  });

  return {
    update,
    close: () => {
      if (!closed && !pipWindow.closed) {
        closed = true;
        pipWindow.close();
      }
    },
  };
}
