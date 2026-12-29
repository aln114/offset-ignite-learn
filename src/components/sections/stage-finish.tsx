"use client";

import { useEffect, useState } from "react";
import { useProgress } from "@/lib/use-progress";

/** The end of a stage: the road fills up to the next stop once, with one sentence about what the learner can do now. */
export function StageFinish({ id, lessonIds, number, total, can, next }: { id: string; lessonIds: string[]; number: number; total: number; can: string; next: string | null }) {
  const { progress, ready } = useProgress();
  const done = ready && lessonIds.every((lesson) => progress.read.includes(lesson));
  if (!done) return null;
  return <Finish key={id} {...{ id, number, total, can, next }} />;
}

function Finish({ id, number, total, can, next }: { id: string; number: number; total: number; can: string; next: string | null }) {
  const [fresh] = useState(() => sessionStorage.getItem(`stage-${id}`) === null);
  useEffect(() => sessionStorage.setItem(`stage-${id}`, "seen"), [id]);
  return (
    <section aria-label="Stage finished" className="mb-8 max-w-[78ch] rounded-2xl bg-[#0f1b33] p-6 text-white sm:p-8 dark:border dark:border-field">
      <p role="status">
        <strong className="block font-heading text-3xl leading-tight tracking-tight">You finished the lessons of stage {number}.</strong>
        <span className="mt-2 block text-lg text-[#c6d0e4]">{can}</span>
      </p>
      <ol aria-hidden="true" className="mt-6 flex items-center">
        {Array.from({ length: total }, (_, index) => {
          const passed = index < number;
          const here = index === number;
          return (
            <li key={index} className={`flex items-center ${index > 0 ? "flex-1" : ""}`}>
              {index > 0 && <span className="h-1 flex-1 bg-white/20"><span className={`block h-full ${index <= number ? "bg-[#ff8a4c]" : ""} ${here && fresh ? "road-fill" : ""}`} /></span>}
              <span className={`size-4 shrink-0 rounded-full border-2 sm:size-5 ${passed ? "border-[#ff8a4c] bg-[#ff8a4c]" : here ? `border-[#ffc21a] bg-[#ffc21a] ${fresh ? "road-stop" : ""}` : "border-[#8c9bb8]"}`} />
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-[#c6d0e4]">{next ? <>Next stop: <strong className="text-white">{next}</strong>. Build the project below first, so that it stays.</> : "That was the last stage of this round."}</p>
    </section>
  );
}
