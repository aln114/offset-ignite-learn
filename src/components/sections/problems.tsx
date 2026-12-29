"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { card, field, quietButton, textLink } from "@/components/ui/button";
import type { Problem } from "@/data/types";
import { levelNames, problemHref, problemStep } from "@/lib/problems";
import { toggleStep } from "@/lib/progress";
import { updateProgress, useProgress } from "@/lib/use-progress";

export function ProblemList({ problems }: { problems: Problem[] }) {
  const { progress, ready } = useProgress();
  return (
    <ul className="divide-y divide-line">
      {problems.map((problem) => {
        const id = problemStep(problem.slug);
        return (
          <li key={problem.slug} className="flex min-h-12 items-center gap-1">
            <label className="grid size-11 shrink-0 place-items-center">
              <input type="checkbox" disabled={!ready} checked={progress.steps.includes(id)} onChange={() => updateProgress((current) => toggleStep(current, id, new Date()))} className="size-5 accent-action" />
              <span className="sr-only">Solved: {problem.name}</span>
            </label>
            <a href={problemHref(problem)} target="_blank" rel="noopener noreferrer" className={`${textLink} min-w-0 flex-1 py-2.5`}>{problem.name}<span className="sr-only"> on LeetCode, opens a new tab</span></a>
            <span className="text-sm text-soft">{levelNames[problem.level]}</span>
          </li>
        );
      })}
    </ul>
  );
}

export interface ProblemGroup { id: string; track: string; lesson: string; href: string; problems: Problem[] }
type LevelChoice = "all" | Problem["level"];
type StateChoice = "all" | "open" | "solved";

export function ProblemSheet({ groups }: { groups: ProblemGroup[] }) {
  const { progress, ready } = useProgress();
  const [level, setLevel] = useState<LevelChoice>("all");
  const [state, setState] = useState<StateChoice>("all");
  const [query, setQuery] = useState("");
  const topics = [...new Set(groups.map((group) => group.track))];
  const [topic, setTopic] = useState(topics[0] ?? "all");
  const sheet = useRef<HTMLDivElement>(null);
  const solved = (problem: Problem) => progress.steps.includes(problemStep(problem.slug));
  const all = new Map(groups.flatMap((group) => group.problems.map((problem) => [problem.slug, problem] as const)));
  const done = [...all.values()].filter(solved).length;
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = groups
    .filter((group) => words.length > 0 || topic === "all" || group.track === topic)
    .map((group) => ({ ...group, problems: group.problems.filter((problem) =>
      (level === "all" || problem.level === level) && (state === "all" || solved(problem) === (state === "solved")) &&
      words.every((word) => `${problem.name} ${group.lesson} ${group.track}`.toLowerCase().includes(word))) }))
    .filter((group) => group.problems.length > 0);
  const tracks = [...new Set(shown.map((group) => group.track))];
  const reset = () => { setLevel("all"); setState("all"); setQuery(""); setTopic("all"); };
  const next = topic === "all" || words.length > 0 ? undefined : topics[topics.indexOf(topic) + 1];
  return (
    <>
      <div ref={sheet} tabIndex={-1} className={`${card} scroll-mt-24 p-5 outline-none sm:p-6`}>
        <p className="text-xl font-bold">{ready ? `${done} of ${all.size} problems solved` : "Loading your progress"}</p>
        <progress value={done} max={all.size} aria-label="Problems solved" className="mt-3 block h-2 w-full appearance-none overflow-hidden rounded-full bg-line [&::-moz-progress-bar]:bg-action [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-action" />
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="font-bold">Find a problem<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} className={`${field} mt-1 font-normal`} /></label>
          <label className="font-bold">Topic
            <select value={topic} onChange={(event) => setTopic(event.target.value)} className={`${field} mt-1 font-normal`}>
              {topics.map((name) => <option key={name}>{name}</option>)}<option value="all">All topics</option>
            </select>
          </label>
          <label className="font-bold">Level
            <select value={level} onChange={(event) => setLevel(event.target.value as LevelChoice)} className={`${field} mt-1 font-normal`}>
              <option value="all">All levels</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
            </select>
          </label>
          <label className="font-bold">Show
            <select value={state} onChange={(event) => setState(event.target.value as StateChoice)} className={`${field} mt-1 font-normal`}>
              <option value="all">All problems</option><option value="open">Not solved yet</option><option value="solved">Solved</option>
            </select>
          </label>
        </div>
      </div>
      {shown.length === 0 && (
        <p role="status" className="mt-6">No problem fits this choice. <button type="button" onClick={reset} className={`${textLink} min-h-11`}>Show all problems</button></p>
      )}
      {tracks.map((track) => (
        <section key={track} className="mt-10">
          <h2 className="mb-4 text-2xl">{track}</h2>
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {shown.filter((group) => group.track === track).map((group) => (
              <section key={group.id} className={`${card} p-5`}>
                <h3 className="text-lg">{group.lesson}</h3>
                <p className="mb-2"><Link href={group.href} className={`${textLink} inline-flex min-h-11 items-center`}>Read the lesson<span className="sr-only"> {group.lesson}</span></Link></p>
                <ProblemList problems={group.problems} />
              </section>
            ))}
          </div>
        </section>
      ))}
      {next && <p className="mt-8"><button type="button" onClick={() => { setTopic(next); sheet.current?.focus({ preventScroll: true }); sheet.current?.scrollIntoView(); }} className={quietButton}>Next topic: {next}</button></p>}
    </>
  );
}
