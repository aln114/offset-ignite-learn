"use client";

import type { BoardPath } from "@/lib/board-types";
import { pathOf } from "@/lib/schedule";
import { useProgress } from "@/lib/use-progress";
import { PathSteps } from "./path-steps";

/** The whole road: the steps of the chosen path. */
export function Plan({ paths }: { paths: BoardPath[] }) {
  const { progress } = useProgress();
  const path = pathOf(paths, progress.path);
  if (!path) return null;
  return (
    <section aria-labelledby="road" className="mt-10">
      <h2 id="road" className="text-2xl">The whole path: {path.title}</h2>
      <p className="mt-1 mb-4 max-w-[68ch] text-soft">{path.summary}</p>
      <PathSteps path={path} />
    </section>
  );
}
