"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import { customers, join, orders, type Condition, type JoinKind } from "@/lib/toys";
import { box, smallButton, spring, Toy, useMissions } from "./toy";

const missions = [
  { id: "ben", text: "Ben has never ordered. Make him appear in the result." },
  { id: "vanish", text: "Keep the LEFT JOIN, but make Ben vanish again." },
  { id: "large", text: "Show everybody, with only their orders above 100." },
];
const conditions: { id: Condition; label: string }[] = [{ id: "none", label: "No condition" }, { id: "where", label: "WHERE total > 100" }, { id: "on", label: "AND total > 100 in ON" }];

export function SqlToy() {
  const [kind, setKind] = useState<JoinKind>("JOIN");
  const [condition, setCondition] = useState<Condition>("none");
  const { done, finish, forget } = useMissions();
  const rows = join(kind, condition);
  const ben = rows.some((row) => row.name === "Ben");
  const choose = (nextKind: JoinKind, next: Condition) => {
    const result = join(nextKind, next), shown = result.some((row) => row.name === "Ben");
    finish("ben", shown);
    finish("vanish", nextKind === "LEFT JOIN" && !shown);
    finish("large", nextKind === "LEFT JOIN" && next === "on");
    setKind(nextKind);
    setCondition(next);
  };
  const say = kind === "JOIN"
    ? condition === "none" ? "Asha appears twice, once for each order. Ben has no order, so no pair is made for him." : "Only pairs with a large order are left."
    : condition === "none" ? "LEFT JOIN keeps every customer. For Ben there is nothing on the right, so the total is NULL."
    : ben ? "The condition now only decides which orders fit. Everybody stays, with or without a large order." : "WHERE looks at the finished rows. NULL is not larger than 100, so Ben is thrown out again.";
  return (
    <Toy missions={missions} done={done} say={say} onReset={() => { setKind("JOIN"); setCondition("none"); forget(); }}>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Kind of join">
        {(["JOIN", "LEFT JOIN"] as const).map((item) => <button key={item} type="button" aria-pressed={kind === item} onClick={() => choose(item, condition)} className={smallButton}>{item}</button>)}
      </div>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Condition">
        {conditions.map((item) => <button key={item.id} type="button" aria-pressed={condition === item.id} onClick={() => choose(kind, item.id)} className={smallButton}>{item.label}</button>)}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 @md:grid-cols-3">
        <div className={box}><h3 className="text-base">customers</h3><ul className="mt-2 space-y-1">{customers.map((item) => <li key={item.id} className={rows.some((row) => row.name === item.name) ? "" : "text-soft line-through"}>{item.id} {item.name}</li>)}</ul></div>
        <div className={box}><h3 className="text-base">orders</h3><ul className="mt-2 space-y-1">{orders.map((item) => <li key={item.id}>customer {item.customer}, {item.total}</li>)}</ul></div>
        <div className={`${box} col-span-2 min-h-44 border-2 border-field @md:col-span-1`}>
          <h3 className="text-base">Result, {rows.length} {rows.length === 1 ? "row" : "rows"}</h3>
          <ul className="mt-2 space-y-1">
            <AnimatePresence mode="popLayout" initial={false}>
              {rows.map((row) => (
                <m.li key={row.key} layout initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} transition={spring} className={`flex justify-between rounded-md px-2 ${row.total === null ? "bg-marker text-[#17212f]" : "bg-page"}`}>
                  <span>{row.name}</span><span className="tabular-nums">{row.total ?? "NULL"}</span>
                </m.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      </div>
    </Toy>
  );
}
