import Link from "next/link";
import { linkCard, stretchedLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Inline } from "@/components/ui/inline";
import { cheatSheets } from "@/data/cheat-sheets";
import { fullSheets } from "@/data/sheets";
import { trackGroups } from "@/data/tracks";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Cheat sheets", "Full sheets to look things up in, and one page to print for every course, with the commands, rules and mistakes worth remembering.", "/cheat-sheets");

export default function CheatSheetsPage() {
  return (
    <>
      <PageHeader title="Cheat sheets">A full sheet for each big topic, to look things up while you work. Below them, a single page for each course, for the evening before an interview or for the wall next to your desk.</PageHeader>
      <section aria-labelledby="full-sheets" className="mb-12">
        <h2 id="full-sheets" className="mb-4 text-2xl">Full sheets</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {fullSheets.map((sheet) => (
            <li key={sheet.id} data-track={sheet.tracks[0]} className={`${linkCard} border-t-4! border-t-[var(--track)]! p-5`}>
              <h3 className="text-xl"><Link href={`/cheat-sheets/full/${sheet.id}`} className={stretchedLink}>{sheet.title}</Link></h3>
              <p className="mt-1 text-soft"><Inline text={sheet.summary} /></p>
            </li>
          ))}
        </ul>
      </section>
      <p className="mb-6 text-soft">The sheets below hold only the most important lines. Each one prints on a single sheet of paper.</p>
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
