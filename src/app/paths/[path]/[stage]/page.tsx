import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StageTest } from "@/components/sections/recall";
import { StageLessons } from "@/components/sections/path-steps";
import { linkCard, stretchedLink, textLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { projectFor } from "@/data/projects";
import { boardPaths, lessonChecks } from "@/lib/board";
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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path, step } = await findStage(params);
  return path && step ? pageMetadata(`${step.title}: project and test`, step.why, `/paths/${path.id}/${step.id}`) : {};
}

export default async function StagePage({ params }: Props) {
  const { path, index, step, next } = await findStage(params);
  if (!path || !step?.id) notFound();
  const project = projectFor(step.project);
  const ids = new Set(step.lessons.map((lesson) => lesson.id));
  return (
    <>
      <p className="mb-3"><Link href={`/paths/${path.id}`} className={textLink}>{path.title}</Link></p>
      <PageHeader title={step.title}>Stage {index + 1} of {path.steps.length}. {step.why}</PageHeader>
      <StageLessons lessons={step.lessons} />
      {project && (
        <section aria-labelledby="project" className="mt-10">
          <h2 id="project" className="mb-4 text-2xl">Build something</h2>
          <div className={`${linkCard} max-w-[78ch] p-5 sm:p-6`}>
            <h3 className="text-xl"><Link href={project.href} className={stretchedLink}>{project.title}</Link></h3>
            <p className="mt-1 text-soft">{project.summary}</p>
            <p className="mt-2 text-sm text-soft">About {project.time}</p>
          </div>
        </section>
      )}
      <section aria-labelledby="test" className="mt-10">
        <h2 id="test" className="mb-4 text-2xl">Test yourself</h2>
        <StageTest stage={step.id} checks={lessonChecks.filter((check) => ids.has(check.id))} next={next?.id ? { href: next.lessons[0]?.href ?? `/paths/${path.id}/${next.id}`, title: next.title } : null} />
      </section>
    </>
  );
}
