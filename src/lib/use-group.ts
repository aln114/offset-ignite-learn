"use client";

import type { BoardTrack } from "./board-types";
import type { StageGroup } from "./board";
import { useProgress } from "./use-progress";

export interface LessonGroup { title: string; href: string; lessons: BoardTrack["lessons"]; stage: StageGroup | null }

/** The lessons around the open one: the stage of the reader's path, or the whole course for a lesson outside of it. */
export function useGroup(track: BoardTrack, stages: Record<string, StageGroup>, firstPath: string): LessonGroup {
  const { progress } = useProgress();
  const stage = stages[progress.path || firstPath] ?? null;
  return stage ? { title: stage.title, href: stage.href, lessons: stage.lessons, stage } : { title: track.title, href: `/learn/${track.id}`, lessons: track.lessons, stage: null };
}
