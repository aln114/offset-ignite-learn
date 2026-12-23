import type { TrackId } from "./types";

/** `track/slug`, or a whole track when only its id is given. */
export type PathItem = TrackId | `${TrackId}/${string}`;

export interface PathStep { title: string; why: string; items: PathItem[] }

export interface LearningPath { id: string; title: string; audience: string; summary: string; steps: PathStep[] }

/** The first path is the one for newcomers. */
export const paths: LearningPath[] = [
  {
    id: "beginner",
    title: "Start here",
    audience: "You know a little programming and are new to backend work.",
    summary: "A short route through the basics, in an order where each step uses only what came before.",
    steps: [
      { title: "Java and Git", why: "The language you will write, and the tool that keeps every version of it.", items: ["java/from-source-to-running-code", "java/how-hashmap-finds-your-key", "java/records-sealed-types-and-patterns", "java/streams-without-surprises", "git"] },
      { title: "Data with SQL", why: "Almost every service stores something. Learn to ask a database good questions.", items: ["sql/joins-without-guessing", "sql/grouping-and-window-functions", "sql/subqueries-and-ctes"] },
      { title: "Your first service", why: "Spring Boot turns your Java into something a browser or an app can call.", items: ["linux/how-a-request-crosses-the-network", "spring-boot/beans-and-injection", "spring-boot/the-life-of-a-request", "spring-boot/working-with-spring-data-jpa", "spring-boot/testing-at-the-right-level", "secure-coding/never-trust-input"] },
      { title: "Think in steps", why: "Small puzzles train you to turn an idea into code, and to see why some code is slow.", items: ["dsa-basics/what-dsa-means", "dsa-basics/counting-steps", "dsa-basics/arrays", "dsa-basics/hashing", "dsa-patterns/two-pointers"] },
      { title: "Services that work together", why: "See why companies split systems up, and what gets harder when they do.", items: ["system-design/one-server-one-database", "system-design/more-servers-behind-a-load-balancer", "microservices/when-to-split-a-service", "microservices/timeouts-retries-and-breakers", "kafka/logs-partitions-and-keys", "kafka/producing-without-losing-records", "kafka/consumer-groups-and-offsets"] },
      { title: "Into containers and the cloud", why: "Run your service the way a company would.", items: ["linux/files-permissions-and-processes", "docker/images-and-containers", "docker/a-good-dockerfile", "docker/a-system-with-compose", "aws/permissions-with-iam", "aws/choosing-where-to-run", "kubernetes/what-an-orchestrator-does", "ci-cd/a-pipeline-from-git"] },
    ],
  },
  {
    id: "dsa",
    title: "DSA from zero to expert",
    audience: "You want to solve coding problems, for interviews or for fun.",
    summary: "Data structures and algorithms in five parts, explained so simply that a school pupil can follow, with practice problems for each idea.",
    steps: [
      { title: "First steps", why: "Counting steps, lists, words, sorting and hashing. Nothing is assumed.", items: ["dsa-basics"] },
      { title: "Core patterns", why: "Most easy and medium problems are one of these ideas in a costume.", items: ["dsa-patterns"] },
      { title: "Trees and graphs", why: "Everything that branches: families, maps, mazes and tasks.", items: ["dsa-trees-graphs"] },
      { title: "Dynamic programming", why: "Never solve the same small problem twice.", items: ["dsa-dynamic"] },
      { title: "Expert topics and practice plan", why: "Special tools, and how to turn all this into skill.", items: ["dsa-expert"] },
      { title: "Before the interview", why: "A short revision with four worked patterns.", items: ["algorithms"] },
    ],
  },
  {
    id: "backend",
    title: "Backend developer",
    audience: "You build the services behind websites and apps.",
    summary: "Java and Spring Boot in depth, then data, messaging and the design questions that interviews ask.",
    steps: [
      { title: "Java and databases in depth", why: "Most backend interviews start here.", items: ["java", "sql"] },
      { title: "Spring Boot", why: "The framework you will use every day.", items: ["spring-boot"] },
      { title: "Distributed services", why: "What changes when one application becomes many.", items: ["microservices", "kafka"] },
      { title: "Safe, clean code", why: "The habits that reviewers look for.", items: ["git", "software-design/code-that-is-easy-to-change", "software-design/patterns-worth-knowing", "software-design/refactoring-safely", "secure-coding/never-trust-input", "secure-coding/access-and-identity", "secure-coding/secrets-and-dependencies"] },
      { title: "Shipping your service", why: "Enough about containers and the cloud to release your own work.", items: ["docker/images-and-containers", "docker/a-good-dockerfile", "aws/permissions-with-iam", "aws/queues-topics-and-streams", "ci-cd/a-pipeline-from-git", "observability/logs-metrics-and-traces"] },
      { title: "Interview practice", why: "Coding tasks and design questions, one method for each.", items: ["algorithms", "system-design"] },
    ],
  },
  {
    id: "devops",
    title: "DevOps engineer",
    audience: "You build the road from a developer's laptop to production.",
    summary: "Linux, containers, pipelines and cloud infrastructure, with enough monitoring to know that it works.",
    steps: [
      { title: "Linux and scripts", why: "Everything else runs on top of it.", items: ["linux", "bash", "git"] },
      { title: "Containers", why: "One way to package and run any application.", items: ["docker", "kubernetes"] },
      { title: "Pipelines and infrastructure as code", why: "Releases that nobody has to do by hand.", items: ["ci-cd"] },
      { title: "The cloud", why: "Permissions and networks cause most of the trouble, so they come first.", items: ["aws"] },
      { title: "Security", why: "A pipeline holds the keys to production.", items: ["secure-coding/secrets-and-dependencies", "secure-coding/access-and-identity"] },
      { title: "Knowing that it works", why: "You cannot run what you cannot see.", items: ["observability", "incidents/during-an-incident", "incidents/finding-the-root-cause"] },
    ],
  },
  {
    id: "support",
    title: "Production support",
    audience: "You keep live systems healthy and find out why they failed.",
    summary: "Read logs and metrics, narrow a fault down quickly, fix it safely, and write down what you learned.",
    steps: [
      { title: "Finding your way on a server", why: "The first ten minutes of many incidents.", items: ["linux", "bash/scripts-that-fail-safely", "bash/working-with-text"] },
      { title: "Questions to the database", why: "Many reported faults are really questions about data.", items: ["sql"] },
      { title: "Logs, search and alerts", why: "Find the one line that explains the problem.", items: ["observability", "opensearch"] },
      { title: "Automating routine work", why: "Let a workflow do the checks and reports you repeat every day.", items: ["n8n/what-n8n-does", "n8n/items-and-expressions", "n8n/testing-and-publishing", "n8n/errors-and-small-workflows"] },
      { title: "Handling incidents", why: "Stay calm, tell people what is happening, and find the cause.", items: ["incidents", "technical-writing/messages-that-get-answers", "technical-writing/docs-people-use"] },
      { title: "How the systems fail", why: "Typical faults in Java services, Kafka and Kubernetes.", items: ["java/when-a-java-service-misbehaves", "microservices/timeouts-retries-and-breakers", "kafka/consumer-groups-and-offsets", "kafka/when-a-record-keeps-failing", "docker/images-and-containers", "kubernetes/what-an-orchestrator-does", "kubernetes/when-a-pod-will-not-run", "aws/logs-metrics-and-alarms"] },
    ],
  },
];
