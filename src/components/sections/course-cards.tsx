"use client";

import Link from "next/link";
import { card } from "@/components/ui/button";
import { useProgress } from "@/lib/use-progress";

export interface CourseCard { title: string; text: string; levels: { level: string; id: string; title: string; lessonIds: string[] }[] }

/** One card for each subject. Its levels lead to the courses. */
export function CourseCards({ courses }: { courses: CourseCard[] }) {
  const { progress } = useProgress();
  return (
    <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {courses.map((course) => (
        <li key={course.title} data-track={course.levels[0]?.id} className={`${card} flex flex-col overflow-hidden`}>
          <div className="flex-1 p-6 pb-4">
            <h3 className="flex items-center gap-2.5 text-lg"><span aria-hidden="true" className="size-3 shrink-0 rounded-[0.1875rem] bg-(--track) dark:brightness-175" />{course.title}</h3>
            <p className="mt-1 text-soft">{course.text}</p>
          </div>
          <ul className="border-t border-line p-2">
            {course.levels.map((item) => {
              const read = item.lessonIds.filter((id) => progress.read.includes(id)).length;
              const total = item.lessonIds.length;
              return (
                <li key={item.id}>
                  <Link href={`/learn/${item.id}`} className={`grid min-h-11 ${course.levels.length > 1 ? "grid-cols-[4rem_minmax(0,1fr)_auto]" : "grid-cols-[minmax(0,1fr)_auto]"} items-center gap-x-2 rounded-[0.625rem] px-4 py-2 leading-snug transition-colors duration-120 ease-out hover:bg-page`}>
                    {course.levels.length > 1 && <span className="text-sm text-soft">{item.level}</span>}
                    <span className="font-bold">{course.levels.length > 1 ? item.title : <>Open the course<span className="sr-only">: {item.title}</span></>}</span>
                    <span className="text-sm text-soft">{read > 0 ? `${read} of ${total}` : `${total} lessons`}</span>
                    {read > 0 && <span aria-hidden="true" className="col-span-full mt-1.5 h-1 rounded-full bg-rail"><span className="block h-full rounded-full bg-progress" style={{ width: `${(read / total) * 100}%` }} /></span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ul>
  );
}
