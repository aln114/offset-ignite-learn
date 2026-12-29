import type { BoardLesson } from "./board-types";
import { addDays, dayKey, parseDay, reviewDay, type Progress, type Rating } from "./progress";

/** Days until a question comes back, by how it felt last time. */
export const reviewAfter: Record<Rating, number> = { shaky: 2, okay: 7, solid: 30 };
const CHECK_AFTER = 2;

const isDue = (day: string, wait: number, today: Date) => dayKey(addDays(parseDay(day), wait)) <= dayKey(today);

/** Rated questions whose waiting time is over, oldest first. */
export function dueQuestions(progress: Progress, today: Date): string[] {
  return Object.entries(progress.ratings)
    .filter(([id, rating]) => {
      const day = progress.ratedOn[id];
      return day ? isDue(day, reviewAfter[rating], today) : rating === "shaky"; // Saved before dates were kept.
    })
    .map(([id]) => id)
    .sort((a, b) => (progress.ratedOn[a] ?? "").localeCompare(progress.ratedOn[b] ?? ""));
}

/** Lessons whose quick check was answered wrongly at least two days ago. */
export const dueChecks = (progress: Progress, today: Date): string[] =>
  Object.keys(progress.missedOn).filter((id) => isDue(progress.missedOn[id] ?? "", CHECK_AFTER, today));

/** Lessons to recall today: read ones whose waiting time is over, and those with a missed question. The longest overdue come first. */
export function dueLessons(progress: Progress, today: Date): string[] {
  const now = dayKey(today);
  const days = new Map(dueChecks(progress, today).map((id) => [id, dayKey(addDays(parseDay(progress.missedOn[id] ?? ""), CHECK_AFTER))]));
  for (const id of progress.read) {
    const day = reviewDay(progress, id);
    if (day && day <= now && day < (days.get(id) ?? "9999")) days.set(id, day);
  }
  return [...days].sort(([, a], [, b]) => a.localeCompare(b)).map(([id]) => id);
}

/** The chosen path. Readers who chose none follow the first one, which holds every lesson. */
export const pathOf = <T extends { id: string }>(paths: T[], id: string): T | undefined => paths.find((path) => path.id === id) ?? paths[0];

export const skipped = (slug: string) => `skip:${slug}`;

export interface ProjectSteps { slug: string; steps: string[] }
export const isBuilt = (progress: Progress, project: ProjectSteps): boolean => project.steps.every((step) => progress.steps.includes(step));
/** Built or skipped: the learner goes on without it. */
export const isClosed = (progress: Progress, project: ProjectSteps): boolean => isBuilt(progress, project) || progress.steps.includes(skipped(project.slug));

interface ProjectStage { title: string; lessonIds: string[]; project: { slug: string; title: string; href: string; time: string; steps: string[] } | null }

/** The project of the last finished stage that has an open one, until it is built or skipped. */
export function openProject(stages: ProjectStage[], progress: Progress) {
  const waits = ({ lessonIds, project }: ProjectStage) =>
    project !== null && lessonIds.length > 0 && lessonIds.every((id) => progress.read.includes(id)) && !isClosed(progress, project);
  const last = stages.findLast(waits);
  return last?.project ? { ...last.project, stage: last.title } : null;
}

/** Lessons of the chosen path, or every lesson in the order of the first path. */
export function lessonOrder(data: { lessons: BoardLesson[]; paths: { id: string; lessonIds: string[] }[] }, pathId: string): BoardLesson[] {
  const path = data.paths.find((item) => item.id === pathId);
  return path ? path.lessonIds.flatMap((id) => data.lessons.filter((lesson) => lesson.id === id)) : data.lessons;
}

export type DayState = "past" | "today" | "ahead";
export interface PlanDay { key: string; date: Date; state: DayState; rest: boolean; active: boolean; done: BoardLesson[]; todo: BoardLesson[] }

/** Takes lessons until the goal is reached. A long lesson still fits a short day. */
function take(queue: BoardLesson[], goal: number, spent: number): BoardLesson[] {
  const picked: BoardLesson[] = [];
  let minutes = spent;
  while (queue[0] && (minutes === 0 || minutes + queue[0].minutes <= goal)) {
    const lesson = queue.shift();
    if (!lesson) break;
    picked.push(lesson);
    minutes += lesson.minutes;
  }
  return picked;
}

/**
 * Monday to Sunday of the current week. Past days show what was read. Today and the days
 * ahead share out the next unread lessons, so a missed day moves the plan instead of breaking it.
 */
export function weekPlan(order: BoardLesson[], all: BoardLesson[], progress: Progress, today: Date): PlanDay[] {
  const now = dayKey(today);
  const monday = addDays(today, -((today.getDay() + 6) % 7));
  const queue = order.filter((lesson) => !progress.read.includes(lesson.id));
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(monday, index);
    const key = dayKey(date);
    const state: DayState = key < now ? "past" : key === now ? "today" : "ahead";
    const rest = index > 4 && !progress.weekends;
    const done = all.filter((lesson) => progress.readOn[lesson.id] === key);
    const spent = done.reduce((total, lesson) => total + lesson.minutes, 0);
    const todo = state === "past" || rest ? [] : take(queue, progress.goal, spent);
    return { key, date, state, rest, active: progress.days.includes(key), done, todo };
  });
}

/** The day the last lesson would be read at the current pace. */
export function finishDate(order: BoardLesson[], progress: Progress, today: Date): Date | null {
  const queue = order.filter((lesson) => !progress.read.includes(lesson.id));
  if (queue.length === 0) return null;
  let date = today;
  for (;;) {
    const rest = !progress.weekends && (date.getDay() === 0 || date.getDay() === 6);
    if (!rest) take(queue, progress.goal, 0);
    if (queue.length === 0) return date;
    date = addDays(date, 1);
  }
}
