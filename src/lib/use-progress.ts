"use client";

import { useSyncExternalStore } from "react";
import { emptyProgress, parseProgress, type Progress } from "./progress";

/** From the site's first name. Changing it would lose the progress of everybody who has studied here. */
const KEY = "offset-progress-v1";
const listeners = new Set<() => void>();
let cache: Progress | null = null;
let canSave = true;

function read(): Progress {
  if (!cache) {
    try {
      cache = parseProgress(window.localStorage.getItem(KEY));
    } catch {
      cache = emptyProgress;
      canSave = false;
    }
  }
  return cache;
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    cache = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function updateProgress(change: (current: Progress) => Progress) {
  cache = change(read());
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
    canSave = true;
  } catch {
    canSave = false; // Private browsing or full storage: keep working in memory.
  }
  listeners.forEach((listener) => listener());
}

const noop = () => () => {};

/** Saved progress, plus `ready`, which is false until the browser's data is loaded. */
export function useProgress() {
  const progress = useSyncExternalStore(subscribe, read, () => emptyProgress);
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const saving = useSyncExternalStore(subscribe, () => canSave, () => true);
  return { progress, ready, saving };
}
