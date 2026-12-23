"use client";

import * as m from "motion/react-m";
import { useState } from "react";
import { partitionFor } from "@/lib/kafka-sim";
import { smallButton, spring, Toy, useMissions } from "./toy";

const missions = [
  { id: "same", text: "Send three messages about one pizza. Do they stay together?" },
  { id: "two", text: "Get messages into two different lanes." },
  { id: "moved", text: "Add a lane, and find a pizza that changes lanes." },
];
const keys = ["pizza-1", "pizza-2", "pizza-3", "pizza-4"];
const events = ["ordered", "paid", "in the oven", "on its way", "delivered"];
interface Message { id: number; key: string; event: string; lane: number }

export function KafkaToy() {
  const [lanes, setLanes] = useState(3);
  const [messages, setMessages] = useState<Message[]>([]);
  const [say, setSay] = useState("Kafka calls these lanes partitions. The pizza's number decides which lane a message takes.");
  const { done, finish, forget } = useMissions();
  const send = (key: string) => {
    const before = messages.filter((message) => message.key === key);
    const lane = partitionFor(key, lanes), event = events[before.length % events.length] ?? "";
    const next = [...messages, { id: messages.length, key, event, lane }];
    const moved = before.some((message) => message.lane !== lane);
    setMessages(next);
    finish("same", before.length >= 2 && !moved);
    finish("two", new Set(next.map((message) => message.lane)).size > 1);
    finish("moved", moved);
    setSay(moved
      ? `${key} used to be in another lane. With one more lane the calculation has a different result, so its messages are now split, and their order is no longer safe.`
      : before.length > 0 ? `${key} goes to lane ${lane} again, behind its earlier messages. So the kitchen reads them in the right order.` : `Kafka calculates a number from "${key}" and gets lane ${lane}.`);
  };
  return (
    <Toy missions={missions} done={done} say={say} onReset={() => { setLanes(3); setMessages([]); setSay("Empty lanes. Send something."); forget(); }}>
      <div className="flex flex-wrap gap-2">
        {keys.map((key) => <button key={key} type="button" disabled={messages.length >= 24} onClick={() => send(key)} className={smallButton}>Send {key}</button>)}
        <button type="button" disabled={lanes > 3} onClick={() => { setLanes(4); setSay("Now there are four lanes. Old messages stay where they are. Send each pizza again."); }} className={smallButton}>Add a lane</button>
      </div>
      <ol className="mt-4 space-y-2">
        {Array.from({ length: lanes }, (_, lane) => (
          <li key={lane} className="flex items-stretch gap-2">
            <span className="grid w-16 shrink-0 place-items-center text-sm text-soft">Lane {lane}</span>
            {/* Runs after every message, so that the newest one is in view. */}
            <ol ref={(list) => { if (list) list.scrollLeft = list.scrollWidth; }} className="flex min-h-14 min-w-0 flex-1 gap-1 overflow-x-auto rounded-lg border border-field bg-sheet p-1" tabIndex={0} aria-label={`Messages in lane ${lane}`}>
              {messages.filter((message) => message.lane === lane).map((message) => (
                <m.li key={message.id} initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={spring} className="shrink-0 rounded-md bg-[#1d3f94] px-2.5 py-1 text-sm leading-tight text-white">
                  <strong className="block">{message.key}</strong>{message.event}
                </m.li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
      {messages.length >= 24 && <p className="mt-3 text-soft">The lanes are full here. Real ones go on. Choose &quot;Start again&quot; for empty lanes.</p>}
    </Toy>
  );
}
