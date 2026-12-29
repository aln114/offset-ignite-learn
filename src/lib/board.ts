import type { BoardGroup, BoardLesson, BoardPath, BoardStep, BoardTrack } from "./board-types";
import { allLessons, lessonId, trackGroups } from "../data/tracks";
import { paths, type PathStep } from "../data/paths";
import { projectSteps } from "../data/project";
import { projectFor } from "../data/projects";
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

/** The stages of the first round. A path without rounds is one round. */
export function firstRoundOf(path: BoardPath): BoardStep[] {
  const end = path.steps.findIndex((step, index) => index > 0 && step.round);
  return end < 0 ? path.steps : path.steps.slice(0, end);
}

/** The project at the end of a stage. It is built when all of its steps are ticked. */
export interface StageProject { slug: string; title: string; href: string; time: string; steps: string[] }

export interface Stage { title: string; why: string; href: string; lessonIds: string[]; project: StageProject | null }

export function stageProject(slug: string | undefined): StageProject | null {
  const project = projectFor(slug);
  return slug && project ? { slug, title: project.title, href: project.href, time: project.time, steps: slug === "order-system" ? projectSteps.map((step) => step.slug) : [slug] } : null;
}

const stagesOf = (path: BoardPath): Stage[] => firstRoundOf(path).map((step) => ({
  title: step.title, why: step.why, href: step.id ? `/paths/${path.id}/${step.id}` : `/paths/${path.id}`, lessonIds: step.lessons.map((lesson) => lesson.id), project: stageProject(step.project),
}));

/** What the scheduler needs: every lesson once, in the order of the first path, and the lesson ids of each path. */
export const scheduleData = {
  lessons: boardPaths[0]?.steps.flatMap((step) => step.lessons) ?? [],
  paths: boardPaths.map((path) => ({ id: path.id, title: path.title, lessonIds: idsOf(path), stages: stagesOf(path) })),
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

/** A stage short enough to stand beside its lessons. */
export interface StageGroup { title: string; href: string; number: number; total: number; lessons: BoardLesson[] }
const SHORT = 20;

/** The stage that holds a lesson, by path id. Only the first round counts, because later stages hold whole courses. */
export function stagesAround(id: string): Record<string, StageGroup> {
  return Object.fromEntries(boardPaths.flatMap((path) => {
    const steps = firstRoundOf(path);
    const index = steps.findIndex((step) => step.lessons.some((lesson) => lesson.id === id));
    const step = steps[index];
    if (!step || step.lessons.length > SHORT) return [];
    return [[path.id, { title: step.title, href: step.id ? `/paths/${path.id}/${step.id}` : `/paths/${path.id}`, number: index + 1, total: steps.length, lessons: step.lessons }]];
  }));
}

/** The question at the end of a lesson, for reviews and stage tests. */
export interface LessonCheck extends Check { id: string; href: string; title: string }

export const lessonChecks: LessonCheck[] = allLessons.map(({ id, href, lesson }) => ({ id, href, title: lesson.title, ...lesson.check }));
