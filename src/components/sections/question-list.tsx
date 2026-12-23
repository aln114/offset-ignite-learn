"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { card, field, quietButton } from "@/components/ui/button";
import { Inline } from "@/components/ui/inline";
import type { InterviewQuestion } from "@/data/types";
import { ratings, setRating, type Rating } from "@/lib/progress";
import { dueQuestions } from "@/lib/schedule";
import { updateProgress, useProgress } from "@/lib/use-progress";

export interface QuestionGroup { id: string; title: string; questions: InterviewQuestion[] }

export const ratingLabels: Record<Rating, string> = { shaky: "Shaky", okay: "Okay", solid: "Solid" };
type Show = "all" | "unrated" | "due" | Rating;
const showOptions: { value: Show; label: string }[] = [
  { value: "all", label: "Any confidence" }, { value: "unrated", label: "Not rated yet" }, { value: "due", label: "Due for review" },
  { value: "shaky", label: "Shaky" }, { value: "okay", label: "Okay" }, { value: "solid", label: "Solid" },
];

const pickRandom = <T,>(items: T[]): T | undefined => items[Math.floor(Math.random() * items.length)];

function onAddressChange(listener: () => void) {
  window.addEventListener("hashchange", listener);
  window.addEventListener("popstate", listener);
  return () => {
    window.removeEventListener("hashchange", listener);
    window.removeEventListener("popstate", listener);
  };
}

export function QuestionList({ groups }: { groups: QuestionGroup[] }) {
  const { progress, ready } = useProgress();
  const linkedTrack = useSyncExternalStore(onAddressChange, () => new URLSearchParams(window.location.search).get("track") ?? "", () => "");
  const linkedShow = useSyncExternalStore(onAddressChange, () => new URLSearchParams(window.location.search).get("show") ?? "", () => "");
  const linkedQuestion = useSyncExternalStore(onAddressChange, () => window.location.hash.slice(1), () => "");
  const [pickedTrack, setPickedTrack] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [pickedShow, setShow] = useState<Show | null>(null);
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const list = useRef<HTMLDivElement>(null);

  const show = pickedShow ?? showOptions.find((option) => option.value === linkedShow)?.value ?? "all";
  const wanted = pickedTrack ?? linkedTrack;
  const track = groups.some((group) => group.id === wanted) ? wanted : "all";
  // Questions rated during this visit stay in the list, so it does not jump while you work through it.
  const [due, setDue] = useState<string[] | null>(null);
  if (ready && show === "due" && due === null) setDue(dueQuestions(progress, new Date()));
  if (show !== "due" && due !== null) setDue(null);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = groups
    .filter((group) => track === "all" || group.id === track)
    .map((group) => ({
      ...group,
      questions: group.questions.filter((item) => {
        const rating = progress.ratings[item.id];
        const matchesRating = show === "all" || (show === "due" ? (due ?? []).includes(item.id) : show === "unrated" ? !rating : rating === show);
        const haystack = `${item.question} ${item.answer.join(" ")}`.toLowerCase();
        return matchesRating && words.every((word) => haystack.includes(word));
      }),
    }))
    .filter((group) => group.questions.length > 0);
  const shown = visible.flatMap((group) => group.questions);

  const reset = () => { setPickedTrack("all"); setQuery(""); setShow("all"); };

  // A link to a question must reveal it even when filters would hide it.
  useEffect(() => {
    const reveal = () => {
      const id = window.location.hash.slice(1);
      if (!groups.some((group) => group.questions.some((item) => item.id === id))) return;
      setPickedTrack("all");
      setQuery("");
      setShow("all");
      setToggled((current) => ({ ...current, [id]: true }));
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    };
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [groups]);

  const pickOne = () => {
    const choice = pickRandom(shown);
    if (!choice) return;
    setToggled((current) => ({ ...current, [choice.id]: false }));
    const summary = list.current?.querySelector<HTMLElement>(`#${CSS.escape(choice.id)} summary`);
    summary?.scrollIntoView({ block: "center" });
    summary?.focus();
  };

  return (
    <>
      <div className={`${card} grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-[1fr_13rem_13rem_auto] lg:items-end`}>
        <label className="font-bold">Find a question
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} className={`${field} mt-1 font-normal`} />
        </label>
        <label className="font-bold">Topic
          <select value={track} onChange={(event) => setPickedTrack(event.target.value)} className={`${field} mt-1 font-normal`}>
            <option value="all">All topics</option>
            {groups.map((group) => <option key={group.id} value={group.id}>{group.title}</option>)}
          </select>
        </label>
        <label className="font-bold">Confidence
          <select value={show} onChange={(event) => setShow(showOptions.find((option) => option.value === event.target.value)?.value ?? "all")} className={`${field} mt-1 font-normal`}>
            {showOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
        <button type="button" onClick={pickOne} disabled={shown.length === 0} className={`${quietButton} self-end`}>Pick one for me</button>
      </div>
      <p role="status" className="mt-4 text-soft">{shown.length} {shown.length === 1 ? "question" : "questions"}</p>
      {shown.length === 0 && (
        <p className="mt-6">{show === "due" ? "Nothing is due for review right now." : "No questions match these filters."} <button type="button" onClick={reset} className="font-bold text-action underline underline-offset-4">Show all questions</button></p>
      )}
      <div ref={list} className="mt-4 space-y-8">
        {visible.map((group) => (
          <section key={group.id} aria-labelledby={`group-${group.id}`}>
            <h2 id={`group-${group.id}`} className="mb-3 text-xl">{group.title}</h2>
            <ul className={`${card} divide-y divide-line`}>
              {group.questions.map((item) => {
                const rating = progress.ratings[item.id];
                return (
                  <li key={item.id} id={item.id} className="px-5">
                    <details open={toggled[item.id] ?? linkedQuestion === item.id} onToggle={(event) => {
                      const { open } = event.currentTarget;
                      setToggled((current) => ((current[item.id] ?? linkedQuestion === item.id) === open ? current : { ...current, [item.id]: open }));
                    }}>
                      <summary className="py-4 marker:text-soft">
                        <h3 className="inline text-lg leading-snug font-bold tracking-normal"><Inline text={item.question} /></h3>
                        {rating && <span className="ml-2 rounded-full bg-tint px-2.5 py-0.5 text-sm">{ratingLabels[rating]}</span>}
                      </summary>
                      <div className="max-w-[72ch] space-y-3 pb-5 pl-4">
                        {item.answer.map((paragraph) => <p key={paragraph}><Inline text={paragraph} /></p>)}
                        <p><strong>They may ask next:</strong> <Inline text={item.followUp} /></p>
                        <fieldset className="flex flex-wrap items-center gap-x-4">
                          <legend className="float-left mr-4 font-bold leading-[2.75rem]">How did that feel?</legend>
                          {/* onClick also fires for the answer that is already chosen, which gives it today's date. */}
                          {ratings.map((value) => (
                            <label key={value} className="flex min-h-11 items-center gap-2">
                              <input type="radio" name={`rate-${item.id}`} checked={rating === value} readOnly onClick={() => updateProgress((current) => setRating(current, item.id, value, new Date()))} className="size-5 accent-action" />
                              {ratingLabels[value]}
                            </label>
                          ))}
                        </fieldset>
                      </div>
                    </details>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
