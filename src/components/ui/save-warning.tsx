"use client";

import { useProgress } from "@/lib/use-progress";

export function SaveWarning() {
  const { ready, saving } = useProgress();
  if (!ready || saving) return null;
  return (
    <p role="status" className="bg-marker px-4 py-2 text-center text-[#17212f]">
      Your browser is blocking storage, so progress and notes will be lost when you close this tab.
    </p>
  );
}
