"use client";

import { useState } from "react";
import { primaryButton, quietButton } from "@/components/ui/button";
import { call, endPause, FAILURE_LIMIT, newBreaker, TRIAL_CALLS, WINDOW, type BreakerState, type Outcome } from "@/lib/breaker";

const states: { id: BreakerState; title: string; text: string }[] = [
  { id: "closed", title: "Closed", text: `Calls go through. ${FAILURE_LIMIT} failures in the last ${WINDOW} calls will open the breaker.` },
  { id: "open", title: "Open", text: "Calls are refused at once, and the service gets time to recover." },
  { id: "half-open", title: "Half-open", text: `Trial calls go through. ${TRIAL_CALLS} successes close the breaker. One failure opens it again.` },
];
const outcomes: Record<Outcome, { label: string; style: string }> = {
  ok: { label: "OK", style: "bg-[#2b6b3f] text-white" },
  failed: { label: "Failed", style: "bg-[#9a2b3f] text-white" },
  refused: { label: "Refused", style: "bg-sheet border border-field" },
};

export function BreakerLab() {
  const [breaker, setBreaker] = useState(newBreaker);
  const [healthy, setHealthy] = useState(true);
  const last = breaker.history.at(-1);
  const recent = breaker.history.slice(-12);
  return (
    <div>
      <label className="mb-5 flex min-h-11 w-fit items-center gap-3 font-bold">
        <input type="checkbox" checked={!healthy} onChange={(event) => setHealthy(!event.target.checked)} className="size-5 accent-action" />
        The ratings service is broken
      </label>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => setBreaker(call(breaker, healthy))} className={primaryButton}>Call the service</button>
        <button type="button" onClick={() => setBreaker(endPause(breaker))} disabled={breaker.state !== "open"} className={quietButton}>Let the pause end</button>
        <button type="button" onClick={() => { setBreaker(newBreaker); setHealthy(true); }} className={quietButton}>Start again</button>
      </div>
      <p role="status" className="sr-only">{last ? `Last call: ${outcomes[last].label}. ` : ""}Breaker is {breaker.state}.</p>
      <ul className="mt-8 grid overflow-hidden rounded-lg border border-field md:grid-cols-3">
        {states.map((state) => {
          const active = state.id === breaker.state;
          return (
            <li key={state.id} aria-current={active ? "true" : undefined} className={`border-field p-4 not-first:border-t md:not-first:border-t-0 md:not-first:border-l ${active ? "bg-marker text-[#17212f]" : "bg-sheet"}`}>
              <strong className="text-xl">{state.title}</strong><p className="mt-1">{state.text}</p>
            </li>
          );
        })}
      </ul>
      <h2 className="mt-8 text-2xl">Recent calls</h2>
      {recent.length === 0 ? <p className="mt-3 min-h-10">No calls yet. Send a few, then break the service and send more.</p> : (
        <ol className="mt-3 flex min-h-10 flex-wrap gap-2">
          {recent.map((outcome, index) => <li key={index} className={`rounded-lg px-3 py-1.5 font-bold ${outcomes[outcome].style}`}>{outcomes[outcome].label}</li>)}
        </ol>
      )}
    </div>
  );
}
