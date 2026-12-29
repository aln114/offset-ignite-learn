import { Fragment } from "react";
import { StepPlayer } from "@/components/sections/step-player";
import { animations } from "@/data/animations";
import type { Diagram } from "@/data/diagrams";
import type { Block } from "@/data/types";
import { anchor } from "@/lib/anchor";
import type { TermMap } from "@/lib/terms";
import { CodeBlock } from "./code-block";
import { DiagramFigure } from "./diagram";
import { TextWithTerms } from "./term";

function BlockView({ block, terms }: { block: Block; terms?: TermMap }) {
  switch (block.type) {
    case "animation":
      return <StepPlayer animation={animations[block.id]} />;
    case "text":
      return <p className="my-4"><TextWithTerms text={block.text} terms={terms?.get(block.text)} /></p>;
    case "heading":
      return <h2 id={anchor(block.text)} className="mt-10 mb-3 text-[1.625rem]">{block.text}</h2>;
    case "code":
      return <CodeBlock label={block.label} code={block.code} />;
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List className={`my-4 space-y-2 pl-6 ${block.ordered ? "list-decimal" : "list-disc"}`}>
          {block.items.map((item) => <li key={item} className="pl-1"><TextWithTerms text={item} terms={terms?.get(item)} /></li>)}
        </List>
      );
    }
    case "note":
      return <p className="my-6 rounded-lg bg-tint px-4 py-3"><TextWithTerms text={block.text} terms={terms?.get(block.text)} /></p>;
  }
}

/** Shows the blocks. A picture stands at the end of the section that it belongs to. */
export function LessonBody({ blocks, terms, diagrams = [] }: { blocks: Block[]; terms?: TermMap; diagrams?: Diagram[] }) {
  const sections: { heading: string | null; blocks: Block[] }[] = [{ heading: null, blocks: [] }];
  for (const block of blocks) {
    if (block.type === "heading") sections.push({ heading: block.text, blocks: [] });
    sections.at(-1)!.blocks.push(block);
  }
  return sections.map((section) => (
    <Fragment key={section.heading ?? ""}>
      {section.blocks.map((block, index) => <BlockView key={index} block={block} terms={terms} />)}
      {diagrams.filter((item) => item.after === section.heading).map((item) => <DiagramFigure key={item.caption} diagram={item} />)}
    </Fragment>
  ));
}
