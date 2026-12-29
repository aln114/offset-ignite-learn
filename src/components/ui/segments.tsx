"use client";

import { useState } from "react";
import { useProgress } from "@/lib/use-progress";

/**
 * One segment for each lesson: ember when read, yellow where you are. The text next to it says the same.
 * Only a lesson that is finished while the page is open fills up slowly. Earlier ones are simply there.
 */
export function Segments({ lessons, read, nextId }: { lessons: { id: string }[]; read: string[]; nextId?: string | undefined }) {
  const { ready } = useProgress();
  const [before, setBefore] = useState<string[] | null>(null);
  if (ready && before === null) setBefore(read);
  return (
    <span aria-hidden="true" className="flex h-2 gap-1">
      {lessons.map(({ id }) => {
        const done = read.includes(id);
        return (
          <span key={id} className={`flex-1 overflow-hidden rounded-full ${id === nextId && !done ? "bg-marker" : "bg-rail"}`}>
            {done && <span className={`block h-full rounded-full bg-progress ${before && !before.includes(id) ? "segment-fill" : ""}`} />}
          </span>
        );
      })}
    </span>
  );
}
