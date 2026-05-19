"use client";

import { useSyncExternalStore } from "react";

type Listener = () => void;

let muted = true;
const listeners = new Set<Listener>();

export function getMuted(): boolean {
  return muted;
}

export function setMuted(next: boolean): void {
  muted = next;
  listeners.forEach((l) => l());
}

export function toggleMuted(): void {
  setMuted(!muted);
}

function subscribe(l: Listener): () => void {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function useMuted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => muted,
    () => muted,
  );
}
