import type { Metadata } from "next";
import Link from "next/link";
import { Overview, TrackCards } from "@/components/sections/dashboard";
import { TourInvite } from "@/components/sections/tour";
import { linkCard, stretchedLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { labs } from "@/data/labs";
import { site } from "@/data/site";
import { questionCount } from "@/data/tracks";
import { boardGroups, scheduleData } from "@/lib/board";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = {
  ...pageMetadata(`${site.name}: Java, Kafka and AWS lessons`, site.description, "/"),
  title: { absolute: `${site.name}: Java, Kafka and AWS lessons` },
};

const practice = [
  { href: "/project", title: "Build an order system", summary: "A guided project in ten steps, with Spring Boot, PostgreSQL, Kafka and Docker." },
  { href: "/flow", title: "Follow a request", summary: "One click on \"Place order\", from the browser to the database and Kafka." },
  { href: "/interview/mock", title: "Mock interview", summary: "Random questions against the clock, and a list of what to work on." },
];

export default function HomePage() {
  return (
    <>
      <PageHeader title={site.tagline}>Your progress is saved in this browser. You do not need an account.</PageHeader>
      <TourInvite />
      <Overview groups={boardGroups} schedule={scheduleData} questions={questionCount} />
      <TrackCards groups={boardGroups} schedule={scheduleData} />
      <section aria-labelledby="labs" className="mt-10">
        <h2 id="labs" className="mb-4 text-2xl">Try the ideas yourself</h2>
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...practice, ...labs].map((lab) => (
            <li key={lab.href} className={`${linkCard} p-5`}>
              <h3 className="text-lg"><Link href={lab.href} className={stretchedLink}>{lab.title}</Link></h3>
              <p className="mt-1 text-soft">{lab.summary}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
