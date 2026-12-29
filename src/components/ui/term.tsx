import Link from "next/link";
import { anchor } from "@/lib/anchor";
import type { FoundTerm } from "@/lib/terms";
import { textLink } from "./button";
import { Inline } from "./inline";

/** A word with a dotted line. A tap or Enter opens its meaning, and Escape or a tap elsewhere closes it. The browser does the work. */
function Term({ term, words }: { term: FoundTerm["term"]; words: string }) {
  const id = `term-${anchor(term.term)}`;
  return (
    <>
      <button type="button" popoverTarget={id} style={{ anchorName: `--${id}` }} className="cursor-help rounded-sm underline decoration-action decoration-dotted decoration-2 underline-offset-4 hover:bg-tint">
        {words}
      </button>
      <span id={id} popover="auto" style={{ positionAnchor: `--${id}` }} className="term-card rounded-lg border border-line bg-sheet p-4 text-base text-ink shadow-lg">
        <strong className="block">{term.term}</strong>
        <span className="mt-1 block"><Inline text={term.meaning} /></span>
        <Link href={`/learn/${term.lesson}`} className={`${textLink} mt-1 inline-flex min-h-11 items-center`}>Open the lesson</Link>
      </span>
    </>
  );
}

/** Text with `backticks` as code and glossary words that can be opened. */
export function TextWithTerms({ text, terms = [] }: { text: string; terms?: FoundTerm[] }) {
  const endOf = (found?: FoundTerm) => (found ? found.at + found.words.length : 0);
  const parts = terms.map((found, index) => (
    <span key={found.at}><Inline text={text.slice(endOf(terms[index - 1]), found.at)} /><Term term={found.term} words={found.words} /></span>
  ));
  return <>{parts}<Inline text={text.slice(endOf(terms.at(-1)))} /></>;
}
