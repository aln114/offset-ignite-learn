import type { AnimationId } from "./animations";

export type TrackId =
  | "java"
  | "git"
  | "sql"
  | "spring-boot"
  | "microservices"
  | "kafka"
  | "jbpm"
  | "aws"
  | "system-design"
  | "spring-ai"
  | "algorithms"
  | "linux"
  | "bash"
  | "docker"
  | "kubernetes"
  | "ci-cd"
  | "opensearch"
  | "observability"
  | "incidents"
  | "software-design"
  | "secure-coding"
  | "technical-writing"
  | "dev-assist"
  | "n8n"
  | "dsa-basics"
  | "dsa-patterns"
  | "dsa-trees-graphs"
  | "dsa-dynamic"
  | "dsa-expert";

export type Block =
  | { type: "animation"; id: AnimationId }
  | { type: "text"; text: string }
  | { type: "heading"; text: string }
  | { type: "code"; label: string; code: string }
  | { type: "list"; items: string[]; ordered: boolean }
  | { type: "note"; text: string };

export interface Check {
  question: string;
  options: string[];
  /** Index into `options`. */
  answer: number;
  why: string;
}

/** How much a lesson expects you to know already. */
export type Level = "beginner" | "intermediate" | "advanced";

/** A coding problem on another site. Only its name and address are stored here. */
export interface Problem { slug: string; name: string; level: "easy" | "medium" | "hard" }

export type ToyId = "cluster" | "kafka" | "docker" | "git" | "sql" | "iam" | "spring" | "jvm";

/** What a lesson starts with, before any explanation: a story, a guess, and something to try. */
export interface Opener {
  story: string;
  question: string;
  options: string[];
  /** Index into `options`. */
  answer: number;
  why: string;
  toy: ToyId;
  toyTitle: string;
}

export interface Lesson {
  slug: string;
  title: string;
  /** One sentence, also used as the page's meta description. */
  summary: string;
  level: Level;
  minutes: number;
  body: Block[];
  check: Check;
  practice?: Problem[];
}

export interface InterviewQuestion {
  /** Stable id: saved ratings are keyed by it, so never reuse or renumber. */
  id: string;
  question: string;
  answer: string[];
  followUp: string;
}

export interface Track {
  id: TrackId;
  title: string;
  description: string;
  lessons: Lesson[];
  questions: InterviewQuestion[];
}

/** Tracks that belong together on the home, lessons and plan pages. */
export interface TrackGroup {
  id: string;
  title: string;
  tracks: Track[];
}
