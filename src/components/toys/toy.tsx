"use client";

import { LazyMotion, MotionConfig } from "motion/react";
import { useState, type ReactNode } from "react";
import features from "@/components/sections/motion-features";
import { quietButton } from "@/components/ui/button";


export interface Mission { id: string; text: string }

/** Remembers which missions are done. A mission stays done, whatever happens next. */
export function useMissions() {
  const [done, setDone] = useState<string[]>([]);
  const finish = (id: string, when = true) => { if (when) setDone((current) => (current.includes(id) ? current : [...current, id])); };
  return { done, finish, forget: () => setDone([]) };
}

/**
 * The frame around every small simulation: what to try, the picture, and what just happened.
 * The movement code comes with the simulation and not later, so that it is also there without a connection.
 */
export function Toy({ missions, done, say, onReset, children }: { missions: Mission[]; done: string[]; say: string; onReset: () => void; children: ReactNode }) {
  const all = missions.every((mission) => done.includes(mission.id));
  return (
    <LazyMotion features={features} strict>
      <MotionConfig reducedMotion="user">
        <div className="rounded-xl border border-line bg-page p-4 text-base sm:p-5">
          <p className="font-bold">{all ? "You did all three. The lesson explains why it works." : "Try to do these three things"}</p>
          <ul className="mt-2 space-y-1">
            {missions.map((mission) => {
              const ready = done.includes(mission.id);
              return (
                <li key={mission.id} className="flex items-start gap-3">
                  <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border text-sm leading-none font-bold ${ready ? "border-good text-good" : "border-field bg-sheet"}`}>
                    <span aria-hidden="true">{ready ? "✓" : ""}</span><span className="sr-only">{ready ? "Done:" : "To do:"}</span>
                  </span>
                  <span className={ready ? "text-soft" : ""}>{mission.text}</span>
                </li>
              );
            })}
          </ul>
          <div className="mt-5">{children}</div>
          {/* Stays in view on a phone, where the buttons and the end of the picture do not fit on one screen. */}
          <p role="status" className="sticky bottom-0 -mx-4 mt-5 min-h-19 border-t border-line bg-page px-4 pt-3 pb-2 sm:-mx-5 sm:px-5">{say}</p>
          <button type="button" onClick={onReset} className={`${quietButton} mt-2`}>Start again</button>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}

export const smallButton = "inline-flex min-h-11 items-center justify-center rounded-lg border border-field bg-sheet px-3 py-1.5 text-center text-[0.9375rem] leading-tight font-bold hover:border-ink disabled:opacity-60 aria-pressed:border-action aria-pressed:bg-tint aria-pressed:text-action";
export const box = "rounded-lg border border-line bg-sheet p-3";
export const spring = { type: "spring", stiffness: 300, damping: 26 } as const;
