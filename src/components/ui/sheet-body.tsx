import { anchor } from "@/lib/anchor";
import type { SheetBlock, SheetSection } from "@/lib/sheet";
import { card } from "./button";
import { CodeBlock } from "./code-block";
import { Inline } from "./inline";
import { PictureView } from "./picture";

function BlockView({ block }: { block: SheetBlock }) {
  switch (block.type) {
    case "heading": return <h3 className="mt-6 mb-2 text-lg print:mt-3">{block.text}</h3>;
    case "text": return <p className="my-3 max-w-[80ch]"><Inline text={block.text} /></p>;
    case "note": return <p className="my-4 rounded-lg bg-tint px-4 py-3 print:border print:border-line print:p-2"><Inline text={block.text} /></p>;
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return <List className={`my-3 max-w-[80ch] space-y-1.5 pl-6 ${block.ordered ? "list-decimal" : "list-disc"}`}>{block.items.map((item) => <li key={item}><Inline text={item} /></li>)}</List>;
    }
    case "rows": {
      const short = block.rows.every(({ left }) => left.length < 30);
      return (
        <dl className="my-3 divide-y divide-line">
          {block.rows.map(({ left, right }, index) => (
            <div key={index} className={`grid gap-x-6 gap-y-0.5 py-2 print:py-[3px] ${short ? "sm:grid-cols-[1fr_3fr] print:grid-cols-[1fr_3fr]" : "md:grid-cols-[3fr_2fr] print:grid-cols-[3fr_2fr]"}`}>
              <dt className="min-w-0 font-bold [overflow-wrap:anywhere] [&_code]:font-normal"><Inline text={left} /></dt>
              <dd className="min-w-0"><Inline text={right} /></dd>
            </div>
          ))}
        </dl>
      );
    }
    case "table":
      return (
        <div className="my-4 overflow-x-auto" tabIndex={0} role="region" aria-label={block.head.join(", ")}>
          <table className="w-full border-collapse text-left">
            <thead><tr>{block.head.map((cell) => <th key={cell} scope="col" className="border-b-2 border-line py-2 pr-4"><Inline text={cell} /></th>)}</tr></thead>
            <tbody>{block.rows.map((row, index) => <tr key={index}>{row.map((cell, place) => <td key={place} className="min-w-24 border-b border-line py-2 pr-4 align-top"><Inline text={cell} /></td>)}</tr>)}</tbody>
          </table>
        </div>
      );
    case "code": return <CodeBlock label={block.label} code={block.code} language={block.language} />;
    case "picture": return <PictureView picture={block.picture} />;
  }
}

/** Code blocks that follow each other stand side by side, if the screen is wide enough. */
function group(blocks: SheetBlock[]): SheetBlock[][] {
  const groups: SheetBlock[][] = [];
  for (const block of blocks) {
    const last = groups.at(-1);
    if (last && block.type === "code" && last[0]!.type === "code") last.push(block);
    else groups.push([block]);
  }
  return groups;
}

/** Code with long lines needs the whole width. */
const wide = (block: SheetBlock) => block.type === "code" && block.code.split("\n").some((line) => line.length > 60);

export function SheetBody({ sections }: { sections: SheetSection[] }) {
  return (
    <div className="space-y-5">
      {sections.map((section) => (
        <section key={section.title} aria-labelledby={anchor(section.title)} className={`${card} p-5 sm:p-6 print:border-0 print:p-0 print:text-[9.5pt] print:leading-tight`}>
          <h2 id={anchor(section.title)} className="text-2xl print:text-[13pt]">{section.title}</h2>
          {group(section.blocks).map((blocks, index) => blocks.length > 1
            ? <div key={index} className="my-4 grid items-start gap-4 lg:grid-cols-2 grid-flow-dense [&_figure]:my-0 [&_pre]:text-[0.8rem]">{blocks.map((block, place) => <div key={place} className={wide(block) ? "min-w-0 lg:col-span-2" : "min-w-0"}><BlockView block={block} /></div>)}</div>
            : <BlockView key={index} block={blocks[0]!} />)}
        </section>
      ))}
    </div>
  );
}
