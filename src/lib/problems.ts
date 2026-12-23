import type { Problem } from "@/data/types";

export const problemHref = (problem: Problem) => `https://leetcode.com/problems/${problem.slug}/`;
/** Ticks for problems share the list of finished steps with the guided project. */
export const problemStep = (slug: string) => `lc:${slug}`;
export const levelNames: Record<Problem["level"], string> = { easy: "Easy", medium: "Medium", hard: "Hard" };
