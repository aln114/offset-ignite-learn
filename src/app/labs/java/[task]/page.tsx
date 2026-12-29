import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DownloadJava, JavaTaskDone } from "@/components/sections/java-lab";
import { card, textLink } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { Inline } from "@/components/ui/inline";
import { javaFile, javaTasks } from "@/data/java-practice";
import { allLessons } from "@/data/tracks";
import { pageMetadata } from "@/lib/metadata";

type Props = PageProps<"/labs/java/[task]">;

export const dynamicParams = false;
export const generateStaticParams = () => javaTasks.map(({ id }) => ({ task: id }));

const find = async (params: Props["params"]) => {
  const { task: id } = await params;
  const index = javaTasks.findIndex((task) => task.id === id);
  return { index, task: javaTasks[index], next: javaTasks[index + 1] };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { task } = await find(params);
  return task ? pageMetadata(`${task.title} (Java exercise)`, `A small Java exercise with checks that tell you whether your code is right: ${task.title}.`, `/labs/java/${task.id}`) : {};
}

const opener = "inline-flex min-h-11 cursor-pointer items-center font-bold text-action underline underline-offset-4";

export default async function JavaTaskPage({ params }: Props) {
  const { index, task, next } = await find(params);
  if (!task) notFound();
  const lesson = allLessons.find((ref) => ref.id === task.lesson);
  const name = `${task.file}.java`;
  const file = javaFile(task);
  return (
    <>
      <p className="mb-3"><Link href="/labs/java" className={textLink}>All Java exercises</Link></p>
      <article className={`${card} max-w-[90ch] p-5 sm:p-8`}>
        <h1 className="text-3xl sm:text-[2.5rem]">{task.title}</h1>
        <p className="mt-2 text-soft">Exercise {index + 1} of {javaTasks.length}, {task.level}</p>
        <p className="mt-6 max-w-[72ch] text-[1.0625rem]"><Inline text={task.task} /></p>
        {lesson && <p className="mt-3">The idea is explained in <Link href={lesson.href} className={textLink}>{lesson.lesson.title}</Link>.</p>}
        <h2 className="mt-8 text-2xl">Your file</h2>
        <p className="mt-2 mb-4">Download it, write your code at the top, and run <code>java {name}</code> in the same folder.</p>
        <DownloadJava name={name} code={file} />
        <CodeBlock label={name} code={file} />
        <details><summary className={opener}>Show a hint</summary><p className="mb-4 max-w-[72ch] rounded-lg bg-tint p-4"><Inline text={task.hint} /></p></details>
        <details><summary className={opener}>Show one solution</summary><CodeBlock label="In place of the part at the top" code={task.solution} /></details>
        <section aria-labelledby="done" className="mt-8 border-t border-line pt-6">
          <h2 id="done" className="text-2xl">All checks passed?</h2>
          <JavaTaskDone id={task.id} next={next ? { id: next.id, title: next.title } : null} />
        </section>
      </article>
    </>
  );
}
