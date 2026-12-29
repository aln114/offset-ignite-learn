"use client";

import Link from "next/link";
import { useState } from "react";
import { card, field, primaryButton, quietButton } from "@/components/ui/button";
import { Inline } from "@/components/ui/inline";
import type { Check } from "@/data/types";
import type { PathPlace } from "@/lib/board";
import { answerCheck, setNote, setRead } from "@/lib/progress";
import { fixedShuffle } from "@/lib/shuffle";
import { updateProgress, useProgress } from "@/lib/use-progress";

export function QuickCheck({ id, check }: { id: string; check: Check }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const options = fixedShuffle(check.options.length, id).map((index) => ({ index, option: check.options[index] ?? "" }));
  const correct = chosen === check.answer;
  return (
    <section aria-labelledby="check-yourself" className="mt-10 border-t border-line pt-8">
      <h2 id="check-yourself" className="text-2xl">Check yourself</h2>
      <fieldset className="mt-3">
        <legend className="mb-3"><Inline text={check.question} /></legend>
        <div className="space-y-2">
          {options.map(({ option, index }) => (
            <label key={option} className="flex min-h-11 items-center gap-3 rounded-lg border border-line px-3 py-1.5 hover:border-field has-checked:border-action has-checked:bg-tint">
              <input type="radio" name="check" checked={chosen === index} onChange={() => { setChosen(index); updateProgress((current) => answerCheck(current, id, index === check.answer, new Date())); }} className="size-5 shrink-0 accent-action" />
              <span><Inline text={option} /></span>
            </label>
          ))}
        </div>
      </fieldset>
      <p role="status" className="mt-3 min-h-[3.2em]">
        {chosen !== null && (
          <>
            <strong className={correct ? "text-good" : "text-bad"}>{correct ? "Correct." : "Not quite."}</strong>{" "}
            {correct ? <Inline text={check.why} /> : "Pick another answer."}
          </>
        )}
      </p>
    </section>
  );
}

interface PageLink { href: string; title: string }

interface ReadButtonProps { id: string; course: { previous: PageLink | null; next: PageLink | null }; places: Record<string, PathPlace>; firstPath: string }

/** The links follow the reader's path. A lesson outside that path leads through its own course. */
export function ReadButton({ id, course, places, firstPath }: ReadButtonProps) {
  const { progress } = useProgress();
  const place = places[progress.path || firstPath];
  const { previous, next } = place ?? course;
  const read = progress.read.includes(id);
  const toggle = () => updateProgress((current) => setRead(current, id, !read, new Date()));
  return (
    <div className="mt-8 flex flex-wrap items-center gap-3">
      <button type="button" onClick={toggle} aria-pressed={read} className={read ? quietButton : primaryButton}>
        {read ? "Read. Mark as unread" : "Mark as read"}
      </button>
      {previous && <Link href={previous.href} className={quietButton}>Previous: {previous.title}</Link>}
      {place?.stage && <Link href={place.stage.href} className={read ? primaryButton : quietButton}>Finish the stage: {place.stage.title}</Link>}
      {next && <Link href={next.href} prefetch className={read && !place?.stage ? primaryButton : quietButton}>Next: {next.title}</Link>}
    </div>
  );
}

export function NoteEditor({ id }: { id: string }) {
  const { progress, ready } = useProgress();
  return (
    <section className={`${card} mt-4 p-5 sm:p-8`}>
      <label htmlFor="your-notes" className="mb-1 block text-2xl font-bold tracking-tight">Your notes</label>
      <p id="note-help" className="mb-3 text-soft">Saved in this browser as you type. Do not store passwords here.</p>
      <textarea
        id="your-notes" aria-describedby="note-help" rows={5} maxLength={5000} disabled={!ready}
        value={progress.notes[id] ?? ""}
        onChange={(event) => { const { value } = event.target; updateProgress((current) => setNote(current, id, value)); }}
        className={field}
      />
    </section>
  );
}
