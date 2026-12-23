"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { primaryButton, quietButton } from "@/components/ui/button";
import { saveSite } from "@/lib/offline";
import { dayKey, mergeProgress, parseBackup, toBackup } from "@/lib/progress";
import { updateProgress, useProgress } from "@/lib/use-progress";

const MAX_FILE = 5_000_000;

export function Backup() {
  const { progress, ready } = useProgress();
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ good: boolean; text: string } | null>(null);

  const download = () => {
    const url = URL.createObjectURL(new Blob([toBackup(progress)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `ignite-backup-${dayKey(new Date())}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage({ good: true, text: "The backup is in your downloads folder. It contains your notes, so keep it private." });
  };
  const restore = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // So that the same file can be chosen again.
    if (!file) return;
    const backup = file.size > MAX_FILE ? null : parseBackup(await file.text().catch(() => ""));
    if (!backup) return setMessage({ good: false, text: "That file is not a backup from this site. Choose the .json file that you downloaded here." });
    updateProgress((current) => mergeProgress(current, backup));
    setMessage({ good: true, text: `The backup was added: ${backup.read.length} lessons read, ${Object.keys(backup.ratings).length} questions rated and ${Object.keys(backup.notes).length} notes. Nothing you had here was removed.` });
  };
  return (
    <>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" disabled={!ready} onClick={download} className={primaryButton}>Download a backup</button>
        <button type="button" disabled={!ready} onClick={() => input.current?.click()} className={quietButton}>Restore a backup</button>
        <input ref={input} type="file" accept="application/json,.json" onChange={restore} aria-label="Backup file" tabIndex={-1} className="sr-only" />
      </div>
      <p role="status" className={`mt-3 min-h-[1.6em] ${message?.good === false ? "text-bad" : "text-good"}`}>{message?.text}</p>
    </>
  );
}

type Saving = { state: "idle" | "done" | "failed" | "unsupported" } | { state: "saving"; done: number; total: number };

export function OfflineCopy() {
  const [saving, setSaving] = useState<Saving>({ state: "idle" });
  const control = useRef<AbortController | null>(null);
  useEffect(() => () => control.current?.abort(), []);

  const start = async () => {
    if (!("serviceWorker" in navigator) || !("caches" in window)) return setSaving({ state: "unsupported" });
    const abort = new AbortController();
    control.current = abort;
    setSaving({ state: "saving", done: 0, total: 1 });
    try {
      await saveSite((done, total) => setSaving({ state: "saving", done, total }), abort.signal);
      await navigator.storage?.persist?.(); // Asks the browser not to clear the copy on its own.
      setSaving({ state: "done" });
    } catch {
      if (abort.signal.aborted) return;
      abort.abort();
      setSaving({ state: "failed" });
    }
  };
  const text = saving.state === "saving" ? "Saving. Please keep this page open."
    : saving.state === "done" ? "The whole site is saved. You can now open it without a connection, at the same address."
    : saving.state === "failed" ? "Not everything could be saved. Check your connection and free space, then try again. Saved pages are kept."
    : saving.state === "unsupported" ? "This browser cannot save pages, or it is a private window. Your progress is still saved as usual." : "";
  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="button" onClick={start} disabled={saving.state === "saving"} className={primaryButton}>{saving.state === "done" ? "Save again" : "Save the whole site"}</button>
        {saving.state === "saving" && <progress aria-label="Pages saved" value={saving.done} max={saving.total} className="h-3 w-56 accent-action" />}
      </div>
      <p role="status" className={`mt-3 min-h-[1.6em] ${saving.state === "failed" || saving.state === "unsupported" ? "text-bad" : "text-soft"}`}>{text}</p>
    </>
  );
}
