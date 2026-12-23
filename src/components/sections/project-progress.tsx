"use client";

import Link from "next/link";
import { card, linkCard, primaryButton, quietButton, stretchedLink } from "@/components/ui/button";
import { toggleStep } from "@/lib/progress";
import { updateProgress, useProgress } from "@/lib/use-progress";
import { Tick } from "./path-steps";

export interface StepCard { slug: string; title: string; summary: string; minutes: number }

export function ProjectSteps({ steps }: { steps: StepCard[] }) {
  const { progress, ready } = useProgress();
  const next = steps.find((step) => !progress.steps.includes(step.slug));
  const done = steps.filter((step) => progress.steps.includes(step.slug)).length;
  return (
    <>
      <div className={`${card} mb-6 flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6`}>
        <p role="status"><strong className="block text-xl">{ready ? `${done} of ${steps.length} steps done` : "Loading your progress"}</strong>{done === steps.length ? "You have built the whole system." : "Take your time. Two or three evenings a week is a good pace."}</p>
        {next && <Link href={`/project/${next.slug}`} className={primaryButton}>{done > 0 ? "Continue" : "Start"}: {next.title}</Link>}
      </div>
      <ol className="grid gap-4 lg:grid-cols-2">
        {steps.map((step, index) => (
          <li key={step.slug} className={`${linkCard} flex gap-3 p-5`}>
            <Tick done={progress.steps.includes(step.slug)} />
            <div>
              <h2 className="text-lg"><Link href={`/project/${step.slug}`} className={stretchedLink}>{index + 1}. {step.title}</Link></h2>
              <p className="mt-1 text-soft">{step.summary}</p>
              <p className="mt-2 text-sm text-soft">About {step.minutes} minutes</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

export function StepDone({ slug, next }: { slug: string; next: { slug: string; title: string } | null }) {
  const { progress } = useProgress();
  const done = progress.steps.includes(slug);
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <button type="button" aria-pressed={done} onClick={() => updateProgress((current) => toggleStep(current, slug, new Date()))} className={done ? quietButton : primaryButton}>
        {done ? "Done. Mark as not done" : "Mark this step as done"}
      </button>
      {next
        ? <Link href={`/project/${next.slug}`} className={done ? primaryButton : quietButton}>Next: {next.title}</Link>
        : <Link href="/project" className={quietButton}>Back to all steps</Link>}
    </div>
  );
}
