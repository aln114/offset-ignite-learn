import Link from "next/link";
import { card, textLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { trackGroups, tracks } from "@/data/tracks";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Lessons", `${tracks.length} tracks in four groups: backend development, platform and operations, engineering practice, and interview practice.`, "/learn",
);

export default function LearnPage() {
  return (
    <>
      <PageHeader title="Lessons">Backend development reads best from top to bottom. In the other groups, start wherever you like. New to all of this? <Link href="/paths/beginner" className={textLink}>Follow the beginner path</Link>.</PageHeader>
      <div className="lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-6">
        <nav aria-label="Tracks" className={`${card} mb-8 grid gap-x-6 gap-y-5 self-start p-4 sm:grid-cols-2 lg:sticky lg:top-22 lg:mb-0 lg:max-h-[calc(100dvh-7rem)] lg:grid-cols-1 lg:overflow-y-auto`}>
          {trackGroups.map((group) => (
            <div key={group.id}>
              <p className="px-2 text-sm text-soft">{group.title}</p>
              <ul className="mt-1">
                {group.tracks.map((track) => <li key={track.id}><a href={`#${track.id}`} className="flex min-h-11 items-center rounded-lg px-2 hover:bg-page lg:min-h-9">{track.title}</a></li>)}
              </ul>
            </div>
          ))}
        </nav>
        <div className="space-y-12">
          {trackGroups.map((group) => (
            <section key={group.id} aria-labelledby={`group-${group.id}`}>
              <h2 id={`group-${group.id}`} className="mb-4 text-2xl">{group.title}</h2>
              <div className="space-y-4">
                {group.tracks.map((track) => (
                  <section key={track.id} aria-labelledby={track.id} className={`${card} p-5 sm:p-6`}>
                    <h3 id={track.id} className="text-xl"><Link href={`/learn/${track.id}`} className="underline-offset-4 hover:underline">{track.title}</Link></h3>
                    <p className="mt-1 max-w-[70ch] text-soft">{track.description}</p>
                    <ul className="mt-4 grid gap-x-8 gap-y-4 border-t border-line pt-4 xl:grid-cols-2">
                      {track.lessons.map((lesson) => (
                        <li key={lesson.slug}>
                          <Link href={`/learn/${track.id}/${lesson.slug}`} className={textLink}>{lesson.title}</Link><span className="text-sm text-soft">, {lesson.minutes} min, {lesson.level}</span>
                          <p className="mt-0.5 text-[0.9375rem] text-soft">{lesson.summary}</p>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
