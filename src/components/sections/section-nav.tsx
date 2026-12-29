"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { sectionOf } from "@/data/menu";

/** The pages of one part of the site, above its lists. A single lesson or sheet does without it. */
export function SectionNav() {
  const path = usePathname();
  const section = sectionOf(path);
  if (!section?.pages.some((page) => page.href === path)) return null;
  return (
    <nav aria-label={section.label} className={`mb-8 border-b border-line print:hidden ${path === "/" ? "for-returning" : ""}`}>
      <ul className="-mb-px flex flex-wrap gap-x-6">
        {section.pages.map((page) => (
          <li key={page.href}>
            <Link href={page.href} aria-current={page.href === path ? "page" : undefined} className="flex min-h-11 items-center border-b-3 border-transparent text-soft transition-colors duration-120 ease-out hover:border-field hover:text-ink aria-[current=page]:border-action aria-[current=page]:font-bold aria-[current=page]:text-ink">{page.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
