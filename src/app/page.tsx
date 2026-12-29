import type { Metadata } from "next";
import Link from "next/link";
import { BookService } from "@/components/sections/book-service";
import { Overview } from "@/components/sections/dashboard";
import { HeroQuery } from "@/components/sections/hero-query";
import { OrderJourney } from "@/components/sections/order-journey";
import { RouteList, type RouteStage } from "@/components/sections/route";
import { card, linkCard, primaryButton, stretchedLink, textLink } from "@/components/ui/button";
import { exercises } from "@/data/sql-practice";
import { javaTasks } from "@/data/java-practice";
import { projectSteps } from "@/data/project";
import { projectFor, projectMinutes } from "@/data/projects";
import { site } from "@/data/site";
import { tracks } from "@/data/tracks";
import { boardPaths, firstRoundOf, scheduleData } from "@/lib/board";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = { ...pageMetadata(site.title, site.description, "/"), title: { absolute: site.title } };

const road = boardPaths[0]!;
const stages: RouteStage[] = firstRoundOf(road).map((step) => ({
  title: step.title, why: step.why, lessons: step.lessons, href: step.id ? `/paths/${road.id}/${step.id}` : `/paths/${road.id}`,
  build: projectFor(step.project)?.title || "an order system",
}));
const lessons = stages.flatMap((stage) => stage.lessons);
const first = lessons[0]!;
const hours = Math.round(lessons.reduce((total, lesson) => total + lesson.minutes, 0) / 60);

const building = firstRoundOf(road).reduce((total, step) => total + projectMinutes(step.project), 0);
const buildHours = Math.round(building / 60);

const tries = [
  { href: "/labs/sql", title: "Ask a small shop's database", summary: `${exercises.length} SQL tasks, from easy to hard. You see your rows at once.` },
  { href: "/labs/partitions", title: "Send messages through Kafka", summary: "Add partitions and consumers, and watch where every record lands." },
  { href: "/flow", title: "Follow one click", summary: "One order from the browser to the database, stop by stop, with the time each takes." },
];
const facts = [
  { title: "Free, all of it", text: "No account, no adverts and no tracking. Your progress stays in your own browser." },
  { title: "You write code, not only read", text: `${exercises.length} SQL tasks and ${javaTasks.length} Java exercises check your answer, and a project of ${projectSteps.length} steps puts the parts together.` },
  { title: "You still know it a month later", text: "Each lesson asks you one question again after a day, a week and a month." },
];
const forJavaPeople: Record<string, string> = {
  backend: "Spring Boot, databases, messaging and the design questions that interviews ask.",
  devops: "Linux, containers, pipelines, Kubernetes and the cloud.",
  support: "Logs, networks and databases, and how to find out why a live system failed.",
};
/** Small numbers read better as words in a sentence. */
const inWords = (count: number) => ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][count] ?? String(count);
const big = "text-[1.625rem] sm:text-3xl";

export default function HomePage() {
  return (
    <>
      <div className="for-newcomers space-y-14 lg:space-y-24">
        <section aria-labelledby="hero" className="bleed -mt-8 bg-[#0f1b33] py-10 text-white sm:py-14 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
            <div>
              <h1 id="hero" className="text-[2.5rem] leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-5xl xl:text-[4.25rem]">{site.tagline}</h1>
              <p className="mt-6 max-w-[36rem] text-lg leading-relaxed sm:text-xl sm:leading-relaxed text-[#c6d0e4]">Learn Java from the first line. {lessons.length} lessons of about ten minutes and {inWords(stages.length)} projects take you to a service you can show at a job interview. Free, with no account.</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href={first.href} prefetch className={`${primaryButton} min-h-13 bg-marker! px-6 text-lg text-[#0f1b33]! hover:bg-[#ffd257]! focus-visible:outline-white`}>Start lesson 1</Link>
                <a href="#know-java" className="inline-flex min-h-13 items-center rounded-[0.625rem] border border-[#7d8ca8] px-5 font-bold transition-[background-color,border-color,translate] duration-140 ease-out hover:border-white hover:bg-white/10 focus-visible:outline-marker active:translate-y-px">I already know some Java</a>
              </div>
              <p className="mt-3 text-[#c6d0e4]">Lesson 1 takes {first.minutes} minutes. Nothing to install.</p>
            </div>
            <HeroQuery />
          </div>
        </section>

        <section aria-labelledby="build">
          <h2 id="build" className={big}>What you will build</h2>
          <p className="mt-2 mb-6 max-w-[62ch] text-soft">First something small of your own, then a system like those of shops and banks.</p>
          <div className="space-y-6">
            <div className={`${card} p-6 sm:p-8`}>
              <h3 className="text-xl">Stage 8: a book service that remembers your reading list</h3>
              <p className="mt-1 mb-6 text-soft">Any browser, phone or program can ask it for your books.</p>
              <BookService />
            </div>
            <div className={`${card} p-6 sm:p-8`}>
              <h3 className="text-xl">Stage 10: an order system</h3>
              <p className="mt-1 mb-6 text-soft">Four parts work together on every order.</p>
              <OrderJourney />
            </div>
          </div>
        </section>

        <section aria-labelledby="first-round">
          <h2 id="first-round" className={big}>The first round: {stages.length} stages</h2>
          <p className="mt-2 mb-8 max-w-[62ch] text-soft">About {hours} hours of reading and {buildHours} hours of building. Each stage ends with something you have made.</p>
          <RouteList stages={stages} />
          <p className="mt-8"><Link href={first.href} className={`${primaryButton} min-h-13 px-6 text-lg`}>Start lesson 1</Link></p>
        </section>

        <section aria-labelledby="try">
          <h2 id="try" className={`${big} mb-6`}>Or play with something first</h2>
          <ul className="grid gap-6 md:grid-cols-3">
            {tries.map((item) => (
              <li key={item.href} className={`${linkCard} p-6`}>
                <h3 className="text-lg"><Link href={item.href} className={stretchedLink}>{item.title}</Link></h3>
                <p className="mt-1 text-soft">{item.summary}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="know-java" className="scroll-mt-24">
          <h2 id="know-java" className={big}>Already know some Java?</h2>
          <p className="mt-2 mb-4 max-w-[62ch] text-soft">Skip the beginning, and take a path for the work you want to do.</p>
          <ul className="divide-y divide-line border-y border-line">
            {boardPaths.filter((path) => ["backend", "devops", "support"].includes(path.id)).map((path) => (
              <li key={path.id} className="relative grid gap-x-8 px-1 py-4 transition-colors duration-120 hover:bg-sheet md:grid-cols-[18rem_1fr]">
                <h3 className="text-lg"><Link href={`/paths/${path.id}`} className="outline-none after:absolute after:inset-0 underline-offset-4 hover:underline focus-visible:after:outline-3 focus-visible:after:outline-action">{path.title}</Link></h3>
                <p className="text-soft">{forJavaPeople[path.id]}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4"><Link href="/paths" className={textLink}>See all {boardPaths.length} paths</Link></p>
        </section>

        <section aria-labelledby="trust">
          <h2 id="trust" className={`${big} mb-6`}>What you get, and what it costs</h2>
          <ul className="grid gap-8 md:grid-cols-3">
            {facts.map((fact) => <li key={fact.title}><h3 className="text-lg">{fact.title}</h3><p className="mt-1 text-soft">{fact.text}</p></li>)}
          </ul>
          <p className="mt-6"><Link href="/about" className={textLink}>How the lessons are made and checked</Link></p>
        </section>
      </div>
      <div className="for-returning">
        <Overview schedule={scheduleData} tracks={Object.fromEntries(tracks.map((track) => [track.id, track.title]))} />
      </div>
    </>
  );
}
