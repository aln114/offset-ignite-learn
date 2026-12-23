import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NoteEditor, QuickCheck, ReadButton } from "@/components/sections/lesson-tools";
import { OpenerPanel } from "@/components/sections/opener";
import { ProblemList } from "@/components/sections/problems";
import { CourseNav, LessonAside } from "@/components/sections/lesson-rails";
import { card, textLink } from "@/components/ui/button";
import { LessonBody } from "@/components/ui/lesson-body";
import { labs } from "@/data/labs";
import { openers } from "@/data/openers";
import { site } from "@/data/site";
import { allLessons, lessonId, trackGroups } from "@/data/tracks";
import { anchor } from "@/lib/anchor";
import { toBoardTrack } from "@/lib/board";
import { reportHref } from "@/lib/report";
import { pageMetadata } from "@/lib/metadata";

type Props = PageProps<"/learn/[track]/[lesson]">;

export const dynamicParams = false;
export const generateStaticParams = () => allLessons.map(({ track, lesson }) => ({ track: track.id, lesson: lesson.slug }));

async function findLesson(params: Props["params"]) {
  const { track, lesson } = await params;
  const index = allLessons.findIndex((ref) => ref.id === lessonId(track, lesson));
  return { ref: allLessons[index], next: allLessons[index + 1] };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ref } = await findLesson(params);
  return ref ? pageMetadata(`${ref.lesson.title} (${ref.track.title})`, ref.lesson.summary, ref.href) : {};
}

export default async function LessonPage({ params }: Props) {
  const { ref, next } = await findLesson(params);
  if (!ref) notFound();
  const { track, lesson, id, href } = ref;
  const lab = labs.find((item) => item.lesson.href === href);
  const structuredData = {
    "@context": "https://schema.org", "@type": "LearningResource", name: lesson.title, description: lesson.summary,
    url: `${site.url}${href}`, inLanguage: "en", isAccessibleForFree: true, timeRequired: `PT${lesson.minutes}M`, educationalLevel: lesson.level,
  };
  const opener = openers[id];
  const board = toBoardTrack(track);
  const group = trackGroups.find((item) => item.tracks.includes(track));
  const siblings = {
    groupTitle: group?.title ?? "",
    tracks: (group?.tracks ?? []).filter((item) => item.id !== track.id).map((item) => ({ id: item.id, title: item.title })),
  };
  const headings = [
    ...lesson.body.flatMap((block) => (block.type === "heading" ? [{ id: anchor(block.text), title: block.text }] : [])),
    ...(lesson.practice ? [{ id: "practice", title: "Practice problems" }] : []),
    { id: "check-yourself", title: "Check yourself" },
    { id: "your-notes", title: "Your notes" },
  ];
  const report = reportHref(site.reportTo, lesson.title, `${site.url}/learn/${id}`);
  return (
    <div data-track={track.id} className={opener
      ? "grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_auto_1fr] min-[87.5rem]:grid-cols-[15rem_minmax(0,1fr)_25rem] min-[87.5rem]:grid-rows-[auto_1fr]"
      : "lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[16.5rem_minmax(0,1fr)_15rem]"}>
      <CourseNav key={id} track={board} currentId={id} siblings={siblings} tight={opener !== undefined} />
      <div className="min-w-0">
        <article className={`${card} p-5 sm:p-8`}>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replaceAll("<", "\\u003c") }} />
          <h1 className="text-3xl sm:text-4xl">{lesson.title}</h1>
          <p className="mt-2 text-soft">{track.title}, {lesson.minutes} minute read, {lesson.level} level</p>
          {opener && <p className="mt-4 rounded-lg bg-tint px-4 py-2 lg:hidden">Something to try comes after the text. <a href="#try-it" className={`${textLink} inline-flex min-h-11 items-center`}>Try it now</a></p>}
          <div className="mt-6 max-w-[70ch] text-[1.0625rem]"><LessonBody blocks={lesson.body} /></div>
          {lab && <p className="mt-8">Try it yourself: <Link href={lab.href} className={textLink}>{lab.title}</Link></p>}
          {lesson.practice && (
            <section aria-labelledby="practice" className="mt-10 border-t border-line pt-8">
              <h2 id="practice" className="text-2xl">Practice problems</h2>
              <p className="mt-2 mb-3 max-w-[68ch] text-soft">These open on LeetCode in a new tab. Tick the ones you have solved, or see <Link href="/problems" className={textLink}>all problems</Link>.</p>
              <ProblemList problems={lesson.practice} />
            </section>
          )}
          <QuickCheck key={id} id={id} check={lesson.check} />
          <ReadButton id={id} next={next ? { href: next.href, title: next.lesson.title } : null} />
          {report && <p className="mt-6 text-sm"><a href={report} className="inline-flex min-h-11 items-center text-soft underline underline-offset-4">Report a mistake on this page</a></p>}
        </article>
        {!opener && <NoteEditor id={id} className="mt-4" />}
      </div>
      {opener ? (
        <>
          <div className="flex min-w-0 flex-col gap-4 lg:row-span-2">
            <OpenerPanel key={`try-${id}`} opener={opener} />
            <LessonAside key={`aside-${id}`} track={board} currentId={id} headings={headings} className="hidden flex-1 lg:block" />
          </div>
          <NoteEditor id={id} />
        </>
      ) : <LessonAside key={`aside-${id}`} track={board} currentId={id} headings={headings} />}
    </div>
  );
}
