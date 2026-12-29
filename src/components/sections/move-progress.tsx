"use client";

import { useEffect, useState } from "react";
import { field, primaryButton, quietButton } from "@/components/ui/button";
import { mergeProgress, type Progress } from "@/lib/progress";
import { fromLink, hasProgress, toLink } from "@/lib/transfer";
import { updateProgress, useProgress } from "@/lib/use-progress";

/** "3 lessons, 1 question and 2 notes" */
function contents(progress: Progress): string {
  const parts: [number, string][] = [[progress.read.length, "lesson"], [Object.keys(progress.ratings).length, "rated question"], [Object.keys(progress.notes).length, "note"]];
  return new Intl.ListFormat("en").format(parts.map(([amount, noun]) => `${amount} ${noun}${amount === 1 ? "" : "s"}`));
}

/** Makes a link on one device, and adds what it holds on the other. */
export function MoveProgress() {
  const { progress, ready } = useProgress();
  const [link, setLink] = useState("");
  const [message, setMessage] = useState<{ good: boolean; text: string } | null>(null);
  const [arrived, setArrived] = useState<Progress | null>(null);

  useEffect(() => {
    const look = async () => {
      if (!hasProgress(window.location.hash)) return;
      const found = await fromLink(window.location.hash);
      // The address would otherwise stay in the history of the browser, with the notes in it.
      window.history.replaceState(window.history.state, "", window.location.pathname);
      setArrived(found);
      setMessage(found ? null : { good: false, text: "This link is not complete. Copy it again on the other device, or use a backup file." });
    };
    void look();
    window.addEventListener("hashchange", look);
    return () => window.removeEventListener("hashchange", look);
  }, []);

  const make = async () => {
    const made = "CompressionStream" in window ? await toLink(progress, `${window.location.origin}/your-data`) : null;
    if (!made) return setMessage({ good: false, text: "There is too much for one link, or this browser is too old for it. Please use a backup file." });
    setLink(made);
    try {
      await navigator.clipboard.writeText(made);
      setMessage({ good: true, text: "The link is copied. Send it to yourself and open it on the other device." });
    } catch {
      setMessage({ good: true, text: "The link is ready. Copy it from the field below, and open it on the other device." });
    }
  };
  const share = async () => { try { await navigator.share({ url: link }); } catch { /* Closing the share menu is not a mistake. */ } };
  const add = () => {
    if (!arrived) return;
    updateProgress((current) => mergeProgress(current, arrived));
    setMessage({ good: true, text: `Added: ${contents(arrived)}. Nothing you had here was removed.` });
    setArrived(null);
  };

  return (
    <>
      {arrived && (
        <div role="alert" className="mt-4 rounded-2xl bg-tint p-5">
          <p><strong>Your progress has arrived.</strong> The link holds {contents(arrived)}. Add it only if you made the link yourself.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" onClick={add} className={primaryButton}>Add it to this device</button>
            <button type="button" onClick={() => setArrived(null)} className={quietButton}>No, leave it</button>
          </div>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" disabled={!ready} onClick={() => void make()} className={arrived ? quietButton : primaryButton}>Copy a link with my progress</button>
        {link && typeof navigator.share === "function" && <button type="button" onClick={() => void share()} className={quietButton}>Send it to my other device</button>}
      </div>
      {link && <input readOnly value={link} aria-label="Link with your progress" onFocus={(event) => event.target.select()} className={`${field} mt-3 font-mono text-sm`} />}
      <p role="status" className={`mt-3 min-h-[1.6em] ${message?.good === false ? "text-bad" : "text-good"}`}>{message?.text}</p>
    </>
  );
}
