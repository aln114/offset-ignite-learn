export const labs = [
  {
    href: "/labs/partitions",
    title: "Kafka partition lab",
    summary: "Send records with different keys, add partitions and consumers, and see where everything lands.",
    lesson: { href: "/learn/kafka/logs-partitions-and-keys", title: "Logs, partitions and keys" },
  },
  {
    href: "/labs/circuit-breaker",
    title: "Circuit breaker lab",
    summary: "Break a service, watch the breaker open to protect its callers, then bring the service back.",
    lesson: { href: "/learn/microservices/timeouts-retries-and-breakers", title: "Timeouts, retries and circuit breakers" },
  },
  {
    href: "/labs/sql",
    title: "SQL practice",
    summary: "Write queries against a small shop database, see the rows at once, and solve 30 tasks from easy to hard.",
    lesson: { href: "/learn/sql/grouping-and-window-functions", title: "Grouping and window functions" },
  },
  {
    href: "/labs/java",
    title: "Java exercises",
    summary: "Complete 22 small Java files. Each one brings its own checks and tells you whether your code is right.",
    lesson: { href: "/learn/maven-and-testing/your-first-junit-test", title: "Your first test with JUnit" },
  },
] as const;
