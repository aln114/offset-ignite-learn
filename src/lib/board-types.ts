import type { Level } from "@/data/types";

export interface BoardLesson { id: string; href: string; title: string; minutes: number; level: Level }

export const levelNames: Record<Level, string> = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };

/** A learning path with its lessons looked up. */
export interface BoardStep { id?: string; title: string; why: string; can?: string; round?: { title: string; text: string }; project?: string; lessons: BoardLesson[] }

export interface BoardPath { id: string; title: string; audience: string; summary: string; steps: BoardStep[] }

export interface BoardTrack { id: string; title: string; description: string; lessons: BoardLesson[] }

export interface BoardGroup { id: string; title: string; tracks: BoardTrack[] }
