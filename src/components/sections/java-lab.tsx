"use client";

import Link from "next/link";
import { linkCard, primaryButton, quietButton, stretchedLink } from "@/components/ui/button";
import { toggleSolved } from "@/lib/progress";
import { updateProgress, useProgress } from "@/lib/use-progress";
import { Tick } from "./path-steps";

export function JavaTaskList({ tasks }: { tasks: { id: string; title: string; level: string }[] }) {
  const { progress, ready } = useProgress();
  const solved = tasks.filter((task) => progress.solved.includes(task.id)).length;
  return (
    <>
      <p role="status" className="mb-4 text-lg font-bold">{ready ? `${solved} of ${tasks.length} solved` : "Loading your progress"}</p>
      <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tasks.map((task, index) => (
          <li key={task.id} className={`${linkCard} flex gap-3 p-5`}>
            <Tick done={progress.solved.includes(task.id)} />
            <div>
              <h3 className="text-lg"><Link href={`/labs/java/${task.id}`} className={stretchedLink}>{index + 1}. {task.title}</Link></h3>
              <p className="mt-1 text-sm text-soft">{task.level}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

export function DownloadJava({ name, code }: { name: string; code: string }) {
  const download = () => {
    const url = URL.createObjectURL(new Blob([code], { type: "text/x-java-source" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    URL.revokeObjectURL(url);
  };
  return <button type="button" onClick={download} className={primaryButton}>Download {name}</button>;
}

export function JavaTaskDone({ id, next }: { id: string; next: { id: string; title: string } | null }) {
  const { progress } = useProgress();
  const done = progress.solved.includes(id);
  return (
    <div className="mt-4 flex flex-wrap gap-3">
      <button type="button" aria-pressed={done} onClick={() => updateProgress((current) => toggleSolved(current, id, new Date()))} className={done ? quietButton : primaryButton}>
        {done ? "Solved. Mark as not solved" : "Mark as solved"}
      </button>
      {next
        ? <Link href={`/labs/java/${next.id}`} className={done ? primaryButton : quietButton}>Next: {next.title}</Link>
        : <Link href="/labs/java" className={quietButton}>All Java exercises</Link>}
    </div>
  );
}
