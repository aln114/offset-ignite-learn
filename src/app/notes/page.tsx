import { NotesList } from "@/components/sections/notes-list";
import { PageHeader } from "@/components/ui/page-header";
import { boardTracks } from "@/lib/board";
import { pageMetadata } from "@/lib/metadata";

export const metadata = { ...pageMetadata("My notes", "The notes you have written on lessons, stored only in your browser.", "/notes"), robots: { index: false } };

export default function NotesPage() {
  return (
    <>
      <PageHeader title="My notes">Everything you have written, stored only in this browser.</PageHeader>
      <NotesList lessons={boardTracks.flatMap((track) => track.lessons)} />
    </>
  );
}
