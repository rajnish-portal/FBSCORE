"use client";

import { useSyncExternalStore } from "react";

// Keep the first render identical to the server until browser data is available.
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function useHydrated() {
  return useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
}
