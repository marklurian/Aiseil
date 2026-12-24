"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// Keep browser-only preferences out of the initial server markup.
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
