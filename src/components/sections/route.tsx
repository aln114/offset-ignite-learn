"use client";

import Link from "next/link";
import { stretchedLink, textLink } from "@/components/ui/button";
import type { BoardLesson } from "@/lib/board-types";
import { useProgress } from "@/lib/use-progress";
import { Tick } from "./path-steps";

export interface RouteStage { title: string; why: string; href: string; build: string; lessons: BoardLesson[] }
type State = "done" | "here" | "ahead";

function useStages<T extends { lessonIds: string[] }>(stages: T[]) {
  const { progress } = useProgress();
  const list = stages.map((stage) => ({ ...stage, read: stage.lessonIds.filter((id) => progress.read.includes(id)).length }));
  const here = list.findIndex((stage) => stage.read < stage.lessonIds.length);
  return list.map((stage, index) => ({ ...stage, state: (stage.read === stage.lessonIds.length ? "done" : index === here ? "here" : "ahead") as State }));
}

function Stop({ state, number }: { state: State; number: number }) {
  const look = { done: "border-progress bg-progress text-on-action", here: "border-marker bg-marker text-[#0f1b33]", ahead: "border-field bg-sheet" }[state];
  return (
    <span className={`relative z-10 grid size-10 shrink-0 place-items-center rounded-full border-2 font-heading text-lg font-bold ${look}`}>
      {state === "done" ? <svg viewBox="0 0 12 12" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M2 6.500l2.700 2.700L10 3.400" /></svg> : <span aria-hidden="true">{number}</span>}
      {state !== "ahead" && <span className="sr-only">{state === "done" ? "Finished: " : "You are here: "}</span>}
    </span>
  );
}

/** The first round as a road from top to bottom. The first stage lies open. */
export function RouteList({ stages }: { stages: RouteStage[] }) {
  const list = useStages(stages.map((stage) => ({ ...stage, lessonIds: stage.lessons.map((lesson) => lesson.id) })));
  const { progress } = useProgress();
  return (
    <ol>
      {list.map((stage, index) => (
        <li key={stage.title} className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 pb-8 sm:gap-x-6">
          <span aria-hidden="true" className={`absolute top-5 bottom-[-1.25rem] left-[1.125rem] w-1 ${stage.state === "done" ? "bg-progress" : "bg-line"}`} />
          <Stop state={stage.state} number={index + 1} />
          <div className="min-w-0 pt-1 md:grid md:grid-cols-[minmax(0,1fr)_17rem] md:gap-8">
            <div>
              <h3 className="text-lg"><Link href={stage.href} className="underline-offset-4 hover:underline">{stage.title}</Link></h3>
              <p className="text-soft">{stage.why}</p>
              {index === 0 && (
                <ul className="mt-3 grid gap-x-8 sm:grid-cols-2">
                  {stage.lessons.map((lesson) => (
                    <li key={lesson.id} className="flex items-start gap-3 py-2 leading-snug"><Tick done={progress.read.includes(lesson.id)} /><span><Link href={lesson.href} className={textLink}>{lesson.title}</Link><span className="text-sm text-soft">, {lesson.minutes} min</span></span></li>
                  ))}
                </ul>
              )}
            </div>
            <p className="mt-1 text-[0.9375rem] text-soft md:mt-0 md:text-right"><span className="text-ink">Project: {stage.build}</span><br />{stage.lessons.length} lessons, {stage.lessons.reduce((total, lesson) => total + lesson.minutes, 0)} minutes</p>
          </div>
        </li>
      ))}
      <li className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 sm:gap-x-6">
        <span aria-hidden="true" className="relative z-10 grid size-10 place-items-center rounded-full bg-ink text-page"><svg viewBox="0 0 24 24" className="size-5" fill="currentColor"><path d="M6 3h2v1h11l-3 4 3 4H8v9H6z" /></svg></span>
        <p className="self-center text-lg font-bold">Your service is online, and you can explain how large systems grow from it.</p>
      </li>
    </ol>
  );
}

/** The same road for returning learners: it climbs from left to right. A phone shows only the stage you are in. */
export function RouteStrip({ stages, title }: { stages: { title: string; href: string; lessonIds: string[] }[]; title: string }) {
  const list = useStages(stages);
  const finished = list.filter((stage) => stage.state === "done").length;
  const here = list.find((stage) => stage.state === "here");
  const lift = (index: number) => (list.length - 1 - index) * 0.5;
  return (
    <section aria-labelledby="route" className="mt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="route" className="text-[1.625rem]">{title}</h2>
        <p className="text-soft">{here ? `Stage ${list.indexOf(here) + 1} of ${list.length}: ${here.title}` : `All ${list.length} stages finished`}</p>
      </div>
      <ol className="mt-4 grid grid-cols-5 gap-y-4 sm:grid-cols-10 lg:hidden">
        {list.map((stage, index) => <li key={stage.title} className="relative grid justify-items-center"><Link href={stage.href} aria-label={stage.title} className={`${stretchedLink} rounded-full`}><Stop state={stage.state} number={index + 1} /></Link></li>)}
      </ol>
      <ol className="mt-2 hidden lg:grid" style={{ gridTemplateColumns: `repeat(${list.length}, minmax(0, 1fr))` }}>
        {list.map((stage, index) => (
          <li key={stage.title} className="group relative text-center" style={{ paddingTop: `${lift(index)}rem` }}>
            {index < list.length - 1 && (
              <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute left-1/2 w-full" style={{ top: `calc(${lift(index + 1)}rem + 1.25rem)`, height: "0.5rem" }}>
                <path d="M0 100L100 0" fill="none" strokeWidth="4" vectorEffect="non-scaling-stroke" className={stage.state === "done" ? "stroke-progress" : "stroke-line"} overflow="visible" />
              </svg>
            )}
            <Link href={stage.href} className="relative flex flex-col items-center gap-2 rounded-xl px-1 pb-2 underline-offset-4 hover:underline">
              <Stop state={stage.state} number={index + 1} />
              <span className={`text-[0.9375rem] leading-snug ${stage.state === "here" ? "font-bold" : ""}`}>{stage.title}</span>
              {stage.state === "here" && <span className="text-sm text-soft">{stage.read} of {stage.lessonIds.length} lessons</span>}
            </Link>
          </li>
        ))}
      </ol>
      {finished > 0 && here && <p className="sr-only">{finished} stages finished</p>}
    </section>
  );
}
