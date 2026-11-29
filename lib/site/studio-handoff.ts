export interface StudioVideoHandoff {
  file: File;
  durationHint?: number;
}

const DB_NAME = "utils-studio-cache";
const STORE_NAME = "drafts";
const VIDEO_KEY = "video-source";

let pendingStudioVideo: StudioVideoHandoff | null = null;

function openDraftDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

/**
 * Persists the current Video Studio source in IndexedDB so page reloads keep
 * the loaded clip on-device.
 */
export async function saveStudioVideoDraft(
  file: File,
  durationHint?: number,
): Promise<void> {
  const db = await openDraftDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(
        {
          blob: file,
          name: file.name,
          type: file.type || "video/webm",
          lastModified: file.lastModified || Date.now(),
          durationHint,
        },
        VIDEO_KEY,
      );
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/**
 * Loads the persisted Video Studio source from IndexedDB after a reload.
 */
export async function loadStudioVideoDraft(): Promise<StudioVideoHandoff | null> {
  const db = await openDraftDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(VIDEO_KEY);
      req.onsuccess = () => {
        const value = req.result as
          | {
              blob: Blob;
              name: string;
              type: string;
              lastModified: number;
              durationHint?: number;
            }
          | undefined;
        if (!value?.blob) {
          resolve(null);
          return;
        }
        const file = new File([value.blob], value.name || "video.webm", {
          type: value.type || value.blob.type || "video/webm",
          lastModified: value.lastModified || Date.now(),
        });
        resolve({ file, durationHint: value.durationHint });
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

/**
 * Removes any persisted Video Studio source from IndexedDB.
 */
export async function clearStudioVideoDraft(): Promise<void> {
  const db = await openDraftDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(VIDEO_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/**
 * Stores a recorded or generated video file in memory and IndexedDB for
 * immediate handoff when navigating to `/studio/video`.
 */
export function setPendingStudioVideo(file: File, durationHint?: number) {
  pendingStudioVideo = { file, durationHint };
  void saveStudioVideoDraft(file, durationHint);
}

/**
 * Returns and clears any pending in-memory video handed off to `/studio/video`.
 */
export function consumePendingStudioVideo(): StudioVideoHandoff | null {
  const next = pendingStudioVideo;
  pendingStudioVideo = null;
  return next;
}
