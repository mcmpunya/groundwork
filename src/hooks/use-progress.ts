"use client";

// useProgress: the reading-progress map as an external React store. During
// hydration the server snapshot ({}) is used, so the first paint matches SSR
// exactly (the "–" placeholder); after mount the real localStorage snapshot
// takes over with no hydration mismatch.

import { useSyncExternalStore } from "react";
import {
  getProgressServerSnapshot,
  getProgressSnapshot,
  subscribeProgress,
} from "@/lib/progress";

export interface UseProgressResult {
  /** True once the client snapshot (localStorage) is in use. */
  mounted: boolean;
  map: ReturnType<typeof getProgressSnapshot>;
}

export function useProgress(): UseProgressResult {
  const map = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getProgressServerSnapshot,
  );
  return { mounted: map !== getProgressServerSnapshot(), map };
}

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void): () => void {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}
