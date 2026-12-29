import type { AnimationId } from "./animations";

export type TrackId =
  | "start"
  | "maths"
  | "c-cpp"
  | "java"
  | "java-step-by-step"
  | "java-desktop"
  | "java-detail"
  | "java-good-habits"
  | "maven-and-testing"
  | "git"
  | "git-in-depth"
  | "sql"
  | "sql-performance"
  | "spring-boot"
  | "spring-in-practice"
  | "spring-from-zero"
  | "microservices"
  | "microservices-in-depth"
  | "kafka"
  | "kafka-in-depth"
  | "kafka-in-production"
  | "jbpm"
  | "jbpm-in-depth"
  | "process-modelling"
  | "aws"
  | "system-design"
  | "spring-ai"
  | "algorithms"
  | "linux"
  | "linux-inside"
  | "command-line"
  | "bash"
  | "docker"
  | "kubernetes"
  | "kubernetes-step-by-step"
  | "ci-cd"
  | "delivery-in-depth"
  | "terraform"
  | "opensearch"
  | "search-in-depth"
  | "observability"
  | "observability-in-depth"
  | "incidents"
  | "reliability-engineering"
  | "production-ready"
  | "software-design"
  | "secure-coding"
  | "web-security-in-depth"
  | "technical-writing"
  | "dev-assist"
  | "n8n"
  | "dsa-basics"
  | "dsa-patterns"
  | "dsa-trees-graphs"
  | "dsa-dynamic"
  | "dsa-expert"
  | "algorithms-toolbox"
  | "algorithms-with-proof"
  | "advanced-algorithms"
  | "dsa-problem-notebook"
  | "dsa-theory"
  | "coding-workshop"
  | "interview-problems"
  | "networking"
  | "networking-in-depth"
  | "data-systems"
  | "data-systems-in-depth"
  | "ai-engineering"
  | "ai-systems-in-depth"
  | "design-cases";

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

/** A task to try, with its answer. Text may use `backticks` for code. */
export interface Exercise { task: string; answer: string; code?: string }

/** Exercises of one track, by lesson slug. */
export type ExerciseSet = Record<string, Exercise[]>;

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
