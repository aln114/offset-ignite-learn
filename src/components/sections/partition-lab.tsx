"use client";

import { useState, type FormEvent } from "react";
import { field, primaryButton, quietButton } from "@/components/ui/button";
import { assign, partitionFor } from "@/lib/kafka-sim";

const MAX_PARTITIONS = 6;
const MAX_CONSUMERS = 7;
const MAX_RECORDS = 60;

export function PartitionLab() {
  const [partitions, setPartitions] = useState<string[][]>([[], [], []]);
  const [consumers, setConsumers] = useState(2);
  const [key, setKey] = useState("order-1");
  const [message, setMessage] = useState("Send a record to begin.");

  const total = partitions.reduce((sum, records) => sum + records.length, 0);
  const assignment = assign(partitions.length, consumers);
  const idle = assignment.filter((owned) => owned.length === 0).length;
  const owner = (partition: number) => assignment.findIndex((owned) => owned.includes(partition)) + 1;

  const send = (event: FormEvent) => {
    event.preventDefault();
    const value = key.trim();
    if (!value) return setMessage("Type a key first, such as order-1.");
    if (total >= MAX_RECORDS) return setMessage("The lab is full. Start again to send more.");
    const target = partitionFor(value, partitions.length);
    const offset = partitions[target]?.length ?? 0;
    const moved = partitions.some((records, index) => index !== target && records.includes(value));
    setPartitions(partitions.map((records, index) => (index === target ? [...records, value] : records)));
    setMessage(`"${value}" went to partition ${target} at offset ${offset}.${moved ? " Earlier records with this key are in another partition, so their order is no longer guaranteed." : ""}`);
  };
  const addPartition = () => {
    setPartitions([...partitions, []]);
    setMessage("Partition added. Existing records stay where they are, but the same key may now go somewhere else. Send one and see.");
  };
  const startAgain = () => { setPartitions([[], [], []]); setConsumers(2); setKey("order-1"); setMessage("Send a record to begin."); };

  return (
    <div>
      <form onSubmit={send} className="flex flex-wrap items-end gap-3">
        <label className="w-full font-bold sm:w-64">Record key
          <input value={key} onChange={(event) => setKey(event.target.value)} maxLength={24} autoComplete="off" spellCheck={false} className={`${field} mt-1 font-normal`} />
        </label>
        <button type="submit" className={primaryButton}>Send record</button>
        <button type="button" onClick={addPartition} disabled={partitions.length >= MAX_PARTITIONS} className={quietButton}>Add a partition</button>
        <button type="button" onClick={startAgain} className={quietButton}>Start again</button>
      </form>
      <p role="status" className="mt-4 min-h-[3.2em] max-w-[68ch]">{message}</p>
      <ol start={0} data-track="kafka" className="mt-4 space-y-4">
        {partitions.map((records, partition) => (
          <li key={partition} className="gap-4 sm:grid sm:grid-cols-[16rem_minmax(0,1fr)] sm:items-center">
            <p className="mb-1 sm:mb-0"><strong>Partition {partition}</strong><span className="text-soft">, read by consumer {owner(partition)}</span></p>
            <div role="region" aria-label={`Records in partition ${partition}`} tabIndex={0} className="overflow-x-auto rounded-lg border border-field bg-sheet">
              <ol start={0} className="flex min-h-16">
                {records.length === 0 && <li className="flex items-center px-4 text-soft">Empty</li>}
                {records.map((record, offset) => (
                  <li key={offset} className="shrink-0 border-r border-white/50 bg-(--track) px-3 py-2 text-white">
                    <span className="block text-sm tabular-nums"><span className="sr-only">Offset </span>{offset}</span>
                    <span className="font-bold">{record}</span>
                  </li>
                ))}
              </ol>
            </div>
          </li>
        ))}
      </ol>
      <fieldset className="mt-10">
        <legend className="text-2xl font-bold tracking-tight">Consumers in the group</legend>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => setConsumers(consumers - 1)} disabled={consumers <= 1} className={quietButton}>Remove one</button>
          <output className="min-w-28 text-center text-xl font-bold tabular-nums">{consumers} {consumers === 1 ? "consumer" : "consumers"}</output>
          <button type="button" onClick={() => setConsumers(consumers + 1)} disabled={consumers >= MAX_CONSUMERS} className={quietButton}>Add one</button>
        </div>
        <p role="status" className="mt-3">{idle === 0 ? "Every consumer has work to do." : `${idle} ${idle === 1 ? "consumer is" : "consumers are"} idle, because there are more consumers than partitions.`}</p>
      </fieldset>
    </div>
  );
}
