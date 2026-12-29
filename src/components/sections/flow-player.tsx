"use client";

import { LayoutGroup, LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import Link from "next/link";
import { useState } from "react";
import { card, field, primaryButton, quietButton, textLink } from "@/components/ui/button";
import type { Outcome, Story } from "@/data/flow";

const loadFeatures = () => import("./motion-features").then((module) => module.default);

const outcomes: Record<Outcome, { label: string; mark: string; style: string }> = {
  ok: { label: "Done", mark: "✓", style: "bg-[#2b6b3f] text-white" },
  short: { label: "Shortcut", mark: "»", style: "bg-[#1f5c99] text-white" },
  failed: { label: "Stopped", mark: "!", style: "bg-[#9a2b3f] text-white" },
  waiting: { label: "Waiting", mark: "…", style: "bg-marker text-[#0f1b33]" },
};
const time = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${ms} ms`);

/** Walks one request through the system, stop by stop. */
export function FlowPlayer({ stories, stops }: { stories: Story[]; stops: { id: string; title: string }[] }) {
  const [storyId, setStoryId] = useState(stories[0]?.id ?? "");
  const [step, setStep] = useState(0);
  const story = stories.find((item) => item.id === storyId) ?? stories[0];
  const hop = story?.hops[step];
  if (!story || !hop) return null;
  const last = step === story.hops.length - 1;
  const spent = story.hops.slice(0, step + 1).reduce((total, item) => total + (item.ms ?? 0), 0);
  const slowest = Math.max(...story.hops.map((item) => item.ms ?? 0));
  const title = (id: string) => stops.find((stop) => stop.id === id)?.title ?? id;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className={`${card} p-5 sm:p-6 lg:order-2 lg:sticky lg:top-22 lg:self-start`}>
        <label className="font-bold">What happens to the request
          <select value={story.id} onChange={(event) => { setStoryId(event.target.value); setStep(0); }} className={`${field} mt-1 font-normal`}>
            {stories.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
        <p className="mt-2 text-soft">{story.question}</p>
        <div role="status" className="mt-5 min-h-52 border-t border-line pt-5">
          <p className="text-soft">Stop {step + 1} of {story.hops.length}</p>
          <h2 className="mt-1 text-2xl">{title(hop.stop)}</h2>
          <p className="mt-2 text-lg">{hop.text}</p>
          <p className="mt-3 text-soft">{hop.ms === null ? "The shopper is not waiting for this." : `${time(hop.ms)} here, ${time(spent)} so far.`}</p>
          {last && <p className="mt-3 rounded-lg bg-tint px-4 py-3">{story.ending}</p>}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => setStep(last ? 0 : step + 1)} className={primaryButton}>{last ? "Start again" : "Next stop"}</button>
          <button type="button" onClick={() => setStep(step - 1)} disabled={step === 0} className={quietButton}>Back</button>
          <Link href={`/flow/${hop.stop}`} className={textLink}>How this stop works</Link>
        </div>
      </div>
      <LazyMotion features={loadFeatures} strict><MotionConfig reducedMotion="user"><LayoutGroup id="stops">
      <ol className={`${card} px-3 py-3 lg:order-1`} aria-label="Stops">
        {story.hops.map((item, index) => {
          const reached = index <= step;
          const { label, mark, style } = outcomes[item.outcome];
          return (
            <li key={item.stop}>
              <button type="button" onClick={() => setStep(index)} aria-current={index === step ? "step" : undefined} className="relative isolate grid min-h-12 w-full grid-cols-[1.75rem_minmax(0,1fr)_4.5rem] items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-page aria-[current=step]:font-bold">
                {index === step && <m.span layoutId="here" aria-hidden="true" transition={{ duration: 0.4, ease: "easeInOut" }} className="absolute inset-0 -z-10 rounded-lg bg-tint" />}
                <span className={`grid size-7 place-items-center rounded-full text-sm font-bold ${reached ? style : "border border-field"}`}>
                  <span aria-hidden="true">{reached ? mark : index + 1}</span>{reached && <span className="sr-only">{label}:</span>}
                </span>
                <span>
                  {title(item.stop)}
                  <span aria-hidden="true" className="mt-1 block h-1.5 rounded-full bg-line"><span className="block h-full rounded-full bg-action transition-[width] duration-500" style={{ width: reached && slowest > 0 ? `${((item.ms ?? 0) / slowest) * 100}%` : 0 }} /></span>
                </span>
                <span className="text-right text-sm font-normal text-soft tabular-nums">{reached ? (item.ms === null ? "later" : time(item.ms)) : ""}</span>
              </button>
            </li>
          );
        })}
      </ol>
      </LayoutGroup></MotionConfig></LazyMotion>
    </div>
  );
}
