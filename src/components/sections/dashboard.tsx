"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { card, primaryButton, quietButton, textLink } from "@/components/ui/button";
import { Segments } from "@/components/ui/segments";
import type { ScheduleData } from "@/lib/board";
import { streak } from "@/lib/progress";
import { lessonOrder, openProject, pathOf, skipped } from "@/lib/schedule";
import { updateProgress, useProgress } from "@/lib/use-progress";
import { RouteStrip } from "./route";
import { ReviewCard, TodayCard } from "./study-days";

/** The home page of a returning learner: one large "Continue", today's list, reviews and the road so far. */
export function Overview({ schedule, tracks }: { schedule: ScheduleData; tracks: Record<string, string> }) {
  const { progress, ready } = useProgress();
  const path = pathOf(schedule.paths, progress.path);
  const next = lessonOrder(schedule, progress.path).find((item) => !progress.read.includes(item.id));
  const trackId = next?.id.split("/")[0] ?? "";
  const course = schedule.lessons.filter((lesson) => lesson.id.startsWith(`${trackId}/`));
  const stage = path?.stages.find((item) => next && item.lessonIds.includes(next.id));
  // Inside a stage the bar shows the stage, further on it shows the course.
  const group = stage ? stage.lessonIds.map((id) => ({ id })) : course;
  const first = stage !== undefined && stage === schedule.paths[0]?.stages[0];
  const place = group.findIndex((lesson) => lesson.id === next?.id) + 1;
  const done = group.filter((lesson) => progress.read.includes(lesson.id)).length;
  const open = openProject(path?.stages ?? [], progress);
  const days = ready ? streak(progress.days, new Date()) : 0;
  const ratings = Object.values(progress.ratings);
  const solid = ratings.filter((rating) => rating === "solid").length;
  const shaky = ratings.filter((rating) => rating === "shaky").length;
  const figures = [
    progress.read.length > 0 && <Figure key="read" value={progress.read.length} label={progress.read.length === 1 ? "lesson finished" : "lessons finished"} />,
    days > 0 && <Figure key="days" value={days} label={days === 1 ? "day of study" : "days in a row"} />,
    solid > 0 && <Figure key="solid" value={solid} label={solid === 1 ? "question solid" : "questions solid"} />,
    shaky > 0 && <Figure key="shaky" value={shaky} label={shaky === 1 ? "question shaky" : "questions shaky"}><Link href="/interview?show=shaky" className={textLink}>Revisit</Link></Figure>,
  ].filter(Boolean);
  return (
    <>
      <h1 className="mb-6 text-3xl sm:text-[2.5rem]">Today</h1>
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="grid gap-6 lg:col-span-2">
        <section aria-labelledby="next" className={`${card} p-6 sm:p-8`}>
          {next ? (
            <>
              <p className="text-soft">{stage ? `${stage.title}, lesson ${place} of ${group.length}` : `${tracks[trackId]}, lesson ${place} of ${group.length}`}</p>
              <h2 id="next" className="mt-2 text-3xl sm:text-[2.5rem]">{next.title}</h2>
              <p className="mt-3 text-soft">{next.minutes} minutes{first ? ". No experience needed." : `, ${next.level} level.`}</p>
              {stage && <p className="mt-1 max-w-[60ch] text-soft">This stage: {stage.why}</p>}
              <div className="mt-6 max-w-md">
                <Segments lessons={group} read={progress.read} nextId={next.id} />
                <p className="mt-2 text-sm text-soft">{done} of {group.length} lessons finished</p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href={next.href} prefetch className={`${primaryButton} min-h-13 px-6 text-lg`}>{progress.read.length > 0 ? "Continue" : "Start this lesson"}</Link>
                {progress.read.length > 0 && done > 0 && <Link href="/plan" className={quietButton}>Change my plan</Link>}
              </div>
            </>
          ) : (
            <>
              <h2 id="next" className="text-3xl">You have finished every lesson{path && ` in ${path.title}`}</h2>
              <p className="mt-2 mb-5 text-soft">Go through the interview questions until they are all solid.</p>
              <Link href="/interview" className={`${primaryButton} w-fit`}>Practise interview questions</Link>
            </>
          )}
        </section>
        {open && (
          <section aria-labelledby="open-project" className={`${card} border-l-4 border-l-progress p-6 sm:p-8`}>
            <p className="text-soft">The lessons of &quot;{open.stage}&quot; are done</p>
            <h2 id="open-project" className="mt-1 text-2xl">Now build it: {open.title}</h2>
            <p className="mt-2 text-soft">About {open.time}. A project is where the lessons begin to stay.</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link href={open.href} className={quietButton}>Open the project</Link>
              <button type="button" onClick={() => updateProgress((current) => ({ ...current, steps: [...current.steps, skipped(open.slug)] }))} className="inline-flex min-h-11 items-center px-2 text-soft underline underline-offset-4 hover:text-ink">Skip it</button>
            </div>
          </section>
        )}
        {figures.length > 0 && <ul className="flex flex-wrap gap-x-10 gap-y-4 py-2">{figures}</ul>}
        </div>
        <div className="grid gap-6">
          <TodayCard data={schedule} />
          <ReviewCard />
        </div>
      </div>
      {path && <RouteStrip title={path.id === schedule.paths[0]?.id ? "Your first round" : path.title} stages={path.stages} />}
      {progress.read.length >= 5 && (
        <p className="mt-10 max-w-[70ch] text-soft">Your progress lives only in this browser. <Link href="/your-data" className={textLink}>Save a backup or copy it to another device</Link>.</p>
      )}
    </>
  );
}

function Figure({ value, label, children }: { value: number; label: string; children?: ReactNode }) {
  return <li className="flex items-baseline gap-2"><span className="font-heading text-4xl font-bold">{value}</span><span className="text-soft">{label}</span>{children}</li>;
}
