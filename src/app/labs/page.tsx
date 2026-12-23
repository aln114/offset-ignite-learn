import Link from "next/link";
import { linkCard, stretchedLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { labs } from "@/data/labs";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Labs", "Practise SQL queries, and see how Kafka partitions and circuit breakers behave. Everything runs in your browser.", "/labs");

export default function LabsPage() {
  return (
    <>
      <PageHeader title="Labs">Try things that are hard to learn from text alone. The labs run in your browser, and there is nothing to install.</PageHeader>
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
