"use client";

import * as m from "motion/react-m";
import { useState } from "react";
import { box, smallButton, spring, Toy, useMissions } from "./toy";

const missions = [
  { id: "fail", text: "Take a part away, and see when it goes wrong." },
  { id: "start", text: "Start the app with everything it needs." },
  { id: "one", text: "Send requests. How many services are there?" },
];
const parts = [
  { id: "repository", type: "InvoiceRepository", text: "Talks to the database" },
  { id: "clock", type: "Clock", text: "Knows the time" },
];
type Stage = "off" | "running" | "failed";

export function SpringToy() {
  const [present, setPresent] = useState(["repository", "clock"]);
  const [stage, setStage] = useState<Stage>("off");
  const [requests, setRequests] = useState(0);
  const { done, finish, forget } = useMissions();
  const missing = parts.findIndex((part) => !present.includes(part.id));
  const start = () => { const next = missing === -1 ? "running" : "failed"; setStage(next); setRequests(0); finish("start", next === "running"); finish("fail", next === "failed"); };
  const send = () => { setRequests(requests + 1); finish("one", requests + 1 >= 3); };
  const say = stage === "failed" ? `The app does not start: "Parameter ${missing} of constructor in InvoiceService required a bean of type '${parts[missing]?.type}' that could not be found." Better now than in front of a customer.`
    : stage === "running" ? (requests === 0 ? "Spring built both parts first and then handed them to InvoiceService. You never wrote \"new\"." : `${requests} ${requests === 1 ? "request" : "requests"}, and still one InvoiceService. They all share it, so it must not remember anything about one of them.`)
    : "InvoiceService needs two parts. Choose what Spring can find, then start the app.";
  return (
    <Toy missions={missions} done={done} say={say} onReset={() => { setPresent(["repository", "clock"]); setStage("off"); setRequests(0); forget(); }}>
      <fieldset>
        <legend className="mb-2 font-bold">Parts that Spring can find</legend>
        <div className="grid gap-2 @md:grid-cols-2">
          {parts.map((part) => (
            <label key={part.id} className={`${box} flex min-h-11 items-center gap-3 py-2! has-checked:border-action has-checked:bg-tint`}>
              <input type="checkbox" checked={present.includes(part.id)} onChange={() => { setStage("off"); setPresent(present.includes(part.id) ? present.filter((id) => id !== part.id) : [...present, part.id]); }} className="size-5 shrink-0 accent-action" />
              <span><strong>{part.type}</strong><span className="block text-sm text-soft">{part.text}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={start} disabled={stage === "running"} className={smallButton}>Start the app</button>
        <button type="button" onClick={send} disabled={stage !== "running" || requests >= 9} className={smallButton}>Send a request</button>
      </div>
      <div aria-hidden="true" className={`mt-4 min-h-32 rounded-lg border-2 p-3 ${stage === "failed" ? "border-dashed border-bad" : "border-field bg-sheet"}`}>
        <p className="text-sm text-soft">Inside Spring</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {stage !== "off" && parts.filter((part) => present.includes(part.id)).map((part, index) => <m.span key={part.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: index * 0.4 }} className="rounded-md bg-marker px-2 py-1 text-sm font-bold text-[#17212f]">{part.type}</m.span>)}
          {stage === "running" && <m.span initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...spring, delay: 0.9 }} className="rounded-md bg-[#2b6b3f] px-3 py-2 font-bold text-white">InvoiceService</m.span>}
        </div>
        <div className="mt-2 flex min-h-6 gap-1.5">{Array.from({ length: requests }, (_, index) => <m.span key={index} initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} transition={spring} className="grid size-6 place-items-center rounded-full bg-[#1f5c99] text-sm text-white">{index + 1}</m.span>)}</div>
      </div>
    </Toy>
  );
}
