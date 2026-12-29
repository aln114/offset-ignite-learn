"use client";

import { useEffect } from "react";
import { hasStarted } from "@/lib/progress";
import { useProgress } from "@/lib/use-progress";

/** Keeps the mark that chooses between the two home pages up to date. The layout sets it before the first paint. */
export function LearnerFlag() {
  const { progress, ready } = useProgress();
  const back = hasStarted(progress);
  useEffect(() => {
    if (ready) document.documentElement.dataset.learner = back ? "back" : "new";
  }, [ready, back]);
  return null;
}
