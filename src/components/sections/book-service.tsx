const rows = [["1", "Momo", "Michael Ende", "yes"], ["2", "Emma", "Jane Austen", "no"], ["3", "Dracula", "Bram Stoker", "no"]];
const Arrow = () => (
  <svg viewBox="0 0 40 24" aria-hidden="true" className="mx-auto h-6 w-10 rotate-90 text-soft lg:rotate-0"><path d="M2 12h34M28 5l8 7-8 7" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
);
const label = "mb-2 font-bold";
const box = "rounded-xl border border-line bg-page p-4";

/** The first service that learners build: one new book on its way from the request to the table. */
export function BookService() {
  return (
    <ol className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.1fr)_2.5rem_minmax(0,0.9fr)_2.5rem_minmax(0,1.35fr)]">
      <li>
        <p className={label}>You send a new book</p>
        <pre tabIndex={0} aria-label="The request" className={`${box} overflow-x-auto font-mono text-sm leading-relaxed`}>{"POST /api/books\n\n{\n  \"title\": \"Dracula\",\n  \"author\": \"Bram Stoker\"\n}"}</pre>
      </li>
      <li aria-hidden="true" className="self-center"><Arrow /></li>
      <li>
        <p className={label}>Your Java service checks it</p>
        <ul className={`${box} space-y-2`}>
          {["Is there a title?", "Is it short enough?", "Then save it, and answer \"201 Created\""].map((line) => (
            <li key={line} className="flex gap-2.5"><svg viewBox="0 0 16 16" aria-hidden="true" className="mt-1.5 size-4 shrink-0 text-good"><path d="M2 8.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.5" /></svg>{line}</li>
          ))}
        </ul>
      </li>
      <li aria-hidden="true" className="self-center"><Arrow /></li>
      <li className="min-w-0">
        <p className={label}>The database remembers it</p>
        <div className={`${box} overflow-x-auto p-0!`} tabIndex={0} role="region" aria-label="The table books">
          <table className="w-full text-left text-sm">
            <thead><tr>{["id", "title", "author", "finished"].map((name) => <th key={name} scope="col" className="px-3 py-2">{name}</th>)}</tr></thead>
            <tbody>{rows.map((row) => <tr key={row[0]} className={`border-t border-line ${row[0] === "3" ? "bg-sheet font-bold" : ""}`}>{row.map((cell, index) => <td key={index} className="px-3 py-2 whitespace-nowrap">{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </li>
    </ol>
  );
}
