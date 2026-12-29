import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { card, quietButton, textLink } from "@/components/ui/button";
import { Inline } from "@/components/ui/inline";
import { PrintButton } from "@/components/ui/print-button";
import { SheetBody } from "@/components/ui/sheet-body";
import { findSheet, fullSheets } from "@/data/sheets";
import { findTrack } from "@/data/tracks";
import { anchor } from "@/lib/anchor";
import { pageMetadata } from "@/lib/metadata";
import { readSheet } from "@/lib/read-sheet";

export const dynamicParams = false;
export const generateStaticParams = () => fullSheets.map((sheet) => ({ sheet: sheet.id }));

export async function generateMetadata({ params }: PageProps<"/cheat-sheets/full/[sheet]">): Promise<Metadata> {
  const sheet = findSheet((await params).sheet);
  return sheet ? pageMetadata(`${sheet.title} full cheat sheet`, sheet.summary.replaceAll("`", ""), `/cheat-sheets/full/${sheet.id}`) : {};
}

export default async function FullSheetPage({ params }: PageProps<"/cheat-sheets/full/[sheet]">) {
  const sheet = findSheet((await params).sheet);
  if (!sheet) notFound();
  const { intro, sections } = readSheet(sheet.id);
  const courses = sheet.tracks.flatMap((id) => findTrack(id) ?? []);
  return (
    <div data-track={sheet.tracks[0]}>
      <p className="mb-3 print:hidden"><Link href="/cheat-sheets" className={textLink}>All cheat sheets</Link></p>
      <h1 className="text-3xl sm:text-[2.5rem] print:text-2xl">{sheet.title} cheat sheet</h1>
      {intro.map((line) => <p key={line} className="mt-2 max-w-[68ch] text-soft"><Inline text={line} /></p>)}
      <div className="my-6 flex flex-wrap gap-3 print:hidden">
        <PrintButton />
        {courses.slice(0, 3).map((track) => <Link key={track.id} href={`/learn/${track.id}`} className={quietButton}>Lessons: {track.title}</Link>)}
      </div>
      <nav aria-label="On this sheet" className={`${card} mb-6 p-5 print:hidden`}>
        <h2 className="text-lg">On this sheet</h2>
        <ol className="mt-2 list-inside list-decimal gap-x-6 sm:columns-2 lg:columns-3">
          {sections.map((section) => <li key={section.title} className="break-inside-avoid"><a href={`#${anchor(section.title)}`} className="inline-block py-1.5 text-action underline-offset-4 hover:underline">{section.title}</a></li>)}
        </ol>
      </nav>
      <SheetBody sections={sections} />
    </div>
  );
}
