"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { card, field, quietButton, textLink } from "@/components/ui/button";
import { Inline } from "@/components/ui/inline";

export interface GlossaryEntry { term: string; meaning: string; href: string; lesson: string }

const letterOf = (term: string) => term.charAt(0).toUpperCase();
const onHash = (changed: () => void) => {
  window.addEventListener("hashchange", changed);
  return () => window.removeEventListener("hashchange", changed);
};

/** One letter at a time. The address holds the letter, so that search and bookmarks can point at it. A search looks through all letters. */
export function GlossaryList({ entries }: { entries: GlossaryEntry[] }) {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = entries.filter((entry) => {
    const all = `${entry.term} ${entry.meaning}`.toLowerCase();
    return words.every((word) => all.includes(word));
  });
  const all = [...new Set(entries.map((entry) => letterOf(entry.term)))];
  const hash = useSyncExternalStore(onHash, () => decodeURIComponent(window.location.hash), () => "");
  const open = all.find((letter) => hash === `#letter-${letter}`) ?? all.find((letter) => /[A-Z]/.test(letter)) ?? all[0];
  const searching = words.length > 0;
  const letters = searching ? all.filter((letter) => shown.some((entry) => letterOf(entry.term) === letter)) : open ? [open] : [];
  const next = open ? all[all.indexOf(open) + 1] : undefined;
  return (
    <>
      <label className="block max-w-md font-bold">Find a word
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} className={`${field} mt-1 font-normal`} />
      </label>
      <p role="status" className="mt-3 text-soft">{searching ? `${shown.length} ${shown.length === 1 ? "word" : "words"} found` : `${entries.length} words, one letter at a time`}</p>
      {shown.length === 0 && (
        <p className="mt-4">That word is not in the glossary yet. Try a shorter one, or <button type="button" onClick={() => setQuery("")} className="font-bold text-action underline underline-offset-4">clear the search</button>.</p>
      )}
      {!searching && (
        <nav aria-label="Letters" className="mt-4 flex flex-wrap gap-2">
          {all.map((letter) => <a key={letter} href={`#letter-${letter}`} aria-current={letter === open ? "true" : undefined} className={`${quietButton} min-w-11 justify-center px-0! aria-[current=true]:border-action aria-[current=true]:bg-action aria-[current=true]:text-on-action`}>{letter}</a>)}
        </nav>
      )}
      <div className="mt-6 space-y-6">
        {letters.map((letter) => (
          <section key={letter} id={`letter-${letter}`} aria-labelledby={`head-${letter}`} className={`${card} scroll-mt-24 p-5 sm:p-6`}>
            <h2 id={`head-${letter}`} className="text-2xl">{letter}</h2>
            <dl className="mt-2 divide-y divide-line">
              {shown.filter((entry) => letterOf(entry.term) === letter).map((entry) => (
                <div key={entry.term} className="grid gap-x-6 py-3 md:grid-cols-[14rem_minmax(0,1fr)]">
                  <dt className="font-bold">{entry.term}</dt>
                  <dd className="max-w-[68ch]"><Inline text={entry.meaning} /> <span className="text-sm text-soft">From <Link href={entry.href} className={textLink}>{entry.lesson}</Link></span></dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      {!searching && next && <p className="mt-6"><a href={`#letter-${next}`} onClick={() => window.scrollTo({ top: 0 })} className={quietButton}>Next letter: {next}</a></p>}
    </>
  );
}
