import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FinishedNote } from "@/components/sections/lesson-tools";
import { StageFinish } from "@/components/sections/stage-finish";
import { StageTest } from "@/components/sections/recall";
import { StageLessons, StageProject } from "@/components/sections/path-steps";
import { textLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { projectFor } from "@/data/projects";
import { boardPaths, lessonChecks, stageProject } from "@/lib/board";
import { pageMetadata } from "@/lib/metadata";

type Props = PageProps<"/paths/[path]/[stage]">;

export const dynamicParams = false;
export const generateStaticParams = () => boardPaths.flatMap((path) => path.steps.flatMap((step) => (step.id ? [{ path: path.id, stage: step.id }] : [])));

async function findStage(params: Props["params"]) {
  const { path: pathId, stage } = await params;
  const path = boardPaths.find((item) => item.id === pathId);
  const index = path?.steps.findIndex((step) => step.id === stage) ?? -1;
  return { path, index, step: path?.steps[index], next: path?.steps[index + 1] };
}

const roundNames = ["first", "second", "third"];

/** Stages are counted inside their round, as on Today. */
function countIn(steps: { round?: unknown }[], index: number) {
  const starts = steps.flatMap((step, at) => (step.round ? [at] : []));
  if (starts.length < 2) return { number: index + 1, total: steps.length, round: "" };
  const round = starts.findLastIndex((start) => start <= index);
  const start = starts[round] ?? 0;
  const end = starts[round + 1] ?? steps.length;
  return { number: index - start + 1, total: end - start, round: ` in the ${roundNames[round]} round` };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path, step } = await findStage(params);
  return path && step ? pageMetadata(`${step.title}: project and test`, step.why, `/paths/${path.id}/${step.id}`) : {};
}

export default async function StagePage({ params }: Props) {
  const { path, index, step, next } = await findStage(params);
  if (!path || !step?.id) notFound();
  const project = projectFor(step.project);
  const end = stageProject(step.project);
  const parts = end && { slug: end.slug, steps: end.steps };
  const place = countIn(path.steps, index);
  const ids = new Set(step.lessons.map((lesson) => lesson.id));
  return (
    <>
      <p className="mb-3"><Link href={`/paths/${path.id}`} className={textLink}>{path.title}</Link></p>
      <PageHeader title={step.title}>{`Stage ${place.number} of ${place.total}${place.round}.`} {step.why}</PageHeader>
      <FinishedNote key={`note-${step.id}`} />
      <StageFinish id={`${path.id}/${step.id}`} lessonIds={[...ids]} number={place.number} total={place.total} can={step.can ?? ""} next={next?.id && !next.round ? next.title : null} />
      <StageLessons lessons={step.lessons} />
      {project && parts && (
        <section aria-labelledby="project" className="mt-10">
          <h2 id="project" className="mb-4 text-2xl">Build something</h2>
          <StageProject project={{ ...project, ...parts }} lessonIds={[...ids]} />
        </section>
      )}
      <section aria-labelledby="test" className="mt-10">
        <h2 id="test" className="mb-4 text-2xl">Test yourself</h2>
        <StageTest stage={step.id} project={parts} checks={lessonChecks.filter((check) => ids.has(check.id))} next={next?.id ? { href: next.lessons[0]?.href ?? `/paths/${path.id}/${next.id}`, title: next.title } : null} />
      </section>
    </>
  );
}
