import type { BoardGroup, BoardPath, BoardTrack } from "./board-types";
import { allLessons, lessonId, trackGroups } from "../data/tracks";
import { paths, type PathStep } from "../data/paths";
import type { Check, Track } from "../data/types";

/** The small part of each lesson that lists need, so lesson text stays out of their bundles. */
export const toBoardTrack = (track: Track): BoardTrack => ({
  id: track.id,
  title: track.title,
  description: track.description,
  lessons: track.lessons.map(({ slug, title, minutes, level }) => ({
    id: lessonId(track.id, slug), href: `/learn/${track.id}/${slug}`, title, minutes, level,
  })),
});

export const boardGroups: BoardGroup[] = trackGroups.map((group) => ({
  id: group.id, title: group.title, tracks: group.tracks.map(toBoardTrack),
}));

export const boardTracks = boardGroups.flatMap((group) => group.tracks);

/** Looks up the lessons of each step. A whole track leaves out the lessons that a step names one by one. */
function lookUp(steps: PathStep[]) {
  const named = new Set<string>(steps.flatMap((step) => step.items));
  return steps.map(({ items, ...step }) => ({
    ...step,
    lessons: items.flatMap((item) => boardTracks.flatMap((track) => track.lessons.filter((lesson) => (track.id === item ? !named.has(lesson.id) : lesson.id === item)))),
  }));
}

export const boardPaths: BoardPath[] = paths.map((path) => ({ ...path, steps: lookUp(path.steps) }));

const idsOf = (path: BoardPath) => path.steps.flatMap((step) => step.lessons.map((lesson) => lesson.id));

/** What the scheduler needs: every lesson once, in the order of the first path, and the lesson ids of each path. */
export const scheduleData = {
  lessons: boardPaths[0]?.steps.flatMap((step) => step.lessons) ?? [],
  paths: boardPaths.map((path) => ({ id: path.id, title: path.title, lessonIds: idsOf(path) })),
};

export type ScheduleData = typeof scheduleData;

export interface PathPlace {
  previous: { href: string; title: string } | null;
  next: { href: string; title: string } | null;
  /** Set on the last lesson of a stage that has its own page. */
  stage: { href: string; title: string } | null;
}

/** Where a lesson stands in each path that holds it, by path id. */
export function placesOf(id: string): Record<string, PathPlace> {
  return Object.fromEntries(boardPaths.flatMap((path) => {
    const lessons = path.steps.flatMap((step) => step.lessons);
    const index = lessons.findIndex((lesson) => lesson.id === id);
    if (index < 0) return [];
    const link = (lesson: (typeof lessons)[number] | undefined) => (lesson ? { href: lesson.href, title: lesson.title } : null);
    const ended = path.steps.find((step) => step.id && step.lessons.at(-1)?.id === id);
    return [[path.id, { previous: link(lessons[index - 1]), next: link(lessons[index + 1]), stage: ended ? { href: `/paths/${path.id}/${ended.id}`, title: ended.title } : null }]];
  }));
}

/** The question at the end of a lesson, for reviews and stage tests. */
export interface LessonCheck extends Check { id: string; href: string; title: string }

export const lessonChecks: LessonCheck[] = allLessons.map(({ id, href, lesson }) => ({ id, href, title: lesson.title, ...lesson.check }));
