import { card, primaryButton, quietButton } from "@/components/ui/button";
import { pageMetadata } from "@/lib/metadata";

export const metadata = { ...pageMetadata("You are offline", "This page has not been saved on your device yet.", "/offline"), robots: { index: false } };

/** Shown by the service worker for a page that is not saved. Plain links, so that saved pages open without the network. */
export default function OfflinePage() {
  return (
    <div className={`${card} max-w-[68ch] p-5 sm:p-8`}>
      <h1 className="text-3xl sm:text-[2.5rem]">You are offline</h1>
      <p className="mt-4">This page is not saved on your device yet. Pages you have opened before still work, and so does your progress.</p>
      <p className="mt-2">Next time you are online, open &quot;Your data&quot; and save the whole site.</p>
      <p className="mt-6 flex flex-wrap gap-3">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className={primaryButton}>Go to the first page</a>
        <a href="" className={quietButton}>Try this page again</a>
      </p>
    </div>
  );
}
