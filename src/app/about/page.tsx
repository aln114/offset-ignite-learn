import Link from "next/link";
import { card, textLink } from "@/components/ui/button";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("About and privacy", `What ${site.name} is for, what it stores in your browser, and how to delete it.`, "/about");

export default function AboutPage() {
  return (
    <div className={`${card} max-w-[78ch] p-5 sm:p-8`}>
      <h1 className="text-3xl sm:text-4xl">About {site.name}</h1>
      <p className="mt-4">{site.name} is for students and developers who want to understand the systems around their code, whether for work or for an interview. The lessons are short, meant to be read in order, and free.</p>
      <p className="mt-4">The name stands for the moment when a hard idea suddenly makes sense and you want to know more. The site remembers where you stopped, so you can carry on from there.</p>
      <h2 className="mt-10 text-2xl">Your data</h2>
      <p className="mt-3">There are no accounts, cookies, adverts or analytics. Your progress, ratings, notes and theme are stored in this browser and are not sent to us. The company that hosts the site may keep ordinary server logs, such as IP addresses.</p>
      <p className="mt-3">Your progress does not follow you to another device, and clearing your browser data removes it. On <Link href="/your-data" className={textLink}>Your data</Link> you can save a backup, move it to another device, or delete everything.</p>
      <h2 className="mt-10 text-2xl">Using the examples</h2>
      <p className="mt-3">Code samples are shortened to show one idea. Check them against the versions you use, and add the error handling and security your system needs. Studying here does not guarantee an interview result.</p>
    </div>
  );
}
