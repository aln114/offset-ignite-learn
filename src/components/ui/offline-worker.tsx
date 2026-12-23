"use client";

import { useEffect } from "react";

/** Starts public/sw.js. Not in development, where saved copies would hide your changes. */
export function OfflineWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Some browsers forbid it in private windows. The site works the same, only not offline.
    });
  }, []);
  return null;
}
