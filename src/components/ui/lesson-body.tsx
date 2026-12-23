import { StepPlayer } from "@/components/sections/step-player";
import { animations } from "@/data/animations";
import type { Block } from "@/data/types";
import { anchor } from "@/lib/anchor";
import { CodeBlock } from "./code-block";
import { Inline } from "./inline";

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "animation":
      return <StepPlayer animation={animations[block.id]} />;
    case "text":
      return <p className="my-4"><Inline text={block.text} /></p>;
    case "heading":
      return <h2 id={anchor(block.text)} className="mt-9 mb-3 text-2xl">{block.text}</h2>;
    case "code":
      return <CodeBlock label={block.label} code={block.code} />;
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List className={`my-4 space-y-2 pl-6 ${block.ordered ? "list-decimal" : "list-disc"}`}>
          {block.items.map((item) => <li key={item} className="pl-1"><Inline text={item} /></li>)}
        </List>
      );
    }
    case "note":
      return <p className="my-6 rounded-lg bg-tint px-4 py-3"><Inline text={block.text} /></p>;
  }
}

export function LessonBody({ blocks }: { blocks: Block[] }) {
  return blocks.map((block, index) => <BlockView key={index} block={block} />);
}
