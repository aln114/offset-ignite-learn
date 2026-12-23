"use client";

import { useState } from "react";

export function CodeBlock({ label, code }: { label: string; code: string }) {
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
    <figure className="my-6 overflow-hidden rounded-lg bg-[#17212f] text-[#e8edf4] dark:border dark:border-line dark:bg-[#0a1018]">
      <figcaption className="flex items-center justify-between gap-4 border-b border-white/15 pl-4 text-sm">
        <span>{label}</span>
        <button type="button" onClick={copy} className="min-h-11 px-4 font-bold hover:underline focus-visible:-outline-offset-4 focus-visible:outline-marker">
          <span aria-live="polite">{status === "copied" ? "Copied" : status === "failed" ? "Select the text to copy" : "Copy"}</span>
          <span className="sr-only"> {label}</span>
        </button>
      </figcaption>
      <pre tabIndex={0} role="region" aria-label={`Code: ${label}`} className="overflow-x-auto p-4 font-mono text-[0.9rem] leading-relaxed focus-visible:-outline-offset-4 focus-visible:outline-marker">
        <code>{code}</code>
      </pre>
    </figure>
  );
}
