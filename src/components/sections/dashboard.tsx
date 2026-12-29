"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { card, linkCard, primaryButton, quietButton, stretchedLink, textLink } from "@/components/ui/button";
import { Segments } from "@/components/ui/segments";
import type { ScheduleData } from "@/lib/board";
import type { BoardGroup } from "@/lib/board-types";
import { streak } from "@/lib/progress";
import { lessonOrder, pathOf } from "@/lib/schedule";
import { useProgress } from "@/lib/use-progress";
import { ReviewCard, TodayCard } from "./study-days";

/** Your next lesson, today's plan, reviews and your totals. */
export function Overview({ groups, schedule, questions }: { groups: BoardGroup[]; schedule: ScheduleData; questions: number }) {
  const { progress, ready } = useProgress();
  const tracks = groups.flatMap((group) => group.tracks);
  const lessons = tracks.flatMap((track) => track.lessons).length;
  const path = pathOf(schedule.paths, progress.path);
  const lesson = lessonOrder(schedule, progress.path).find((item) => !progress.read.includes(item.id));
  const track = tracks.find((item) => lesson && item.lessons.some(({ id }) => id === lesson.id));
  const next = lesson && track ? { lesson, track } : null;
  const started = progress.read.length > 0;
  const days = ready ? streak(progress.days, new Date()) : 0;
  const ratings = Object.values(progress.ratings);
  const solid = ratings.filter((rating) => rating === "solid").length;
  const shaky = ratings.filter((rating) => rating === "shaky").length;
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <section aria-labelledby="next" data-track={next?.track.id} className={`${card} flex flex-col p-5 sm:p-6 lg:col-span-2`}>
        {next ? (
          <>
            <p className="text-soft">{started ? "Your next lesson" : "Start here"}</p>
            <h2 id="next" className="mt-1 text-2xl sm:text-3xl">{next.lesson.title}</h2>
            <p className="mt-2 mb-5 text-soft">{next.track.title}, {next.lesson.minutes} minute read, {next.lesson.level} level{path && `. From your path: ${path.title}`}</p>
            <div className="mt-auto max-w-md">
              <Segments lessons={next.track.lessons} read={progress.read} nextId={next.lesson.id} />
              <p className="mt-2 text-sm text-soft">{next.track.lessons.filter((lesson) => progress.read.includes(lesson.id)).length} of {next.track.lessons.length} lessons in {next.track.title}</p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href={next.lesson.href} prefetch className={primaryButton}>{started ? "Continue" : "Start the first lesson"}</Link>
              {started || progress.path
                ? <Link href="/interview" className={quietButton}>Practise interview questions</Link>
                : <Link href="/paths" className={quietButton}>Help me choose a path</Link>}
            </div>
          </>
        ) : (
          <>
            <h2 id="next" className="text-2xl sm:text-3xl">You have read every lesson{path && ` in ${path.title}`}</h2>
            <p className="mt-2 mb-5 text-soft">Go through the interview questions until they are all solid.</p>
            <Link href="/interview" className={`${primaryButton} mt-auto w-fit`}>Practise interview questions</Link>
          </>
        )}
      </section>
      <TodayCard data={schedule} />
      <ul className="grid gap-4 sm:grid-cols-3 lg:col-span-2 lg:self-start">
        <Stat value={progress.read.length} label={`of ${lessons} lessons read`} />
        <Stat value={solid} label={`of ${questions} questions solid`}>
          {shaky > 0 && <Link href="/interview?show=shaky" className={textLink}>{shaky} shaky to revisit</Link>}
        </Stat>
        <Stat value={days} label="day streak">{days === 0 && <span className="text-soft">Read or rate something today</span>}</Stat>
      </ul>
      <ReviewCard />
    </div>
  );
}

function Stat({ value, label, children }: { value: number; label: string; children?: ReactNode }) {
  return (
    <li className={`${card} px-5 py-4 sm:min-h-32`}>
      <p><span className="block text-3xl leading-tight font-bold tabular-nums">{value}</span> {label}</p>
      {children && <p className="mt-1 text-sm">{children}</p>}
    </li>
  );
}

export function TrackCards({ groups, schedule }: { groups: BoardGroup[]; schedule: ScheduleData }) {
  const { progress } = useProgress();
  const next = lessonOrder(schedule, progress.path).find((lesson) => !progress.read.includes(lesson.id));
  return groups.map((group) => (
    <section key={group.id} aria-labelledby={group.id} className="mt-10">
      <h2 id={group.id} className="mb-4 text-2xl">{group.title}</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {group.tracks.map((track) => {
          const done = track.lessons.filter((lesson) => progress.read.includes(lesson.id)).length;
          return (
            <li key={track.id} data-track={track.id} className={`${linkCard} flex flex-col p-5`}>
              <h3 className="text-lg"><Link href={`/learn/${track.id}`} className={stretchedLink}>{track.title}</Link></h3>
              <p className="mt-1 mb-5 text-[0.9375rem] leading-normal text-soft">{track.description}</p>
              <div className="mt-auto">
                <Segments lessons={track.lessons} read={progress.read} nextId={next?.id} />
                <p className="mt-2 flex justify-between gap-2 text-sm text-soft">
                  <span>{done} of {track.lessons.length} read</span>
                  {track.lessons.some((lesson) => lesson.id === next?.id) && <span className="font-bold text-ink">You are here</span>}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  ));
}
