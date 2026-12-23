import type { Lesson, Track, TrackGroup } from "../types";
import { algorithms } from "./algorithms";
import { aws } from "./aws";
import { bash } from "./bash";
import { ciCd } from "./ci-cd";
import { devAssist } from "./dev-assist";
import { docker } from "./docker";
import { dsaBasics } from "./dsa-basics";
import { dsaDynamic } from "./dsa-dynamic";
import { dsaExpert } from "./dsa-expert";
import { dsaPatterns } from "./dsa-patterns";
import { dsaTreesGraphs } from "./dsa-trees-graphs";
import { git } from "./git";
import { incidents } from "./incidents";
import { java } from "./java";
import { jbpm } from "./jbpm";
import { kafka } from "./kafka";
import { kubernetes } from "./kubernetes";
import { linux } from "./linux";
import { microservices } from "./microservices";
import { n8n } from "./n8n";
import { observability } from "./observability";
import { opensearch } from "./opensearch";
import { secureCoding } from "./secure-coding";
import { softwareDesign } from "./software-design";
import { springAi } from "./spring-ai";
import { springBoot } from "./spring-boot";
import { sql } from "./sql";
import { systemDesign } from "./system-design";
import { technicalWriting } from "./technical-writing";

/** Reading order, from top to bottom. */
export const trackGroups: TrackGroup[] = [
  { id: "backend", title: "Backend development", tracks: [java, git, sql, springBoot, microservices, kafka, jbpm, aws, springAi] },
  { id: "platform", title: "Platform and operations", tracks: [linux, bash, docker, kubernetes, ciCd, opensearch, observability, incidents] },
  { id: "practice", title: "Engineering practice", tracks: [softwareDesign, secureCoding, technicalWriting, devAssist, n8n] },
  { id: "dsa", title: "Data structures and algorithms", tracks: [dsaBasics, dsaPatterns, dsaTreesGraphs, dsaDynamic, dsaExpert] },
  { id: "interviews", title: "Interview practice", tracks: [systemDesign, algorithms] },
];

export const tracks: Track[] = trackGroups.flatMap((group) => group.tracks);

/** The parts of the full course. Small tracks share one. The daily plan spreads the lessons over days. */
export const planWeeks: Track[][] = [
  [java], [git, sql], [springBoot], [microservices], [kafka], [jbpm], [aws], [linux, bash], [docker, kubernetes], [ciCd, opensearch],
  [observability, incidents], [softwareDesign, technicalWriting], [secureCoding], [springAi, devAssist], [n8n],
  [dsaBasics], [dsaPatterns], [dsaTreesGraphs], [dsaDynamic], [dsaExpert], [systemDesign, algorithms],
];

export interface LessonRef {
  /** Saved in the reader's browser as `track/slug`, so keep slugs stable. */
  id: string;
  href: string;
  track: Track;
  lesson: Lesson;
}

export const lessonId = (trackId: string, slug: string) => `${trackId}/${slug}`;

export const allLessons: LessonRef[] = tracks.flatMap((track) =>
  track.lessons.map((lesson) => ({
    id: lessonId(track.id, lesson.slug),
    href: `/learn/${track.id}/${lesson.slug}`,
    track,
    lesson,
  })),
);

export const questionCount = tracks.reduce((total, track) => total + track.questions.length, 0);

export const findTrack = (id: string) => tracks.find((track) => track.id === id);
