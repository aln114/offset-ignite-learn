"use client";

import { AnimatePresence, LayoutGroup, LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useId, useState } from "react";
import { primaryButton, quietButton } from "@/components/ui/button";
import type { Animation, Edge, GraphFrame, GraphNode, GridFrame, RowsFrame, Tone } from "@/data/animations";

const loadFeatures = () => import("./motion-features").then((module) => module.default);

const tones: Record<Tone, string> = {
  plain: "border-field bg-sheet text-ink",
  look: "border-2 border-[#0f1b33] bg-marker font-bold text-[#0f1b33] dark:border-marker",
  done: "border-2 border-good bg-sheet font-bold text-good",
  off: "border-dashed border-field bg-transparent text-soft",
};

function Rows({ frame }: { frame: RowsFrame }) {
  return (
    <div className="space-y-3">
      {frame.rows.map((row) => (
        <div key={row.label}>
          <p className="text-sm text-soft">{row.label}</p>
          <div className="mt-1 flex h-16 gap-1 sm:gap-2">
            <AnimatePresence mode="popLayout" initial={false}>
              {row.items.map((item) => (
                <m.div key={item.id} layoutId={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 260, damping: 28 }} className="max-w-18 min-w-0 flex-1">
                  <span className={`grid h-10 place-items-center rounded-lg border text-sm whitespace-nowrap tabular-nums sm:text-base ${tones[item.tone]}`}>{item.value}</span>
                  <span className="flex justify-center text-sm whitespace-nowrap text-soft">{item.tag}</span>
                </m.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      ))}
    </div>
  );
}

function Grid({ frame }: { frame: GridFrame }) {
  return (
    <div className="space-y-1">
      {frame.cells.map((row, r) => (
        <div key={r} className="flex gap-1">
          {row.map((cell, c) => (
            <m.span key={c} animate={{ scale: cell.tone === "look" ? 1.08 : 1 }} className={`grid size-10 place-items-center rounded-lg border tabular-nums ${tones[cell.tone]}`}>{cell.value}</m.span>
          ))}
        </div>
      ))}
    </div>
  );
}

const radius = 19, halfWidth = 38, halfHeight = 18;

/** The point where a line from the middle of `from` towards `to` leaves the shape. */
function edgeOf(from: GraphNode, to: GraphNode) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const share = from.box ? Math.min(halfWidth / Math.abs(dx || 1e-6), halfHeight / Math.abs(dy || 1e-6)) : radius / Math.hypot(dx, dy);
  return { x: from.x + dx * share, y: from.y + dy * share };
}

function Line({ from, to, label, arrow }: { from: GraphNode; to: GraphNode; label: string | undefined; arrow: boolean }) {
  const start = edgeOf(from, to), end = edgeOf(to, from);
  const turn = (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI;
  return (
    <m.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} className="stroke-field" strokeWidth="1.5" />
      {arrow && <path d="M0 0l-9 -4.5v9z" transform={`translate(${end.x} ${end.y}) rotate(${turn})`} className="fill-field" />}
      {label && <text x={(start.x + end.x) / 2} y={(start.y + end.y) / 2 + 5} textAnchor="middle" className="fill-soft stroke-page text-sm" strokeWidth="5" paintOrder="stroke">{label}</text>}
    </m.g>
  );
}

const shapes: Record<Tone, string> = {
  plain: "fill-sheet stroke-field", look: "fill-marker stroke-[#0f1b33] dark:stroke-marker", done: "fill-sheet stroke-good", off: "fill-page stroke-field",
};
const words: Record<Tone, string> = { plain: "fill-ink", look: "fill-[#0f1b33] font-bold", done: "fill-good font-bold", off: "fill-soft" };

function Graph({ nodes, edges, arrows, height, frame }: { nodes: GraphNode[]; edges: Edge[]; arrows: boolean; height: number; frame: GraphFrame }) {
  const find = (id: string) => nodes.find((node) => node.id === id);
  const here = frame.at ? find(frame.at) : undefined;
  return (
    <svg viewBox={`0 0 320 ${height}`} className="w-full max-w-lg">
      {(frame.edges ?? edges).map(([a, b, label]) => {
        const from = find(a), to = find(b);
        return from && to && <Line key={`${a}-${b}`} from={from} to={to} label={label} arrow={arrows} />;
      })}
      {nodes.map((node) => {
        const { tone = "plain", label = node.label, note } = frame.nodes[node.id] ?? {};
        const shape = { className: shapes[tone], strokeWidth: tone === "look" || tone === "done" ? 2.5 : 1.5, strokeDasharray: tone === "off" ? "4 3" : undefined };
        return (
          <g key={node.id}>
            {node.box
              ? <rect x={node.x - halfWidth} y={node.y - halfHeight} width={halfWidth * 2} height={halfHeight * 2} rx="7" {...shape} />
              : <circle cx={node.x} cy={node.y} r={radius} {...shape} />}
            <text x={node.x} y={node.y + 5} textAnchor="middle" className={`text-sm ${words[tone]}`}>{label}</text>
            {note && <text x={node.x} y={node.y + 34} textAnchor="middle" className="fill-ink stroke-page text-sm" strokeWidth="4" paintOrder="stroke">{note}</text>}
          </g>
        );
      })}
      {here && (
        <m.circle r="6" className="fill-action stroke-sheet" strokeWidth="2" initial={false}
          animate={{ cx: here.x, cy: here.y - (here.box ? halfHeight : radius) }} transition={{ duration: 0.6, ease: "easeInOut" }} />
      )}
    </svg>
  );
}

/** Shows an algorithm or a system one step at a time. Nothing moves until the visitor asks for it. */
export function StepPlayer({ animation }: { animation: Animation }) {
  const group = useId();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const total = animation.frames.length, last = step >= total - 1;
  const say = animation.frames[step]?.say ?? "";

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (last) setPlaying(false);
      else setStep(step + 1);
    }, 1100 + say.length * 38);
    return () => clearTimeout(timer);
  }, [playing, last, step, say]);

  const go = (next: number) => { setPlaying(false); setStep(next); };
  const play = () => { if (last) setStep(0); setPlaying(last || !playing); };
  const picture = () => {
    switch (animation.kind) {
      case "rows": { const frame = animation.frames[step]; return frame && <Rows frame={frame} />; }
      case "grid": { const frame = animation.frames[step]; return frame && <Grid frame={frame} />; }
      case "graph": { const frame = animation.frames[step]; return frame && <Graph {...animation} frame={frame} />; }
    }
  };
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">
        <figure aria-label={`${animation.title}, step by step`} className="my-6 rounded-xl border border-line bg-page p-4 text-base sm:p-5">
          <figcaption className="mb-3 font-bold">{animation.title}</figcaption>
          <div aria-hidden="true"><LayoutGroup id={group}>{picture()}</LayoutGroup></div>
          <p aria-live={playing ? "off" : "polite"} className="mt-4 min-h-24 sm:min-h-14">
            <span className="text-soft">Step {step + 1} of {total}.</span> {say}
          </p>
          <div className="mt-3 flex flex-wrap gap-2 print:hidden">
            <button type="button" onClick={play} className={`${primaryButton} min-w-24`}>{playing && !last ? "Pause" : last ? "Play again" : "Play"}</button>
            <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className={quietButton}>Back</button>
            <button type="button" onClick={() => go(step + 1)} disabled={last} className={quietButton}>Next</button>
          </div>
        </figure>
      </MotionConfig>
    </LazyMotion>
  );
}
