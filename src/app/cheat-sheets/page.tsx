import Link from "next/link";
import { linkCard, stretchedLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { cheatSheets } from "@/data/cheat-sheets";
import { trackGroups } from "@/data/tracks";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Cheat sheets", "One page for every technology on this site, with the commands, rules and mistakes worth remembering. Made to be printed.", "/cheat-sheets");

export default function CheatSheetsPage() {
  return (
    <>
      <PageHeader title="Cheat sheets">One page for each topic, for the evening before an interview or for the wall next to your desk. Each one prints on a single sheet of paper.</PageHeader>
      <div className="space-y-10">
        {trackGroups.map((group) => (
          <section key={group.id} aria-labelledby={`sheets-${group.id}`}>
            <h2 id={`sheets-${group.id}`} className="mb-4 text-2xl">{group.title}</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {group.tracks.map((track) => (
                <li key={track.id} data-track={track.id} className={`${linkCard} p-5`}>
                  <h3 className="text-lg"><Link href={`/cheat-sheets/${track.id}`} className={stretchedLink}>{track.title}</Link></h3>
                  <p className="mt-1 text-soft">{cheatSheets[track.id].sections.map((section) => section.title).join(", ")}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
