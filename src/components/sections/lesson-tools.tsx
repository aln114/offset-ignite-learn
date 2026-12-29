"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { card, field, primaryButton, quietButton } from "@/components/ui/button";
import { Segments } from "@/components/ui/segments";
import { Inline } from "@/components/ui/inline";
import type { Check } from "@/data/types";
import type { PathPlace, StageGroup } from "@/lib/board";
import type { BoardTrack } from "@/lib/board-types";
import { answerCheck, setNote, setRead } from "@/lib/progress";
import { fixedShuffle } from "@/lib/shuffle";
import { useGroup } from "@/lib/use-group";
import { updateProgress, useProgress } from "@/lib/use-progress";

export function QuickCheck({ id, check }: { id: string; check: Check }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const options = fixedShuffle(check.options.length, id).map((index) => ({ index, option: check.options[index] ?? "" }));
  const correct = chosen === check.answer;
  return (
    <section aria-labelledby="check-yourself" className="mt-10 max-w-[70ch] text-lg border-t border-line pt-8">
      <h2 id="check-yourself" className="text-2xl">Check yourself</h2>
      <fieldset className="mt-3">
        <legend className="mb-3"><Inline text={check.question} /></legend>
        <div className="space-y-2">
          {options.map(({ option, index }) => (
            <label key={option} className="flex min-h-11 items-center gap-3 rounded-[0.625rem] border border-line px-3 py-1.5 transition-colors duration-120 ease-out hover:border-field has-checked:border-action has-checked:bg-tint">
              <input type="radio" name="check" checked={chosen === index} onChange={() => { setChosen(index); updateProgress((current) => answerCheck(current, id, index === check.answer, new Date())); }} className="size-5 shrink-0 accent-action" />
              <span><Inline text={option} /></span>
            </label>
          ))}
        </div>
      </fieldset>
      <p role="status" className="mt-3 min-h-[3.2em]">
        {chosen !== null && (
          <>
            <strong className={correct ? "fade-in text-good" : "text-bad"}>
              {correct && <svg viewBox="0 0 12 12" className="mr-1.5 inline size-4 align-[-0.125em]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M2 6.500l2.700 2.700L10 3.400" className="tick-draw" /></svg>}
              {correct ? "Correct." : "Not quite."}
            </strong>{" "}
            {correct ? <Inline text={check.why} /> : "Pick another answer."}
          </>
        )}
      </p>
    </section>
  );
}

/** The lesson that a button under it has just finished, for the note with Undo on the page that follows. */
let justFinished: { id: string; title: string; to: string } | null = null;

/** Going on finishes a lesson. The note at the top of the next page says so, and can take it back. */
export function FinishedNote() {
  const path = usePathname();
  const { progress } = useProgress();
  const [finished] = useState(() => (justFinished?.to === path ? justFinished : null));
  if (!finished) return null;
  const read = progress.read.includes(finished.id);
  const undo = () => { justFinished = null; updateProgress((current) => setRead(current, finished.id, false, new Date())); };
  return (
    <p role="status" className="mb-4 max-w-[78ch] text-soft print:hidden">
      {read ? <>Saved: you finished &quot;{finished.title}&quot;. <button type="button" onClick={undo} className="relative px-1 underline underline-offset-4 after:absolute after:-inset-2.5 hover:text-ink">Undo</button></> : <>&quot;{finished.title}&quot; is open again.</>}
    </p>
  );
}

interface PageLink { href: string; title: string }

interface Around { track: BoardTrack; stages: Record<string, StageGroup>; firstPath: string; currentId: string; places: Record<string, PathPlace> }

/** The links follow the reader's path. A lesson outside that path leads through its own course. */
export function ReadButton({ currentId: id, track, stages, places, firstPath, course }: Around & { course: { previous: PageLink | null; next: PageLink | null } }) {
  const { title: trackTitle, lessons } = useGroup(track, stages, firstPath);
  const { progress } = useProgress();
  const place = places[progress.path || firstPath];
  const { previous, next } = place ?? course;
  const read = progress.read.includes(id);
  const [justDone, setJustDone] = useState(false);
  const toggle = () => { setJustDone(!read); updateProgress((current) => setRead(current, id, !read, new Date())); };
  const title = lessons.find((lesson) => lesson.id === id)?.title ?? "The last lesson";
  /** A lesson that is already finished keeps its reviews. */
  const finish = (to: string) => () => {
    if (read) return;
    justFinished = { id, title, to };
    updateProgress((current) => setRead(current, id, true, new Date()));
  };
  const done = lessons.filter((lesson) => progress.read.includes(lesson.id)).length;
  return (
    <div className="mt-8">
      <div className="mb-5 max-w-md">
        <Segments lessons={lessons} read={progress.read} nextId={id} />
        <p className="mt-2 text-sm text-soft">{trackTitle}: {done} of {lessons.length} lessons finished</p>
      </div>
      {read ? (
        <p role="status" className="mb-4 flex items-start gap-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-progress text-on-action">
            <svg viewBox="0 0 12 12" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M2 6.500l2.700 2.700L10 3.400" className={justDone ? "tick-draw" : ""} /></svg>
          </span>
          <span><strong>{justDone ? "Saved." : "Done."}</strong>{justDone && " Tomorrow we'll ask you one question about this lesson."}{" "}
          <button type="button" onClick={toggle} className="relative px-1 text-soft underline underline-offset-4 after:absolute after:-inset-2.5 hover:text-ink">Undo</button></span>
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
      {place?.stage && <Link href={place.stage.href} onClick={finish(place.stage.href)} className={primaryButton}>Finish the stage: {place.stage.title}</Link>}
      {next && <Link href={next.href} prefetch onClick={finish(next.href)} className={place?.stage ? quietButton : primaryButton}>{read || place?.stage ? "Next" : "Finish and go on"}: {next.title}</Link>}
      {!read && <button type="button" onClick={toggle} className={next || place?.stage ? quietButton : primaryButton}>Mark as read</button>}
      {previous && <Link href={previous.href} className={quietButton}>Previous: {previous.title}</Link>}
      </div>
    </div>
  );
}

/** On phones and small tablets, progress and the next step stay at the bottom of the screen. */
export function LessonBar({ currentId: id, track, stages, places, firstPath, next: courseNext }: Around & { next: PageLink | null }) {
  const { progress } = useProgress();
  const { lessons } = useGroup(track, stages, firstPath);
  const place = places[progress.path || firstPath];
  const next = place?.stage ? { href: place.stage.href, title: "", label: "Finish stage" } : { ...(place ? place.next : courseNext), label: "Next" };
  const read = progress.read.includes(id);
  return (
    <div className="sticky bottom-0 z-20 -mx-4 mt-6 flex items-center gap-4 border-t border-line bg-sheet px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:-mx-6 sm:px-6 lg:hidden print:hidden">
      <div className="min-w-0 flex-1">
        <p className="mb-1.5 text-sm text-soft">Lesson {lessons.findIndex((lesson) => lesson.id === id) + 1} of {lessons.length}</p>
        <Segments lessons={lessons} read={progress.read} nextId={id} />
      </div>
      {read && next.href
        ? <Link href={next.href} className={`${primaryButton} shrink-0`}>{next.label}{next.title && <span className="sr-only">: {next.title}</span>}</Link>
        : <button type="button" disabled={read} onClick={() => updateProgress((current) => setRead(current, id, true, new Date()))} className={`${quietButton} shrink-0`}>{read ? "Done" : "Mark as read"}</button>}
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
