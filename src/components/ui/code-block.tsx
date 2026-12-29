"use client";

import { useState } from "react";
import { highlight, type TokenKind } from "@/lib/highlight";

/** Each colour passes 7:1 on the dark background of the block. */
const colours: Record<TokenKind, string | undefined> = {
  plain: undefined, comment: "text-[#a9b6c8] italic", string: "text-[#a6e0b4]", keyword: "text-[#a5bfff]", number: "text-[#ffc89a]", name: "text-[#ffd96b]",
};

export function CodeBlock({ label, code, language }: { label: string; code: string; language?: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  };
  return (
    <figure className="my-6 overflow-hidden rounded-lg bg-[#0f1b33] text-[#e8edf4] dark:border dark:border-line dark:bg-[#0a1018]">
      <figcaption className="flex items-center justify-between gap-4 border-b border-white/15 pl-4 text-sm">
        <span className="min-w-0 py-2 [overflow-wrap:anywhere]">{label}</span>
        <button type="button" onClick={copy} className="min-h-11 shrink-0 px-4 font-bold hover:underline focus-visible:-outline-offset-4 focus-visible:outline-marker">
          <span aria-live="polite">{status === "copied" ? "Copied" : status === "failed" ? "Select the text to copy" : "Copy"}</span>
          <span className="sr-only"> {label}</span>
        </button>
      </figcaption>
      <pre tabIndex={0} role="region" aria-label={`Code: ${label}`} className="overflow-x-auto p-4 font-mono text-[0.9rem] leading-relaxed focus-visible:-outline-offset-4 focus-visible:outline-marker">
        <code>{highlight(code, language).map(({ kind, text }, index) => (kind === "plain" ? text : <span key={index} className={colours[kind]}>{text}</span>))}</code>
      </pre>
    </figure>
  );
}
