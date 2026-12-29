import type { Exercise } from "@/data/types";
import { CodeBlock } from "./code-block";
import { TextWithTerms } from "./term";

/** Tasks to try, each with an answer that stays closed until you ask for it. */
export function Exercises({ exercises }: { exercises: Exercise[] }) {
  return (
    <ol className="max-w-[66ch] space-y-5 text-lg">
      {exercises.map(({ task, answer, code }, index) => (
        <li key={index}>
          <p><span className="font-bold">{index + 1}. </span><TextWithTerms text={task} /></p>
          <details className="mt-1">
            <summary className="inline-flex min-h-11 cursor-pointer items-center font-bold text-action underline underline-offset-4">Show answer<span className="sr-only"> to exercise {index + 1}</span></summary>
            <div className="mt-1 rounded-lg bg-tint px-4 py-3">
              <p><TextWithTerms text={answer} /></p>
              {code && <CodeBlock label={`Answer ${index + 1}`} code={code.trim()} />}
            </div>
          </details>
        </li>
      ))}
    </ol>
  );
}
