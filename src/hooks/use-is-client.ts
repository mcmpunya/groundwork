"use client";

// Client-only derived values without effects: mounted flag via an inert
// external store, so the first paint matches SSR exactly.

import { useSyncExternalStore } from "react";

function subscribeNoop(): () => void {
  return () => {
    /* never changes after mount */
  };
}

/**
 * True once the component is rendering on the client after hydration.
 * Use for client-only derived data; keep the pre-mount render neutral.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}
