"use client";

import { primaryButton } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert">
      <h1 className="text-3xl sm:text-[2.5rem]">This page stopped working</h1>
      <p className="mt-4 mb-6 max-w-[60ch]">Your progress and notes are still saved. Try again, and if that fails, reload the page.</p>
      <button type="button" onClick={reset} className={primaryButton}>Try again</button>
    </div>
  );
}
