"use client";

import Link from "next/link";
import { card, primaryButton, quietButton, textLink } from "@/components/ui/button";
import type { BoardPath } from "@/lib/board-types";
import { updateProgress, useProgress } from "@/lib/use-progress";

export function PathActions({ path }: { path: BoardPath }) {
  const { progress } = useProgress();
  const lessons = path.steps.flatMap((step) => step.lessons);
  const next = lessons.find((lesson) => !progress.read.includes(lesson.id));
  const read = lessons.filter((lesson) => progress.read.includes(lesson.id)).length;
  const chosen = progress.path === path.id;
  return (
    <div className="mb-8">
      <div className="flex flex-wrap gap-3">
        {next
          ? <Link href={next.href} className={primaryButton}>{read > 0 ? "Continue" : "Start"}: {next.title}</Link>
          : <Link href="/interview/mock" className={primaryButton}>Test yourself in a mock interview</Link>}
        <button type="button" aria-pressed={chosen} onClick={() => updateProgress((current) => ({ ...current, path: chosen ? "" : path.id }))} className={quietButton}>
          {chosen ? "Stop using this path" : "Use this path for my study plan"}
        </button>
      </div>
      <p role="status" className="mt-3 text-soft">
        {read} of {lessons.length} lessons read.{chosen && " Your dashboard and study plan now follow this path."}
      </p>
    </div>
  );
}

export function PathSteps({ path }: { path: BoardPath }) {
  const { progress } = useProgress();
  return (
    <ol className="space-y-4">
      {path.steps.map((step, index) => (
        <li key={step.title} className={`${card} p-5 sm:p-6`}>
          <h3 className="text-xl">{index + 1}. {step.title}</h3>
          <p className="mt-1 max-w-[68ch] text-soft">{step.why}</p>
          <ul className="mt-4 grid gap-x-8 gap-y-1 border-t border-line pt-3 md:grid-cols-2">
            {step.lessons.map((lesson) => {
              const read = progress.read.includes(lesson.id);
              return (
                <li key={lesson.id} className="flex min-h-11 items-start gap-3 py-2 leading-snug">
                  <Tick done={read} />
                  <span><Link href={lesson.href} className={textLink}>{lesson.title}</Link><span className="text-sm text-soft">, {lesson.minutes} min, {lesson.level}</span></span>
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ol>
  );
}

export function Tick({ done }: { done: boolean }) {
  return (
    <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-sm border text-sm leading-none font-bold ${done ? "border-good text-good" : "border-field bg-sheet"}`}>
      <span aria-hidden="true">{done ? "✓" : ""}</span><span className="sr-only">{done ? "Done:" : "To do:"}</span>
    </span>
  );
}
