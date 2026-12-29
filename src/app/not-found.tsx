import type { Metadata } from "next";
import Link from "next/link";
import { primaryButton } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <h1 className="text-3xl sm:text-[2.5rem]">There is no page at this address</h1>
      <p className="mt-4 mb-6 max-w-[60ch]">The link may be old or mistyped. Search from the top of the page, or pick a lesson from the list.</p>
      <Link href="/learn" className={primaryButton}>See all lessons</Link>
    </>
  );
}
