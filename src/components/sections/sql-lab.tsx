"use client";

import { useState, type KeyboardEvent } from "react";
import { card, field, primaryButton, quietButton } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { Inline } from "@/components/ui/inline";
import { exercises, hiddenTables, practiceTables, type Exercise } from "@/data/sql-practice";
import { setSolved } from "@/lib/progress";
import { SqlError } from "@/lib/sql/parse";
import { runSql, sameResult, type Result, type Value } from "@/lib/sql/run";
import { updateProgress, useProgress } from "@/lib/use-progress";

type Outcome =
  | { kind: "error"; message: string }
  | { kind: "wrong"; message: string; result: Result }
  | { kind: "solved"; result: Result };

const SHOWN_ROWS = 50;
const count = (amount: number, noun: string) => `${amount} ${noun}${amount === 1 ? "" : "s"}`;

function check(sql: string, exercise: Exercise): Outcome {
  try {
    const result = runSql(sql, practiceTables);
    const expected = runSql(exercise.solution, practiceTables);
    if (result.columns.length !== expected.columns.length) {
      return { kind: "wrong", result, message: `The task asks for ${count(expected.columns.length, "column")}. Your query returns ${result.columns.length}.` };
    }
    if (result.rows.length !== expected.rows.length) {
      return { kind: "wrong", result, message: `The task has ${count(expected.rows.length, "row")} in its answer. Your query returns ${result.rows.length}.` };
    }
    if (!sameResult(result, expected, exercise.ordered)) {
      const onlyOrder = exercise.ordered && sameResult(result, expected, false);
      return { kind: "wrong", result, message: onlyOrder ? "The rows are right, but their order is not." : "The number of rows is right, but some values differ. Check the columns and their order too." };
    }
    if (!worksElsewhere(sql, exercise)) return { kind: "wrong", result, message: `This is right for the rows you see, but not for other data. ${exercise.trap}` };
    return { kind: "solved", result };
  } catch (error) {
    return { kind: "error", message: error instanceof SqlError ? error.message : "The lab could not run this query. Try a simpler one." };
  }
}

function worksElsewhere(sql: string, exercise: Exercise): boolean {
  try {
    return sameResult(runSql(sql, hiddenTables), runSql(exercise.solution, hiddenTables), exercise.ordered);
  } catch {
    return false; // For example, a subquery that returns one row here and two there.
  }
}

export function SqlLab() {
  const { progress, ready, saving } = useProgress();
  const [index, setIndex] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [help, setHelp] = useState<"none" | "hint" | "solution">("none");

  const exercise = exercises[index] ?? exercises[0];
  if (!exercise) return null;
  const sql = drafts[exercise.id] ?? "";
  const solvedCount = exercises.filter((item) => progress.solved.includes(item.id)).length;

  const open = (next: number) => { setIndex(next); setOutcome(null); setHelp("none"); };
  const run = () => {
    const result = check(sql, exercise);
    setOutcome(result);
    if (result.kind === "solved" && !progress.solved.includes(exercise.id)) updateProgress((current) => setSolved(current, exercise.id, new Date()));
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" || !(event.ctrlKey || event.metaKey)) return;
    event.preventDefault();
    run();
  };

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_31rem]">
      <div className={`${card} min-w-0 p-5 sm:p-8`}>
        <label htmlFor="task" className="font-bold">Task</label>
        <select id="task" value={index} onChange={(event) => open(Number(event.target.value))} className={`${field} mt-2`}>
          {exercises.map((item, position) => <option key={item.id} value={position}>{position + 1}. {item.title}{progress.solved.includes(item.id) ? " (solved)" : ""}</option>)}
        </select>
        <p className="mt-2 text-soft">{ready ? `${solvedCount} of ${exercises.length} solved` : "Loading your progress"}</p>
        {!saving && <p className="mt-2 text-bad">This browser does not allow saving, so solved tasks are lost when you leave.</p>}

        <h2 className="mt-6 text-2xl">{exercise.title}</h2>
        <p className="mt-2"><Inline text={exercise.task} /></p>

        <label htmlFor="query" className="mt-6 block font-bold">Your query</label>
        <textarea
          id="query" rows={8} maxLength={4000} spellCheck={false} autoCapitalize="off" autoCorrect="off" aria-describedby="query-help"
          value={sql} onKeyDown={onKeyDown}
          onChange={(event) => { const { value } = event.target; setDrafts((current) => ({ ...current, [exercise.id]: value })); }}
          placeholder="SELECT name FROM customers" className={`${field} mt-2 font-mono`}
        />
        <p id="query-help" className="mt-1 text-soft">Press Ctrl and Enter to run it.</p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={run} className={primaryButton}>Run query</button>
          <button type="button" onClick={() => setHelp(help === "hint" ? "none" : "hint")} aria-expanded={help === "hint"} className={quietButton}>Hint</button>
          <button type="button" onClick={() => setHelp(help === "solution" ? "none" : "solution")} aria-expanded={help === "solution"} className={quietButton}>Solution</button>
        </div>
        {help === "hint" && <p className="mt-4 rounded-lg bg-tint p-4"><Inline text={exercise.hint} /></p>}
        {help === "solution" && <CodeBlock label="One possible solution" code={exercise.solution} />}

        <h2 className="mt-8 text-2xl">Result</h2>
        <div role="status" className="mt-3">
          {!outcome && <p className="text-soft">Nothing yet. Run a query to see its rows here.</p>}
          {outcome?.kind === "error" && <p className="font-bold text-bad">{outcome.message}</p>}
          {outcome?.kind === "wrong" && <p><strong>Not yet.</strong> <Inline text={outcome.message} /></p>}
          {outcome?.kind === "solved" && <p className="font-bold text-good">Solved. Your query gives the right answer.</p>}
        </div>
        {outcome && outcome.kind !== "error" && <Rows label="Result of your query" columns={outcome.result.columns} rows={outcome.result.rows} />}
        {outcome?.kind === "solved" && index < exercises.length - 1 && <button type="button" onClick={() => open(index + 1)} className={`${quietButton} mt-5`}>Next task</button>}
      </div>

      <section aria-labelledby="tables" className={`${card} min-w-0 p-5`}>
        <h2 id="tables" className="text-xl">Tables</h2>
        {practiceTables.map((table) => (
          <div key={table.name} className="mt-4">
            <h3 className="font-mono">{table.name}</h3>
            <Rows label={`Table ${table.name}`} columns={table.columns.map((column) => column.name)} rows={table.rows} />
          </div>
        ))}
      </section>
    </div>
  );
}

function Rows({ label, columns, rows }: { label: string; columns: readonly string[]; rows: readonly (readonly Value[])[] }) {
  if (rows.length === 0) return <p className="mt-3">The query ran and found no rows.</p>;
  return (
    <>
      <div tabIndex={0} role="region" aria-label={label} className="mt-3 overflow-x-auto rounded-lg border border-line">
        <table className="w-full text-left font-mono text-sm">
          <thead className="bg-page"><tr>{columns.map((column, position) => <th key={position} scope="col" className="px-2.5 py-2 whitespace-nowrap">{column}</th>)}</tr></thead>
          <tbody>
            {rows.slice(0, SHOWN_ROWS).map((row, position) => (
              <tr key={position} className="border-t border-line">
                {row.map((value, cell) => <td key={cell} className="px-2.5 py-1.5 whitespace-nowrap">{value === null ? <span className="text-soft">NULL</span> : typeof value === "number" ? Number(value.toFixed(4)) : String(value)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > SHOWN_ROWS && <p className="mt-2 text-soft">Showing the first {SHOWN_ROWS} of {rows.length} rows.</p>}
    </>
  );
}
