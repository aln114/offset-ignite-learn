import type { Level } from "@/data/types";

export interface BoardLesson { id: string; href: string; title: string; minutes: number; level: Level }

export const levelNames: Record<Level, string> = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };

/** A learning path with its lessons looked up. */
export interface BoardPath { id: string; title: string; audience: string; summary: string; steps: { title: string; why: string; lessons: BoardLesson[] }[] }

export interface BoardTrack { id: string; title: string; description: string; lessons: BoardLesson[] }

export interface BoardGroup { id: string; title: string; tracks: BoardTrack[] }

export const findNext = (tracks: BoardTrack[], read: string[]) => {
  for (const track of tracks) {
    const lesson = track.lessons.find((item) => !read.includes(item.id));
    if (lesson) return { track, lesson };
  }
  return null;
};
