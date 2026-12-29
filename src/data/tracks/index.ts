import type { Lesson, Track, TrackGroup } from "../types";
import { aiSystemsInDepth } from "./ai-systems-in-depth";
import { aiEngineering } from "./ai-engineering";
import { algorithms } from "./algorithms";
import { aws } from "./aws";
import { bash } from "./bash";
import { interviewProblems } from "./interview-problems";
import { codingWorkshop } from "./coding-workshop";
import { cCpp } from "./c-cpp";
import { terraform } from "./terraform";
import { deliveryInDepth } from "./delivery-in-depth";
import { ciCd } from "./ci-cd";
import { dataSystemsInDepth } from "./data-systems-in-depth";
import { dataSystems } from "./data-systems";
import { designCases } from "./design-cases";
import { devAssist } from "./dev-assist";
import { docker } from "./docker";
import { dsaBasics } from "./dsa-basics";
import { dsaDynamic } from "./dsa-dynamic";
import { dsaProblemNotebook } from "./dsa-problem-notebook";
import { advancedAlgorithms } from "./advanced-algorithms";
import { algorithmsWithProof } from "./algorithms-with-proof";
import { algorithmsToolbox } from "./algorithms-toolbox";
import { dsaExpert } from "./dsa-expert";
import { dsaPatterns } from "./dsa-patterns";
import { dsaTreesGraphs } from "./dsa-trees-graphs";
import { dsaTheory } from "./dsa-theory";
import { gitInDepth } from "./git-in-depth";
import { git } from "./git";
import { productionReady } from "./production-ready";
import { reliabilityEngineering } from "./reliability-engineering";
import { incidents } from "./incidents";
import { javaStepByStep } from "./java-step-by-step";
import { java } from "./java";
import { javaDesktop } from "./java-desktop";
import { javaGoodHabits } from "./java-good-habits";
import { javaDetail } from "./java-detail";
import { mavenAndTesting } from "./maven-and-testing";
import { jbpm } from "./jbpm";
import { jbpmInDepth } from "./jbpm-in-depth";
import { processModelling } from "./process-modelling";
import { kafkaInProduction } from "./kafka-in-production";
import { kafkaInDepth } from "./kafka-in-depth";
import { kafka } from "./kafka";
import { kubernetesStepByStep } from "./kubernetes-step-by-step";
import { kubernetes } from "./kubernetes";
import { commandLine } from "./command-line";
import { linuxInside } from "./linux-inside";
import { linux } from "./linux";
import { maths } from "./maths";
import { microservicesInDepth } from "./microservices-in-depth";
import { microservices } from "./microservices";
import { n8n } from "./n8n";
import { networkingInDepth } from "./networking-in-depth";
import { networking } from "./networking";
import { observabilityInDepth } from "./observability-in-depth";
import { observability } from "./observability";
import { searchInDepth } from "./search-in-depth";
import { opensearch } from "./opensearch";
import { webSecurityInDepth } from "./web-security-in-depth";
import { secureCoding } from "./secure-coding";
import { softwareDesign } from "./software-design";
import { springAi } from "./spring-ai";
import { springFromZero } from "./spring-from-zero";
import { springInPractice } from "./spring-in-practice";
import { springBoot } from "./spring-boot";
import { sql } from "./sql";
import { sqlPerformance } from "./sql-performance";
import { start } from "./start";
import { systemDesign } from "./system-design";
import { technicalWriting } from "./technical-writing";

/** Reading order, from top to bottom. */
export const trackGroups: TrackGroup[] = [
  { id: "first-steps", title: "First steps", tracks: [start, maths, cCpp] },
  { id: "backend", title: "Backend development", tracks: [java, javaStepByStep, javaDetail, javaGoodHabits, javaDesktop, mavenAndTesting, git, gitInDepth, sql, sqlPerformance, springFromZero, springBoot, springInPractice, microservices, microservicesInDepth, kafka, kafkaInDepth, kafkaInProduction, jbpm, processModelling, jbpmInDepth, dataSystems, dataSystemsInDepth, aws] },
  { id: "platform", title: "Platform and operations", tracks: [networking, networkingInDepth, commandLine, linux, linuxInside, bash, docker, kubernetes, kubernetesStepByStep, ciCd, deliveryInDepth, terraform, opensearch, searchInDepth, observability, observabilityInDepth, incidents, reliabilityEngineering, productionReady] },
  { id: "practice", title: "Engineering practice", tracks: [softwareDesign, secureCoding, webSecurityInDepth, technicalWriting] },
  { id: "ai", title: "AI and automation", tracks: [aiEngineering, aiSystemsInDepth, springAi, devAssist, n8n] },
  { id: "dsa", title: "Data structures and algorithms", tracks: [dsaBasics, dsaPatterns, dsaTreesGraphs, dsaDynamic, dsaExpert, algorithmsToolbox, algorithmsWithProof, advancedAlgorithms, dsaProblemNotebook, dsaTheory] },
  { id: "interviews", title: "Interview practice", tracks: [codingWorkshop, interviewProblems, systemDesign, designCases, algorithms] },
];

export const tracks: Track[] = trackGroups.flatMap((group) => group.tracks);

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
