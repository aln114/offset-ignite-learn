"use client";

import { useState } from "react";
import Link from "next/link";
import { quietButton, textLink } from "@/components/ui/button";

type Rows = readonly (readonly unknown[])[];
type Answer = { kind: "error"; message: string } | { kind: "rows"; columns: readonly string[]; rows: Rows; right: boolean };

const START = "SELECT name\nFROM customers\nWHERE city = 'Lisbon';";
const customers: Rows = [["Ana", "Lisbon"], ["Ben", "Porto"], ["Chen", "Lisbon"], ["Dara", null], ["Emil", "Berlin"], ["Fatima", "Porto"]];

/** One small real task on the home page. The SQL engine loads with the first click on Run. */
export function HeroQuery() {
  const [sql, setSql] = useState(START);
  const [answer, setAnswer] = useState<Answer | null>(null);

  const run = async () => {
    const [{ runSql, sameResult }, { SqlError }, { practiceTables }] = await Promise.all([import("@/lib/sql/run"), import("@/lib/sql/parse"), import("@/data/sql-practice")]);
    try {
      const result = runSql(sql, practiceTables);
      const wanted = runSql("SELECT name FROM customers WHERE city = 'Porto'", practiceTables);
      setAnswer({ kind: "rows", columns: result.columns, rows: result.rows, right: sameResult(result, wanted, false) });
    } catch (error) {
      setAnswer({ kind: "error", message: error instanceof SqlError ? error.message : "This query did not run. Try a simpler one." });
    }
  };

  const rows = answer?.kind === "rows" ? answer : { columns: ["name", "city"], rows: customers };
  return (
    <section aria-labelledby="try-query" className="rounded-2xl bg-sheet p-5 text-ink dark:border dark:border-field sm:p-6">
      <h2 id="try-query" className="text-xl">Try it now: your service will ask a database questions like this</h2>
      <p id="query-task" className="mt-1 text-soft">This query finds the customers in Lisbon. Change it to find those in Porto.</p>
      <label htmlFor="hero-query" className="sr-only">Your query</label>
      <textarea
        id="hero-query" rows={3} maxLength={400} spellCheck={false} autoCapitalize="off" autoCorrect="off" aria-describedby="query-task" value={sql}
        onChange={(event) => setSql(event.target.value)}
        onKeyDown={(event) => { if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); void run(); } }}
        className="mt-4 block w-full resize-none rounded-[0.625rem] border border-field bg-page px-3 py-2.5 font-mono leading-relaxed transition-[border-color,box-shadow] duration-120 focus-visible:border-action focus-visible:shadow-[0_0_0_3px_var(--ring)] focus-visible:outline-2 focus-visible:outline-transparent"
      />
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" onClick={() => void run()} className={quietButton}>Run query</button>
        <p role="status" className="min-w-0 flex-1 basis-48">
          {answer === null && <span className="text-soft">Nothing to install. It runs in your browser.</span>}
          {answer?.kind === "error" && <span className="text-bad">{answer.message}</span>}
          {answer?.kind === "rows" && (answer.right
            ? <span className="fade-in block" key="right"><strong className="text-good">Correct.</strong> That was SQL. <Link href="/labs/sql" className={textLink}>29 more tasks</Link></span>
            : answer.rows.length === 0 && /'\s*porto\s*'/i.test(sql) ? <span key="case">0 rows. The table says Porto with a capital P, and SQL sees the difference. Try <code className="font-mono">{"'Porto'"}</code>.</span>
              : <span key="rows">{answer.rows.length} {answer.rows.length === 1 ? "row" : "rows"}. Now change the city to Porto.</span>)}
        </p>
      </div>
      <div className="mt-4 h-[16.5rem] overflow-auto rounded-[0.625rem] border border-line" tabIndex={0} role="region" aria-label={answer?.kind === "rows" ? "Result of your query" : "Table customers"}>
        <table className="w-full text-left font-mono text-sm">
          <caption className="border-b border-line bg-page px-3 py-1.5 text-left font-sans font-bold">{answer?.kind === "rows" ? "Your result" : "The table customers"}</caption>
          <thead><tr>{rows.columns.map((column, index) => <th key={index} scope="col" className="px-3 py-1.5">{column}</th>)}</tr></thead>
          <tbody>
            {rows.rows.slice(0, 50).map((row, index) => (
              <tr key={index} className="border-t border-line">{row.map((value, cell) => <td key={cell} className="px-3 py-1 whitespace-nowrap">{value === null ? <span className="text-soft">NULL</span> : String(value)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
