import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { FinishedNote, LessonBar, NoteEditor, QuickCheck, ReadButton } from "@/components/sections/lesson-tools";
import { ProblemList } from "@/components/sections/problems";
import { CourseNav, LessonAside } from "@/components/sections/lesson-rails";
import { card, textLink } from "@/components/ui/button";
import { Exercises } from "@/components/ui/exercises";
import { LessonBody } from "@/components/ui/lesson-body";
import { diagramsFor } from "@/data/diagrams";
import { exercisesFor } from "@/data/exercises";
import { glossary } from "@/data/glossary";
import { javaTasks } from "@/data/java-practice";
import { labs } from "@/data/labs";
import { ranWithLabel } from "@/data/ran-with";
import { site } from "@/data/site";
import { allLessons, lessonId, trackGroups } from "@/data/tracks";
import { anchor } from "@/lib/anchor";
import { boardPaths, placesOf, stagesAround, toBoardTrack } from "@/lib/board";
import { reportHref } from "@/lib/report";
import { pageMetadata } from "@/lib/metadata";
import { findTerms } from "@/lib/terms";

type Props = PageProps<"/learn/[track]/[lesson]">;

export const dynamicParams = false;
export const generateStaticParams = () => allLessons.map(({ track, lesson }) => ({ track: track.id, lesson: lesson.slug }));

async function findLesson(params: Props["params"]) {
  const { track, lesson } = await params;
  const index = allLessons.findIndex((ref) => ref.id === lessonId(track, lesson));
  return { ref: allLessons[index], previous: allLessons[index - 1], next: allLessons[index + 1] };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ref } = await findLesson(params);
  return ref ? pageMetadata(`${ref.lesson.title} (${ref.track.title})`, ref.lesson.summary, ref.href) : {};
}

export default async function LessonPage({ params }: Props) {
  const { ref, previous, next } = await findLesson(params);
  if (!ref) notFound();
  const { track, lesson, id, href } = ref;
  const lab = labs.find((item) => item.lesson.href === href);
  const structuredData = {
    "@context": "https://schema.org", "@type": "LearningResource", name: lesson.title, description: lesson.summary,
    url: `${site.url}${href}`, inLanguage: "en", isAccessibleForFree: true, timeRequired: `PT${lesson.minutes}M`, educationalLevel: lesson.level,
  };
  const tasks = javaTasks.filter((task) => task.lesson === id);
  const exercises = exercisesFor(track.id, lesson.slug);
  const around = { track: toBoardTrack(track), stages: stagesAround(id), firstPath: boardPaths[0]?.id ?? "", currentId: id };
  const topics = trackGroups.map((group) => ({ id: group.id, title: group.title, tracks: group.tracks.map((item) => ({ id: item.id, title: item.title })) }));
  const headings = [
    ...lesson.body.flatMap((block) => (block.type === "heading" ? [{ id: anchor(block.text), title: block.text }] : [])),
    ...(exercises.length > 0 ? [{ id: "exercises", title: "Exercises" }] : []),
    ...(lesson.practice ? [{ id: "practice", title: "Practice problems" }] : []),
    { id: "check-yourself", title: "Check yourself" },
    { id: "your-notes", title: "Your notes" },
  ];
  const ran = ranWithLabel(track.id);
  const report = reportHref(site.reportTo, lesson.title, `${site.url}/learn/${id}`);
  return (
    <div data-track={track.id} className="lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[16.5rem_minmax(0,1fr)_15rem]">
      <CourseNav key={id} {...around} topics={topics} />
      <div className="min-w-0">
        <FinishedNote key={`note-${id}`} />
        <article className={`${card} p-5 sm:p-8`}>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c") }} />
          <h1 className="text-3xl sm:text-[2.5rem]">{lesson.title}</h1>
          <p className="mt-2 text-soft">{track.title}, {lesson.minutes} minute read, {lesson.level} level{ran && lesson.body.some((block) => block.type === "code") && `. ${ran}`}</p>
          <div className="mt-6 max-w-[66ch] text-lg leading-[1.7]"><LessonBody blocks={lesson.body} terms={findTerms(lesson.body, glossary, id)} diagrams={diagramsFor(track.id, lesson.slug)} /></div>
          {lab && <p className="mt-8">Try it yourself: <Link href={lab.href} className={textLink}>{lab.title}</Link></p>}
          {tasks.length > 0 && (
            <p className="mt-8">
              Write it in Java, with checks that test your code: {tasks.map((task, index) => (
                <Fragment key={task.id}>{index > 0 && ", "}<Link href={`/labs/java/${task.id}`} className={textLink}>{task.title}</Link></Fragment>
              ))}
            </p>
          )}
          {exercises.length > 0 && (
            <section aria-labelledby="exercises" className="mt-10 border-t border-line pt-8">
              <h2 id="exercises" className="text-2xl">Exercises</h2>
              <p className="mt-2 mb-4 max-w-[68ch] text-soft">Try each one before you open the answer.</p>
              <Exercises exercises={exercises} />
            </section>
          )}
          {lesson.practice && (
            <section aria-labelledby="practice" className="mt-10 border-t border-line pt-8">
              <h2 id="practice" className="text-2xl">Practice problems</h2>
              <p className="mt-2 mb-3 max-w-[68ch] text-soft">These open on LeetCode in a new tab. Tick the ones you have solved, or see <Link href="/problems" className={textLink}>all problems</Link>.</p>
              <ProblemList problems={lesson.practice} />
            </section>
          )}
          <QuickCheck key={id} id={id} check={lesson.check} />
          <ReadButton
            {...around} places={placesOf(id)}
            course={{ previous: previous ? { href: previous.href, title: previous.lesson.title } : null, next: next ? { href: next.href, title: next.lesson.title } : null }}
          />
          {report && <p className="mt-6 text-sm"><a href={report} className="inline-flex min-h-11 items-center text-soft underline underline-offset-4">Report a mistake on this page</a></p>}
        </article>
        <NoteEditor id={id} />
        <LessonBar key={`bar-${id}`} {...around} places={placesOf(id)} next={next ? { href: next.href, title: next.lesson.title } : null} />
      </div>
      <LessonAside key={`aside-${id}`} {...around} headings={headings} />
    </div>
  );
}
