import { ProblemSheet } from "@/components/sections/problems";
import { PageHeader } from "@/components/ui/page-header";
import { allLessons } from "@/data/tracks";
import { pageMetadata } from "@/lib/metadata";

const groups = allLessons.flatMap(({ track, lesson, id, href }) => (lesson.practice ? [{ id, track: track.title, lesson: lesson.title, href, problems: lesson.practice }] : []));
const count = new Set(groups.flatMap((group) => group.problems.map((problem) => problem.slug))).size;

export const metadata = pageMetadata("Coding problems", `${count} coding problems sorted by idea, from the first loop to dynamic programming, each with a lesson that explains the idea.`, "/problems");

export default function ProblemsPage() {
  return (
    <>
      <PageHeader title="Coding problems">Read a lesson, then solve its problems from easy to hard. The names lead to LeetCode, where you can write and test your code. Tick what you have solved: the ticks stay in this browser.</PageHeader>
      <ProblemSheet groups={groups} />
    </>
  );
}
