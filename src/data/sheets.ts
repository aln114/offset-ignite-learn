import type { TrackId } from "./types";

/** `tracks` are the courses that link to the sheet. The first one also gives it its colour. The text stands in `src/content/sheets/<id>.md`. */
export interface FullSheet { id: string; title: string; summary: string; tracks: TrackId[] }

export const fullSheets: FullSheet[] = [
  { id: "sql", title: "SQL and PostgreSQL", summary: "Every common query, the `psql` commands, backup, and what MySQL says differently.", tracks: ["sql", "sql-performance"] },
  { id: "git", title: "Git and GitHub", summary: "From the first commit to repairing a broken history.", tracks: ["git", "git-in-depth"] },
  { id: "java", title: "Java", summary: "Types, text, collections, classes, streams, threads and the command line.", tracks: ["java", "java-step-by-step", "java-detail", "java-good-habits", "maven-and-testing"] },
  { id: "spring-boot", title: "Spring Boot", summary: "Start, beans, settings, REST, JPA, security, tokens, tests and going live.", tracks: ["spring-boot", "spring-from-zero", "spring-in-practice", "microservices"] },
  { id: "rest-api", title: "REST API", summary: "Methods, addresses, status codes, safety, and a complete student API with Spring Boot and MySQL.", tracks: ["spring-boot", "spring-from-zero", "spring-in-practice", "microservices"] },
  { id: "microservices", title: "Microservices", summary: "When to cut a program, where to cut it, and how the parts survive failures. With tested Java.", tracks: ["microservices", "microservices-in-depth", "system-design", "spring-in-practice"] },
  { id: "spring-ai", title: "Spring AI", summary: "Ask a model, get objects back, use tools, memory and your own documents.", tracks: ["spring-ai"] },
  { id: "ai-agents", title: "AI agents", summary: "Ten steps from the idea to a safe agent, with a complete example in Python, tests and MCP.", tracks: ["ai-engineering", "ai-systems-in-depth", "spring-ai"] },
  { id: "linux-commands", title: "Linux commands", summary: "Files, search, text, rights, programs, network and other computers.", tracks: ["command-line", "linux", "linux-inside"] },
  { id: "bash-scripting", title: "Bash scripting", summary: "Variables, decisions, loops, functions, lists, options and safe scripts.", tracks: ["bash"] },
  { id: "docker", title: "Docker", summary: "Images, containers, volumes, networks, Compose, small Dockerfiles, Swarm and repairs.", tracks: ["docker"] },
  { id: "kubectl", title: "Kubernetes commands", summary: "Everything with `kubectl`: look, change, renew, repair and find mistakes.", tracks: ["kubernetes", "kubernetes-step-by-step"] },
  { id: "kubernetes-yaml", title: "Kubernetes YAML", summary: "A tested file for every kind, then rights (RBAC), alerts, dashboards and logs.", tracks: ["kubernetes", "kubernetes-step-by-step"] },
  { id: "kafka", title: "Apache Kafka", summary: "Topics, groups, Java and Spring, Docker files, then a full encrypted setup with rights.", tracks: ["kafka", "kafka-in-depth", "kafka-in-production"] },
  { id: "dsa", title: "Data structures and algorithms", summary: "24 chapters from Big O to segment trees, a picture for every topic, Java beside Python.", tracks: ["dsa-basics", "dsa-patterns", "dsa-trees-graphs", "dsa-dynamic", "dsa-expert", "algorithms", "algorithms-toolbox", "algorithms-with-proof", "advanced-algorithms", "dsa-problem-notebook", "dsa-theory"] },
];

export const sheetsOf = (track: TrackId) => fullSheets.filter((sheet) => sheet.tracks.includes(track));
export const findSheet = (id: string) => fullSheets.find((sheet) => sheet.id === id);
