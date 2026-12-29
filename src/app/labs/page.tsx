import Link from "next/link";
import { linkCard, stretchedLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { labs } from "@/data/labs";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Labs", "Practise SQL and Java with tasks that check your answer, and see how Kafka partitions and circuit breakers behave.", "/labs");

export default function LabsPage() {
  return (
    <>
      <PageHeader title="Labs">Try things that are hard to learn from text alone. All labs run in your browser, except the Java exercises, which run on your computer.</PageHeader>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {labs.map((lab) => (
          <li key={lab.href} className={`${linkCard} p-6`}>
            <h2 className="text-xl"><Link href={lab.href} className={stretchedLink}>{lab.title}</Link></h2>
            <p className="mt-2 text-soft">{lab.summary}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
