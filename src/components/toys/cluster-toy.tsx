"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useState } from "react";
import { breakServer, compare, deletePod, newCluster, repairServer, servers, type Cluster } from "@/lib/toys";
import { smallButton, spring, Toy, useMissions } from "./toy";

const missions = [
  { id: "break", text: "Break a server, and watch where its copies go." },
  { id: "delete", text: "Delete one copy of the shop. Can you get rid of it?" },
  { id: "all", text: "Take the whole shop down." },
];

export function ClusterToy() {
  const [cluster, setCluster] = useState(newCluster);
  const [say, setSay] = useState("Your shop runs three times, on three servers. Kubernetes compares this with your wish all the time.");
  const { done, finish, forget } = useMissions();
  const settled = compare(cluster) === cluster;

  useEffect(() => {
    if (settled) return;
    const timer = setTimeout(() => {
      const next = compare(cluster);
      setCluster(next);
      if (compare(next) === next && next.pods.length === next.wish) setSay(`${next.pods.length} wanted, ${next.pods.length} running. Nobody had to wake up.`);
    }, 1100);
    return () => clearTimeout(timer);
  }, [cluster, settled]);

  const act = (next: Cluster, text: string) => { setCluster(next); setSay(text); };
  const toggle = (server: number) => {
    if (cluster.broken.includes(server)) { act(repairServer(cluster, server), `Server ${server + 1} is back and can take new copies.`); return; }
    const next = breakServer(cluster, server);
    finish("break");
    finish("all", next.broken.length === servers.length);
    act(next, next.broken.length === servers.length
      ? "All servers are down. Kubernetes still remembers your wish, but it has nowhere to run it. Repair one and see."
      : `Server ${server + 1} is dead, and its copies with it. Too few are running, so new ones start elsewhere.`);
  };
  const wish = (amount: number) => act({ ...cluster, wish: amount }, `You now want ${amount} ${amount === 1 ? "copy" : "copies"}. Kubernetes takes care of the difference.`);
  return (
    <Toy missions={missions} done={done} say={say} onReset={() => { act(newCluster, "Back to three copies on three servers."); forget(); }}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span id="wish" className="mr-1">Copies you want</span>
        <button type="button" aria-label="One copy fewer" disabled={cluster.wish === 1} onClick={() => wish(cluster.wish - 1)} className={`${smallButton} w-11`}>-</button>
        <output aria-labelledby="wish" className="w-8 text-center text-xl font-bold tabular-nums">{cluster.wish}</output>
        <button type="button" aria-label="One copy more" disabled={cluster.wish === 6} onClick={() => wish(cluster.wish + 1)} className={`${smallButton} w-11`}>+</button>
        <span className={`ml-auto font-bold ${cluster.pods.length === 0 ? "text-bad" : "text-good"}`}>{cluster.pods.length === 0 ? "Shop closed" : "Shop open"}, {cluster.pods.length} running</span>
      </div>
      <ul className="grid grid-cols-3 gap-2 @md:gap-3">
        {servers.map((server) => {
          const broken = cluster.broken.includes(server);
          return (
            <li key={server} className={`flex flex-col rounded-lg border-2 p-2 @md:p-3 ${broken ? "border-dashed border-bad" : "border-field bg-sheet"}`}>
              <p className="text-sm @md:text-base"><strong>Server {server + 1}</strong><span className={`block ${broken ? "text-bad" : "text-soft"}`}>{broken ? "broken" : "working"}</span></p>
              <div className="my-2 flex min-h-37 flex-col gap-1.5">
                <AnimatePresence initial={false}>
                  {cluster.pods.filter((pod) => pod.server === server).map((pod) => (
                    <m.button
                      key={pod.id} type="button" layout initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.3 }} transition={spring}
                      onClick={() => { finish("delete"); act(deletePod(cluster, pod.id), `Copy ${pod.id} is gone. But you still want ${cluster.wish}, so another one is on its way. To get rid of it, change the wish.`); }}
                      className="min-h-11 rounded-md bg-marker px-1 text-sm font-bold text-[#17212f] @md:text-base"
                    >
                      Shop {pod.id}<span className="sr-only">: delete this copy on server {server + 1}</span>
                    </m.button>
                  ))}
                </AnimatePresence>
              </div>
              <button type="button" onClick={() => toggle(server)} className={`${smallButton} mt-auto px-1!`}>{broken ? "Repair" : "Break"}<span className="sr-only"> server {server + 1}</span></button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-sm text-soft">Tap a yellow copy to delete it. Here everything takes a second. A real cluster can need a few minutes to give up on a silent server.</p>
    </Toy>
  );
}
