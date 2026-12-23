"use client";

import Link from "next/link";
import { card, textLink } from "@/components/ui/button";
import { useProgress } from "@/lib/use-progress";
import { findNext, type BoardPath, type BoardTrack } from "@/lib/board-types";
import { PathSteps } from "./path-steps";

export interface PlanPart { track: BoardTrack; questionIds: string[] }

/** The whole road: the steps of the chosen path, or the full course week by week. */
export function Plan({ weeks, paths }: { weeks: PlanPart[][]; paths: BoardPath[] }) {
  const { progress } = useProgress();
  const path = paths.find((item) => item.id === progress.path);
  return (
    <section aria-labelledby="road" className="mt-10">
      <h2 id="road" className="text-2xl">{path ? `The whole path: ${path.title}` : "The full course"}</h2>
      <p className="mt-1 mb-4 max-w-[68ch] text-soft">{path ? path.summary : `${weeks.length} parts, and time to revise at the end. Each part shows how much reading it has.`}</p>
      {path ? <PathSteps path={path} /> : <Course weeks={weeks} />}
    </section>
  );
}

function Course({ weeks }: { weeks: PlanPart[][] }) {
  const { progress } = useProgress();
  const mark = (done: boolean) => (
    <span className={`mt-1 grid size-5 shrink-0 place-items-center rounded-sm border border-field text-sm leading-none font-bold ${done ? "bg-(--track) text-white" : "bg-sheet"}`}>
      <span aria-hidden="true">{done ? "✓" : ""}</span><span className="sr-only">{done ? "Done:" : "To do:"}</span>
    </span>
  );
  const allQuestions = weeks.flat().flatMap((part) => part.questionIds);
  const solid = allQuestions.filter((id) => progress.ratings[id] === "solid").length;
  const current = weeks.findIndex((week) => findNext(week.map((part) => part.track), progress.read));
  return (
    <ol className="grid gap-4 lg:grid-cols-2">
      {weeks.map((parts, index) => (
        <li key={parts.map((part) => part.track.id).join()} className={`${card} p-5 sm:p-6 ${index === current ? "border-action" : ""}`}>
          <h3 className="text-xl">Part {index + 1}: {parts.map((part) => part.track.title).join(", then ")}</h3>
          {index === current && <p className="mt-1 font-bold text-action">You are here</p>}
          {parts.map(({ track, questionIds }) => {
            const rated = questionIds.filter((id) => progress.ratings[id]).length;
            return (
              <ul key={track.id} data-track={track.id} aria-label={track.title} className="mt-3 space-y-2 not-last:mb-6">
                {track.lessons.map((lesson) => (
                  <li key={lesson.id} className="flex gap-3">{mark(progress.read.includes(lesson.id))}<span><Link href={lesson.href} className={textLink}>{lesson.title}</Link>, {lesson.minutes} min</span></li>
                ))}
                <li className="flex gap-3">{mark(rated === questionIds.length)}<span><Link href={`/interview?track=${track.id}`} className={textLink}>Rate the {track.title} questions</Link>, {rated} of {questionIds.length} rated</span></li>
              </ul>
            );
          })}
        </li>
      ))}
      <li data-track="kafka" className={`${card} p-5 sm:p-6`}>
        <h3 className="text-xl">Part {weeks.length + 1}: Revise</h3>
        <ul className="mt-3"><li className="flex gap-3">{mark(solid === allQuestions.length)}<span><Link href="/interview" className={textLink}>Go back to anything that is not solid</Link>, {solid} of {allQuestions.length} solid</span></li></ul>
      </li>
    </ol>
  );
}
