import Link from "next/link";
import { FlowPlayer } from "@/components/sections/flow-player";
import { linkCard, stretchedLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { stops, stories } from "@/data/flow";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Request flow", "Follow one order from the browser to the database and Kafka, stop by stop, and see what happens when something fails.", "/flow");

export default function FlowPage() {
  return (
    <>
      <PageHeader title="Request flow">Somebody clicks &quot;Place order&quot;. Follow that one request through the whole system, then choose a story where something goes wrong. The times are examples, to show what is fast and what is slow.</PageHeader>
      <FlowPlayer stories={stories} stops={stops.map(({ id, title }) => ({ id, title }))} />
      <h2 className="mt-12 mb-4 text-2xl">Every stop explained</h2>
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stops.map((stop, index) => (
          <li key={stop.id} className={`${linkCard} p-5`}>
            <h3 className="text-lg"><Link href={`/flow/${stop.id}`} className={stretchedLink}>{index + 1}. {stop.title}</Link></h3>
            <p className="mt-1 text-soft">{stop.summary}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
