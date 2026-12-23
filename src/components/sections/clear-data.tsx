"use client";

import { useState } from "react";
import { quietButton } from "@/components/ui/button";
import { emptyProgress } from "@/lib/progress";
import { updateProgress } from "@/lib/use-progress";

export function ClearData() {
  const [step, setStep] = useState<"idle" | "asking" | "cleared">("idle");
  return (
    <div className="mt-4">
      {step === "asking" ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="w-full font-bold">Delete all progress, ratings and notes in this browser? You cannot undo this.</p>
          <button type="button" onClick={() => { updateProgress(() => emptyProgress); setStep("cleared"); }} className={`${quietButton} text-bad!`}>Delete everything</button>
          <button type="button" autoFocus onClick={() => setStep("idle")} className={quietButton}>Keep my data</button>
        </div>
      ) : (
        <button type="button" onClick={() => setStep("asking")} className={quietButton}>Delete my data</button>
      )}
      <p role="status" className="mt-3">{step === "cleared" ? "Your progress, ratings and notes were deleted." : ""}</p>
    </div>
  );
}
