import Link from "next/link";
import { MockInterview } from "@/components/sections/mock-interview";
import { textLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { tracks } from "@/data/tracks";
import { boardPaths } from "@/lib/board";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Mock interview", "Random interview questions against the clock, and a summary of the topics you should work on.", "/interview/mock");

const trackOf = (lessonId: string) => lessonId.split("/")[0] ?? "";

export default function MockPage() {
  return (
    <>
      <p className="mb-3"><Link href="/interview" className={textLink}>All interview questions</Link></p>
      <PageHeader title="Mock interview">Knowing an answer and saying it under time pressure are two skills. Practise the second one here.</PageHeader>
      <MockInterview
        groups={tracks.map(({ id, title, questions }) => ({ id, title, questions }))}
        choices={boardPaths.map(({ id, title, steps }) => ({ id, title: id === "beginner" ? "Beginner path" : title, trackIds: [...new Set(steps.flatMap((step) => step.lessons.map((lesson) => trackOf(lesson.id))))] }))}
      />
    </>
  );
}
