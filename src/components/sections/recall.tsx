"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { card, primaryButton, quietButton, textLink } from "@/components/ui/button";
import { Inline } from "@/components/ui/inline";
import type { LessonCheck } from "@/lib/board";
import { answerCheck, setTested } from "@/lib/progress";
import { dueLessons, isClosed, type ProjectSteps } from "@/lib/schedule";
import { fixedShuffle } from "@/lib/shuffle";
import { updateProgress, useProgress } from "@/lib/use-progress";

const ROUND = 10;
const PASS = 80;

/** Asks one question after another. Only the first answer to each one counts. */
function Questions({ items, onDone }: { items: LessonCheck[]; onDone: (missed: LessonCheck[]) => void }) {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [missed, setMissed] = useState<LessonCheck[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const item = items[index];

  useEffect(() => { if (index > 0) heading.current?.focus(); }, [index]);
  if (!item) return null;

  const choose = (option: number) => {
    const correct = option === item.answer;
    setChosen(option);
    if (!correct) setMissed([...missed, item]);
    updateProgress((current) => answerCheck(current, item.id, correct, new Date()));
  };
  const goOn = () => {
    if (index + 1 === items.length) return onDone(missed);
    setChosen(null);
    setIndex(index + 1);
  };
  return (
    <section aria-labelledby="question" className={`${card} max-w-[78ch] p-5 sm:p-8`}>
      <p className="text-soft">Question {index + 1} of {items.length}</p>
      <h2 ref={heading} tabIndex={-1} id="question" className="mt-2 text-xl outline-none"><Inline text={item.question} /></h2>
      <ul aria-labelledby="question" className="mt-4 space-y-2">
        {fixedShuffle(item.options.length, item.id).map((option) => {
          const mark = chosen === null ? "" : option === item.answer ? "Right answer" : option === chosen ? "Your answer" : "";
          return (
            <li key={option}>
              <button
                type="button" disabled={chosen !== null} onClick={() => choose(option)}
                className={`flex min-h-11 w-full items-center justify-between gap-4 rounded-lg border px-3 py-2 text-left ${mark === "Right answer" ? "border-good" : mark ? "border-bad" : "border-line"} ${chosen === null ? "hover:border-field" : ""}`}
              >
                <span><Inline text={item.options[option] ?? ""} /></span>
                {mark && <span className={`shrink-0 text-sm font-bold ${mark === "Right answer" ? "text-good" : "text-bad"}`}>{mark}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div role="status" className="mt-4 min-h-[3.2em]">
        {chosen !== null && <p><strong className={chosen === item.answer ? "text-good" : "text-bad"}>{chosen === item.answer ? "Correct." : "Not quite."}</strong> <Inline text={item.why} /></p>}
      </div>
      {chosen !== null && (
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <button type="button" onClick={goOn} className={primaryButton}>{index + 1 === items.length ? "See the result" : "Next question"}</button>
          <Link href={item.href} className={textLink}>Lesson: {item.title}</Link>
        </div>
      )}
    </section>
  );
}

function ReadAgain({ missed }: { missed: LessonCheck[] }) {
  return (
    <>
      <h3 className="mt-6 text-lg">Read these again</h3>
      <ul className="mt-1 list-disc pl-5">{missed.map((item) => <li key={item.id} className="py-1"><Link href={item.href} className={textLink}>{item.title}</Link></li>)}</ul>
    </>
  );
}

const pick = (checks: LessonCheck[]) => fixedShuffle(checks.length, `${Date.now()}`).flatMap((index) => checks[index] ?? []).slice(0, ROUND);

/** Ten questions from the lessons of a stage. */
export function StageTest({ stage, checks, project, next }: { stage: string; checks: LessonCheck[]; project: ProjectSteps | null; next: { href: string; title: string } | null }) {
  const { progress } = useProgress();
  const [items, setItems] = useState<LessonCheck[] | null>(null);
  const [missed, setMissed] = useState<LessonCheck[] | null>(null);
  const best = progress.tests[stage];
  // The test leads once the lessons are read and the project is built or skipped.
  const turn = checks.every((check) => progress.read.includes(check.id)) && (!project || isClosed(progress, project));
  const start = () => { setMissed(null); setItems(pick(checks)); };

  if (items && !missed) {
    return <Questions items={items} onDone={(wrong) => {
      setMissed(wrong);
      updateProgress((current) => setTested(current, stage, Math.round(((items.length - wrong.length) / items.length) * 100), new Date()));
    }} />;
  }
  const right = items && missed ? items.length - missed.length : 0;
  const passed = items !== null && (right / items.length) * 100 >= PASS;
  return (
    <div className={`${card} max-w-[78ch] p-5 sm:p-8`}>
      {items && missed ? (
        <div role="status">
          <p className="text-xl font-bold">{right} of {items.length} right. {passed ? "You passed this stage." : "Not passed yet."}</p>
          <p className="mt-1 text-soft">{passed ? "Go on when you are ready." : "That is normal. Read the lessons below again, and try once more tomorrow."}</p>
          {missed.length > 0 && <ReadAgain missed={missed} />}
        </div>
      ) : (
        <p>{Math.min(ROUND, checks.length)} questions from the lessons of this stage, chosen anew each time. You pass with {PASS} percent.{best !== undefined && ` Your best result so far: ${best} percent.`}</p>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={start} className={passed || (!turn && !items) ? quietButton : primaryButton}>{items || best !== undefined ? "Take the test again" : "Start the test"}</button>
        {next && <Link href={next.href} className={passed ? primaryButton : quietButton}>Next stage: {next.title}</Link>}
      </div>
    </div>
  );
}

const isChecks = (value: unknown): value is LessonCheck[] => Array.isArray(value) && value.every((item) => typeof item === "object" && item !== null && "id" in item && "options" in item && "answer" in item);

/** Lessons that are due today, ten at a time. */
export function Review() {
  const { progress, ready } = useProgress();
  const [checks, setChecks] = useState<LessonCheck[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [items, setItems] = useState<LessonCheck[] | null>(null);
  const [missed, setMissed] = useState<LessonCheck[] | null>(null);

  useEffect(() => {
    const stop = new AbortController();
    fetch("/checks.json", { signal: stop.signal })
      .then((response) => response.json())
      .then((data: unknown) => (isChecks(data) ? setChecks(data) : setFailed(true)))
      .catch(() => { if (!stop.signal.aborted) setFailed(true); });
    return () => stop.abort();
  }, []);

  if (failed) return <p>The questions could not be loaded. Check your connection and open this page again.</p>;
  if (!ready || !checks) return <p className="text-soft">Loading your reviews</p>;
  if (items && !missed) return <Questions items={items} onDone={setMissed} />;

  const due = dueLessons(progress, new Date()).flatMap((id) => checks.find((item) => item.id === id) ?? []);
  const start = () => { setMissed(null); setItems(due.slice(0, ROUND)); };
  return (
    <div className={`${card} max-w-[78ch] p-5 sm:p-8`}>
      {items && missed && (
        <div role="status" className="mb-6">
          <p className="text-xl font-bold">{items.length - missed.length} of {items.length} right.</p>
          <p className="mt-1 text-soft">Right answers come back later. Wrong ones come back tomorrow.</p>
          {missed.length > 0 && <ReadAgain missed={missed} />}
        </div>
      )}
      {due.length > 0 ? (
        <>
          <p><strong>{due.length} {due.length === 1 ? "lesson is" : "lessons are"} due.</strong> {due.length > ROUND && `You get ${ROUND} at a time. `}Try to remember before you look at the answers.</p>
          <button type="button" onClick={start} className={`${primaryButton} mt-4`}>{items ? "Go on" : "Start"}</button>
        </>
      ) : (
        <>
          <p>Nothing {items ? "more " : ""}is due today. A lesson comes back one day after you mark it as read, then after a week, and then after a month.</p>
          <Link href="/" className={`${quietButton} mt-4`}>Back to Today</Link>
        </>
      )}
    </div>
  );
}
