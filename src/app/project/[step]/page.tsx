import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StepDone } from "@/components/sections/project-progress";
import { card, textLink } from "@/components/ui/button";
import { Inline } from "@/components/ui/inline";
import { LessonBody } from "@/components/ui/lesson-body";
import { projectSteps } from "@/data/project";
import { allLessons } from "@/data/tracks";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;
export const generateStaticParams = () => projectSteps.map(({ slug }) => ({ step: slug }));

export async function generateMetadata({ params }: PageProps<"/project/[step]">): Promise<Metadata> {
  const { step: slug } = await params;
  const step = projectSteps.find((item) => item.slug === slug);
  return step ? pageMetadata(`${step.title} (Guided project)`, step.summary, `/project/${step.slug}`) : {};
}

export default async function StepPage({ params }: PageProps<"/project/[step]">) {
  const { step: slug } = await params;
  const index = projectSteps.findIndex((item) => item.slug === slug);
  const step = projectSteps[index];
  if (!step) notFound();
  const next = projectSteps[index + 1];
  const lessons = allLessons.filter((ref) => step.lessons.includes(ref.id));
  return (
    <div className="lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-6">
      <nav aria-label="Project steps" className={`${card} hidden self-start p-3 lg:sticky lg:top-22 lg:block lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto`}>
        <p className="px-2 pt-1 pb-2 text-lg font-bold"><Link href="/project" className="underline-offset-4 hover:underline">Order system</Link></p>
        <ol>
          {projectSteps.map((item, position) => (
            <li key={item.slug}><Link href={`/project/${item.slug}`} aria-current={item.slug === slug ? "page" : undefined} className="flex min-h-11 items-center rounded-lg px-2 leading-snug hover:bg-page aria-[current=page]:bg-tint aria-[current=page]:font-bold">{position + 1}. {item.title}</Link></li>
          ))}
        </ol>
      </nav>
      <div className="min-w-0">
        <p className="mb-3 lg:hidden"><Link href="/project" className={textLink}>All project steps</Link></p>
        <article className={`${card} p-5 sm:p-8`}>
          <h1 className="text-3xl sm:text-[2.5rem]">{step.title}</h1>
          <p className="mt-2 text-soft">Step {index + 1} of {projectSteps.length}, about {step.minutes} minutes</p>
          <section aria-labelledby="before" className="mt-6 rounded-lg border border-line px-4 py-3">
            <h2 id="before" className="text-base">Lessons that help with this step</h2>
            <ul className="mt-1 list-disc pl-5">{lessons.map((ref) => <li key={ref.id} className="py-1"><Link href={ref.href} className={textLink}>{ref.lesson.title}</Link></li>)}</ul>
          </section>
          <div className="mt-6 max-w-[72ch] text-[1.0625rem]"><LessonBody blocks={step.body} /></div>
          <section aria-labelledby="done" className="mt-10 border-t border-line pt-6">
            <h2 id="done" className="text-2xl">You are done when</h2>
            <p className="mt-2 max-w-[68ch]"><Inline text={step.done} /></p>
            <StepDone slug={slug} next={next ? { slug: next.slug, title: next.title } : null} />
          </section>
        </article>
      </div>
    </div>
  );
}
