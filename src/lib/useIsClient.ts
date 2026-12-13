"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Returns false during SSR/prerender and true once mounted in the browser,
 * following React 19's useSyncExternalStore pattern without setState-in-effect.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

let cachedClientNow: number | null = null;

function getClientNowSnapshot(): number {
  if (cachedClientNow === null) {
    cachedClientNow = Date.now();
  }
  return cachedClientNow;
}

/**
 * Returns null during SSR/prerender and a stable client timestamp once hydrated,
 * keeping Next.js 16 cacheComponents prerendering and React 19 purity happy.
 */
export function useClientNow(): number | null {
  return useSyncExternalStore(
    emptySubscribe,
    getClientNowSnapshot,
    () => null
  );
}
