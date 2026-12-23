"use client";

import * as m from "motion/react-m";
import { useState } from "react";
import { speedAfter, type Speed } from "@/lib/toys";
import { smallButton, Toy, useMissions } from "./toy";

const missions = [
  { id: "slow", text: "Call the method once and watch it crawl." },
  { id: "fast", text: "Make it as fast as it can be." },
  { id: "cold", text: "Restart the program. Does it stay fast?" },
];
const looks: Record<Speed, { seconds: number; bar: string; name: string; say: string }> = {
  interpreted: { seconds: 2.6, bar: "100%", name: "Reading line by line", say: "Java reads the instructions one by one, like cooking with the recipe in your hand. That is slow, but it can start at once." },
  compiled: { seconds: 0.9, bar: "30%", name: "Translated", say: "Java has noticed that this method is popular, and has translated it into the processor's own language." },
  optimised: { seconds: 0.25, bar: "6%", name: "Translated and tuned", say: "Java has watched what really happens in this method and has built a version for exactly that. It knows the recipe by heart." },
};

export function JvmToy() {
  const [calls, setCalls] = useState(0);
  const [restarted, setRestarted] = useState(false);
  const { done, finish, forget } = useMissions();
  const speed = speedAfter(calls), look = looks[speed];
  const call = (times: number) => { const next = calls + times; setCalls(next); finish("slow", times === 1 && speedAfter(next) === "interpreted"); finish("fast", speedAfter(next) === "optimised"); };
  const say = calls > 0 ? look.say : restarted ? "All that knowledge is gone. After every restart, Java has to learn again which methods are busy." : "This is a small method in a running Java program. Nobody has called it yet.";
  return (
    <Toy missions={missions} done={done} say={say} onReset={() => { setCalls(0); setRestarted(false); forget(); }}>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => call(1)} className={smallButton}>Call it once</button>
        <button type="button" onClick={() => call(100)} className={smallButton}>100 times</button>
        <button type="button" onClick={() => call(2500)} className={smallButton}>2,500 times</button>
        <button type="button" disabled={calls === 0} onClick={() => { finish("cold", speed === "optimised"); setCalls(0); setRestarted(true); }} className={smallButton}>Restart the program</button>
      </div>
      <div className="mt-4 rounded-lg border-2 border-field bg-sheet p-3">
        <p className="flex flex-wrap justify-between gap-x-4"><strong>{look.name}</strong><span className="tabular-nums">{calls.toLocaleString("en")} calls</span></p>
        <div aria-hidden="true" className="relative mt-3 h-10 border-b-2 border-dashed border-field">
          <m.div key={calls} initial={{ left: "0%" }} animate={{ left: calls === 0 ? "0%" : "92%" }} transition={{ duration: look.seconds, ease: "linear" }} className="absolute bottom-1 size-7 rounded-full bg-[#9a2b3f]" />
        </div>
        <p className="mt-3 text-sm text-soft">Time for one call</p>
        <div aria-hidden="true" className="mt-1 h-3 rounded-full bg-line"><m.div animate={{ width: look.bar }} transition={{ duration: 0.5 }} initial={false} className="h-full rounded-full bg-action" /></div>
      </div>
      <p className="mt-3 text-sm text-soft">The first translation usually comes after a few hundred calls, the best one after several thousand. The bar shows the idea, not a measurement.</p>
    </Toy>
  );
}
