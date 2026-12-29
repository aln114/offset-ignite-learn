import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectDone } from "@/components/sections/project-done";
import { card, textLink } from "@/components/ui/button";
import { Inline } from "@/components/ui/inline";
import { LessonBody } from "@/components/ui/lesson-body";
import { hours, smallProjects } from "@/data/projects";
import { boardPaths } from "@/lib/board";
import { pageMetadata } from "@/lib/metadata";

type Props = PageProps<"/projects/[slug]">;

export const dynamicParams = false;
export const generateStaticParams = () => smallProjects.map(({ slug }) => ({ slug }));

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return smallProjects.find((project) => project.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await find(params);
  return project ? pageMetadata(`${project.title} (project)`, project.summary, `/projects/${project.slug}`) : {};
}

export default async function SmallProjectPage({ params }: Props) {
  const project = await find(params);
  if (!project) notFound();
  const stage = boardPaths.flatMap((path) => path.steps.flatMap((step) => (step.id && step.project === project.slug ? [{ href: `/paths/${path.id}/${step.id}`, title: step.title }] : [])))[0];
  return (
    <>
      <p className="mb-3"><Link href={stage?.href ?? "/project"} className={textLink}>{stage ? `Stage: ${stage.title}` : "All projects"}</Link></p>
      <article className={`${card} p-5 sm:p-8`}>
        <h1 className="text-3xl sm:text-[2.5rem]">{project.title}</h1>
        <p className="mt-2 text-soft">{project.summary} About {hours(project.minutes)}.</p>
        <div className="mt-6 max-w-[72ch] text-[1.0625rem]"><LessonBody blocks={project.body} /></div>
        <section aria-labelledby="done" className="mt-10 max-w-[72ch] border-t border-line pt-6">
          <h2 id="done" className="text-2xl">You are done when</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">{project.done.map((item) => <li key={item}><Inline text={item} /></li>)}</ul>
        </section>
        <section aria-labelledby="solution" className="mt-10 max-w-[72ch] border-t border-line pt-6">
          <h2 id="solution" className="text-2xl">Compare</h2>
          {project.solution ? (
            <details className="mt-2">
              <summary className="inline-flex min-h-11 cursor-pointer items-center font-bold text-action underline underline-offset-4">Show one solution</summary>
              <div className="mt-2 text-[1.0625rem]"><LessonBody blocks={project.solution} /></div>
            </details>
          ) : <p className="mt-3">This project has no ready solution, because there are many good ones. Check your work against the list above, and explain it to somebody.</p>}
          <div className="mt-6"><ProjectDone slug={project.slug} /></div>
        </section>
      </article>
    </>
  );
}
