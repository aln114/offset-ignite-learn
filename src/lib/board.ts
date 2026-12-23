import type { BoardGroup, BoardPath, BoardTrack } from "./board-types";
import { lessonId, planWeeks, trackGroups } from "@/data/tracks";
import { paths } from "@/data/paths";
import type { Track } from "@/data/types";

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

export const boardWeeks = planWeeks.map((week) => week.map(toBoardTrack));

export const boardPaths: BoardPath[] = paths.map((path) => ({
  ...path,
  steps: path.steps.map(({ title, why, items }) => ({
    title, why,
    lessons: items.flatMap((item) => boardTracks.flatMap((track) => (track.id === item ? track.lessons : track.lessons.filter((lesson) => lesson.id === item)))),
  })),
}));

/** What the scheduler needs: every lesson once, in plan order, and the lesson ids of each path. */
export const scheduleData = {
  lessons: boardWeeks.flat().flatMap((track) => track.lessons),
  paths: boardPaths.map(({ id, title, steps }) => ({ id, title, lessonIds: steps.flatMap((step) => step.lessons.map((lesson) => lesson.id)) })),
};

export type ScheduleData = typeof scheduleData;
