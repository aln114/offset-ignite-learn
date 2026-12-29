import { ClearData } from "@/components/sections/clear-data";
import { Backup, OfflineCopy } from "@/components/sections/data-tools";
import { MoveProgress } from "@/components/sections/move-progress";
import { TourButton } from "@/components/sections/tour";
import { card, quietButton } from "@/components/ui/button";
import { pageMetadata } from "@/lib/metadata";

export const metadata = { ...pageMetadata("Your data", "How your progress is saved without an account, how to back it up, and how to use the site offline.", "/your-data"), robots: { index: false } };

export default function YourDataPage() {
  return (
    <div className={`${card} max-w-[78ch] p-5 sm:p-8`}>
      <h1 className="text-3xl sm:text-[2.5rem]">Your data</h1>
      <p className="mt-4">You do not need an account. Whenever you mark a lesson, rate a question or write a note, it is saved at once in this browser on this device. Nothing is sent to us.</p>
      <ul className="mt-4 list-disc space-y-2 pl-5">
        <li>It is still there when you close the browser or restart the computer.</li>
        <li>It is saved without an internet connection too.</li>
        <li>Another browser, another device or a private window starts empty.</li>
        <li>Clearing the data of your browser deletes it. Safari may also delete it when you have not visited for a week.</li>
      </ul>
      <h2 id="move" className="mt-10 text-2xl">Continue on another device</h2>
      <p className="mt-3">Copy a link here, send it to yourself, and open it on your phone or other computer. It carries a copy of your progress and is added to what is already there. Later lessons need a new link.</p>
      <p className="mt-3">Everything is inside the link itself, so no server stores it. It includes your notes, so do not post it in public.</p>
      <MoveProgress />
      <h2 className="mt-8 text-2xl">Keep a backup</h2>
      <p className="mt-3">Download a file with everything you have done here. If you ever lose it, restore the file on this page.</p>
      <Backup />
      <h2 className="mt-8 text-2xl">Use the site offline</h2>
      <p className="mt-3">Pages you have opened stay available without a connection. You can also save every page now, for example before a long journey. This loads several megabytes, so use Wi-Fi.</p>
      <OfflineCopy />
      <h2 className="mt-8 text-2xl">See the tour again</h2>
      <p className="mt-3 mb-4">It takes a minute and shows how the parts of the site fit together.</p>
      <TourButton className={quietButton}>Take the tour</TourButton>
      <h2 className="mt-10 text-2xl">Delete everything</h2>
      <ClearData />
    </div>
  );
}
