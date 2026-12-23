import { GlossaryList } from "@/components/sections/glossary-list";
import { PageHeader } from "@/components/ui/page-header";
import { glossary } from "@/data/glossary";
import { allLessons } from "@/data/tracks";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Glossary", `${glossary.length} words from backend development, each explained in one plain sentence with a link to the lesson.`, "/glossary");

const entries = glossary
  .flatMap(({ term, meaning, lesson }) => {
    const ref = allLessons.find((item) => item.id === lesson);
    return ref ? [{ term, meaning, href: ref.href, lesson: ref.lesson.title }] : [];
  })
  .sort((a, b) => a.term.localeCompare(b.term, "en"));

export default function GlossaryPage() {
  return (
    <>
      <PageHeader title="Glossary">Every field has its own words, and this one has many. Here they are in one plain sentence each.</PageHeader>
      <GlossaryList entries={entries} />
    </>
  );
}
