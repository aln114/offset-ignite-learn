import Link from "next/link";
import { TourButton } from "./tour";
import { site } from "@/data/site";

const link = "inline-flex min-h-11 items-center underline underline-offset-4";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line lg:pl-24 print:hidden">
      <div className="mx-auto flex max-w-[84rem] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-4 py-6 text-soft sm:px-6 lg:px-8">
        <p>{site.name} is an independent study site. Java, Spring, Apache Kafka and AWS belong to their owners.</p>
        <ul className="flex flex-wrap gap-x-6">
          <li><TourButton className={link}>Take the tour</TourButton></li>
          <li><Link href="/glossary" className={link}>Glossary</Link></li>
          <li><Link href="/your-data" className={link}>Your data</Link></li>
          <li><Link href="/about" className={link}>About and privacy</Link></li>
        </ul>
      </div>
    </footer>
  );
}
