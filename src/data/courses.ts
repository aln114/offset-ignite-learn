import type { TrackId } from "./types";

export type CourseLevel = "Basics" | "Deeper" | "Expert";
export interface CourseFamily { title: string; text: string; levels: { level: CourseLevel; track: TrackId }[] }

const course = (title: string, text: string, basics: TrackId[], deeper: TrackId[] = [], expert: TrackId[] = []): CourseFamily => ({
  title, text,
  levels: [
    ...basics.map((track) => ({ level: "Basics" as const, track })),
    ...deeper.map((track) => ({ level: "Deeper" as const, track })),
    ...expert.map((track) => ({ level: "Expert" as const, track })),
  ],
});

/** Courses on the same subject share one card on the Learn page. Every track belongs to one card, in the order of its group. */
export const courseFamilies: Record<string, CourseFamily[]> = {
  "first-steps": [
    course("Start here", "What a program is, how to use a terminal, how to install tools, and how to read an error.", ["start"]),
    course("Maths for programmers", "Only the maths that code needs, each idea with small numbers.", ["maths"]),
    course("C and C++", "The languages below the others: pointers, and memory by hand.", ["c-cpp"]),
  ],
  backend: [
    course("Java", "The language of this site, from its rules to the habits of experienced people.", ["java"], ["java-step-by-step", "java-detail", "java-desktop"], ["java-good-habits"]),
    course("Maven and tests", "Build a project with one command, and write tests that find your mistakes.", ["maven-and-testing"]),
    course("Git", "Save, compare, merge and undo without guesswork.", ["git"], ["git-in-depth"]),
    course("SQL and databases", "Ask good questions, and keep the answers fast.", ["sql"], ["sql-performance"]),
    course("Spring", "From wiring two objects by hand to a complete service.", ["spring-from-zero"], ["spring-boot"], ["spring-in-practice"]),
    course("Microservices", "When to split a system, and how to keep it working when one part fails.", ["microservices"], ["microservices-in-depth"]),
    course("Kafka", "Messages between services: from the first record to a cluster in production.", ["kafka"], ["kafka-in-depth"], ["kafka-in-production"]),
    course("Workflows and jBPM", "Business processes as diagrams that run.", ["jbpm"], ["process-modelling"], ["jbpm-in-depth"]),
    course("Data systems", "How databases store, copy and divide data, and agree on it.", ["data-systems"], ["data-systems-in-depth"]),
    course("AWS", "Permissions, networks, computers and messages in the cloud.", ["aws"]),
  ],
  platform: [
    course("Networking", "Follow data from an application down to the cable and back.", ["networking"], ["networking-in-depth"]),
    course("Linux and the terminal", "Find your way on a server, write scripts, then open the machine itself.", ["command-line"], ["linux", "bash"], ["linux-inside"]),
    course("Docker", "Build small, safe images and run a whole system on your laptop.", ["docker"]),
    course("Kubernetes", "Run services on many machines and keep them healthy.", ["kubernetes"], ["kubernetes-step-by-step"]),
    course("Continuous delivery", "From a Git push to a running release.", ["ci-cd"], ["delivery-in-depth"]),
    course("Terraform", "Describe servers, networks and permissions in files.", ["terraform"]),
    course("Search with OpenSearch", "Get documents in, and find them again.", ["opensearch"], ["search-in-depth"]),
    course("Observability", "Logs, metrics and traces that tell you what is going on.", ["observability"], ["observability-in-depth"]),
    course("Incidents and reliability", "Stay calm when it breaks, and make it break less often.", ["incidents"], ["reliability-engineering"], ["production-ready"]),
  ],
  practice: [
    course("Software design", "Clear borders, useful patterns and safe changes.", ["software-design"]),
    course("Security", "Handle input, access and secrets safely, then test your own application.", ["secure-coding"], ["web-security-in-depth"]),
    course("Technical writing", "Instructions and documents that busy people can follow.", ["technical-writing"]),
  ],
  ai: [
    course("AI engineering", "How language models work, and how to build with them.", ["ai-engineering"], ["ai-systems-in-depth"]),
    course("Spring AI", "Call language models from Java, with your own documents.", ["spring-ai"]),
    course("AI tools for developers", "What coding assistants are good at, and how to stay in charge.", ["dev-assist"]),
    course("Automation with n8n", "Connect apps and models into workflows that run by themselves.", ["n8n"]),
  ],
  dsa: [
    course("Data structures and algorithms", "Five parts, from counting steps to the tools of contests.", ["dsa-basics", "dsa-patterns"], ["dsa-trees-graphs", "dsa-dynamic"], ["dsa-expert"]),
    course("Classic algorithms", "How the famous ones work, why they are right and what they cost.", ["algorithms-toolbox"], ["dsa-theory", "algorithms-with-proof"], ["advanced-algorithms"]),
    course("Problem notebook", "Many small problems on lists, trees, heaps, words and graphs.", ["dsa-problem-notebook"]),
  ],
  interviews: [
    course("Coding interviews", "How hiring works, classic tasks by pattern, and a short revision for the evening before.", ["coding-workshop", "algorithms"], ["interview-problems"]),
    course("System design", "Let a small shop grow into a big system, then practise complete cases.", ["system-design"], ["design-cases"]),
  ],
};
