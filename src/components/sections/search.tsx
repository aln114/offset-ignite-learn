"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { field, quietButton } from "@/components/ui/button";
import { parseItems, searchItems, suggestQuery, type SearchItem } from "@/lib/search";

type Load = { status: "idle" | "loading" | "failed" } | { status: "ready"; items: SearchItem[] };

function ResultLink({ item, onClick }: { item: SearchItem; onClick: () => void }) {
  const props = { href: item.href, onClick, className: "block px-2 py-3 hover:bg-sheet focus-visible:-outline-offset-2" };
  const content = (
    <>
      <span className="block font-bold">{item.title}</span>
      <span className="block text-base text-soft">{item.kind}: {item.detail}</span>
    </>
  );
  // Next's Link does not fire hashchange, which the interview page uses to open a question.
  return item.href.includes("#") ? <a {...props}>{content}</a> : <Link {...props}>{content}</Link>;
}

export function Search() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [load, setLoad] = useState<Load>({ status: "idle" });
  const [query, setQuery] = useState("");

  const fetchItems = useCallback(async () => {
    setLoad({ status: "loading" });
    try {
      const response = await fetch("/search.json");
      if (!response.ok) throw new Error(`Search index returned ${response.status}`);
      setLoad({ status: "ready", items: parseItems(await response.json()) });
    } catch {
      setLoad({ status: "failed" });
    }
  }, []);

  const open = useCallback(() => {
    if (dialog.current?.open) return;
    dialog.current?.showModal();
    if (load.status === "idle" || load.status === "failed") void fetchItems();
  }, [load.status, fetchItems]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      const typing = target instanceof HTMLElement && target.closest("input, textarea, select") !== null;
      const shortcut = (event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey)) || (event.key === "/" && !typing);
      if (!shortcut) return;
      event.preventDefault();
      open();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => dialog.current?.close();
  const found = load.status === "ready" ? searchItems(load.items, query) : [];
  const meant = load.status === "ready" && found.length === 0 && query.trim() !== "" ? suggestQuery(load.items, query) : null;
  const results = load.status === "ready" && meant ? searchItems(load.items, meant) : found;

  return (
    <>
      <button type="button" onClick={open} className="flex min-h-11 items-center gap-2 rounded-lg px-3 hover:bg-page lg:mr-auto lg:w-96 lg:border lg:border-field lg:text-soft lg:hover:border-ink">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" />
        </svg>
        Search
        <span aria-hidden="true" className="ml-auto hidden rounded border border-line px-1.5 text-sm lg:inline">Ctrl K</span>
      </button>
      <dialog
        ref={dialog}
        aria-label="Search"
        onClose={() => setQuery("")}
        onClick={(event) => { if (event.target === dialog.current) close(); }}
        className="mx-auto mt-[8vh] w-[min(40rem,calc(100vw-2rem))] rounded-xl bg-sheet p-0 text-ink backdrop:bg-[#0b1220]/60"
      >
        <div className="p-4">
          <div className="flex gap-2">
            <input type="text" inputMode="search" autoComplete="off" autoFocus value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search lessons, questions and labs" placeholder="Try loops, Git or Docker" className={field} />
            <button type="button" onClick={close} className={quietButton}>Close</button>
          </div>
          <div role="status" className="mt-3 text-soft">
            {load.status === "loading" && "Loading search"}
            {load.status === "ready" && query.trim() !== "" && results.length === 0 && `Nothing matches "${query.trim()}". Try a single word, such as loops.`}
            {meant && results.length > 0 && <>Nothing matches &quot;{query.trim()}&quot;. Did you mean <button type="button" onClick={() => setQuery(meant)} className="min-h-11 font-bold text-action underline underline-offset-4">{meant}</button>?</>}
            {load.status === "ready" && results.length > 0 && <span className="sr-only">{results.length} results</span>}
          </div>
          {load.status === "failed" && (
            <p>Search could not load. Check your connection, then <button type="button" onClick={() => void fetchItems()} className="font-bold underline">try again</button>.</p>
          )}
          <ul className="max-h-[60vh] overflow-y-auto">
            {results.map((item) => (
              <li key={item.href} className="border-t border-line first:border-0">
                <ResultLink item={item} onClick={close} />
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
