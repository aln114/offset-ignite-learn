"use client";

import { useState } from "react";
import type { Opener } from "@/data/types";

/** A story and a guess before the lesson. Guessing first makes the answer stick, even when the guess was wrong. */
export function OpenerGuess({ opener }: { opener: Opener }) {
  const [chosen, setChosen] = useState<number | null>(null);
  return (
    <fieldset>
      <legend className="max-w-[60ch] text-xl leading-snug sm:text-2xl">{opener.story} <strong>{opener.question}</strong></legend>
      <div className="mt-4 grid gap-2 md:grid-cols-3">
        {opener.options.map((option, index) => (
          <label key={option} className="flex min-h-12 items-center gap-3 rounded-lg border border-field bg-sheet px-3 py-2 hover:border-ink has-checked:border-action has-checked:bg-tint">
            <input type="radio" name="guess" checked={chosen === index} onChange={() => setChosen(index)} className="size-5 shrink-0 accent-action" />{option}
          </label>
        ))}
      </div>
      <p role="status" className="mt-3 min-h-20 max-w-[68ch] sm:min-h-14">
        {chosen === null ? <span className="text-soft">Take a guess. It does not matter if it is wrong.</span> : <><strong className={chosen === opener.answer ? "text-good" : ""}>{chosen === opener.answer ? "Yes." : `Good guess, but it is "${opener.options[opener.answer]}".`}</strong> {opener.why}</>}
      </p>
    </fieldset>
  );
}
