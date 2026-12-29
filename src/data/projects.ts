import { firstRound } from "./projects/first-round";
import { projectSteps } from "./project";
import { laterRounds } from "./projects/later-rounds";
import type { Block } from "./types";

export interface SmallProject {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  /** What to build, step by step. */
  body: Block[];
  /** What the learner can show at the end. */
  done: string[];
  /** One way to do it. Later projects have none, because there is no single right answer. */
  solution?: Block[];
}

/** In the order of the stages of the first path. */
export const smallProjects: SmallProject[] = [...firstRound, ...laterRounds];

export const hours = (minutes: number) => (minutes < 90 ? `${minutes} minutes` : `${Math.round(minutes / 60)} hours`);

/** How long the project of a stage takes. */
export const projectMinutes = (slug: string | undefined): number =>
  slug === "order-system" ? projectSteps.reduce((total, step) => total + step.minutes, 0) : smallProjects.find((item) => item.slug === slug)?.minutes ?? 0;

/** The card of a project: a small one by its slug, or the large guided one. */
export function projectFor(slug: string | undefined): { href: string; title: string; summary: string; time: string } | null {
  if (slug === "order-system") return { href: "/project", title: "Build an order system", summary: "The large guided project in ten steps, with Spring Boot, PostgreSQL, Kafka and Docker.", time: "7 hours, spread over some weeks" };
  const project = smallProjects.find((item) => item.slug === slug);
  return project ? { href: `/projects/${project.slug}`, title: project.title, summary: project.summary, time: hours(project.minutes) } : null;
}
