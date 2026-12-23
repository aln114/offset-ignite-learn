import type { AnimationId } from "./animations";
import type { Block, Problem } from "./types";

/** Helpers that keep lesson files readable. Text may use `backticks` for code. */
export const text = (value: string): Block => ({ type: "text", text: value });
export const heading = (value: string): Block => ({ type: "heading", text: value });
export const code = (label: string, value: string): Block => ({ type: "code", label, code: value.replace(/^\n+|\s+$/g, "") });
export const list = (...items: string[]): Block => ({ type: "list", items, ordered: false });
export const steps = (...items: string[]): Block => ({ type: "list", items, ordered: true });
export const animation = (id: AnimationId): Block => ({ type: "animation", id });
export const note = (value: string): Block => ({ type: "note", text: value });

const problems = (level: Problem["level"]) => (...items: [slug: string, name: string][]): Problem[] => items.map(([slug, name]) => ({ slug, name, level }));

/** Practice problems on LeetCode, each as [the last part of its address, name]. */
export const easy = problems("easy");
export const medium = problems("medium");
export const hard = problems("hard");
