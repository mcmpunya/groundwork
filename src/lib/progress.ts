// Reading-progress persistence. A single localStorage entry holds a map of
// "seriesSlug/chapterSlug" -> ISO completion date; every write dispatches the
// "gw:progress" window event so any mounted component can update live.
// Exposed to React via useSyncExternalStore (see hooks/use-progress.ts).

export const PROGRESS_KEY = "gw:progress";
export const PROGRESS_EVENT = "gw:progress";

export type ProgressMap = Record<string, string>;

/** Stable empty reference used for server snapshots (never mutated). */
const EMPTY: ProgressMap = Object.freeze({}) as ProgressMap;

/** Client cache so getSnapshot returns a stable reference between events. */
let cache: ProgressMap | null = null;

function readRaw(): ProgressMap {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as ProgressMap;
    }
    return {};
  } catch {
    return {};
  }
}

function writeRaw(map: ProgressMap): void {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // private mode / quota: progress stays for this session only
  }
}

export function getDoneMap(): ProgressMap {
  if (typeof window === "undefined") return EMPTY;
  if (cache === null) cache = readRaw();
  return cache;
}

export function isChapterDone(map: ProgressMap, id: string): boolean {
  return Object.prototype.hasOwnProperty.call(map, id);
}

/** Record a chapter as complete and notify every listener on the page. */
export function markDone(id: string): void {
  if (typeof window === "undefined") return;
  const map = getDoneMap();
  if (isChapterDone(map, id)) return;
  const next = { ...map, [id]: new Date().toISOString() };
  writeRaw(next);
  cache = next;
  window.dispatchEvent(
    new CustomEvent(PROGRESS_EVENT, { detail: { chapterId: id } }),
  );
}

export interface SeriesStats {
  done: number;
  total: number;
  pct: number;
}

export function seriesStats(map: ProgressMap, ids: string[]): SeriesStats {
  const total = ids.length;
  const done = ids.reduce((n, id) => n + (isChapterDone(map, id) ? 1 : 0), 0);
  return {
    done,
    total,
    pct: total === 0 ? 0 : Math.round((done / total) * 100),
  };
}

// ---------------------------------------------------------------------------
// External-store plumbing for useSyncExternalStore.
// ---------------------------------------------------------------------------

export function subscribeProgress(onChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === PROGRESS_KEY) {
      cache = null; // another tab changed the data: re-read on next snapshot
      onChange();
    }
  };
  window.addEventListener(PROGRESS_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(PROGRESS_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function getProgressSnapshot(): ProgressMap {
  return getDoneMap();
}

export function getProgressServerSnapshot(): ProgressMap {
  return EMPTY;
}
