import Link from "next/link";
import { CourseCards } from "@/components/sections/course-cards";
import { textLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { courseFamilies } from "@/data/courses";
import { allLessons, findTrack, lessonId, trackGroups } from "@/data/tracks";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Courses", `${allLessons.length} lessons, from first steps and Java to operations, AI, algorithms and interviews. Each subject has levels from basics to expert.`, "/learn",
);

const groups = trackGroups.map((group) => ({
  id: group.id, title: group.title,
  courses: (courseFamilies[group.id] ?? []).map((family) => ({
    title: family.title, text: family.text,
    levels: family.levels.flatMap(({ level, track: id }) => {
      const track = findTrack(id);
      return track ? [{ level, id, title: track.title, lessonIds: track.lessons.map((lesson) => lessonId(id, lesson.slug)) }] : [];
    }),
  })),
}));

export default function LearnPage() {
  return (
    <>
      <PageHeader title="Courses">Each card is one subject, and its levels go from the basics to the expert parts. New to all of this? <Link href="/paths/zero-to-expert" className={textLink}>Follow the road from zero</Link> instead, and you never have to choose.</PageHeader>
      <nav aria-label="Subjects" className="mb-10">
        <ul className="flex flex-wrap gap-2">
          {groups.map((group) => <li key={group.id}><a href={`#${group.id}`} className="inline-flex min-h-11 items-center rounded-full border border-line bg-sheet px-4 transition-colors duration-120 ease-out hover:border-field">{group.title}</a></li>)}
        </ul>
      </nav>
      <div className="space-y-14">
        {groups.map((group) => (
          <section key={group.id} aria-labelledby={group.id}>
            <h2 id={group.id} className="mb-5 text-[1.625rem]">{group.title}</h2>
            <CourseCards courses={group.courses} />
          </section>
        ))}
      </div>
    </>
  );
}
