"use client";

import * as m from "motion/react-m";
import { useState } from "react";
import { awsCalls, decide, policies, type AwsCall } from "@/lib/toys";
import { box, smallButton, spring, Toy, useMissions } from "./toy";

const missions = [
  { id: "nothing", text: "Try something without any rule." },
  { id: "allowed", text: "Get a call through the door." },
  { id: "deny", text: "Allow everything with the files, and still be stopped." },
];

export function IamToy() {
  const [active, setActive] = useState<string[]>([]);
  const [call, setCall] = useState<AwsCall | null>(null);
  const [tries, setTries] = useState(0);
  const { done, finish, forget } = useMissions();
  const chosen = policies.filter((policy) => active.includes(policy.id));
  const result = call && decide(chosen, call);
  const attempt = (next: AwsCall) => {
    const answer = decide(chosen, next);
    finish("nothing", chosen.length === 0);
    finish("allowed", answer === "allowed");
    finish("deny", active.includes("all") && answer === "forbidden");
    setCall(next);
    setTries(tries + 1);
  };
  const say = !call || !result ? "The guard at the door is called IAM. It reads your rules before every single call."
    : result === "allowed" ? "One rule allows it and none forbids it, so the door opens."
    : result === "forbidden" ? "One rule allows it, but another forbids it. A Deny always wins."
    : call.action === "s3:ListBucket" && active.includes("all") ? "Surprised? Your rule is about the files inside. The list belongs to the bucket itself, and no rule mentions that."
    : "No rule mentions this. In AWS, that means no.";
  return (
    <Toy missions={missions} done={done} say={say} onReset={() => { setActive([]); setCall(null); forget(); }}>
      <div className="grid gap-4 @md:grid-cols-2">
        <fieldset>
          <legend className="mb-2 font-bold">Your rules</legend>
          <div className="space-y-2">
            {policies.map((policy) => (
              <label key={policy.id} className={`${box} flex min-h-11 items-center gap-3 py-2! has-checked:border-action has-checked:bg-tint`}>
                <input type="checkbox" checked={active.includes(policy.id)} onChange={() => { setCall(null); setActive(active.includes(policy.id) ? active.filter((id) => id !== policy.id) : [...active, policy.id]); }} className="size-5 shrink-0 accent-action" />
                <span>{policy.name}<code className="block font-mono text-sm text-soft">{policy.effect} {policy.action}</code></span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <p className="mb-2 font-bold">What the program tries</p>
          <div className="flex flex-col gap-2">{awsCalls.map((item) => <button key={item.action} type="button" onClick={() => attempt(item)} className={smallButton}>{item.name}</button>)}</div>
          <div aria-hidden="true" className="relative mt-4 h-20 overflow-hidden rounded-lg border-2 border-field bg-sheet">
            <m.div animate={{ y: result === "allowed" ? -70 : 0 }} transition={spring} className="absolute top-0 left-1/2 h-full w-3 bg-[#8a5200]" />
            {call && result && (
              <m.div key={tries} initial={{ left: "2%" }} animate={{ left: result === "allowed" ? "80%" : "32%" }} transition={{ duration: 0.8, ease: "easeInOut" }} className="absolute top-6 grid h-8 w-12 place-items-center rounded-md bg-marker text-sm font-bold text-[#17212f]">{result === "allowed" ? "yes" : "no"}</m.div>
            )}
          </div>
        </div>
      </div>
    </Toy>
  );
}
