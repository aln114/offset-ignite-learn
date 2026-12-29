import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { card, quietButton, textLink } from "@/components/ui/button";
import { Inline } from "@/components/ui/inline";
import { PrintButton } from "@/components/ui/print-button";
import { cheatSheets } from "@/data/cheat-sheets";
import { sheetsOf } from "@/data/sheets";
import { site } from "@/data/site";
import { findTrack, tracks } from "@/data/tracks";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;
export const generateStaticParams = () => tracks.map((track) => ({ track: track.id }));

export async function generateMetadata({ params }: PageProps<"/cheat-sheets/[track]">): Promise<Metadata> {
  const track = findTrack((await params).track);
  return track ? pageMetadata(`${track.title} cheat sheet`, `${track.title} on one page: what to remember, what to type, and which mistakes to avoid.`, `/cheat-sheets/${track.id}`) : {};
}

export default async function CheatSheetPage({ params }: PageProps<"/cheat-sheets/[track]">) {
  const track = findTrack((await params).track);
  if (!track) notFound();
  const sheet = cheatSheets[track.id];
  return (
    <>
      <p className="mb-3 print:hidden"><Link href="/cheat-sheets" className={textLink}>All cheat sheets</Link></p>
      <h1 className="text-3xl sm:text-[2.5rem] print:text-2xl">{track.title} cheat sheet</h1>
      <div className="my-6 flex flex-wrap gap-3 print:hidden"><PrintButton /><Link href={`/learn/${track.id}`} className={quietButton}>Go to the lessons</Link>{sheetsOf(track.id).map((full) => <Link key={full.id} href={`/cheat-sheets/full/${full.id}`} className={quietButton}>Full sheet: {full.title}</Link>)}</div>
      <div className="gap-4 md:columns-2 print:mt-3 print:columns-2 print:gap-4 print:pr-1 print:text-[9.5pt] print:leading-tight">
        {sheet.sections.map((section) => (
          <section key={section.title} aria-label={section.title} className={`${card} mb-4 break-inside-avoid p-5 print:mb-2.5 print:p-2.5`}>
            <h2 className="text-lg print:text-[10.5pt]">{section.title}</h2>
            <dl className="mt-2 divide-y divide-line print:mt-1">
              {section.rows.map(([left, right]) => (
                <div key={left} className="grid gap-x-4 py-2 sm:grid-cols-2 print:grid-cols-2 print:py-[3px]">
                  <dt className="min-w-0 font-bold [overflow-wrap:anywhere] [&_code]:font-normal"><Inline text={left} /></dt>
                  <dd className="min-w-0"><Inline text={right} /></dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        <section aria-label="Avoid" className={`${card} mb-4 break-inside-avoid border-bad! p-5 print:mb-2.5 print:p-2.5`}>
          <h2 className="text-lg print:text-[10.5pt]">Avoid</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 print:mt-1 print:space-y-0.5">{sheet.avoid.map((item) => <li key={item}><Inline text={item} /></li>)}</ul>
        </section>
      </div>
      <p className="hidden text-[8pt] print:block">{site.name}, {track.title}</p>
    </>
  );
}
