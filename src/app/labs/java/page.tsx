import Link from "next/link";
import { JavaTaskList } from "@/components/sections/java-lab";
import { card, textLink } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { PageHeader } from "@/components/ui/page-header";
import { javaTasks } from "@/data/java-practice";
import { labs } from "@/data/labs";
import { pageMetadata } from "@/lib/metadata";

const lab = labs[3];

export const metadata = pageMetadata(lab.title, lab.summary, lab.href);

export default function JavaLabPage() {
  return (
    <>
      <PageHeader title={lab.title}>Each exercise is one Java file with an empty part and ready-made checks. You fill in the empty part, run the file on your computer, and see at once whether your code is right.</PageHeader>
      <section aria-labelledby="how" className={`${card} mb-8 max-w-[78ch] p-5 sm:p-8`}>
        <h2 id="how" className="text-2xl">How it works</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          <li>Download the file of an exercise into a folder of your own, and open it in your editor.</li>
          <li>Write your code in the marked place at the top. The checks stand below it.</li>
          <li>Run the file in the terminal, for example with <code>java Even.java</code>. You need Java 21 or newer, and no library.</li>
          <li>Read the first line that says &quot;wrong&quot;, change your code, and run it again.</li>
        </ol>
        <CodeBlock label="What you may see" code={`$ java Even.java
ok     4 is even
ok     7 is odd
wrong  0 is even: expected true but was false
ok     -3 is odd
ok     -8 is even

4 of 5 checks passed.
Not yet. Look at the first line with "wrong".`} />
        <p>Does the program never end? Then a loop does not stop. Press Ctrl and C, and look at the condition of your loop. Java is not installed yet? The lesson <Link href="/learn/start/install-your-tools" className={textLink}>Install your tools</Link> helps.</p>
      </section>
      <h2 className="mb-2 text-2xl">The exercises, from easy to hard</h2>
      <JavaTaskList tasks={javaTasks.map(({ id, title, level }) => ({ id, title, level }))} />
    </>
  );
}
