"use client";

import Link from "next/link";
import { card, field, primaryButton, quietButton, textLink } from "@/components/ui/button";
import type { ScheduleData } from "@/lib/board";
import type { BoardLesson } from "@/lib/board-types";
import { addDays, dayKey, goals, longestStreak, streak, type Progress } from "@/lib/progress";
import { dueLessons, dueQuestions, finishDate, lessonOrder, pathOf, weekPlan, type PlanDay } from "@/lib/schedule";
import { updateProgress, useProgress } from "@/lib/use-progress";
import { Tick } from "./path-steps";

export const DAILY_QUESTIONS = 5;
const weekday = new Intl.DateTimeFormat("en", { weekday: "long" });
const dayMonth = new Intl.DateTimeFormat("en", { day: "numeric", month: "long" });
const fullDate = (date: Date) => `${dayMonth.format(date)}${date.getFullYear() === new Date().getFullYear() ? "" : ` ${date.getFullYear()}`}`;
const minutesOf = (lessons: BoardLesson[]) => lessons.reduce((total, lesson) => total + lesson.minutes, 0);

function LessonLines({ lessons, done }: { lessons: BoardLesson[]; done: boolean }) {
  return lessons.map((lesson) => (
    <li key={lesson.id} className="flex min-h-11 items-start gap-3 py-2 leading-snug">
      <Tick done={done} /><span><Link href={lesson.href} className={textLink}>{lesson.title}</Link><span className="text-sm text-soft">, {lesson.minutes} min</span></span>
    </li>
  ));
}

/** Today's lessons, questions and reviews. Used on the dashboard and the plan page. */
export function TodayCard({ data }: { data: ScheduleData }) {
  const { progress, ready } = useProgress();
  if (!ready) return <section className={`${card} min-h-80 p-5 sm:p-6`}><h2 className="text-xl">Your list for today</h2><p className="mt-2 text-soft">Loading your plan</p></section>;
  const today = new Date();
  const day = weekPlan(lessonOrder(data, progress.path), data.lessons, progress, today).find((item) => item.state === "today");
  const rated = Object.values(progress.ratedOn).filter((key) => key === dayKey(today)).length;
  const questionsDone = rated >= DAILY_QUESTIONS;
  // Somebody who has not finished the first stage has nothing to answer interview questions with.
  const path = pathOf(data.paths, progress.path);
  const beginner = path?.id === data.paths[0]?.id && Object.keys(progress.ratings).length === 0 && !path?.stages[0]?.lessonIds.every((id) => progress.read.includes(id));
  const finished = day !== undefined && day.todo.length === 0 && (questionsDone || beginner);
  const read = minutesOf(day?.done ?? []);
  return (
    <section aria-labelledby="today" className={`${card} flex flex-col p-5 sm:p-6`}>
      <h2 id="today" className="text-xl">Your list for {dayMonth.format(today)}</h2>
      <p className="mt-1 text-soft">{finished ? "That is everything for today. Well done." : day?.rest ? "A rest day. Read something only if you want to." : `${read} of ${progress.goal} minutes read`}</p>
      <ul className="my-3 divide-y divide-line">
        <LessonLines lessons={day?.done ?? []} done />
        <LessonLines lessons={day?.todo ?? []} done={false} />
        {!beginner && <li className="flex min-h-11 items-start gap-3 py-2 leading-snug">
          <Tick done={questionsDone} />
          <span><Link href="/interview?show=unrated" className={textLink}>Rate {DAILY_QUESTIONS} interview questions</Link><span className="text-sm text-soft">, {Math.min(rated, DAILY_QUESTIONS)} of {DAILY_QUESTIONS}</span></span>
        </li>}
      </ul>
      <Link href="/plan" className={`${textLink} mt-auto w-fit`}>See the week</Link>
    </section>
  );
}

/** What is due for a second look. */
export function ReviewCard() {
  const { progress, ready } = useProgress();
  const today = new Date();
  const questions = ready ? dueQuestions(progress, today).length : 0;
  const lessons = ready ? dueLessons(progress, today).length : 0;
  return (
    <section aria-labelledby="review" className={`${card} p-5 sm:p-6`}>
      <h2 id="review" className="text-xl">Time to review</h2>
      {questions + lessons === 0 ? (
        <p className="mt-2 text-soft">{progress.read.length === 0 ? "Finish a lesson today. We'll check it with one question tomorrow, next week and next month, so it stays." : "Nothing is due today. Each lesson comes back with one question after a day, a week and a month, so it stays."}</p>
      ) : (
        <>
          <p className="mt-1 text-soft">A second look after a few days is what makes it stick.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {lessons > 0 && <Link href="/review" className={primaryButton}>Recall {lessons} {lessons === 1 ? "lesson" : "lessons"}</Link>}
            {questions > 0 && <Link href="/interview?show=due" className={lessons > 0 ? quietButton : primaryButton}>Review {questions} interview {questions === 1 ? "question" : "questions"}</Link>}
          </div>
        </>
      )}
    </section>
  );
}

const set = (change: Partial<Progress>) => updateProgress((current) => ({ ...current, ...change }));

export function PlanSettings({ data }: { data: ScheduleData }) {
  const { progress, ready } = useProgress();
  const path = pathOf(data.paths, progress.path);
  const known = path?.id ?? "";
  const order = lessonOrder(data, known);
  const firstRound = order.filter((lesson) => path?.stages.some((stage) => stage.lessonIds.includes(lesson.id)));
  const oneRound = firstRound.length === order.length;
  const roundEnd = ready ? finishDate(firstRound, progress, new Date()) : null;
  const end = ready ? finishDate(order, progress, new Date()) : null;
  return (
    <section aria-labelledby="settings" className={`${card} p-5 sm:p-6`}>
      <h2 id="settings" className="text-xl">Your pace</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <label className="font-bold">Follow
          <select value={known} disabled={!ready} onChange={(event) => set({ path: event.target.value })} className={`${field} mt-1 font-normal`}>
            {data.paths.map((path) => <option key={path.id} value={path.id}>{path.title}</option>)}
          </select>
        </label>
        <label className="font-bold">Reading time a day
          <select value={progress.goal} disabled={!ready} onChange={(event) => set({ goal: Number(event.target.value) })} className={`${field} mt-1 font-normal`}>
            {goals.map((goal) => <option key={goal} value={goal}>{goal} minutes</option>)}
          </select>
        </label>
      </div>
      <label className="mt-3 flex min-h-11 w-fit items-center gap-3">
        <input type="checkbox" checked={progress.weekends} disabled={!ready} onChange={(event) => set({ weekends: event.target.checked })} className="size-5 accent-action" />
        Study at weekends too
      </label>
      <p role="status" className="mt-2 min-h-[1.6em] text-soft">{!ready ? "" : roundEnd ? `At this pace you finish ${oneRound ? "this path" : "the first round"} around ${fullDate(roundEnd)}.` : end ? "You have finished the first round. Go deeper only where you want to." : "You have read every lesson in this plan."}</p>
      {!oneRound && end && (
        <details className="mt-1">
          <summary className="flex min-h-11 w-fit items-center font-bold text-action underline decoration-1 underline-offset-4">See the whole road</summary>
          <p className="text-soft">All {order.length} lessons, including the parts for experts, would take until about {fullDate(end)}. You do not need them all to start working.</p>
        </details>
      )}
    </section>
  );
}

function DayRow({ day }: { day: PlanDay }) {
  const planned = minutesOf(day.todo);
  const summary = day.state === "past"
    ? day.active ? "Studied" : day.rest ? "Rest day" : "No study"
    : day.rest ? "Rest day" : day.todo.length > 0 ? `${planned} min planned` : day.done.length > 0 ? "Done" : "Nothing left to read";
  return (
    <li aria-current={day.state === "today" ? "date" : undefined} className="grid gap-x-6 py-3 aria-[current=date]:-mx-3 aria-[current=date]:rounded-lg aria-[current=date]:bg-tint aria-[current=date]:px-3 sm:grid-cols-[10rem_1fr]">
      <div>
        <h3 className="font-bold">{day.state === "today" ? "Today" : weekday.format(day.date)}</h3>
        <p className="text-sm text-soft">{dayMonth.format(day.date)}. {summary}</p>
      </div>
      {day.done.length + day.todo.length > 0 && <ul><LessonLines lessons={day.done} done /><LessonLines lessons={day.todo} done={false} /></ul>}
    </li>
  );
}

export function WeekList({ data }: { data: ScheduleData }) {
  const { progress, ready } = useProgress();
  const days = ready ? weekPlan(lessonOrder(data, progress.path), data.lessons, progress, new Date()) : [];
  const read = minutesOf(days.flatMap((day) => day.done));
  const target = progress.goal * (progress.weekends ? 7 : 5);
  return (
    <section aria-labelledby="this-week" className={`${card} p-5 sm:p-6`}>
      <h2 id="this-week" className="text-xl">This week</h2>
      {ready ? (
        <>
          <p className="mt-1 text-soft">{read} of {target} minutes read. If you miss a day, the lessons move to the next one.</p>
          <ul className="mt-3 divide-y divide-line">{days.map((day) => <DayRow key={day.key} day={day} />)}</ul>
        </>
      ) : <p className="mt-1 min-h-96 text-soft">Loading your week</p>}
    </section>
  );
}

const WEEKS = 8;

export function StreakCard() {
  const { progress, ready } = useProgress();
  const today = new Date();
  const now = ready ? streak(progress.days, today) : 0;
  const best = ready ? longestStreak(progress.days) : 0;
  const monday = addDays(today, -((today.getDay() + 6) % 7));
  const first = addDays(monday, -7 * (WEEKS - 1));
  const cells = Array.from({ length: WEEKS * 7 }, (_, index) => dayKey(addDays(first, index)));
  const active = cells.filter((key) => progress.days.includes(key)).length;
  const studied = progress.days.includes(dayKey(today));
  return (
    <section aria-labelledby="streak" className={`${card} p-5 sm:p-6`}>
      <h2 id="streak" className="text-xl">Your streak</h2>
      {best > 0 && <p className="mt-2"><span className="block text-5xl leading-tight font-bold tabular-nums">{now}</span> {now === 1 ? "day" : "days"} in a row, best {best}</p>}
      <p className="mt-1 min-h-[3.2em] text-soft">{!ready ? "" : studied ? "Today is counted." : now > 0 ? "Read a lesson or rate a question today to keep it." : best > 0 ? "Read a lesson or rate a question to start a new one." : "It starts with the first lesson you finish."}</p>
      <div aria-hidden="true" className="mt-3 grid w-fit grid-flow-col grid-rows-7 gap-1">
        {ready && cells.map((key) => (
          <span key={key} className={`size-5 rounded-sm ${key > dayKey(today) ? "" : progress.days.includes(key) ? "bg-progress" : "bg-rail"} ${key === dayKey(today) ? "outline-2 outline-offset-1 outline-ink" : ""}`} />
        ))}
      </div>
      <p className="mt-2 text-sm text-soft">{ready && `${active} study ${active === 1 ? "day" : "days"} in the last ${WEEKS} weeks. Each column is a week, Monday first.`}</p>
    </section>
  );
}
