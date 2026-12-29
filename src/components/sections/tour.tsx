"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { card, primaryButton, quietButton, textLink } from "@/components/ui/button";
import { NavIcon, type NavIconName } from "@/components/ui/nav-icon";
import { updateProgress, useProgress } from "@/lib/use-progress";

const OPEN = "offset-open-tour";

const stops: { icon: NavIconName; title: string; text: string; points: string[]; link: { href: string; label: string } }[] = [
  {
    icon: "paths", title: "Choose where to start", text: "There are many lessons, and you do not need them all.",
    points: ["New to this? From zero to expert begins with your very first program.", "With a job in mind, choose backend, DevOps or production support."],
    link: { href: "/paths", label: "See the paths" },
  },
  {
    icon: "lessons", title: "Read a lesson", text: "Each one takes about ten minutes and explains one idea.",
    points: ["Answer the question at the end to check yourself.", "Press \"Mark as read\", so that the site knows where you are.", "Write notes under any lesson. You find them all under My notes."],
    link: { href: "/learn", label: "See the lessons" },
  },
  {
    icon: "plan", title: "Study a little every day", text: "The study plan fills your week with lessons that fit your time.",
    points: ["Say how many minutes you have, and whether you study at weekends.", "Each day you study adds to your streak.", "If you miss a day, the plan moves along. Nothing is lost."],
    link: { href: "/plan", label: "Set up your plan" },
  },
  {
    icon: "interview", title: "Practise", text: "Reading is not enough, so try things yourself.",
    points: ["Rate interview questions, and the shaky ones come back after a few days.", "Take a mock interview against the clock.", "Lessons you have read come back with one question after a day, a week and a month.", "Follow a request through a whole system, and build an order system in the guided project."],
    link: { href: "/interview/mock", label: "Try a mock interview" },
  },
  {
    icon: "data", title: "Where your progress is saved", text: "You need no account. Everything you do is saved at once, in this browser on this device.",
    points: ["It also works offline. Pages you have opened stay available, and you can save the whole site.", "Another browser or device starts empty. Take your progress with you in a backup file.", "Clearing your browser data deletes it, so save a backup now and then."],
    link: { href: "/your-data", label: "Backup and offline use" },
  },
];

const markSeen = () => updateProgress((current) => (current.toured ? current : { ...current, toured: true }));

export function TourButton({ className, children }: { className: string; children: ReactNode }) {
  return <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN))} className={className}>{children}</button>;
}

/** Shown on the dashboard until the tour has been taken or declined. */
export function TourInvite() {
  const { progress, ready } = useProgress();
  if (!ready || progress.toured || progress.read.length > 0) return null;
  return (
    <section aria-label="Tour" className={`${card} mb-4 flex flex-wrap items-center justify-between gap-4 bg-tint! p-5`}>
      <p className="max-w-[60ch]"><strong>New here?</strong> A tour of one minute shows how the site works, and where your progress is saved.</p>
      <div className="flex flex-wrap gap-3">
        <TourButton className={primaryButton}>Take the tour</TourButton>
        <button type="button" onClick={markSeen} className={quietButton}>No, thanks</button>
      </div>
    </section>
  );
}

export function Tour() {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(0);
  const stop = stops[step];

  useEffect(() => {
    const open = () => {
      setStep(0);
      if (!dialog.current?.open) dialog.current?.showModal();
      heading.current?.focus();
    };
    window.addEventListener(OPEN, open);
    return () => window.removeEventListener(OPEN, open);
  }, []);

  const close = () => dialog.current?.close();
  const go = (next: number) => { setStep(next); heading.current?.focus(); };
  if (!stop) return null;
  return (
    <dialog ref={dialog} onClose={markSeen} aria-labelledby="tour-title" className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-xl border border-line bg-sheet p-0 text-ink backdrop:bg-[#0e151f]/60">
      <div className="flex min-h-[27rem] flex-col p-5 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <p className="text-soft">{step + 1} of {stops.length}</p>
          <button type="button" onClick={close} className="min-h-11 rounded-lg px-3 font-bold hover:bg-page">Close</button>
        </div>
        <div className="mt-2 flex items-center gap-3 text-action [&_svg]:size-8"><NavIcon name={stop.icon} />
          <h2 ref={heading} tabIndex={-1} id="tour-title" className="text-2xl text-ink outline-none">{stop.title}</h2>
        </div>
        <p className="mt-4">{stop.text}</p>
        <ul className="mt-3 list-disc space-y-2 pl-5">{stop.points.map((point) => <li key={point}>{point}</li>)}</ul>
        <p className="mt-4"><Link href={stop.link.href} onClick={close} className={textLink}>{stop.link.label}</Link></p>
        <div className="mt-auto flex justify-between gap-3 pt-6">
          <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className={quietButton}>Back</button>
          {step < stops.length - 1
            ? <button type="button" onClick={() => go(step + 1)} className={primaryButton}>Next</button>
            : <button type="button" onClick={close} className={primaryButton}>Start learning</button>}
        </div>
      </div>
    </dialog>
  );
}
