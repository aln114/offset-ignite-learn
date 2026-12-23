"use client";

import { useState } from "react";
import { ToyBox } from "@/components/toys";
import { card } from "@/components/ui/button";
import type { Opener } from "@/data/types";

/** Stands beside the lesson, so that the text can be read without interruption. */
export function OpenerPanel({ opener }: { opener: Opener }) {
  return (
    <section aria-labelledby="try-it" className={`${card} scroll-mt-22 p-4 sm:p-5`}>
      <h2 id="try-it" className="text-xl">{opener.toyTitle}</h2>
      <div className="mt-2"><OpenerGuess opener={opener} /></div>
      <div className="mt-4 border-t border-line pt-4"><ToyBox id={opener.toy} /></div>
    </section>
  );
}

/** A story and a guess before the lesson. Guessing first makes the answer stick, even when the guess was wrong. */
function OpenerGuess({ opener }: { opener: Opener }) {
  const [chosen, setChosen] = useState<number | null>(null);
  return (
    <fieldset>
      <legend className="max-w-[60ch]">{opener.story} <strong>{opener.question}</strong></legend>
      <div className="mt-3 grid gap-2">
        {opener.options.map((option, index) => (
          <label key={option} className="flex min-h-11 items-center gap-3 rounded-lg border border-field bg-sheet px-3 py-1.5 hover:border-ink has-checked:border-action has-checked:bg-tint">
            <input type="radio" name="guess" checked={chosen === index} onChange={() => setChosen(index)} className="size-5 shrink-0 accent-action" />{option}
          </label>
        ))}
      </div>
      <p role="status" className="mt-3 max-w-[68ch]">
        {chosen === null ? <span className="text-soft">Take a guess. It does not matter if it is wrong.</span> : <><strong className={chosen === opener.answer ? "text-good" : ""}>{chosen === opener.answer ? "Yes." : `Good guess, but it is "${opener.options[opener.answer]}".`}</strong> {opener.why}</>}
      </p>
    </fieldset>
  );
}
