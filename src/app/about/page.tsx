import Link from "next/link";
import { card, textLink } from "@/components/ui/button";
import { ranWith } from "@/data/ran-with";
import { site } from "@/data/site";
import { tracks } from "@/data/tracks";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("About and privacy", `What ${site.name} is for, what it stores in your browser, and how to delete it.`, "/about");

export default function AboutPage() {
  return (
    <div className={`${card} max-w-[78ch] p-5 sm:p-8`}>
      <h1 className="text-3xl sm:text-[2.5rem]">About {site.name}</h1>
      <p className="mt-4">{site.name} is for people who want to become backend developers, from their first program to their first interview and beyond. The lessons are short, meant to be read in order, and free.</p>
      <p className="mt-4">The name stands for the moment when a hard idea suddenly makes sense and you want to know more. The site remembers where you stopped, so you can carry on from there.</p>
      <h2 className="mt-10 text-2xl">How the lessons are made and checked</h2>
      <p className="mt-3">{site.name} is an independent study site without adverts. Its aim is that somebody who has never programmed can understand every lesson, one after the other.</p>
      <p className="mt-3">For {Object.keys(ranWith).length} of the {tracks.length} courses, the code was run before you see it. Those courses say so next to their title, with the version that was used. &quot;Code run with Java 21&quot; means every program. &quot;Most code run with&quot; means that some parts were only compiled, or explained from the documentation. Where a course says nothing, please treat its code as an example to try, not as a tested program.</p>
      <p className="mt-3">Software changes, and people make mistakes. If something does not work with your version, trust the official documentation of the tool first.</p>
      <h2 className="mt-10 text-2xl">Your data</h2>
      <p className="mt-3">There are no accounts, cookies, adverts or analytics. Your progress, ratings, notes and theme are stored in this browser and are not sent to us. The company that hosts the site may keep ordinary server logs, such as IP addresses.</p>
      <p className="mt-3">Your progress does not follow you to another device, and clearing your browser data removes it. On <Link href="/your-data" className={textLink}>Your data</Link> you can copy it to another device with a link, save a backup, or delete everything.</p>
      <h2 className="mt-10 text-2xl">Using the examples</h2>
      <p className="mt-3">Code samples are shortened to show one idea. Check them against the versions you use, and add the error handling and security your system needs. Studying here does not guarantee an interview result.</p>
    </div>
  );
}
