"use client";

import Link from "next/link";
import { card, primaryButton, quietButton, textLink } from "@/components/ui/button";
import type { BoardLesson, BoardPath } from "@/lib/board-types";
import { isBuilt, isClosed, type ProjectSteps } from "@/lib/schedule";
import { updateProgress, useProgress } from "@/lib/use-progress";

/** `first` is the path that everybody follows until they choose another. */
export function PathActions({ path, first }: { path: BoardPath; first: boolean }) {
  const { progress } = useProgress();
  const lessons = path.steps.flatMap((step) => step.lessons);
  const next = lessons.find((lesson) => !progress.read.includes(lesson.id));
  const read = lessons.filter((lesson) => progress.read.includes(lesson.id)).length;
  // The long road counts its first round until that is finished.
  const end = path.steps.findIndex((step, index) => index > 0 && step.round);
  const round = end < 0 ? lessons : path.steps.slice(0, end).flatMap((step) => step.lessons);
  const inRound = round.length < lessons.length && round.some((lesson) => !progress.read.includes(lesson.id));
  const shown = inRound ? round : lessons;
  const shownRead = shown.filter((lesson) => progress.read.includes(lesson.id)).length;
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
        {shownRead} of {shown.length} lessons read{inRound && " in the first round"}.{chosen && " Your Today page, study plan and the Next button follow this path."}
      </p>
    </div>
  );
}

export function PathSteps({ path }: { path: BoardPath }) {
  const { progress } = useProgress();
  const here = path.steps.findIndex((step) => step.lessons.some((lesson) => !progress.read.includes(lesson.id)));
  return (
    <ol className="space-y-4">
      {path.steps.map((step, index) => (
        <li key={step.title}>
          {step.round && <div className="mt-10 mb-4"><h3 className="text-2xl">{step.round.title}</h3><p className="mt-1 max-w-[68ch] text-soft">{step.round.text}</p></div>}
          <div className={`${card} p-5 sm:p-6`}>
          <h4 className="text-xl font-bold tracking-tight">{index + 1}. {step.title}</h4>
          <p className="mt-1 max-w-[68ch] text-soft">{step.why}</p>
          {/* Only the stage you are in lies open. */}
          <details key={index === here ? "open" : "closed"} open={index === here} className="mt-3 border-t border-line pt-1">
            <summary className="flex min-h-11 w-fit items-center gap-2 font-bold before:text-soft before:content-['▸'] in-open:before:content-['▾']">{step.lessons.length} lessons<span className="font-normal text-soft">{step.lessons.filter((lesson) => progress.read.includes(lesson.id)).length} finished</span></summary>
          <ul className="grid gap-x-8 gap-y-1 pt-1 md:grid-cols-2">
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
          </details>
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

/** The project of a stage. Its button leads once the lessons are read. */
export function StageProject({ project, lessonIds }: { project: ProjectSteps & { href: string; title: string; summary: string; time: string }; lessonIds: string[] }) {
  const { progress } = useProgress();
  const built = isBuilt(progress, project);
  const turn = !isClosed(progress, project) && lessonIds.every((id) => progress.read.includes(id));
  return (
    <div className={`${card} max-w-[78ch] p-5 sm:p-6`}>
      <h3 className="text-xl">{project.title}</h3>
      <p className="mt-1 text-soft">{project.summary}</p>
      <p className="mt-2 mb-4 text-sm text-soft">{built ? "Built." : `About ${project.time}`}</p>
      <Link href={project.href} className={turn ? primaryButton : quietButton}>Open the project<span className="sr-only">: {project.title}</span></Link>
    </div>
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
      {next && <Link href={next.href} className={`${primaryButton} mt-3`}>{read > 0 ? "Continue" : "Start"}: {next.title}</Link>}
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
