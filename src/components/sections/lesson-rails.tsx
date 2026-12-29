"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { card, textLink } from "@/components/ui/button";
import { Segments } from "@/components/ui/segments";
import type { StageGroup } from "@/lib/board";
import type { BoardLesson, BoardTrack } from "@/lib/board-types";
import { useGroup } from "@/lib/use-group";
import { useProgress } from "@/lib/use-progress";

const doneIn = (track: { lessons: BoardLesson[] }, read: string[]) => track.lessons.filter((lesson) => read.includes(lesson.id)).length;

/** The lessons of one stage or course, numbered from 1. */
export function LessonList({ lessons, currentId, onPick }: { lessons: BoardLesson[]; currentId?: string; onPick?: () => void }) {
  const { progress } = useProgress();
  return (
    <ol className="space-y-0.5">
      {lessons.map((lesson, index) => {
        const read = progress.read.includes(lesson.id);
        return (
          <li key={lesson.id}>
            <Link
              href={lesson.href} onClick={onPick} aria-current={lesson.id === currentId ? "page" : undefined}
              className="group flex min-h-11 items-center gap-3 rounded-lg px-2 py-1.5 leading-snug hover:bg-page aria-[current=page]:bg-tint aria-[current=page]:font-bold"
            >
              <span className={`grid size-6 shrink-0 place-items-center rounded-full text-sm font-bold tabular-nums ${read ? "bg-progress text-on-action" : "border border-field group-aria-[current=page]:border-transparent group-aria-[current=page]:bg-marker group-aria-[current=page]:text-[#0f1b33]"}`}>
                {read ? (
                  <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M2 6.5l2.7 2.7L10 3.4" /></svg>
                ) : index + 1}
              </span>
              <span>{lesson.title}{read && <span className="sr-only"> (read)</span>}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

interface Around { track: BoardTrack; stages: Record<string, StageGroup>; firstPath: string; currentId: string }
interface Topic { id: string; title: string; tracks: { id: string; title: string }[] }

/** Left column. On small screens it folds behind a button. */
export function CourseNav({ track, stages, firstPath, currentId, topics }: Around & { topics: Topic[] }) {
  const group = useGroup(track, stages, firstPath);
  const [open, setOpen] = useState(false);
  const position = group.lessons.findIndex((lesson) => lesson.id === currentId) + 1;
  return (
    <nav aria-label={`${group.title} lessons`} className="mb-6 lg:mb-0">
      <button type="button" aria-expanded={open} aria-controls="course" onClick={() => setOpen(!open)} className={`${card} flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2.5 text-left leading-snug font-bold lg:hidden`}>
        <span>{group.title}, lesson {position} of {group.lessons.length}</span>
        <span className="shrink-0 text-action">{open ? "Hide list" : "Show list"}</span>
      </button>
      <div id="course" className={`${open ? "mt-2 block" : "hidden"} ${card} p-3 lg:sticky lg:top-22 lg:block lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto`}>
        <p className="px-2 pt-1 pb-2">
          {group.stage && <span className="block text-sm text-soft">Stage {group.stage.number} of {group.stage.total}</span>}
          <Link href={group.href} className="text-lg font-bold underline-offset-4 hover:underline">{group.title}</Link>
        </p>
        <LessonList lessons={group.lessons} currentId={currentId} onPick={() => setOpen(false)} />
        {group.stage && <p className="mt-4 border-t border-line px-2 pt-4 text-sm text-soft">This lesson is from the course <Link href={`/learn/${track.id}`} className="underline underline-offset-4 hover:text-ink">{track.title}</Link>.</p>}
        <p className="mt-4 border-t border-line px-2 pt-4 pb-1 text-sm text-soft">All subjects</p>
        {topics.map((topic) => (
          <details key={topic.id} open={!group.stage && topic.tracks.some((item) => item.id === track.id)}>
            <summary className="min-h-11 cursor-pointer rounded-lg px-2 py-2 font-bold hover:bg-page lg:min-h-9 lg:py-1.5">{topic.title}</summary>
            <ul className="pl-3">
              {topic.tracks.map((item) => (
                <li key={item.id}><Link href={`/learn/${item.id}`} aria-current={item.id === track.id ? "true" : undefined} className="flex min-h-11 items-center rounded-lg px-2 hover:bg-page aria-[current=true]:font-bold lg:min-h-9">{item.title}</Link></li>
              ))}
            </ul>
          </details>
        ))}
        <p className="px-2 pt-2 pb-1"><Link href="/learn" className={`${textLink} inline-flex min-h-11 items-center lg:min-h-9`}>All courses</Link></p>
      </div>
    </nav>
  );
}

/** Right column on wide screens: page contents and progress. */
export function LessonAside({ track, stages, firstPath, currentId, headings }: Around & { headings: { id: string; title: string }[] }) {
  const { progress } = useProgress();
  const group = useGroup(track, stages, firstPath);
  const [active, setActive] = useState("");

  useEffect(() => {
    const mark = () => {
      const passed = headings.filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 160);
      setActive(passed.at(-1)?.id ?? "");
    };
    mark();
    window.addEventListener("scroll", mark, { passive: true });
    return () => window.removeEventListener("scroll", mark);
  }, [headings]);

  return (
    <aside aria-label="On this page" className="hidden xl:block">
      <div className="sticky top-22 max-h-[calc(100dvh-7rem)] space-y-4 overflow-y-auto">
        <nav aria-label="On this page" className={`${card} p-4`}>
          <p className="mb-1 font-bold">On this page</p>
          <ul>
            {headings.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={active === id ? "location" : undefined} className="flex min-h-9 items-center border-l-2 border-line py-1 pl-3 text-[0.9375rem] leading-snug text-soft hover:text-ink aria-[current=location]:border-action aria-[current=location]:font-bold aria-[current=location]:text-ink">{title}</a>
              </li>
            ))}
          </ul>
        </nav>
        <section aria-labelledby="aside-progress" className={`${card} p-4`}>
          <p id="aside-progress" className="mb-3 font-bold">{group.title}</p>
          <Segments lessons={group.lessons} read={progress.read} nextId={currentId} />
          <p className="mt-2 text-sm text-soft">{doneIn(group, progress.read)} of {group.lessons.length} lessons finished</p>
          <p className="mt-3"><Link href={`/interview?track=${track.id}`} className={textLink}>Practise the questions</Link></p>
        </section>
      </div>
    </aside>
  );
}

export function TrackProgress({ track }: { track: BoardTrack }) {
  const { progress } = useProgress();
  const next = track.lessons.find((lesson) => !progress.read.includes(lesson.id));
  return (
    <div className="max-w-md">
      <Segments lessons={track.lessons} read={progress.read} nextId={next?.id} />
      <p className="mt-2 text-sm text-soft">{doneIn(track, progress.read)} of {track.lessons.length} read</p>
    </div>
  );
}
