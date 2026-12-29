import type { TrackId } from "./types";

/** `track/slug`, or a whole track when only its id is given. */
export type PathItem = TrackId | `${TrackId}/${string}`;

/** A step with an id has its own page with a small project and a test. Keep ids, because saved test results use them. */
export interface PathStep {
  id?: string;
  title: string;
  why: string;
  /** What the learner can do after the stage. It is shown when all lessons are read. */
  can?: string;
  /** The heading above this step and those that follow. */
  round?: { title: string; text: string };
  /** Slug of a small project in `src/data/projects.ts`. */
  project?: string;
  /** A whole track means those of its lessons that no step of this path names one by one. */
  items: PathItem[];
}

export interface LearningPath { id: string; title: string; audience: string; summary: string; steps: PathStep[] }

/** The first path is the one for newcomers. It holds every lesson, and readers who chose no path follow it. */
export const paths: LearningPath[] = [
  {
    id: "zero-to-expert",
    title: "From zero to expert",
    audience: "You have never written a program, or you want the complete road.",
    summary: "Every lesson of this site in three rounds. The first round is short and holds the essentials. The second goes deep, and the third is for experts.",
    steps: [
      {
        id: "first-program", can: "You can now write a small program, run it from a terminal, and read what an error tells you.", title: "Your first program", project: "terminal-quiz", why: "What a computer does, how to use a terminal, and how to read an error.",
        round: { title: "First round: the essentials", text: "Mostly easy lessons, in small steps. At the end you can build a small service, test it, and put it online." },
        items: ["start"],
      },
      {
        id: "java-basics", can: "You can now write Java programs with your own classes, lists and clear error messages.", title: "Java basics", project: "book-list", why: "Your main language: values, loops, objects and lists, in small programs.",
        items: ["java-step-by-step/java-first-program-by-hand", "java/values-variables-and-flow", "java-step-by-step/java-input-and-format-patterns", "java/classes-and-objects", "java/choosing-a-collection", "java/exceptions-assertions-and-logging", "java/inheritance-interfaces-and-enums", "java/records-sealed-types-and-patterns", "java/from-source-to-running-code"],
      },
      {
        id: "git-basics", can: "You can now save each version of your work, try ideas on a branch, and go back when one fails.", title: "Git basics", project: "book-list-in-git", why: "The tool that remembers every version of your work.",
        items: ["git-in-depth/git-first-hour", "git/what-git-stores", "git-in-depth/git-branches-by-hand", "git/merge-rebase-and-conflicts", "git/undoing-mistakes", "git/working-with-a-team"],
      },
      {
        id: "maven-and-tests", can: "You can now build a project with one command and let tests tell you when something breaks.", title: "Maven and tests", project: "book-list-with-tests", why: "Build a project with one command, and let small programs check your work.",
        items: ["maven-and-testing"],
      },
      {
        id: "first-algorithms", can: "You can now count the steps of a program and say why one way is faster than another.", title: "First algorithms", project: "word-counter", why: "Learn to think in small steps, and see why some code is slow.",
        items: ["dsa-basics/what-dsa-means", "dsa-basics/counting-steps", "dsa-basics/number-puzzles", "dsa-basics/arrays", "dsa-basics/strings", "dsa-basics/simple-sorting", "dsa-basics/hashing", "java/how-hashmap-finds-your-key", "dsa-basics/recursion"],
      },
      {
        id: "data-basics", can: "You can now design tables and get answers out of them with SQL.", title: "Data with SQL", project: "library-database", why: "Nearly every program stores something. Learn to ask a database good questions.",
        items: ["sql/your-first-hour-with-a-database", "sql/tables-types-and-keys", "sql/asking-a-table-questions", "sql/filters-text-and-dates", "sql/sets-functions-and-case", "sql/joins-without-guessing", "sql/building-and-changing-tables", "sql/subqueries-and-ctes", "sql/grouping-and-window-functions"],
      },
      {
        id: "terminal-and-network", can: "You can now work on a computer without a mouse and follow a request through the network.", title: "The terminal and the network", project: "log-report", why: "Where your programs live, and how they talk to each other.",
        items: ["command-line/your-first-hour-at-the-prompt", "command-line/copying-linking-and-choosing-by-pattern", "command-line/sending-output-where-you-want-it", "command-line/who-may-do-what-by-experiment", "command-line/processes-under-your-control", "command-line/a-first-script-that-grows", "networking/how-the-internet-fits-together", "networking/http-email-and-names", "linux/how-a-request-crosses-the-network"],
      },
      {
        id: "first-service", can: "You can now build a web service in Java that stores its data and refuses wrong requests.", title: "Your first web service", project: "book-service", why: "Spring turns your Java into something a browser or an app can call.",
        items: ["spring-from-zero/spring-why-a-framework", "spring-from-zero/first-spring-project-by-hand", "spring-from-zero/letting-spring-find-your-classes", "spring-from-zero/wiring-beans-together", "spring-from-zero/from-spring-to-spring-boot", "spring-boot/the-life-of-a-request", "spring-boot/web-endpoints-step-by-step", "spring-from-zero/a-rest-api-by-hand", "spring-from-zero/sql-from-spring", "spring-from-zero/unit-tests-with-mocks", "secure-coding/never-trust-input"],
      },
      {
        id: "ship-it", can: "You can now put a service of your own on the internet, check it on every change, and see how it behaves.", title: "From your laptop to a server", project: "ship-the-book-service", why: "Pack your service, let a pipeline check it, and put it on the internet.",
        items: ["docker/docker-from-zero", "docker/the-life-of-a-container", "docker/package-an-app-step-by-step", "docker/a-visit-counter-with-compose", "ci-cd/a-pipeline-from-git", "ci-cd/releases-without-fear", "ci-cd/your-service-on-the-internet", "observability/logs-metrics-and-traces"],
      },
      {
        id: "bigger-picture", can: "You can now explain how a small system grows into a large one, and what each part is for.", title: "The bigger picture", project: "order-system", why: "How small systems grow large, and how people work on them together.",
        items: ["software-design/code-that-is-easy-to-change", "software-design/names-comments-and-obvious-code", "system-design/one-server-one-database", "system-design/more-servers-behind-a-load-balancer", "system-design/big-files-close-to-the-user", "microservices/signs-of-an-overgrown-monolith", "kafka/logs-partitions-and-keys", "kubernetes/what-an-orchestrator-does", "technical-writing/write-for-the-reader", "coding-workshop/how-hiring-works"],
      },
      {
        id: "java-in-depth", title: "Java, deeper", project: "cinema-seats", why: "The rules that explain surprising behaviour, and clean code that others can change.",
        round: { title: "Second round: depth", text: "Now each topic in full. Harder lessons are normal here. Take the stages that fit your work first." },
        items: ["java/streams-without-surprises", "java/lambdas-and-optional", "java-step-by-step", "java", "java-detail", "java-good-habits", "software-design", "java-desktop"],
      },
      {
        id: "data-and-machine", title: "Databases and the machine", project: "a-million-loans", why: "Queries that stay fast, and the system under your programs.",
        items: ["git", "sql", "sql-performance", "command-line", "linux", "bash", "networking"],
      },
      {
        id: "services-in-depth", title: "Web services, deeper", project: "a-safe-book-service", why: "Services that are safe against attacks and easy to run.",
        items: ["spring-from-zero", "spring-boot", "spring-in-practice", "secure-coding", "web-security-in-depth"],
      },
      {
        id: "algorithm-patterns", title: "Algorithm patterns", project: "route-finder", why: "Patterns, trees, graphs and dynamic programming, as interviews ask for them.",
        items: ["dsa-basics", "dsa-patterns", "dsa-trees-graphs", "dsa-dynamic", "dsa-expert"],
      },
      {
        id: "many-services", title: "Many services", project: "library-of-services", why: "Messages, workflows and search between services.",
        items: ["microservices", "microservices-in-depth", "kafka", "kafka-in-depth", "jbpm", "process-modelling", "opensearch", "search-in-depth"],
      },
      {
        id: "cloud-and-delivery", title: "Containers, cloud and delivery", project: "a-cluster-for-your-service", why: "From your laptop to thousands of users.",
        items: ["docker", "kubernetes", "kubernetes-step-by-step", "ci-cd", "delivery-in-depth", "terraform", "aws"],
      },
      {
        id: "running-it-well", title: "Running it well", project: "a-bad-day-on-purpose", why: "See what happens, stay calm when it breaks, and write down what you learned.",
        items: ["observability", "incidents", "production-ready", "technical-writing"],
      },
      {
        id: "ai-and-automation", title: "AI and automation", project: "ask-your-notes", why: "How language models work, and how to build with them.",
        items: ["dev-assist", "n8n", "ai-engineering", "spring-ai"],
      },
      {
        id: "interviews", title: "Interviews", project: "a-practice-interview", why: "Design questions and coding tasks, one method for each.",
        items: ["coding-workshop", "interview-problems", "system-design", "algorithms"],
      },
      {
        id: "inside-the-tools", title: "Inside the tools", project: "your-own-small-git", why: "Git, Linux and networks from the inside.",
        round: { title: "Third round: expert", text: "Whole courses for people who want to know why. Choose what you need. Nobody has to read all of it." },
        items: ["git-in-depth", "linux-inside", "networking-in-depth"],
      },
      {
        id: "systems-at-scale", title: "Systems at scale", project: "a-store-that-survives", why: "Data that is copied and divided, large clusters, and services that must not stop.",
        items: ["data-systems", "data-systems-in-depth", "kafka-in-production", "jbpm-in-depth", "observability-in-depth", "reliability-engineering", "design-cases"],
      },
      {
        id: "theory", title: "The theory below", project: "a-neural-network-by-hand", why: "Maths, C, proofs, and the calculations behind AI.",
        items: ["maths", "c-cpp", "dsa-theory", "algorithms-toolbox", "algorithms-with-proof", "advanced-algorithms", "dsa-problem-notebook", "ai-systems-in-depth"],
      },
    ],
  },
  {
    id: "beginner",
    title: "Backend basics",
    audience: "You know a little programming and are new to backend work.",
    summary: "A short route through the basics, in an order where each step uses only what came before.",
    steps: [
      { title: "Java and Git", why: "The language you will write, and the tool that keeps every version of it.", items: ["java/from-source-to-running-code", "java/values-variables-and-flow", "java/classes-and-objects", "java/inheritance-interfaces-and-enums", "java/exceptions-assertions-and-logging", "java/choosing-a-collection", "java/how-hashmap-finds-your-key", "java/records-sealed-types-and-patterns", "java/streams-without-surprises", "git", "git-in-depth"] },
      { title: "Data with SQL", why: "Almost every service stores something. Learn to ask a database good questions.", items: ["sql/tables-types-and-keys", "sql/asking-a-table-questions", "sql/joins-without-guessing", "sql/grouping-and-window-functions", "sql/subqueries-and-ctes"] },
      { title: "Your first service", why: "Spring Boot turns your Java into something a browser or an app can call.", items: ["linux/how-a-request-crosses-the-network", "spring-boot/beans-and-injection", "spring-boot/the-life-of-a-request", "spring-boot/working-with-spring-data-jpa", "spring-boot/testing-at-the-right-level", "secure-coding/never-trust-input"] },
      { title: "Think in steps", why: "Small puzzles train you to turn an idea into code, and to see why some code is slow.", items: ["dsa-basics/what-dsa-means", "dsa-basics/counting-steps", "dsa-basics/arrays", "dsa-basics/hashing", "dsa-patterns/two-pointers"] },
      { title: "Services that work together", why: "See why companies split systems up, and what gets harder when they do.", items: ["system-design/one-server-one-database", "system-design/more-servers-behind-a-load-balancer", "microservices/when-to-split-a-service", "microservices/timeouts-retries-and-breakers", "kafka/logs-partitions-and-keys", "kafka/producing-without-losing-records", "kafka/consumer-groups-and-offsets"] },
      { title: "Into containers and the cloud", why: "Run your service the way a company would.", items: ["linux/finding-your-way-in-the-shell", "linux/files-permissions-and-processes", "docker/images-and-containers", "docker/a-good-dockerfile", "docker/a-system-with-compose", "aws/permissions-with-iam", "aws/choosing-where-to-run", "kubernetes/what-an-orchestrator-does", "ci-cd/a-pipeline-from-git"] },
    ],
  },
  {
    id: "dsa",
    title: "DSA from zero to expert",
    audience: "You want to solve coding problems, for interviews or for fun.",
    summary: "Data structures and algorithms in six parts, explained so simply that a school pupil can follow, with practice problems for each idea.",
    steps: [
      { title: "First steps", why: "Counting steps, lists, words, sorting and hashing. Nothing is assumed.", items: ["dsa-basics"] },
      { title: "Core patterns", why: "Most easy and medium problems are one of these ideas in a costume.", items: ["dsa-patterns"] },
      { title: "Trees and graphs", why: "Everything that branches: families, maps, mazes and tasks.", items: ["dsa-trees-graphs"] },
      { title: "Dynamic programming", why: "Never solve the same small problem twice.", items: ["dsa-dynamic"] },
      { title: "Expert topics and practice plan", why: "Special tools, and how to turn all this into skill.", items: ["dsa-expert", "algorithms-toolbox", "algorithms-with-proof", "advanced-algorithms", "dsa-problem-notebook"] },
      { title: "How and why", why: "The ideas behind the tools. Optional, and worth it.", items: ["dsa-theory"] },
      { title: "Before the interview", why: "Classic tasks solved one by one, how hiring works, and a short revision.", items: ["coding-workshop", "interview-problems", "algorithms"] },
    ],
  },
  {
    id: "backend",
    title: "Backend developer",
    audience: "You build the services behind websites and apps.",
    summary: "Java and Spring Boot in depth, then data, messaging and the design questions that interviews ask.",
    steps: [
      { title: "Java and databases in depth", why: "Most backend interviews start here.", items: ["java", "java-step-by-step", "java-detail", "java-good-habits", "sql", "sql-performance"] },
      { title: "Spring Boot", why: "The framework you will use every day.", items: ["spring-from-zero", "spring-boot", "spring-in-practice"] },
      { title: "Distributed services", why: "What changes when one application becomes many.", items: ["microservices", "microservices-in-depth", "kafka", "kafka-in-depth", "kafka-in-production", "data-systems", "data-systems-in-depth"] },
      { title: "Safe, clean code", why: "The habits that reviewers look for.", items: ["git", "git-in-depth", "software-design/code-that-is-easy-to-change", "software-design/patterns-worth-knowing", "software-design/refactoring-safely", "secure-coding/never-trust-input", "secure-coding/access-and-identity", "secure-coding/secrets-and-dependencies"] },
      { title: "Shipping your service", why: "Enough about containers and the cloud to release your own work.", items: ["docker/images-and-containers", "docker/a-good-dockerfile", "aws/permissions-with-iam", "aws/queues-topics-and-streams", "ci-cd/a-pipeline-from-git", "observability/logs-metrics-and-traces"] },
      { title: "Interview practice", why: "Coding tasks and design questions, one method for each.", items: ["coding-workshop", "interview-problems", "algorithms", "system-design", "design-cases"] },
    ],
  },
  {
    id: "devops",
    title: "DevOps engineer",
    audience: "You build the road from a developer's laptop to production.",
    summary: "Linux, containers, pipelines and cloud infrastructure, with enough monitoring to know that it works.",
    steps: [
      { title: "Linux and scripts", why: "Everything else runs on top of it.", items: ["command-line", "linux", "linux-inside", "networking", "networking-in-depth", "bash", "git", "git-in-depth"] },
      { title: "Containers", why: "One way to package and run any application.", items: ["docker", "kubernetes", "kubernetes-step-by-step"] },
      { title: "Pipelines and infrastructure as code", why: "Releases that nobody has to do by hand.", items: ["ci-cd", "delivery-in-depth", "terraform"] },
      { title: "The cloud", why: "Permissions and networks cause most of the trouble, so they come first.", items: ["aws"] },
      { title: "Security", why: "A pipeline holds the keys to production.", items: ["secure-coding/secrets-and-dependencies", "secure-coding/access-and-identity"] },
      { title: "Knowing that it works", why: "You cannot run what you cannot see.", items: ["observability", "observability-in-depth", "incidents/during-an-incident", "incidents/finding-the-root-cause"] },
    ],
  },
  {
    id: "support",
    title: "Production support",
    audience: "You keep live systems healthy and find out why they failed.",
    summary: "Read logs and metrics, narrow a fault down quickly, fix it safely, and write down what you learned.",
    steps: [
      { title: "Finding your way on a server", why: "The first ten minutes of many incidents.", items: ["command-line", "linux", "linux-inside", "bash/scripts-that-fail-safely", "bash/working-with-text"] },
      { title: "Questions to the database", why: "Many reported faults are really questions about data, or slow queries.", items: ["sql", "sql-performance"] },
      { title: "Logs, search and alerts", why: "Find the one line that explains the problem.", items: ["observability", "observability-in-depth", "opensearch", "search-in-depth"] },
      { title: "Automating routine work", why: "Let a workflow do the checks and reports you repeat every day.", items: ["n8n/what-n8n-does", "n8n/items-and-expressions", "n8n/testing-and-publishing", "n8n/errors-and-small-workflows"] },
      { title: "Handling incidents", why: "Stay calm, tell people what is happening, and find the cause.", items: ["incidents", "reliability-engineering", "production-ready", "technical-writing/messages-that-get-answers", "technical-writing/docs-people-use"] },
      { title: "How the systems fail", why: "Typical faults in Java services, Kafka and Kubernetes.", items: ["java/when-a-java-service-misbehaves", "microservices/timeouts-retries-and-breakers", "kafka/consumer-groups-and-offsets", "kafka/when-a-record-keeps-failing", "docker/images-and-containers", "kubernetes/what-an-orchestrator-does", "kubernetes/when-a-pod-will-not-run", "aws/logs-metrics-and-alarms"] },
    ],
  },
];
