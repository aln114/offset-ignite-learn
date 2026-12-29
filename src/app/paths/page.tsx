import Link from "next/link";
import { linkCard, stretchedLink, textLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { boardPaths, firstRoundOf } from "@/lib/board";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Learning paths", "A starting path for beginners, and paths for backend developers, DevOps engineers and production support.", "/paths");

const [beginner, ...careers] = boardPaths;

function PathCard({ path, wide = false }: { path: (typeof boardPaths)[number]; wide?: boolean }) {
  // The long road shows its first round only. The whole number would scare more than it helps.
  const steps = firstRoundOf(path);
  const lessons = steps.flatMap((step) => step.lessons);
  const minutes = lessons.reduce((total, lesson) => total + lesson.minutes, 0);
  return (
    <li className={`${linkCard} flex flex-col p-5 sm:p-6 ${wide ? "border-action" : ""}`}>
      <h2 className={wide ? "text-2xl sm:text-3xl" : "text-xl"}><Link href={`/paths/${path.id}`} className={stretchedLink}>{path.title}</Link></h2>
      <p className="mt-2 font-bold">{path.audience}</p>
      <p className="mt-1 mb-4 max-w-[68ch] text-soft">{path.summary}</p>
      <p className="mt-auto text-sm text-soft">{wide ? "Start with" : ""} {lessons.length} lessons in {steps.length} {wide ? "stages" : "steps"}, about {Math.round(minutes / 60)} hours of reading.{wide && " Go deeper only if you want to."}</p>
    </li>
  );
}

export default function PathsPage() {
  return (
    <>
      <PageHeader title="Learning paths">There is a lot here, and you do not need all of it. Pick the path that fits, and your study plan will follow it.</PageHeader>
      <ul className="grid gap-4">{beginner && <PathCard path={beginner} wide />}</ul>
      <h2 className="mt-10 mb-4 text-2xl">For a job you have in mind</h2>
      <ul className="grid gap-4 lg:grid-cols-3">{careers.map((path) => <PathCard key={path.id} path={path} />)}</ul>
      <p className="mt-8">Not sure yet? <Link href="/learn" className={textLink}>Look through all lessons</Link> first. You can change your path at any time and keep your progress.</p>
    </>
  );
}
