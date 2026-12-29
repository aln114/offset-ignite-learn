"use client";

import { primaryButton, quietButton } from "@/components/ui/button";
import { toggleStep } from "@/lib/progress";
import { updateProgress, useProgress } from "@/lib/use-progress";

export function ProjectDone({ slug }: { slug: string }) {
  const { progress } = useProgress();
  const done = progress.steps.includes(slug);
  return (
    <button type="button" aria-pressed={done} onClick={() => updateProgress((current) => toggleStep(current, slug, new Date()))} className={done ? quietButton : primaryButton}>
      {done ? "Built. Mark as not done" : "Mark as built"}
    </button>
  );
}
