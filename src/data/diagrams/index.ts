import type { TrackId } from "../types";
import { advancedAlgorithms } from "./advanced-algorithms";
import { aiEngineering } from "./ai-engineering";
import { aiSystemsInDepth } from "./ai-systems-in-depth";
import { algorithmsToolbox } from "./algorithms-toolbox";
import { algorithmsWithProof } from "./algorithms-with-proof";
import { aws } from "./aws";
import { bash } from "./bash";
import { cCpp } from "./c-cpp";
import { ciCd } from "./ci-cd";
import { codingWorkshop } from "./coding-workshop";
import { commandLine } from "./command-line";
import { dataSystems } from "./data-systems";
import { dataSystemsInDepth } from "./data-systems-in-depth";
import { deliveryInDepth } from "./delivery-in-depth";
import { designCases } from "./design-cases";
import { docker } from "./docker";
import { dsaBasics } from "./dsa-basics";
import { dsaProblemNotebook } from "./dsa-problem-notebook";
import { dsaTheory } from "./dsa-theory";
import { git } from "./git";
import { gitInDepth } from "./git-in-depth";
import { incidents } from "./incidents";
import { interviewProblems } from "./interview-problems";
import { java } from "./java";
import { javaGoodHabits } from "./java-good-habits";
import { javaStepByStep } from "./java-step-by-step";
import { jbpm } from "./jbpm";
import { jbpmInDepth } from "./jbpm-in-depth";
import { kafka } from "./kafka";
import { kafkaInDepth } from "./kafka-in-depth";
import { kafkaInProduction } from "./kafka-in-production";
import { kubernetes } from "./kubernetes";
import { kubernetesStepByStep } from "./kubernetes-step-by-step";
import { linux } from "./linux";
import { linuxInside } from "./linux-inside";
import { mavenAndTesting } from "./maven-and-testing";
import { microservices } from "./microservices";
import { microservicesInDepth } from "./microservices-in-depth";
import { n8n } from "./n8n";
import { networking } from "./networking";
import { networkingInDepth } from "./networking-in-depth";
import { observability } from "./observability";
import { observabilityInDepth } from "./observability-in-depth";
import { opensearch } from "./opensearch";
import { processModelling } from "./process-modelling";
import { productionReady } from "./production-ready";
import { reliabilityEngineering } from "./reliability-engineering";
import { searchInDepth } from "./search-in-depth";
import { secureCoding } from "./secure-coding";
import { softwareDesign } from "./software-design";
import { springAi } from "./spring-ai";
import { springBoot } from "./spring-boot";
import { springFromZero } from "./spring-from-zero";
import { springInPractice } from "./spring-in-practice";
import { sql } from "./sql";
import { sqlPerformance } from "./sql-performance";
import { start } from "./start";
import { systemDesign } from "./system-design";
import { technicalWriting } from "./technical-writing";
import { terraform } from "./terraform";
import { webSecurityInDepth } from "./web-security-in-depth";

export type DiagramShape =
  | "box" | "strong" | "soft" | "db" | "person"
  | "user" | "service" | "rule" | "sub"
  | "xor" | "and" | "or"
  | "start" | "end" | "timer" | "message" | "error" | "signal" | "undo" | "reminder" | "event";

export interface DiagramNode {
  id: string;
  shape: DiagramShape;
  /** Place on the grid, from 0. */
  col: number;
  row: number;
  label: string;
  /** Id of the task on whose lower border this event sits. */
  edge?: string;
}

export interface DiagramLink { from: string; to: string; label?: string; dashed?: boolean }

export interface Diagram {
  lesson: string;
  /** The heading at the end of whose section the picture stands. `null` puts it before the first heading. */
  after: string | null;
  caption: string;
  /** The picture in words, for people who cannot see it. */
  alt: string;
  /** Rows of the grid that belong to one role. */
  lanes?: { title: string; from: number; to: number }[];
  /** Width of one place on the grid. More than the usual 150 gives room for long names on arrows. */
  cell?: number | undefined;
  /** Places on a phone as [column, row], by id. Only needed when turning the picture on its side is not enough. */
  phone?: Record<string, [number, number]>;
  nodes: DiagramNode[];
  links: DiagramLink[];
}

/** Still pictures, by track. Each one names its lesson. */
export const diagrams: Partial<Record<TrackId, Diagram[]>> = {
  "advanced-algorithms": advancedAlgorithms,
  "ai-engineering": aiEngineering,
  "ai-systems-in-depth": aiSystemsInDepth,
  "algorithms-toolbox": algorithmsToolbox,
  "algorithms-with-proof": algorithmsWithProof,
  aws,
  bash,
  "c-cpp": cCpp,
  "ci-cd": ciCd,
  "coding-workshop": codingWorkshop,
  "command-line": commandLine,
  "data-systems": dataSystems,
  "data-systems-in-depth": dataSystemsInDepth,
  "delivery-in-depth": deliveryInDepth,
  "design-cases": designCases,
  docker,
  "dsa-basics": dsaBasics,
  "dsa-problem-notebook": dsaProblemNotebook,
  "dsa-theory": dsaTheory,
  git,
  "git-in-depth": gitInDepth,
  incidents,
  "interview-problems": interviewProblems,
  java,
  "java-good-habits": javaGoodHabits,
  "java-step-by-step": javaStepByStep,
  jbpm,
  "jbpm-in-depth": jbpmInDepth,
  kafka,
  "kafka-in-depth": kafkaInDepth,
  "kafka-in-production": kafkaInProduction,
  kubernetes,
  "kubernetes-step-by-step": kubernetesStepByStep,
  linux,
  "linux-inside": linuxInside,
  "maven-and-testing": mavenAndTesting,
  microservices,
  "microservices-in-depth": microservicesInDepth,
  n8n,
  networking,
  "networking-in-depth": networkingInDepth,
  observability,
  "observability-in-depth": observabilityInDepth,
  opensearch,
  "process-modelling": processModelling,
  "production-ready": productionReady,
  "reliability-engineering": reliabilityEngineering,
  "search-in-depth": searchInDepth,
  "secure-coding": secureCoding,
  "software-design": softwareDesign,
  "spring-ai": springAi,
  "spring-boot": springBoot,
  "spring-from-zero": springFromZero,
  "spring-in-practice": springInPractice,
  sql,
  "sql-performance": sqlPerformance,
  start,
  "system-design": systemDesign,
  "technical-writing": technicalWriting,
  terraform,
  "web-security-in-depth": webSecurityInDepth,
};

export const diagramsFor = (track: TrackId, lesson: string): Diagram[] => (diagrams[track] ?? []).filter((item) => item.lesson === lesson);
