import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { card, primaryButton, quietButton, textLink } from "@/components/ui/button";
import { LessonBody } from "@/components/ui/lesson-body";
import { stops } from "@/data/flow";
import { allLessons } from "@/data/tracks";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;
export const generateStaticParams = () => stops.map((stop) => ({ stop: stop.id }));

export async function generateMetadata({ params }: PageProps<"/flow/[stop]">): Promise<Metadata> {
  const { stop: id } = await params;
  const stop = stops.find((item) => item.id === id);
  return stop ? pageMetadata(`${stop.title} (Request flow)`, stop.summary, `/flow/${stop.id}`) : {};
}

export default async function StopPage({ params }: PageProps<"/flow/[stop]">) {
  const { stop: id } = await params;
  const index = stops.findIndex((item) => item.id === id);
  const stop = stops[index];
  if (!stop) notFound();
  const next = stops[index + 1];
  const deeper = allLessons.find((ref) => ref.id === stop.lesson);
  return (
    <div className="lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-6">
      <nav aria-label="Stops" className={`${card} hidden self-start p-3 lg:sticky lg:top-22 lg:block lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto`}>
        <p className="px-2 pt-1 pb-2 text-lg font-bold"><Link href="/flow" className="underline-offset-4 hover:underline">Request flow</Link></p>
        <ol>
          {stops.map((item, position) => (
            <li key={item.id}><Link href={`/flow/${item.id}`} aria-current={item.id === id ? "page" : undefined} className="flex min-h-11 items-center rounded-lg px-2 leading-snug hover:bg-page aria-[current=page]:bg-tint aria-[current=page]:font-bold">{position + 1}. {item.title}</Link></li>
          ))}
        </ol>
      </nav>
      <div className="min-w-0">
        <p className="mb-3 lg:hidden"><Link href="/flow" className={textLink}>Back to the request flow</Link></p>
        <article className={`${card} p-5 sm:p-8`}>
          <h1 className="text-3xl sm:text-[2.5rem]">{stop.title}</h1>
          <p className="mt-2 text-soft">Stop {index + 1} of {stops.length}. {stop.summary}</p>
          <div className="mt-6 max-w-[70ch] text-[1.0625rem]"><LessonBody blocks={stop.body} /></div>
          {deeper && <p className="mt-8">Go deeper in the lesson <Link href={deeper.href} className={textLink}>{deeper.lesson.title}</Link>.</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            {next ? <Link href={`/flow/${next.id}`} className={primaryButton}>Next: {next.title}</Link> : <Link href="/flow" className={primaryButton}>Follow the whole request again</Link>}
            {next && <Link href="/flow" className={quietButton}>See the whole request</Link>}
          </div>
        </article>
      </div>
    </div>
  );
}
