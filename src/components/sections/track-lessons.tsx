"use client";

import Link from "next/link";
import { linkCard, stretchedLink } from "@/components/ui/button";
import type { BoardLesson } from "@/lib/board-types";
import { useProgress } from "@/lib/use-progress";

export function TrackLessonCards({ lessons }: { lessons: (BoardLesson & { summary: string })[] }) {
  const { progress } = useProgress();
  const next = lessons.find((lesson) => !progress.read.includes(lesson.id));
  return (
    <ol start={0} className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {lessons.map((lesson, offset) => {
        const read = progress.read.includes(lesson.id);
        return (
          <li key={lesson.id} className={`${linkCard} flex gap-4 p-5`}>
            <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-full font-bold tabular-nums ${read ? "bg-(--track) text-white" : lesson.id === next?.id ? "bg-marker text-[#17212f]" : "border border-field"}`}>{offset}</span>
            <div className="flex flex-col">
              <h2 className="text-lg"><Link href={lesson.href} className={stretchedLink}>{lesson.title}</Link></h2>
              <p className="mt-1 mb-3 text-soft">{lesson.summary}</p>
              <p className="mt-auto text-sm text-soft">{lesson.minutes} min, {lesson.level}{read && ", read"}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
