"use client";

import Link from "next/link";
import { card, primaryButton, quietButton, textLink } from "@/components/ui/button";
import { dayKey } from "@/lib/progress";
import { useProgress } from "@/lib/use-progress";

export function NotesList({ lessons }: { lessons: { id: string; href: string; title: string }[] }) {
  const { progress, ready } = useProgress();
  if (!ready) return <p>Loading your notes</p>;
  const written = lessons.filter((lesson) => progress.notes[lesson.id]);
  if (written.length === 0) {
    return (
      <div className={`${card} max-w-[68ch] p-6`}><p className="mb-4">You have no notes yet. Every lesson has a space for them at the end.</p><Link href="/learn" className={primaryButton}>Choose a lesson</Link></div>
    );
  }
  const download = () => {
    const content = written.map((lesson) => `# ${lesson.title}\n\n${progress.notes[lesson.id] ?? ""}`).join("\n\n");
    const url = URL.createObjectURL(new Blob([content], { type: "text/markdown" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `notes-${dayKey(new Date())}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div>
      <button type="button" onClick={download} className={quietButton}>Download notes</button>
      <ul className="mt-6 grid items-start gap-4 lg:grid-cols-2">
        {written.map((lesson) => (
          <li key={lesson.id} className={`${card} p-5`}><h2 className="text-xl"><Link href={lesson.href} className={textLink}>{lesson.title}</Link></h2><p className="mt-2 whitespace-pre-wrap [overflow-wrap:anywhere]">{progress.notes[lesson.id]}</p></li>
        ))}
      </ul>
    </div>
  );
}
