"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { card, textLink } from "@/components/ui/button";
import { Segments } from "@/components/ui/segments";
import type { BoardTrack } from "@/lib/board-types";
import { useProgress } from "@/lib/use-progress";

const doneIn = (track: BoardTrack, read: string[]) => track.lessons.filter((lesson) => read.includes(lesson.id)).length;

/** The lessons of one track, numbered from 0 like records in a log. */
export function LessonList({ track, currentId, onPick }: { track: BoardTrack; currentId?: string; onPick?: () => void }) {
  const { progress } = useProgress();
  return (
    <ol start={0} className="space-y-0.5">
      {track.lessons.map((lesson, offset) => {
        const read = progress.read.includes(lesson.id);
        return (
          <li key={lesson.id}>
            <Link
              href={lesson.href} onClick={onPick} aria-current={lesson.id === currentId ? "page" : undefined}
              className="group flex min-h-11 items-center gap-3 rounded-lg px-2 py-1.5 leading-snug hover:bg-page aria-[current=page]:bg-tint aria-[current=page]:font-bold"
            >
              <span className={`grid size-6 shrink-0 place-items-center rounded-full text-sm font-bold tabular-nums ${read ? "bg-(--track) text-white" : "border border-field group-aria-[current=page]:border-transparent group-aria-[current=page]:bg-marker group-aria-[current=page]:text-[#17212f]"}`}>
                {read ? (
                  <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M2 6.5l2.7 2.7L10 3.4" /></svg>
                ) : offset}
              </span>
              <span>{lesson.title}{read && <span className="sr-only"> (read)</span>}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

/** Left column. On small screens it folds behind a button, and with `tight` also on laptops, where a panel needs the room. */
export function CourseNav({ track, currentId, siblings, tight = false }: { track: BoardTrack; currentId: string; tight?: boolean; siblings: { groupTitle: string; tracks: { id: string; title: string }[] } }) {
  const [open, setOpen] = useState(false);
  const position = track.lessons.findIndex((lesson) => lesson.id === currentId) + 1;
  return (
    <nav aria-label={`${track.title} lessons`} className={tight ? "mb-4 lg:col-span-2 min-[87.5rem]:col-span-1 min-[87.5rem]:row-span-2 min-[87.5rem]:mb-0" : "mb-6 lg:mb-0"}>
      <button type="button" aria-expanded={open} aria-controls="course" onClick={() => setOpen(!open)} className={`${card} flex min-h-12 w-full items-center justify-between gap-3 px-4 text-left font-bold ${tight ? "min-[87.5rem]:hidden" : "lg:hidden"}`}>
        <span>{track.title}, lesson {position} of {track.lessons.length}</span>
        <span className="text-action">{open ? "Hide list" : "Show list"}</span>
      </button>
      <div id="course" className={`${open ? "mt-2 block" : "hidden"} ${card} p-3 ${tight ? "min-[87.5rem]:sticky min-[87.5rem]:top-22 min-[87.5rem]:block min-[87.5rem]:max-h-[calc(100dvh-7rem)] min-[87.5rem]:overflow-y-auto" : "lg:sticky lg:top-22 lg:block lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto"}`}>
        <p className="px-2 pt-1 pb-2 text-lg font-bold"><Link href={`/learn/${track.id}`} className="underline-offset-4 hover:underline">{track.title}</Link></p>
        <LessonList track={track} currentId={currentId} onPick={() => setOpen(false)} />
        <p className="mt-4 border-t border-line px-2 pt-4 pb-1 text-sm text-soft">More in {siblings.groupTitle}</p>
        <ul>
          {siblings.tracks.map((item) => (
            <li key={item.id}><Link href={`/learn/${item.id}`} className="flex min-h-11 items-center rounded-lg px-2 hover:bg-page lg:min-h-9">{item.title}</Link></li>
          ))}
        </ul>
        <p className="px-2 pt-2 pb-1"><Link href="/learn" className={`${textLink} inline-flex min-h-11 items-center lg:min-h-9`}>All tracks</Link></p>
      </div>
    </nav>
  );
}

/** Right column on wide screens: page contents and progress. */
export function LessonAside({ track, currentId, headings, className = "hidden xl:block" }: { className?: string; track: BoardTrack; currentId: string; headings: { id: string; title: string }[] }) {
  const { progress } = useProgress();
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
    <aside aria-label="On this page" className={className}>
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
          <p id="aside-progress" className="mb-3 font-bold">{track.title} progress</p>
          <Segments lessons={track.lessons} read={progress.read} nextId={currentId} />
          <p className="mt-2 text-sm text-soft">{doneIn(track, progress.read)} of {track.lessons.length} lessons read</p>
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
