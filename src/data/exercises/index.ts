import type { Exercise, ExerciseSet, TrackId } from "../types";
import { advancedAlgorithms } from "./advanced-algorithms";
import { aiEngineering } from "./ai-engineering";
import { aiSystemsInDepth } from "./ai-systems-in-depth";
import { algorithms } from "./algorithms";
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
import { devAssist } from "./dev-assist";
import { docker } from "./docker";
import { dsaBasics } from "./dsa-basics";
import { dsaDynamic } from "./dsa-dynamic";
import { dsaExpert } from "./dsa-expert";
import { dsaPatterns } from "./dsa-patterns";
import { dsaProblemNotebook } from "./dsa-problem-notebook";
import { dsaTheory } from "./dsa-theory";
import { dsaTreesGraphs } from "./dsa-trees-graphs";
import { git } from "./git";
import { gitInDepth } from "./git-in-depth";
import { incidents } from "./incidents";
import { interviewProblems } from "./interview-problems";
import { java } from "./java";
import { javaDesktop } from "./java-desktop";
import { javaDetail } from "./java-detail";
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
import { maths } from "./maths";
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

const byTrack: Partial<Record<TrackId, ExerciseSet>> = {
  "advanced-algorithms": advancedAlgorithms,
  "ai-engineering": aiEngineering,
  "ai-systems-in-depth": aiSystemsInDepth,
  algorithms,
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
  "dev-assist": devAssist,
  docker,
  "dsa-basics": dsaBasics,
  "dsa-dynamic": dsaDynamic,
  "dsa-expert": dsaExpert,
  "dsa-patterns": dsaPatterns,
  "dsa-problem-notebook": dsaProblemNotebook,
  "dsa-theory": dsaTheory,
  "dsa-trees-graphs": dsaTreesGraphs,
  git,
  "git-in-depth": gitInDepth,
  incidents,
  "interview-problems": interviewProblems,
  java,
  "java-desktop": javaDesktop,
  "java-detail": javaDetail,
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
  maths,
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

/** Exercises with answers for one lesson, or an empty list. */
export const exercisesFor = (track: TrackId, slug: string): Exercise[] => byTrack[track]?.[slug] ?? [];

/** Every `track/slug` that has exercises. Tests check that each is a real lesson. */
export const exerciseLessonIds: string[] = Object.entries(byTrack).flatMap(([track, set]) => Object.keys(set).map((slug) => `${track}/${slug}`));

export const exerciseCount = Object.values(byTrack).reduce((total, set) => total + Object.values(set).reduce((sum, list) => sum + list.length, 0), 0);
