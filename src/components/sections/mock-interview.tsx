"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { card, field, primaryButton, quietButton, textLink } from "@/components/ui/button";
import { Inline } from "@/components/ui/inline";
import type { InterviewQuestion } from "@/data/types";
import { pickQuestions, summarize } from "@/lib/mock";
import { ratings, setRating, type Rating } from "@/lib/progress";
import { updateProgress } from "@/lib/use-progress";
import { ratingLabels } from "./question-list";

export interface MockGroup { id: string; title: string; questions: InterviewQuestion[] }
export interface MockChoice { id: string; title: string; trackIds: string[] }

const counts = [5, 10, 15];
const limits = [{ value: 60, label: "1 minute" }, { value: 120, label: "2 minutes" }, { value: 180, label: "3 minutes" }, { value: 0, label: "No limit" }];
const ratingHelp: Record<Rating, string> = { shaky: "I did not know, or got it wrong", okay: "The main idea was right", solid: "I could explain it to a colleague" };

type Phase = { name: "setup" } | { name: "running"; ids: string[]; index: number; answers: Record<string, Rating> } | { name: "finished"; ids: string[]; answers: Record<string, Rating> };

export function MockInterview({ groups, choices }: { groups: MockGroup[]; choices: MockChoice[] }) {
  const [phase, setPhase] = useState<Phase>({ name: "setup" });
  const [topic, setTopic] = useState("all");
  const [count, setCount] = useState(5);
  const [limit, setLimit] = useState(120);
  const topics = groups.map((group) => ({ id: group.id, title: group.title, questionIds: group.questions.map((question) => question.id) }));
  const wanted = choices.find((choice) => choice.id === topic)?.trackIds ?? (topic === "all" ? topics.map(({ id }) => id) : [topic]);
  const pool = topics.filter(({ id }) => wanted.includes(id));
  const available = pool.reduce((total, item) => total + item.questionIds.length, 0);
  const start = () => setPhase({ name: "running", ids: pickQuestions(pool, count), index: 0, answers: {} });

  if (phase.name === "setup") {
    return (
      <form onSubmit={(event) => { event.preventDefault(); start(); }} className={`${card} max-w-3xl p-5 sm:p-8`}>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="font-bold">Topics
            <select value={topic} onChange={(event) => setTopic(event.target.value)} className={`${field} mt-1 font-normal`}>
              <option value="all">Everything</option>
              <optgroup label="For a job">{choices.map((choice) => <option key={choice.id} value={choice.id}>{choice.title}</option>)}</optgroup>
              <optgroup label="One topic">{groups.map((group) => <option key={group.id} value={group.id}>{group.title}</option>)}</optgroup>
            </select>
          </label>
          <label className="font-bold">Questions
            <select value={count} onChange={(event) => setCount(Number(event.target.value))} className={`${field} mt-1 font-normal`}>
              {counts.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="font-bold">Time for each
            <select value={limit} onChange={(event) => setLimit(Number(event.target.value))} className={`${field} mt-1 font-normal`}>
              {limits.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
        </div>
        <p className="mt-5 max-w-[68ch]">Answer each question out loud, as if somebody sat across from you. Then open our answer, compare, and rate yourself honestly. Nobody else sees it.</p>
        {available < count && <p role="status" className="mt-3 text-soft">There are {available} questions on this topic, so the interview will be shorter.</p>}
        <button type="submit" className={`${primaryButton} mt-5`}>Start the interview</button>
      </form>
    );
  }

  if (phase.name === "running") {
    const id = phase.ids[phase.index];
    const group = groups.find((item) => item.questions.some((question) => question.id === id));
    const question = group?.questions.find((item) => item.id === id);
    if (!id || !group || !question) return null;
    const rate = (rating: Rating) => {
      updateProgress((current) => setRating(current, id, rating, new Date()));
      const answers = { ...phase.answers, [id]: rating };
      setPhase(phase.index + 1 < phase.ids.length ? { ...phase, index: phase.index + 1, answers } : { name: "finished", ids: phase.ids, answers });
    };
    return (
      <QuestionCard key={id} topic={group.title} question={question} limit={limit} position={`Question ${phase.index + 1} of ${phase.ids.length}`} onRate={rate}
        onStop={() => setPhase(Object.keys(phase.answers).length > 0 ? { name: "finished", ids: phase.ids, answers: phase.answers } : { name: "setup" })} />
    );
  }

  return <Summary groups={groups} answers={phase.answers} onAgain={start} onChange={() => setPhase({ name: "setup" })} />;
}

function QuestionCard({ topic, question, limit, position, onRate, onStop }: { topic: string; question: InterviewQuestion; limit: number; position: string; onRate: (rating: Rating) => void; onStop: () => void }) {
  const [open, setOpen] = useState(false);
  const [left, setLeft] = useState(limit);
  const heading = useRef<HTMLHeadingElement>(null);
  const answer = useRef<HTMLHeadingElement>(null);

  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => { if (open) answer.current?.focus(); }, [open]);
  useEffect(() => {
    if (limit === 0 || open) return;
    // Counting from a fixed end time stays right when the browser slows down a hidden tab.
    const end = Date.now() + limit * 1000;
    const timer = setInterval(() => setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 250);
    return () => clearInterval(timer);
  }, [limit, open]);

  const over = limit > 0 && left === 0;
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  return (
    <section aria-labelledby="mock-question" className={`${card} max-w-3xl p-5 sm:p-8`}>
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-soft">{position}, {topic}</p>
        {limit > 0 && !open && <p role="timer" aria-label="Time left" className={`text-2xl font-bold tabular-nums ${left <= 15 ? "text-bad" : ""}`}>{clock}</p>}
      </div>
      <h2 ref={heading} tabIndex={-1} id="mock-question" className="mt-3 text-2xl outline-none sm:text-3xl"><Inline text={question.question} /></h2>
      <p role="status" className="mt-3 min-h-[1.6em] text-soft">{open ? "" : over ? "Time is up. Finish your sentence, then compare." : limit > 0 && left <= 15 ? "Fifteen seconds left." : ""}</p>
      {open ? (
        <div className="mt-2 border-t border-line pt-5">
          <h3 ref={answer} tabIndex={-1} className="text-xl outline-none">Our answer</h3>
          <div className="mt-2 max-w-[68ch] space-y-3">
            {question.answer.map((paragraph) => <p key={paragraph}><Inline text={paragraph} /></p>)}
            <p><strong>They may ask next:</strong> <Inline text={question.followUp} /></p>
          </div>
          <fieldset className="mt-6">
            <legend className="mb-2 font-bold">How did it go?</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {ratings.map((rating) => (
                <button key={rating} type="button" onClick={() => onRate(rating)} className="min-h-11 rounded-lg border border-field px-4 py-3 text-left hover:border-action hover:bg-tint">
                  <strong className="block">{ratingLabels[rating]}</strong><span className="text-sm text-soft">{ratingHelp[rating]}</span>
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => setOpen(true)} className={primaryButton}>Show the answer</button>
          <button type="button" onClick={onStop} className={quietButton}>End the interview</button>
        </div>
      )}
    </section>
  );
}

function Summary({ groups, answers, onAgain, onChange }: { groups: MockGroup[]; answers: Record<string, Rating>; onAgain: () => void; onChange: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  const results = summarize(groups.map(({ id, title, questions }) => ({ id, title, questionIds: questions.map((question) => question.id) })), answers);
  const weak = results.filter((result) => result.weak);
  const all = Object.values(answers);
  return (
    <section aria-labelledby="mock-summary" className={`${card} max-w-3xl p-5 sm:p-8`}>
      <h2 ref={heading} tabIndex={-1} id="mock-summary" className="text-2xl outline-none sm:text-3xl">How it went</h2>
      <p className="mt-2">You answered {all.length} {all.length === 1 ? "question" : "questions"}: {ratings.map((rating) => `${all.filter((item) => item === rating).length} ${rating}`).join(", ")}.</p>
      {weak.length > 0 ? (
        <>
          <h3 className="mt-6 text-xl">Work on these first</h3>
          <ul className="mt-2 divide-y divide-line">
            {weak.map((result) => (
              <li key={result.topicId} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
                <strong>{result.title}</strong>
                <span className="flex flex-wrap gap-x-5"><Link href={`/learn/${result.topicId}`} className={textLink}>Read the lessons</Link><Link href={`/cheat-sheets/${result.topicId}`} className={textLink}>Open the cheat sheet</Link></span>
              </li>
            ))}
          </ul>
        </>
      ) : <p className="mt-4">No weak topic this time. Try more questions, or less time for each.</p>}
      <h3 className="mt-6 text-xl">All topics</h3>
      <ul className="mt-2 divide-y divide-line">
        {results.map((result) => <li key={result.topicId} className="flex flex-wrap justify-between gap-x-6 py-2"><span>{result.title}</span><span className="text-soft">{result.ratings.map((rating) => ratingLabels[rating]).join(", ")}</span></li>)}
      </ul>
      <p className="mt-4 text-soft">Your ratings are saved. The questions come back on your Today page when it is time to review them.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={onAgain} className={primaryButton}>Another round</button>
        <button type="button" onClick={onChange} className={quietButton}>Change the settings</button>
      </div>
    </section>
  );
}
