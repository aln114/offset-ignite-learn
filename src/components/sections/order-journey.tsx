"use client";

import { useEffect, useRef, useState } from "react";
import { quietButton } from "@/components/ui/button";
import { NavIcon, type NavIconName } from "@/components/ui/nav-icon";

const stops: { title: string; role: string; icon: NavIconName; happens: string }[] = [
  { title: "Browser", role: "Where the order starts", icon: "browser", happens: "Somebody clicks \"Place order\". The browser sends a request." },
  { title: "Spring Boot", role: "The service you write in Java", icon: "service", happens: "Your service reads the request and checks that the order makes sense." },
  { title: "PostgreSQL", role: "The database", icon: "data", happens: "The order is saved, so that nothing is lost when a server restarts." },
  { title: "Kafka", role: "The message system", icon: "flow", happens: "A message tells the other services: a new order is here." },
];
const STEP = 625; // Four stops in 2.5 seconds.

/** One order on its way through the system that learners build. It moves only after a click on Play. */
export function OrderJourney() {
  const [at, setAt] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const play = () => {
    clearTimeout(timer.current);
    setPlaying(true);
    setAt(0);
    const next = (stop: number) => {
      timer.current = setTimeout(() => {
        if (stop === stops.length) return setPlaying(false);
        setAt(stop);
        next(stop + 1);
      }, STEP);
    };
    next(1);
  };

  return (
    <div>
      <div className="relative">
        {/* The road, and the order that travels on it: down on a phone, to the right on a wide screen. */}
        <div aria-hidden="true" className="absolute top-7 bottom-7 left-[1.6875rem] w-0.5 bg-line md:top-[1.6875rem] md:right-[12.5%] md:bottom-auto md:left-[12.5%] md:h-0.5 md:w-auto">
          <div
            className={`absolute inset-0 origin-top bg-progress [transform:scaleY(var(--at))] md:origin-left md:[transform:scaleX(var(--at))] ${at ? "transition-transform duration-500 ease-in-out" : ""}`}
            style={{ "--at": (at ?? 0) / (stops.length - 1) } as React.CSSProperties}
          />
          <div
            className="absolute inset-0 transition-transform duration-500 ease-in-out [transform:translateY(calc(var(--at)*100%))] md:[transform:translateX(calc(var(--at)*100%))]"
            style={{ "--at": (at ?? 0) / (stops.length - 1) } as React.CSSProperties}
          >
            <span className={`absolute -top-2.5 -left-[0.5625rem] z-10 size-5 rounded-full border-3 border-sheet bg-progress transition-opacity duration-240 md:-top-[0.5625rem] md:-left-2.5 ${playing ? "opacity-100" : "opacity-0"}`} />
          </div>
        </div>
        <ol className="grid gap-6 md:grid-cols-4 md:gap-4">
          {stops.map((stop, index) => {
            const reached = at !== null && index <= at;
            return (
              <li key={stop.title} className="relative grid grid-cols-[3.5rem_1fr] items-center gap-4 md:grid-cols-1 md:content-start md:justify-items-center md:gap-3 md:text-center">
                <span className={`grid size-14 place-items-center rounded-2xl border-2 transition-colors duration-240 [&_svg]:size-7 ${reached ? "border-progress bg-progress text-on-action" : "border-field bg-sheet"}`}><NavIcon name={stop.icon} /></span>
                <span><strong className="block text-lg leading-snug">{stop.title}</strong><span className="text-soft">{stop.role}</span></span>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-5">
        <button type="button" onClick={play} disabled={playing} className={quietButton}>
          <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true"><path d="M2 1l9 5-9 5z" fill="currentColor" /></svg>
          {at === null ? "Play one order" : "Play it again"}
        </button>
        <p role="status" className="min-h-[3.2em] min-w-0 flex-1 basis-64 content-center sm:min-h-0">{at === null ? <span className="text-soft">See what happens in the moment after a click.</span> : stops[at]?.happens}</p>
      </div>
    </div>
  );
}
