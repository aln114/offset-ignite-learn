"use client";

import Link from "next/link";
import { card, primaryButton, quietButton, textLink } from "@/components/ui/button";
import type { BoardLesson, BoardPath } from "@/lib/board-types";
import { updateProgress, useProgress } from "@/lib/use-progress";

/** `first` is the path that everybody follows until they choose another. */
export function PathActions({ path, first }: { path: BoardPath; first: boolean }) {
  const { progress } = useProgress();
  const lessons = path.steps.flatMap((step) => step.lessons);
  const next = lessons.find((lesson) => !progress.read.includes(lesson.id));
  const read = lessons.filter((lesson) => progress.read.includes(lesson.id)).length;
  const chosen = progress.path === path.id || (first && progress.path === "");
  return (
    <div className="mb-8">
      <div className="flex flex-wrap gap-3">
        {next
          ? <Link href={next.href} className={primaryButton}>{read > 0 ? "Continue" : "Start"}: {next.title}</Link>
          : <Link href="/interview/mock" className={primaryButton}>Test yourself in a mock interview</Link>}
        {!(first && chosen) && (
          <button type="button" aria-pressed={chosen} onClick={() => updateProgress((current) => ({ ...current, path: chosen ? "" : path.id }))} className={quietButton}>
            {chosen ? "Stop using this path" : "Use this path for my study plan"}
          </button>
        )}
      </div>
      <p role="status" className="mt-3 text-soft">
        {read} of {lessons.length} lessons read.{chosen && " Your dashboard, study plan and the Next button follow this path."}
      </p>
    </div>
  );
}

export function PathSteps({ path }: { path: BoardPath }) {
  const { progress } = useProgress();
  return (
    <ol className="space-y-4">
      {path.steps.map((step, index) => (
        <li key={step.title}>
          {step.round && <div className="mt-10 mb-4"><h3 className="text-2xl">{step.round.title}</h3><p className="mt-1 max-w-[68ch] text-soft">{step.round.text}</p></div>}
          <div className={`${card} p-5 sm:p-6`}>
          <h4 className="text-xl font-bold tracking-tight">{index + 1}. {step.title}</h4>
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
          {step.id && (
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4">
              <Link href={`/paths/${path.id}/${step.id}`} className={quietButton}>Project and test</Link>
              {progress.tests[step.id] !== undefined && <span className="text-soft">Best test result: {progress.tests[step.id]} percent</span>}
            </p>
          )}
          </div>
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

/** The lessons of one stage. The full list is folded away. */
export function StageLessons({ lessons }: { lessons: BoardLesson[] }) {
  const { progress } = useProgress();
  const read = lessons.filter((lesson) => progress.read.includes(lesson.id)).length;
  const next = lessons.find((lesson) => !progress.read.includes(lesson.id));
  return (
    <section aria-label="Lessons of this stage" className={`${card} max-w-[78ch] p-5 sm:p-6`}>
      <p role="status">{read} of {lessons.length} lessons read.</p>
      {next && <Link href={next.href} className={`${quietButton} mt-3`}>{read > 0 ? "Continue" : "Start"}: {next.title}</Link>}
      <details className="mt-3">
        <summary className="min-h-11 cursor-pointer py-2 font-bold">Show all lessons</summary>
        <ul>
          {lessons.map((lesson) => (
            <li key={lesson.id} className="flex items-start gap-3 py-2 leading-snug"><Tick done={progress.read.includes(lesson.id)} /><Link href={lesson.href} className={textLink}>{lesson.title}</Link></li>
          ))}
        </ul>
      </details>
    </section>
  );
}
