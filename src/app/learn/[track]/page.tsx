import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TrackProgress } from "@/components/sections/lesson-rails";
import { TrackLessonCards } from "@/components/sections/track-lessons";
import { quietButton, textLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { sheetsOf } from "@/data/sheets";
import { findTrack, tracks } from "@/data/tracks";
import { toBoardTrack } from "@/lib/board";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;
export const generateStaticParams = () => tracks.map((track) => ({ track: track.id }));

export async function generateMetadata({ params }: PageProps<"/learn/[track]">): Promise<Metadata> {
  const track = findTrack((await params).track);
  return track ? pageMetadata(`${track.title} lessons`, track.description, `/learn/${track.id}`) : {};
}

export default async function TrackPage({ params }: PageProps<"/learn/[track]">) {
  const track = findTrack((await params).track);
  if (!track) notFound();
  const minutes = track.lessons.reduce((total, lesson) => total + lesson.minutes, 0);
  const board = toBoardTrack(track);
  return (
    <div data-track={track.id}>
      <p className="mb-3"><Link href="/learn" className={textLink}>All tracks</Link></p>
      <PageHeader title={track.title}>{track.description} {track.lessons.length} lessons, about {minutes} minutes of reading.</PageHeader>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-60 flex-1"><TrackProgress track={board} /></div>
        <div className="flex flex-wrap gap-3">
          {(sheetsOf(track.id).length > 0 ? sheetsOf(track.id).map((sheet) => ({ href: `/cheat-sheets/full/${sheet.id}`, title: sheet.title })) : [{ href: `/cheat-sheets/${track.id}`, title: track.title }]).map((sheet) => <Link key={sheet.href} href={sheet.href} className={quietButton}>{sheet.title} cheat sheet</Link>)}
          <Link href={`/interview?track=${track.id}`} className={quietButton}>Practise {track.title} interview questions</Link>
        </div>
      </div>
      <TrackLessonCards lessons={board.lessons.map((lesson, index) => ({ ...lesson, summary: track.lessons[index]?.summary ?? "" }))} />
    </div>
  );
}
