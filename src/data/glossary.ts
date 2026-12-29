export interface Term { term: string; meaning: string; /** Lesson that explains it, as `track/slug`. */ lesson: string }

const define = (lesson: string, terms: Record<string, string>): Term[] => Object.entries(terms).map(([term, meaning]) => ({ term, meaning, lesson }));

/** One plain sentence for each word. Sorted by the page, so the order here does not matter. */
export const glossary: Term[] = [
  ...define("java/from-source-to-running-code", {
    "Bytecode": "The form that the Java compiler produces, which the JVM can run on any machine.",
    "JVM": "Java Virtual Machine: the program that runs Java bytecode and manages its memory.",
    "Garbage collector": "The part of the JVM that finds objects nobody uses any more and frees their memory.",
    "Heap": "The memory area where Java keeps objects.",
    "Stack": "The memory of one thread, which holds its running method calls and their local variables.",
  }),
  ...define("java/how-hashmap-finds-your-key", {
    "Hash": "A number calculated from a value, used to find or compare that value quickly.",
    "Hash collision": "Two different values that end up with the same hash or in the same place.",
  }),
  ...define("java/threads-pools-and-virtual-threads", {
    "Thread": "One line of work inside a program. Several can run at the same time.",
    "Thread pool": "A fixed group of threads that take work from a queue, so that threads are not created for every task.",
    "Virtual thread": "A very light Java thread. You can have thousands that wait without using much memory.",
    "Race condition": "A mistake that appears only when two threads work in an unlucky order.",
    "Deadlock": "Two or more parties wait for each other, so none of them can go on.",
  }),
  ...define("java/records-sealed-types-and-patterns", { "Record": "A short way in Java to write a class that only carries unchangeable data." }),
  ...define("java/streams-without-surprises", { "Lambda": "A small function without a name that you can pass to a method. AWS Lambda is something else: a service that runs code without a server of your own." }),
  ...define("spring-boot/beans-and-injection", {
    "Bean": "An object that Spring creates and manages for you.",
    "Dependency injection": "A class receives the objects it needs from outside, usually in its constructor, instead of creating them.",
    "Auto-configuration": "Spring Boot looks at your libraries and settings and prepares sensible beans by itself.",
  }),
  ...define("spring-boot/the-life-of-a-request", {
    "DispatcherServlet": "The part of Spring that receives every web request and finds the controller method for it.",
    "Endpoint": "One address and method that a service answers, such as `GET /orders`.",
    "Filter": "Code that sees a web request before the controller and the response after it.",
  }),
  ...define("spring-boot/transactions-that-actually-roll-back", {
    "Transaction": "A group of database changes that are saved together or not at all.",
    "Rollback": "Undoing everything a transaction has changed so far.",
  }),
  ...define("spring-boot/working-with-spring-data-jpa", {
    "ORM": "Object-relational mapping: a library such as Hibernate that translates between Java objects and database rows.",
    "Entity": "A Java object that stands for one row in a database table.",
    "N+1 problem": "One query loads a list, and then one more query runs for every item in it.",
    "Connection pool": "A set of open database connections that requests borrow and give back.",
  }),
  ...define("spring-boot/securing-an-api", {
    "JWT": "JSON Web Token: a signed text that says who the caller is. Anybody can read it, but nobody can change it unnoticed.",
    "CSRF": "An attack in which another website makes your browser send a request with your login.",
  }),
  ...define("spring-boot/testing-at-the-right-level", {
    "Unit test": "A fast test of one small piece of code, without a database or network.",
    "Integration test": "A test that checks whether several parts work together, for example with a real database.",
    "Mock": "A stand-in for a real object in a test. You decide what it answers.",
  }),
  ...define("sql/joins-without-guessing", {
    "Join": "Combining rows of two tables that belong together.",
    "Primary key": "The column that identifies each row of a table.",
    "Foreign key": "A column that points to a row in another table.",
  }),
  ...define("sql/grouping-and-window-functions", { "Window function": "An SQL function that calculates over neighbouring rows but keeps every row in the result." }),
  ...define("sql/subqueries-and-ctes", { "CTE": "Common table expression: a named part of an SQL query, written with `WITH`." }),
  ...define("sql/indexes-and-slow-queries", {
    "Index": "A sorted extra structure that helps a database find rows without reading the whole table.",
    "Query plan": "The steps that a database chooses to answer a query. `EXPLAIN` shows them.",
  }),
  ...define("sql/isolation-and-locks", {
    "Isolation level": "The rule for what a transaction may see of others that run at the same time.",
    "Lock": "A mark that stops others from changing something while you work on it.",
  }),
  ...define("microservices/when-to-split-a-service", {
    "Microservice": "A small application with its own data and its own releases, built and run by one team.",
    "Monolith": "One application that contains all functions and is released as a whole.",
  }),
  ...define("microservices/timeouts-retries-and-breakers", {
    "Timeout": "The longest time you are willing to wait for an answer.",
    "Retry": "Trying a failed call again, usually after a short and growing pause.",
    "Circuit breaker": "A guard that stops calls to a failing service for a while, so that it can recover and callers do not wait.",
    "Bulkhead": "A limit on how many calls to one service may run at once, so that it cannot use up everything.",
  }),
  ...define("microservices/changing-data-across-services", {
    "Saga": "A business process across several services, in which every step has an action that undoes it.",
    "Outbox": "A table where a service stores its messages together with its data, to send them safely later.",
    "Eventual consistency": "Different systems may disagree for a short time, but end up with the same data.",
  }),
  ...define("microservices/changing-an-api-safely", {
    "API": "The agreed way in which one program talks to another.",
    "Idempotent": "Doing it twice has the same effect as doing it once.",
  }),
  ...define("microservices/caching-without-stale-surprises", {
    "Cache": "A fast copy of data that would be slow to fetch again.",
    "TTL": "Time to live: how long a copy may be used before it has to be fetched again.",
  }),
  ...define("microservices/choosing-an-api-style-and-framework", {
    "REST": "A style for web APIs with addresses for things and HTTP methods for what you do with them.",
    "gRPC": "A fast way for services to call each other, with a fixed contract and a compact binary format.",
    "GraphQL": "A query language for APIs in which the caller says exactly which fields it needs.",
  }),
  ...define("kafka/logs-partitions-and-keys", {
    "Broker": "One server of a messaging system such as Kafka.",
    "Topic": "A named stream of records in Kafka.",
    "Partition": "One part of a topic. Order is guaranteed only inside a partition.",
    "Offset": "The position of a record in its partition.",
  }),
  ...define("kafka/producing-without-losing-records", { "Producer": "A program that writes records to a topic.", "Replication": "Keeping copies of the same data on several servers, in case one fails." }),
  ...define("kafka/consumer-groups-and-offsets", {
    "Consumer": "A program that reads records from a topic.",
    "Consumer group": "Consumers that share the work. Each partition is read by one member of the group.",
    "Consumer lag": "How many records are still waiting to be read.",
    "Rebalance": "Kafka shares out the partitions again after a consumer joins or leaves.",
  }),
  ...define("kafka/when-a-record-keeps-failing", { "Dead letter topic": "A place for records that could not be processed, so that they do not block the others." }),
  ...define("kafka/changing-events-safely", { "Schema registry": "A service that stores the format of events and refuses changes that would break readers." }),
  ...define("jbpm/what-jbpm-is-for", { "Workflow engine": "A program that runs a business process step by step and remembers where each case stands.", "BPM": "Business process management: describing, running and improving the way work gets done." }),
  ...define("jbpm/reading-a-bpmn-diagram", { "BPMN": "A standard way to draw business processes, which engines such as jBPM can run.", "Gateway (BPMN)": "A diamond in a process diagram where the path splits or comes together." }),
  ...define("jbpm/tasks-for-people", { "User task": "A step in a process that waits for a person." }),
  ...define("jbpm/jbpm-7-kie-server", { "KIE Server": "The server of jBPM 7 that runs processes and rules, and that other programs call over HTTP." }),
  ...define("aws/permissions-with-iam", { "IAM": "The part of AWS that decides who may do what.", "Role": "A set of permissions that a person or program can take on for a time.", "Least privilege": "Giving only the permissions that are really needed." }),
  ...define("aws/networks-and-security-groups", { "VPC": "Your own private network inside AWS.", "Subnet": "A part of a network, for example a public and a private part.", "Security group": "A firewall around one AWS resource that lists the allowed connections." }),
  ...define("aws/choosing-where-to-run", { "EC2": "Virtual servers in AWS that you manage yourself.", "Fargate": "AWS runs your containers without servers for you to manage.", "Serverless": "The cloud provider runs your code on demand, and you do not manage servers." }),
  ...define("aws/queues-topics-and-streams", { "SQS": "The simple message queue of AWS. Each message is handled by one receiver.", "SNS": "A service of AWS that sends one message to many receivers." }),
  ...define("aws/storing-files-in-s3", { "S3": "The file storage of AWS. Files are called objects and live in buckets.", "Presigned URL": "A link that allows one action on one file for a short time." }),
  ...define("aws/comparing-cloud-platforms", { "Region": "A place in the world where a cloud provider has data centres.", "Availability zone": "One or more separate data centres inside a region." }),
  ...define("spring-ai/your-first-model-call", { "LLM": "Large language model: a program that has learned from a great deal of text and writes likely answers.", "Prompt": "The text you give to a language model.", "Token (language model)": "A piece of text, often part of a word. Models count and charge by tokens." }),
  ...define("spring-ai/answers-from-your-documents", { "Embedding": "A list of numbers that describes the meaning of a text, so that similar texts can be found.", "RAG": "Retrieval-augmented generation: looking up matching documents first and giving them to the model with the question." }),
  ...define("dev-assist/what-coding-assistants-do", { "Hallucination": "A language model states something false as if it were true." }),
  ...define("linux/files-permissions-and-processes", { "Process": "A running program.", "Root": "The administrator of a Linux system, who may do everything." }),
  ...define("linux/when-a-server-is-slow", { "Load average": "Roughly how many processes were running or waiting to run on a Linux server." }),
  ...define("linux/how-a-request-crosses-the-network", {
    "DNS": "The system that turns names such as example.com into IP addresses.",
    "IP address": "The number under which a computer can be reached in a network.",
    "Port": "A number that says which program on a computer a connection is for.",
    "TCP": "The protocol that delivers data completely and in the right order.",
    "TLS": "The protocol that encrypts a connection and proves who the server is. HTTPS is HTTP over TLS.",
    "Load balancer": "It spreads requests over several copies of an application.",
    "CDN": "Content delivery network: many servers around the world that keep copies of files close to visitors.",
    "Reverse proxy": "A server in front of your applications that receives requests and passes them on.",
  }),
  ...define("bash/scripts-that-fail-safely", { "Exit code": "The number a program returns when it ends. 0 means success.", "Shell": "The program that reads and runs the commands you type in a terminal." }),
  ...define("bash/working-with-text", { "Pipe": "The sign `|`, which sends the output of one command to the next." }),
  ...define("docker/images-and-containers", { "Image": "A package with an application and everything it needs to run.", "Container": "A running copy of an image, separated from the rest of the machine.", "Volume": "Storage that outlives a container." }),
  ...define("docker/a-good-dockerfile", { "Dockerfile": "The recipe for building an image.", "Layer": "One step of an image. Docker reuses layers that have not changed." }),
  ...define("docker/a-system-with-compose", { "Compose": "A tool that starts several containers from one file." }),
  ...define("kubernetes/what-an-orchestrator-does", { "Kubernetes": "A system that runs containers on many machines and keeps the wanted number alive.", "Pod": "The smallest unit in Kubernetes: one or more containers that run together.", "Node": "One machine in a Kubernetes cluster.", "Cluster": "Several machines that work together as one system." }),
  ...define("kubernetes/deploying-a-service", { "Deployment": "The Kubernetes object that keeps copies of your application running and replaces them during an update.", "Service (Kubernetes)": "A stable name and address for a changing group of pods.", "Ingress": "Rules that bring web traffic from outside to the right service in a cluster." }),
  ...define("kubernetes/health-limits-and-scaling", { "Readiness probe": "The question whether an application can take requests right now.", "Liveness probe": "The question whether an application is stuck and must be restarted.", "Autoscaling": "Adding or removing copies as the load changes." }),
  ...define("git/what-git-stores", { "Commit": "A saved state of the whole project, with a message and a link to the one before.", "Branch": "A movable name that points to a commit, used to work on something separately.", "Repository": "A project together with its whole history." }),
  ...define("git/merge-rebase-and-conflicts", { "Merge": "Bringing the work of two branches together.", "Rebase": "Replaying your commits on top of another branch, which gives them new ids.", "Merge conflict": "Two branches changed the same lines, and a person must decide." }),
  ...define("git/working-with-a-team", { "Pull request": "A proposal to merge a branch, where others can read and discuss the change first." }),
  ...define("ci-cd/a-pipeline-from-git", { "CI": "Continuous integration: every change is built and tested automatically.", "CD": "Continuous delivery: every change that passes can be released at any time. Some teams release it automatically.", "Pipeline": "The automatic steps from a change in Git to a tested or released version." }),
  ...define("ci-cd/build-once-and-release", { "Artifact": "The finished result of a build, such as a jar or an image.", "Canary release": "A new version goes to a small share of users first.", "Blue-green deployment": "Two complete environments exist, and traffic switches from the old to the new one.", "Feature flag": "A switch that turns a function on or off without a new release." }),
  ...define("ci-cd/infrastructure-with-terraform", { "Infrastructure as code": "Servers, networks and permissions are described in files, and a tool creates them.", "Terraform state": "The file in which Terraform remembers what it has created." }),
  ...define("observability/logs-metrics-and-traces", { "Observability": "How well you can tell from the outside what is happening inside a system.", "Metric": "A number measured over time, such as requests per second.", "Trace": "The path of one request through all services, with the time spent in each.", "Percentile": "The 99th percentile of the response time is the value that 99 of 100 requests do not exceed." }),
  ...define("observability/service-level-objectives", { "SLI": "Service level indicator: the number that shows how well a service works, such as the share of successful requests.", "SLO": "Service level objective: the target for that number, such as 99.9 percent.", "SLA": "Service level agreement: a promise to customers, with consequences if it is broken.", "Error budget": "How much failure the target still allows. If it is used up, stability comes before new features." }),
  ...define("observability/preparing-for-failure", { "RTO": "Recovery time objective: how long a recovery may take.", "RPO": "Recovery point objective: how much of the newest data you may lose." }),
  ...define("incidents/during-an-incident", { "Incident": "A problem in production that hurts users and needs a fast reaction.", "Runbook": "Written steps for a known problem or task." }),
  ...define("incidents/finding-the-root-cause", { "RCA": "Root cause analysis: finding out why something could happen, not only what happened.", "Postmortem": "A written review after an incident, about causes and improvements, without blaming anybody." }),
  ...define("incidents/agile-that-ships", { "Sprint": "A fixed period, often two weeks, in which a team finishes a small set of work.", "Backlog": "The ordered list of work that is still to be done.", "WIP limit": "The largest number of tasks that may be in progress at once." }),
  ...define("opensearch/getting-data-in", { "Ingestion": "Bringing data into a system, often with cleaning on the way.", "OpenSearch": "A search engine for text and logs, developed from Elasticsearch.", "Shard": "One part of an index or database that can live on its own server.", "Mapping": "The list of fields in an OpenSearch index and their types." }),
  ...define("opensearch/querying-and-aggregations", { "Aggregation": "A summary over many documents, such as a count for each day." }),
  ...define("opensearch/index-state-management", { "Rollover": "Starting a new index when the current one is too big or too old." }),
  ...define("software-design/code-that-is-easy-to-change", { "Coupling": "How strongly parts depend on each other. Less is usually better.", "Cohesion": "How well the things inside one part belong together. More is better." }),
  ...define("software-design/patterns-worth-knowing", { "Design pattern": "A known solution for a design problem that comes up again and again." }),
  ...define("software-design/refactoring-safely", { "Refactoring": "Improving the structure of code without changing what it does.", "Technical debt": "Shortcuts in the code that make every later change slower." }),
  ...define("secure-coding/never-trust-input", { "SQL injection": "An attack in which input becomes part of a database command.", "XSS": "Cross-site scripting: an attacker brings their own script onto your page." }),
  ...define("secure-coding/access-and-identity", { "Authentication": "Finding out who somebody is.", "Authorization": "Deciding what somebody may do.", "OAuth 2.0": "A standard that lets an application act for you without knowing your password." }),
  ...define("secure-coding/secrets-and-dependencies", { "Secret": "A password, key or token that must not be in the code.", "CVE": "A public number for one known security hole." }),
  ...define("secure-coding/threats-errors-and-logs", { "Threat model": "A list of what could be attacked, how, and what you do about it." }),
  ...define("secure-coding/protecting-personal-data", { "Encryption at rest": "Data is encrypted where it is stored, not only while it is sent." }),
  ...define("system-design/a-method-for-design-questions", { "Latency": "The time from a request to its answer.", "Throughput": "How much work a system finishes in a given time." }),
  ...define("n8n/what-n8n-does", { "Workflow (n8n)": "A chain of steps that n8n runs by itself.", "Node (n8n)": "One step in an n8n workflow.", "Webhook": "An address that another program calls when something has happened." }),
  ...define("n8n/items-and-expressions", { "Expression (n8n)": "A gap in a field, written with double curly brackets, that is filled with a value during the run." }),
  ...define("n8n/testing-and-publishing", { "Pinned data": "Saved output of a node in n8n, used again in tests." }),
  ...define("n8n/keys-and-web-requests", { "Credential (n8n)": "An encrypted key or login that workflows use without showing it." }),
  ...define("n8n/waiting-for-slow-jobs", { "Polling": "Asking again and again whether something is ready." }),
  ...define("n8n/your-first-ai-agent", { "AI agent": "A model that chooses its next step and can use tools." }),
  ...define("system-design/more-servers-behind-a-load-balancer", { "Stateless": "A server that remembers nothing between two requests, so that any copy can answer.", "Health check": "A regular question whether a server can work. If it does not answer, it gets no more requests.", "Sticky session": "The load balancer always sends the same user to the same server." }),
  ...define("system-design/find-it-faster-indexes-and-caches", { "Cache-aside": "Look in the cache first, ask the database if nothing is there, and keep the answer in the cache.", "Cache stampede": "A popular copy runs out, and many requests ask the database at the same moment." }),
  ...define("system-design/copies-and-pieces-of-the-database", { "Replication lag": "How far a copy of a database is behind the original.", "Failover": "A copy takes over when the original fails.", "Hotspot": "One part of a system gets far more work than the others.", "Consistent hashing": "A way to spread keys over servers so that adding one moves only a small share of them." }),
  ...define("system-design/big-files-close-to-the-user", { "Object storage": "Cheap storage for files of any size, which are reached over the network by name." }),
  ...define("system-design/do-it-once-and-not-too-often", { "Upsert": "Insert a row, or update it if it exists already.", "Rate limit": "The largest number of requests a caller may send in a given time.", "Token bucket": "A rate limit that lets you save up a few requests for a short burst." }),
  ...define("system-design/when-one-part-fails", { "Cascading failure": "One failing part overloads the next, until much of the system is down.", "Backoff": "Waiting longer before each new try.", "Jitter": "A random part in a waiting time, so that clients do not all come back at once.", "Graceful degradation": "Offering less when a part fails, instead of nothing.", "Golden signals": "Latency, traffic, errors and saturation: four numbers that show most problems early." }),
  ...define("system-design/scaling-reads-and-writes", { "Horizontal scaling": "Adding more machines.", "Vertical scaling": "Using a bigger machine.", "Sharding": "Splitting data over several databases by a key.", "Read replica": "A copy of a database that only answers reading queries." }),
  ...define("dsa-basics/what-dsa-means", { "Data structure": "A way to keep things so that some actions are quick, such as a list, a map or a tree.", "Algorithm": "A recipe: clear steps that lead from the input to the answer." }),
  ...define("dsa-basics/number-puzzles", { "Greatest common divisor": "The largest number that divides two numbers without a remainder.", "Prime number": "A number above 1 that only 1 and itself divide." }),
  ...define("dsa-basics/recursion", { "Recursion": "A method that calls itself with a smaller version of the problem.", "Base case": "The smallest version of a problem, which is answered directly so that a recursion ends." }),
  ...define("dsa-basics/arrays", { "Array": "Values side by side in memory, each reached at once by its number.", "In place": "Changing the data where it is, without a second copy." }),
  ...define("dsa-basics/simple-sorting", { "Stable sort": "A sort that keeps equal things in the order they had before." }),
  ...define("dsa-basics/fast-sorting", { "Divide and conquer": "Cutting a problem into parts, solving each, and putting the results together." }),
  ...define("dsa-basics/hashing", { "Hash map": "A store that finds a value by its key, on average in one step." }),
  ...define("dsa-patterns/prefix-sums-and-best-stretch", { "Prefix sum": "A running total. Two of them give the sum of any stretch in one step." }),
  ...define("dsa-patterns/sliding-window", { "Sliding window": "A stretch of a list whose start and end only move forward." }),
  ...define("dsa-patterns/binary-search", { "Binary search": "Finding something in sorted data by throwing half away at each step." }),
  ...define("dsa-patterns/linked-lists", { "Linked list": "A chain of nodes in which each one knows the next." }),
  ...define("dsa-patterns/stacks-and-queues", { "LIFO": "Last in, first out, like a pile of plates. A stack works this way.", "FIFO": "First in, first out, like people waiting in line. A queue works this way." }),
  ...define("dsa-patterns/monotonic-stack", { "Monotonic stack": "A stack that is always kept in order, used to find the next larger or smaller value." }),
  ...define("dsa-patterns/greedy-and-intervals", { "Greedy algorithm": "Always taking what looks best now. It is only right for some problems." }),
  ...define("dsa-patterns/backtracking", { "Backtracking": "Trying a choice, going on, and taking it back if it leads nowhere." }),
  ...define("dsa-patterns/bits", { "XOR": "A bit operation that gives 1 when two bits differ. A number XOR itself is 0." }),
  ...define("dsa-trees-graphs/walking-through-a-tree", { "Binary tree": "A tree in which each node has at most two children.", "Traversal": "A way to visit every node of a tree or graph." }),
  ...define("dsa-trees-graphs/search-trees", { "Binary search tree": "A tree with smaller values on the left of each node and larger ones on the right." }),
  ...define("dsa-trees-graphs/heaps", { "Priority queue": "A queue that always gives you the smallest or most important thing first. It is usually a heap." }),
  ...define("dsa-trees-graphs/word-trees", { "Trie": "A tree of letters in which words with the same beginning share a path." }),
  ...define("dsa-trees-graphs/maps-of-friends", { "Breadth-first search": "Visiting a graph in rings: first everything one step away, then two steps.", "Depth-first search": "Following one path to its end before trying the next." }),
  ...define("dsa-trees-graphs/socks-before-shoes", { "Topological order": "An order of tasks in which everything comes after what it needs." }),
  ...define("dsa-trees-graphs/shortest-roads", { "Dijkstra's algorithm": "Finds shortest paths by always finishing the closest open place next." }),
  ...define("dsa-trees-graphs/joining-groups", { "Union-find": "A structure that joins groups and tells almost at once whether two things are in the same one.", "Minimum spanning tree": "The cheapest set of connections that joins everything." }),
  ...define("dsa-dynamic/remember-what-you-solved", { "Memoization": "Writing down the result of a call, so that the same question is never worked out twice.", "Tabulation": "Filling a table from the smallest problems up to the one you want." }),
  ...define("dsa-dynamic/packing-a-backpack", { "Knapsack problem": "Choosing things with a weight and a value for a bag that holds only so much." }),
  ...define("dsa-dynamic/comparing-two-words", { "Edit distance": "The fewest letters to add, delete or replace to turn one word into another." }),
  ...define("dsa-expert/range-questions", { "Segment tree": "A tree of ready answers for ranges, which stays quick when values change." }),
  ...define("dsa-expert/bridges-and-circles", { "Strongly connected component": "A group in a graph with one-way connections in which everybody can reach everybody." }),
  ...define("dsa-expert/designing-your-own-structures", { "LRU cache": "A cache that throws away what was not used for the longest time." }),
  ...define("algorithms/two-pointers-and-windows", { "Big O": "A way to say how the work grows with the input. O(n) means that twice the input takes twice the work." }),
  ...define("algorithms/dynamic-programming-step-by-step", { "Dynamic programming": "Solving a problem by solving smaller versions once and remembering the results." }),
  ...define("algorithms/trees-and-graphs", { "Graph": "Points and the connections between them, such as cities and roads." }),
  ...define("technical-writing/design-docs-and-decisions", { "ADR": "Architecture decision record: a short note about one decision, the reasons and the consequences." }),
  ...define("java/generics", { "Generics": "A way in Java to write a class or method for many types and still let the compiler check them.", "Type erasure": "The Java compiler checks generic types and then removes them, so they are mostly unknown while the program runs." }),
  ...define("java/inheritance-interfaces-and-enums", { "Polymorphism": "One call, many behaviours: the actual object decides which version of the method runs." }),
  ...define("java/lambdas-and-optional", { "Functional interface": "A Java interface with exactly one open method, so that a lambda can stand in for it." }),
  ...define("java/methods-others-can-trust", { "Immutable": "Cannot be changed after it was created." }),
  ...define("java/locks-atomics-and-futures", { "Critical section": "A piece of code that only one thread may be in at a time." }),
  ...define("sql/tables-types-and-keys", { "Normalisation": "Arranging tables so that each fact is stored in one place only." }),
  ...define("sql/inside-an-index", { "Covering index": "An index that holds all columns a query needs, so the table itself need not be read." }),
  ...define("spring-boot/aspects-around-your-methods", { "Aspect": "Code that runs around many methods, for example for logging, without being written into each of them.", "Proxy object": "A stand-in that receives a call first, does something extra and passes it on." }),
  ...define("microservices/coupling-and-boundaries", { "Bounded context": "An area of the business in which every word has one clear meaning." }),
  ...define("microservices/splitting-a-monolith", { "Strangler pattern": "Replacing an old system piece by piece, with a router in front that sends each request to the old or new part." }),
  ...define("microservices/testing-many-services", { "Contract test": "A test that checks whether a service still answers the way its callers expect." }),
  ...define("microservices/security-between-services", { "mTLS": "TLS in which both sides show a certificate, so each knows who the other is." }),
  ...define("microservices/scaling-and-staying-up", { "CAP theorem": "When the network between copies of data is cut, you must choose between correct answers and always answering." }),
  ...define("kafka/inside-the-brokers", { "KRaft": "The way Kafka brokers manage the cluster themselves, without ZooKeeper." }),
  ...define("kafka/transactions-and-exactly-once", { "Exactly-once": "Each record has its effect one time only, even after failures and repeats." }),
  ...define("kafka/stream-processing", { "Stream processing": "Handling events continuously as they arrive, not in nightly batches.", "Watermark": "A mark in a stream that says: no older events are expected any more." }),
  ...define("jbpm/decisions-with-dmn", { "DMN": "Decision Model and Notation: a standard for drawing decisions and writing them as tables." }),
  ...define("opensearch/clusters-shards-and-documents", { "Inverted index": "A list of words, each with the documents that contain it, like the index at the end of a book." }),
  ...define("opensearch/how-text-becomes-searchable", { "Analyzer": "The part of a search engine that cuts text into words and simplifies them.", "Stemming": "Cutting words down to their stem, so that \"running\" also finds \"run\"." }),
  ...define("opensearch/relevance-and-better-results", { "BM25": "The usual formula by which search engines score how well a document fits the words you typed." }),
  ...define("linux/disks-and-filesystems", { "Inode": "The entry in a Linux filesystem that holds a file's facts and the place of its data, but not its name." }),
  ...define("linux/boot-services-logs-and-timers", { "systemd": "The program that starts and watches services on most Linux systems." }),
  ...define("bash/regular-expressions", { "Regular expression": "A pattern that describes text, used to find or check it." }),
  ...define("docker/inside-the-container-engine", { "Namespace": "A Linux feature that gives a process its own view of the system, such as its own process list. Kubernetes uses the same word for a named area in a cluster." }),
  ...define("kubernetes/settings-jobs-and-daemons", { "ConfigMap": "A Kubernetes object that holds settings outside the image." }),
  ...define("kubernetes/storage-and-stateful-sets", { "StatefulSet": "A Kubernetes object for pods that need a fixed name and their own storage." }),
  ...define("kubernetes/securing-a-cluster", { "RBAC": "Role-based access control: rights belong to roles, and people or programs receive roles." }),
  ...define("observability/wide-events-and-unknown-problems", { "Cardinality": "How many different values a field can have. User ids have a high one." }),
  ...define("observability/keeping-telemetry-affordable", { "Telemetry": "The data a system sends about itself, such as logs, metrics and traces.", "Sampling": "Keeping only a part of the data and calculating the rest from it." }),
  ...define("observability/overload-and-cascading-failures", { "Load shedding": "Refusing some requests on purpose, so that the rest can still be served." }),
  ...define("secure-coding/types-that-refuse-bad-values", { "Domain primitive": "A small type for one idea, such as an amount, that can only hold valid values." }),
  ...define("secure-coding/logins-sessions-and-permissions", { "Session fixation": "An attack in which someone gives you a session token they already know and uses it after you sign in." }),
  ...define("secure-coding/attacks-on-the-server-side", { "SSRF": "Server-side request forgery: making a server call an address that the attacker chose." }),
  ...define("secure-coding/attacks-on-other-users", { "Clickjacking": "Hiding a page under another one, so that people click something they do not see." }),
  ...define("software-design/deep-modules-and-simple-interfaces", { "Deep module": "A part that does a lot behind a small interface." }),
  ...define("software-design/code-smells-and-remedies", { "Code smell": "A sign in the code that something may need tidying. It is a hint and not proof." }),
  ...define("technical-writing/planning-docs-for-real-readers", { "Friction log": "Notes about every moment in which you hesitate while you try something for the first time." }),
  ...define("networking/how-the-internet-fits-together", { "Packet": "A small piece of data that travels through a network on its own.", "Router": "A device that passes packets on towards their goal." }),
  ...define("networking/reliable-delivery-with-tcp", { "UDP": "A simple way to send packets, without a connection and without a promise that they arrive." }),
  ...define("networking/congestion-control", { "Congestion": "Too much traffic for a link, so that packets wait and get lost." }),
  ...define("networking/addresses-and-routing", { "NAT": "Network address translation: many devices share one public address." }),
  ...define("networking/the-local-network", { "MAC address": "The number of a network card, used on the local network." }),
  ...define("networking/secret-and-signed", { "Digital signature": "A value that proves who sent some data and that nobody changed it.", "Public key": "The half of a key pair that everyone may know. Only the private half can undo what it did." }),
  ...define("data-systems/how-databases-store-data", { "LSM tree": "A way to store data that writes to memory first and then to sorted files, which are merged later.", "Write-ahead log": "A file in which a database notes each change before making it, so that nothing is lost in a crash.", "Bloom filter": "A small structure that says \"surely not here\" or \"maybe here\"." }),
  ...define("data-systems/keeping-copies", { "Quorum": "The number of copies that must agree before something counts." }),
  ...define("data-systems/dividing-data", { "Hot spot": "One part of a system that gets far more work than the others." }),
  ...define("data-systems/transactions-in-depth", { "Write skew": "Two transactions each check a rule and then change different rows, and together they break the rule.", "Two-phase commit": "A way for several databases to decide together: first everyone promises, then everyone carries it out." }),
  ...define("data-systems/clocks-failures-and-agreement", { "Consensus": "Several computers agree on one value, even if some fail.", "Linearizability": "A system with copies behaves as if there were only one, always up to date." }),
  ...define("data-systems/batches-streams-and-derived-data", { "Change data capture": "Passing on every change in a database as a stream of events." }),
  ...define("ai-engineering/how-a-language-model-works", { "Token": "A piece of text, often a part of a word, that a language model reads or writes. In security, it means a proof of identity.", "Temperature": "A setting that decides how much a language model varies its answers.", "Transformer": "The design behind most language models, in which each token can look at the others." }),
  ...define("ai-engineering/testing-ai-systems", { "Perplexity": "A measure of how surprised a language model is by a text. Lower is better." }),
  ...define("ai-engineering/prompts-that-work-and-hold", { "Prompt injection": "Text that tries to make a language model follow a stranger's instructions." }),
  ...define("ai-engineering/finetuning-and-training-data", { "Finetuning": "Training a finished model a little further with your own examples.", "LoRA": "A cheap way of finetuning that trains only small additions to a model." }),
  ...define("ai-engineering/running-ai-in-production", { "Quantization": "Storing the numbers of a model less exactly, to save memory and time." }),
  ...define("design-cases/keys-values-and-unique-ids", { "Gossip protocol": "Servers pass news to a few random others until all know it.", "Merkle tree": "A tree of hashes that quickly shows where two copies differ." }),
  ...define("design-cases/a-second-data-centre", { "GeoDNS": "A name service that answers with the address of the region nearest to the person who asks." }),
  ...define("design-cases/a-key-value-store-in-detail", { "SSTable": "A file of keys and values in sorted order that is written once and never changed.", "Hinted handoff": "A neighbour keeps a write for a machine that is away and passes it on later." }),
  ...define("design-cases/a-notification-service-in-detail", { "Device token": "The address of one app on one device, used for push messages." }),
  ...define("design-cases/a-video-site-in-detail", { "Transcoding": "Changing a video from one format or quality into another.", "Codec": "The method that makes sound or pictures small and restores them for playing." }),
  ...define("design-cases/a-file-drive-in-detail", { "Delta sync": "Sending only the changed parts of a file." }),
  ...define("design-cases/a-news-feed-and-a-chat", { "WebSocket": "A connection between browser and server that stays open in both directions." }),
  ...define("dsa-theory/trees-that-stay-balanced", { "B-tree": "A flat tree with many keys in each node, made for disks and databases.", "Red-black tree": "A search tree that keeps itself roughly balanced with coloured nodes." }),
  ...define("dsa-theory/cost-over-time-and-sorting-limits", { "Amortised cost": "The cost of a step when rare expensive ones are spread over many cheap ones." }),
  ...define("dsa-theory/how-compression-works", { "Huffman coding": "Giving frequent letters short codes and rare letters long ones.", "Entropy": "How much surprise a message contains, and so how far it can be compressed." }),
  ...define("dsa-theory/flows-and-matching", { "Maximum flow": "The most that can travel through a network from one point to another." }),
  ...define("dsa-theory/problems-that-resist", { "NP-complete": "A problem whose answers are easy to check, and for which nobody knows a method that is always fast.", "Heuristic": "A rule of thumb that usually gives a good answer without a promise." }),
  ...define("networking/networks-access-and-switching", {
    "FDM": "Frequency-division multiplexing: each conversation gets its own band of frequencies.",
    "TDM": "Time-division multiplexing: each conversation gets its own slot in a repeating frame.",
    "ICANN": "The organisation that coordinates domain names and blocks of internet addresses.",
    "RFC": "Request for Comments: the numbered documents in which internet standards are written.",
    "ISP": "Internet service provider: the company that connects you to the internet.",
  }),
  ...define("networking/reliability-step-by-step", {
    "ARQ": "Automatic repeat request: reliable sending by confirming and sending again.",
    "Go-back-N": "A protocol that repeats everything from the first lost packet on.",
    "Selective repeat": "A protocol that repeats only the packets that were really lost.",
    "AIMD": "Additive increase, multiplicative decrease: grow slowly, halve after a loss. TCP shares capacity this way.",
    "ECN": "Explicit congestion notification: routers mark packets when a queue grows, before they have to drop any.",
    "SYN cookie": "A trick by which a server stores nothing until a new connection proves to be real.",
  }),
  ...define("networking/files-swarms-and-sockets", {
    "DHT": "Distributed hash table: many computers together hold a table that says who has what.",
    "Telnet": "An old way to use a remote computer. It sends everything readable, so SSH replaced it.",
    "MIME": "The rules for packing pictures and files into email and for naming kinds of content.",
  }),
  ...define("networking/inside-routers-and-routing-algorithms", {
    "CIDR": "Writing an address block with the length of its fixed part, such as 10.0.0.0/8.",
    "Autonomous system": "A network under one management, with its own number in the worldwide routing.",
    "SDN": "Software-defined networking: a central program decides the rules for many switches.",
  }),
  ...define("networking/links-errors-and-shared-channels", {
    "CDMA": "Code-division multiple access: all send at once, and a code separates them.",
    "CRC": "Cyclic redundancy check: a remainder sent along to notice damaged bits.",
    "ALOHA": "The simplest way of sharing a channel by chance.",
  }),
  ...define("networking/wireless-mobile-and-media-in-detail", {
    "Leaky bucket": "A limit on the rate and burst of packets, thought of as a bucket with tokens.",
    "Diffserv": "Differentiated services: packets are marked at the edge and treated by class.",
    "RSVP": "A protocol that reserves capacity along the way of a stream.",
    "HLS": "HTTP Live Streaming: video cut into short pieces and fetched by HTTP.",
    "SSID": "The name of a Wi-Fi network.",
  }),
  ...define("networking/network-security-and-tools-in-detail", {
    "Nonce": "A number used only once, so that an old message cannot be sent again.",
    "DMZ": "A network zone between two firewalls for servers that the public may reach.",
    "IDS": "Intrusion detection system: watches traffic for known attacks or unusual behaviour.",
  }),
  ...define("data-systems/isolation-consistency-and-consensus", {
    "MVCC": "Multi-version concurrency control: the database keeps old versions, so readers and writers do not block each other.",
    "Byzantine fault": "A part does not just fail but gives wrong or misleading answers.",
    "NTP": "Network Time Protocol: keeps computer clocks close to the right time.",
    "XA": "A standard for one transaction across several systems, with two phases.",
  }),
  ...define("data-systems/replication-and-partitions-in-detail", {
    "LWW": "Last write wins: of two conflicting writes, the one with the later time stays, and the other is lost.",
    "Version vector": "One counter for each copy, which shows whether one version came after another or both arose independently.",
    "Anti-entropy": "A background process that compares copies and repairs differences.",
  }),
  ...define("data-systems/warehouses-columns-and-encodings", {
    "Star schema": "A table of facts in the middle with tables of descriptions around it.",
    "ETL": "Extract, transform, load: the way of data into a warehouse.",
    "Clustered index": "An index that contains the rows themselves.",
  }),
  ...define("data-systems/batch-and-stream-details", {
    "Backpressure": "A receiver that is full slows the sender down.",
    "Session window": "A time window that ends when nothing has happened for a while.",
  }),
  ...define("linux/devices-disks-and-boot-in-detail", {
    "UEFI": "The firmware of modern computers, which starts the boot loader.",
    "LVM": "Logical Volume Manager: joins disks into a pool and cuts flexible volumes from it.",
    "RAID": "Several disks used as one, for speed or to survive a failure.",
  }),
  ...define("linux/limits-logins-and-processes-in-detail", {
    "PAM": "Pluggable Authentication Modules: decides how Linux checks a login.",
    "cgroup": "A control group: a set of processes whose memory and processor time are counted and limited together.",
    "OOM killer": "The part of the Linux kernel that ends a process when memory runs out.",
  }),
  ...define("linux/software-from-source-desktops-and-virtual-machines", {
    "Autotools": "A set of tools behind the classic `configure` and `make` way of building programs.",
    "Hypervisor": "The program that runs virtual machines on a real one.",
  }),
  ...define("bash/scripts-in-full-detail", {
    "Shebang": "The first line of a script, such as `#!/bin/bash`, which names the program that runs it.",
    "Here document": "Text for a command written directly inside the script.",
  }),
  ...define("docker/builds-debugging-and-trust", {
    "BuildKit": "The engine behind `docker build`, with parallel steps, caches and secrets.",
    "WebAssembly": "Small programs in a safe box that start very quickly, in browsers and on servers. Short form: Wasm.",
    "Provenance": "Information about where and how a package was built.",
  }),
  ...define("kubernetes/building-and-extending-clusters", {
    "CNI": "Container Network Interface: how network plug-ins connect Pods.",
    "CSI": "Container Storage Interface: how storage systems connect to a cluster.",
    "CoreDNS": "The name service inside most Kubernetes clusters.",
    "Reconciliation loop": "Compare wish and reality, take one step, and begin again.",
  }),
  ...define("ci-cd/release-practice-in-detail", {
    "Walking skeleton": "The smallest version that is built, tested and deployed by itself.",
    "BDD": "Behaviour-driven development: examples in everyday words become tests, often with Cucumber.",
    "Gherkin": "The form \"given, when, then\" for examples.",
    "Artifact repository": "A store for finished packages, such as Artifactory or Nexus.",
    "CAB": "Change advisory board: a group that approves changes.",
    "Semantic versioning": "Version numbers of the form major.minor.patch, where a new major number means a breaking change.",
  }),
  ...define("incidents/four-kinds-of-work-and-three-ways", {
    "WIP": "Work in progress: everything begun and not finished.",
    "Theory of constraints": "The idea that one bottleneck limits a whole system, so improvement begins there.",
    "Kaizen": "Improvement in many small steps, done by everyone.",
    "Value stream": "All steps from an idea to its use by a customer.",
    "SOX": "The Sarbanes-Oxley Act, a US law that asks companies to control and document changes that affect finance.",
  }),
  ...define("incidents/anatomy-of-a-bad-release", { "Point of no return": "The moment in a release after which going back is no longer easy.", "Go or no-go": "A short check before a release that ends with a clear yes or no." }),
  ...define("incidents/what-auditors-look-for-in-it", { "Separation of duties": "No single person can write, approve and release a change alone.", "PCI DSS": "The security rules that everybody who handles payment cards must follow.", "Audit finding": "A place where a control is missing or does not work, written down by an auditor." }),
  ...define("incidents/stability-traps-and-remedies", {
    "Dogpile": "Many requests or programs that do the same expensive thing at the same moment.",
    "Steady state": "A system that can run for a long time without a person tidying up.",
  }),
  ...define("secure-coding/attacks-on-web-logic", {
    "HSTS": "A header that tells the browser to use only HTTPS for this site.",
    "CSP": "Content Security Policy: a header that says which scripts and sources a page may use.",
    "CAPTCHA": "A small task that should tell people from programs.",
  }),
  ...define("secure-coding/domains-that-protect-themselves", {
    "XXE": "XML external entity: an attack in which an XML text makes the server read files or addresses.",
    "Invariant": "A rule that is true at every moment of an object's life.",
  }),
  ...define("secure-coding/secrets-taint-and-failures", {
    "Taint analysis": "Following unchecked input through a program to see whether it reaches a dangerous place.",
  }),
  ...define("secure-coding/cryptography-and-other-access-models", {
    "Side channel": "A secret that leaks through time, power or sound and not through the data itself.",
    "Capability": "A key that gives its holder a right, like a ticket.",
  }),
  ...define("microservices/outer-apis-and-production-readiness", {
    "HATEOAS": "Answers of an API contain links to the next possible steps.",
    "Anti-corruption layer": "A translator that keeps the ideas of an old system out of a new one.",
    "Component test": "A test of one whole service while its neighbours are simulated.",
  }),
  ...define("microservices/sagas-in-detail", {
    "Compensating transaction": "A step that undoes the effect of an earlier one.",
    "Choreography": "Services react to each other's events, without a central conductor.",
    "Orchestration": "One part tells the others what to do and in which order.",
  }),
  ...define("software-design/all-classic-patterns-in-short", {
    "UML": "Unified Modeling Language: a common set of diagrams for software.",
    "Facade": "One simple door to a complicated system.",
    "Law of Demeter": "Talk only to your direct neighbours, not to their neighbours.",
    "CRC card": "A paper card for a class with its responsibilities and collaborators.",
    "Flyweight": "Many objects share their equal parts to save memory.",
  }),
  ...define("software-design/fighting-complexity", {
    "Information leakage": "Two modules know the same design decision, so a change touches both.",
  }),
  ...define("opensearch/more-query-tools-and-inner-life", {
    "Lucene": "The Java library inside OpenSearch that stores and searches the index.",
    "Percolate": "Search turned round: which stored questions fit this document?",
    "Translog": "The list on disk that saves changes until they are safely written into segments.",
    "Segment": "An unchangeable piece of an index. Many small ones are merged into larger ones.",
  }),
  ...define("opensearch/words-in-every-language", {
    "Shingle": "A pair or group of neighbouring words stored as one term.",
    "Hunspell": "A format for dictionaries that know the forms of words.",
    "ICU": "A library that knows the rules of all writing systems.",
  }),
  ...define("observability/storage-ai-agents-and-culture", {
    "eBPF": "Small, checked programs that run inside the Linux kernel, for example to watch traffic.",
    "Semantic conventions": "Agreed names for fields, so that tools and people understand them everywhere.",
    "Evals": "Tests for AI features: a set of cases with a way to score the answers.",
    "Granule": "The smallest block of rows that a column store reads.",
  }),
  ...define("kafka/admin-tests-and-measurements", {
    "JMX": "Java Management Extensions: the way Java programs show their figures to monitoring tools.",
    "JAAS": "Java's way of describing how to log in.",
    "SASL": "A frame for logins, used by Kafka with several mechanisms.",
  }),
  ...define("spring-boot/containers-scopes-and-extension-points", {
    "SpEL": "Spring Expression Language: small calculations inside annotations.",
    "JNDI": "The old directory in application servers where programs look up resources.",
  }),
  ...define("spring-boot/data-access-and-integration-in-detail", {
    "JTA": "Java's interface for transactions across several resources.",
  }),
  ...define("dsa-theory/probability-networks-and-rare-structures", {
    "Birthday paradox": "Collisions come much sooner than expected: 23 people are enough for a likely shared birthday.",
    "Suffix array": "All endings of a text in sorted order, for quick searching.",
    "Skip list": "A linked list with extra express lanes.",
    "Reservoir sampling": "Choosing at random from a stream whose length is unknown.",
    "Sorting network": "A fixed set of comparisons that sorts any input.",
  }),
  ...define("dsa-theory/analysis-and-advanced-trees", {
    "Amortized": "Averaged over many operations, so that rare expensive ones are paid by many cheap ones.",
    "Recurrence": "A formula that describes a cost by the cost of smaller cases.",
  }),
  ...define("java-detail/idioms-of-experienced-programmers", {
    "Covariant return type": "An overriding method may return a more exact type than its parent.",
    "Defensive copy": "A copy made so that nobody outside can change your inner data.",
    "Code point": "The number of one character in Unicode.",
  }),
  ...define("sql/reading-plans-in-several-databases", {
    "Clustering factor": "How well the order of a table fits the order of an index.",
    "Access predicate": "A condition that says where an index search begins and ends.",
    "Rowid": "The place of a row in the table, which an index entry points to.",
  }),
  ...define("sql/transactions-views-and-metadata", {
    "Savepoint": "A mark inside a transaction to which you can go back.",
  }),
  ...define("ai-engineering/models-tokens-and-memory-in-numbers", {
    "Logit": "The raw value of a model for one possible next token, before it becomes a probability.",
    "RLHF": "Training a model with people's choices between answers.",
  }),
  ...define("ai-engineering/agents-search-and-service-in-depth", {
    "HNSW": "A network of neighbours in several layers, for quick search among vectors.",
    "Speculative decoding": "A small model guesses ahead, and the large one checks several words at once.",
    "Goodput": "The number of answers per second that keep the promised times.",
  }),
  ...define("jbpm/bpmn-symbols-in-full", {
    "CMMN": "Case Management Model and Notation: diagrams for work without a fixed order.",
  }),
  ...define("jbpm/older-engine-api-in-depth", {
    "Correlation key": "A key from the business, such as an order number, that finds the right process.",
  }),
  ...define("start/what-a-program-is", {
    "Processor": "The part of a computer that carries out the steps of a program, billions each second.",
    "Operating system": "The program that manages the machine for all others, such as Windows, macOS or Linux.",
  }),
  ...define("start/files-folders-and-the-terminal", {
    "Terminal": "A window in which you type commands in place of clicking.",
    "Path": "The address of a file or folder on a computer.",
  }),
  ...define("start/install-your-tools", {
    "Package manager": "A tool that installs and updates other programs for you.",
    "Editor": "A program for writing plain text and code.",
  }),
  ...define("start/reading-error-messages", {
    "Debugger": "A tool that stops a program at a line and shows all values.",
  }),
  ...define("start/numbers-and-text-inside", {
    "Byte": "Eight bits. One byte can hold 256 different values.",
    "Hexadecimal": "Counting with 16 digits, 0 to 9 and a to f. Two of them describe one byte.",
  }),
  ...define("start/how-the-web-works", {
    "URL": "A complete web address with protocol, server name and path.",
  }),
  ...define("maths/powers-logarithms-and-sums", {
    "Logarithm": "How often you must multiply a base by itself to reach a number.",
    "Factorial": "All whole numbers from 1 to n multiplied, written n!.",
  }),
  ...define("maths/sets-logic-and-proof", {
    "Set": "A collection of different things without an order.",
    "Induction": "A proof that shows the first case, and that each case leads to the next.",
  }),
  ...define("maths/chance-and-averages", {
    "Expected value": "The average result over very many tries.",
    "Variance": "The average squared distance from the average. It measures spread.",
  }),
  ...define("maths/clock-arithmetic-and-primes", {
    "Modulo": "Calculating with remainders, like the hours on a clock.",
  }),
  ...define("maths/matrices-and-equations", {
    "Matrix": "A table of numbers with its own rules for multiplying.",
  }),
  ...define("maths/points-lines-and-shapes", {
    "Convex hull": "The outline that a rubber band would take around a set of points.",
    "Cross product": "A number from two arrows that tells whether the second turns left or right.",
  }),
  ...define("maths/best-plans-and-fast-waves", {
    "Linear programming": "Finding the best plan when goal and limits are simple sums.",
  }),
  ...define("c-cpp/a-first-c-program", {
    "Undefined behaviour": "Code for which the language promises nothing. Anything may happen.",
  }),
  ...define("c-cpp/pointers-arrays-and-text", {
    "Pointer": "A variable that holds the address of another value.",
  }),
  ...define("c-cpp/building-larger-programs", {
    "Linker": "The program that joins compiled parts into one program.",
    "Header file": "A file that tells other source files which functions exist.",
  }),
  ...define("c-cpp/from-c-to-cpp", {
    "RAII": "In C++: an object gets a resource when it is made and gives it back when it goes away.",
    "Smart pointer": "An object that holds a pointer and frees the memory by itself.",
  }),
  ...define("c-cpp/memory-bugs-and-attacks", {
    "Buffer overflow": "Writing more into a place than fits, so that the neighbours are overwritten.",
  }),
  ...define("java-desktop/windows-and-drawing", {
    "Swing": "The library for windows and buttons that comes with Java.",
    "Event dispatch thread": "The one thread that draws a Swing window and handles its events.",
  }),
  ...define("java-desktop/layouts", {
    "Layout manager": "An object that calculates the places and sizes of the parts of a window.",
  }),
  ...define("linux/devices-from-plug-to-name", {
    "udev": "The Linux service that gives names to devices when they are plugged in.",
  }),
  ...define("linux/desktop-and-printing", {
    "CUPS": "The printing system of Linux and macOS.",
    "Wayland": "The newer way in which Linux programs show their windows.",
  }),
  ...define("bash/arrays-traps-and-jobs", {
    "Trap": "A command that Bash runs when a signal arrives or the script ends.",
  }),
  ...define("bash/finding-packing-and-checking-files", {
    "Checksum": "A short number calculated from a file. If the file changes, it changes too.",
  }),
  ...define("dsa-theory/graphs-the-whole-toolbox", {
    "Strongly connected": "A group in a directed graph in which every point can reach every other.",
  }),
  ...define("dsa-theory/text-patterns-and-grammars", {
    "Automaton": "A simple machine with states that reads a text letter by letter.",
  }),
  ...define("dsa-theory/heaps-that-can-merge", {
    "Fibonacci heap": "A heap that joins and lowers keys very quickly by tidying up later.",
  }),
  ...define("networking/older-networks-and-what-they-taught", {
    "Virtual circuit": "A path fixed for a connection before the first packet is sent.",
  }),
  ...define("java-detail/bits-numbers-and-the-database", {
    "JDBC": "The standard way in which Java programs talk to databases with SQL.",
  }),
  ...define("git/filters-protocols-and-other-systems", {
    "Refspec": "A rule that says which remote names belong to which local names.",
  }),
  ...define("spring-boot/scopes-events-and-older-spring", {
    "CGLIB": "A library that makes a subclass at run time, used by Spring for proxies.",
  }),
  ...define("microservices/contracts-teams-and-ownership", {
    "ETag": "A label for one version of an answer, so that unchanged data need not be sent again.",
    "Monorepo": "One repository that holds the code of many projects.",
  }),
  ...define("docker/images-names-layers-digests", {
    "Image digest": "A fingerprint of an image's content. Other content always gives another digest, while a tag can be moved.",
    "Container registry": "A store on the network from which images are fetched, such as Docker Hub.",
    "Manifest list": "The list behind one image tag that names the right image for each kind of processor.",
  }),
  ...define("docker/package-an-app-step-by-step", {
    "Build context": "The folder whose files a Docker build may use.",
  }),
  ...define("docker/the-life-of-a-container", {
    "Entry point": "The program that a container starts. Written as `ENTRYPOINT` in the Dockerfile.",
  }),
  ...define("docker/a-cluster-of-three-with-swarm", {
    "Desired state": "The description of what should run. The cluster compares it with reality and closes the gap.",
  }),
  ...define("docker/one-network-over-many-machines", {
    "Overlay network": "A network on top of another one. Packets travel inside packets, so containers on different hosts seem to stand side by side.",
    "MTU": "The largest packet that a network passes on in one piece, often 1500 bytes.",
  }),
  ...define("docker/new-uses-and-small-images", {
    "Distroless": "A container image with only the program and its libraries, without a shell.",
  }),
  ...define("kubernetes/pod-patterns-and-a-cluster-by-hand", {
    "PodDisruptionBudget": "A rule for how many Pods must stay during planned maintenance.",
  }),
  ...define("opensearch/the-mathematics-of-search", {
    "HyperLogLog": "A method to count different values nearly exactly with a few kilobytes.",
    "Cosine similarity": "A number for how much two arrows point in the same direction.",
  }),
  ...define("data-systems/time-order-and-the-shape-of-systems", {
    "Lamport clock": "A counter sent along with messages, so that events get one common order.",
  }),
  ...define("ai-engineering/inside-training-and-serving", {
    "Backpropagation": "Calculating, from the end to the beginning, how each weight should change.",
    "Softmax": "A formula that turns raw values into chances that add up to 1.",
  }),
  ...define("observability/from-first-look-to-flame-graph", {
    "Flame graph": "A picture of a profile. Width shows how much time a function takes.",
    "Baggage": "Small values that travel with a trace through all services.",
  }),
  ...define("observability/balancing-and-shedding-in-detail", {
    "Lame duck": "A server that finishes its work but asks for no new requests.",
  }),
  ...define("ci-cd/builds-baselines-and-older-tools", {
    "Baseline": "A named set of versions that belong together and can be rebuilt.",
  }),
  ...define("secure-coding/special-injections-and-weak-ciphers", {
    "Padding oracle": "A server that tells whether the filling of encrypted data was correct, and so gives the text away.",
    "Path traversal": "Leaving the allowed folder with names such as `../../`.",
  }),
  ...define("jbpm/finding-and-improving-processes", {
    "First pass yield": "The share of cases that go through without being sent back.",
  }),
  ...define("jbpm-in-depth/build-a-runtime-manager-step-by-step", {
    "Runtime manager": "The part of jBPM that creates sessions and task services, connects them and cleans up.",
  }),
  ...define("jbpm-in-depth/deployment-descriptors-in-detail", {
    "Deployment descriptor": "A file inside a package that tells the server how to run it.",
  }),
  ...define("jbpm/build-your-own-service-node", {
    "Work item": "One piece of work that a process hands to code outside of the engine.",
    "Work item handler": "The class that does a work item and reports back to the engine.",
  }),
  ...define("jbpm-in-depth/run-and-secure-the-old-workbench", {
    "ZooKeeper": "A small service in which several servers agree on who is there and who leads.",
  }),
  ...define("process-modelling/follow-the-token", {
    "Correlation": "Finding the right running case for a message, for example by an order number.",
  }),
  ...define("process-modelling/joins-that-wait-and-joins-that-do-not", {
    "Inclusive gateway": "A gateway that follows every line whose condition is true, at least one.",
    "Default flow": "The line that is taken if no other condition is true.",
  }),
  ...define("process-modelling/loops-lists-and-undoing", {
    "Compensation": "Undoing work that has already been finished, such as cancelling a booking.",
  }),
  ...define("process-modelling/pools-and-the-messages-between-them", {
    "Collaboration diagram": "A drawing of several participants, each with its own process, joined by messages.",
  }),
  ...define("process-modelling/what-can-go-wrong-at-each-step", {
    "Happy path": "The way through a process when nothing goes wrong.",
  }),
  ...define("process-modelling/decision-tables-cell-by-cell", {
    "Hit policy": "The rule that says which lines of a decision table count if several fit.",
    "FEEL": "The small language for conditions and results in DMN.",
  }),
  ...define("process-modelling/decisions-in-several-steps", {
    "Decision requirements diagram": "A picture of which decision needs which facts and which other decisions.",
  }),
  ...define("sql-performance/how-a-search-tree-is-built", {
    "Leaf node": "A block at the bottom of an index that holds the sorted values and the places of the rows.",
  }),
  ...define("sql-performance/the-day-the-phone-list-got-slow", {
    "Query optimizer": "The part of a database that turns SQL into a plan and picks the cheapest way.",
    "Histogram of a column": "Statistics that tell how often which values occur.",
    "Full table scan": "Reading all rows of a table to find the ones that fit.",
  }),
  ...define("sql-performance/where-a-scan-begins-and-ends", {
    "Filter predicate": "A condition that is checked on each entry and does not shorten the search.",
    "Bitmap index": "An index for data warehouses that is easy to combine and slow to change.",
  }),
  ...define("sql-performance/conditions-in-disguise", {
    "Deterministic function": "A function that always gives the same result for the same input.",
    "Collation": "The rules by which a database compares and sorts text.",
  }),
  ...define("sql-performance/null-and-very-small-indexes", {
    "Partial index": "An index that contains only the rows that meet a condition.",
  }),
  ...define("sql-performance/parameters-and-kept-plans", {
    "Bind parameter": "A mark in an SQL text whose value is sent separately.",
    "Parameter sniffing": "Making a plan for the first value and keeping it for all others.",
  }),
  ...define("sql-performance/rows-that-lie-together", {
    "Index-only scan": "Answering a query from an index without reading the table.",
    "Column store": "A database that stores each column on its own, which suits reports.",
  }),
  ...define("sql-performance/the-first-ten-and-the-next-ten", {
    "Keyset pagination": "Fetching the next page by the last value seen, not by counting rows.",
  }),
  ...define("coding-workshop/how-hiring-works", {
    "Recruiter": "The person who guides you through the hiring process and answers questions about it.",
  }),
  ...define("coding-workshop/workshop-trees-and-ways", {
    "Common ancestor": "A node that lies above two other nodes in a tree. The first one is where their branches meet.",
  }),
  ...define("coding-workshop/workshop-order-and-search", {
    "External sorting": "Sorting data that does not fit into memory: sort pieces, store them, then merge them.",
  }),
  ...define("coding-workshop/workshop-c-and-cpp", {
    "Name hiding": "In C++, a method in a child class hides all methods of the same name in its parent.",
    "Little-endian": "Storing the smallest byte of a number at the lowest address.",
    "Slicing": "Losing the child's part of an object when it is copied into a variable of the parent type.",
  }),
  ...define("coding-workshop/workshop-machine-and-network", {
    "Page fault": "A program needs a memory page that is not loaded, so the system must bring it.",
    "Thrashing": "A computer that spends nearly all its time fetching memory pages.",
    "Branch prediction": "A processor guesses how an `if` will end, to keep working without a pause.",
    "Direct memory access": "A device writes into memory by itself, without the processor copying each byte.",
  }),
  ...define("coding-workshop/workshop-threads", {
    "Context switch": "The system stops one thread, saves its state, and lets another one run.",
    "Semaphore": "A counter of permits. A thread takes one or waits until another gives one back.",
  }),
  ...define("spring-from-zero/spring-why-a-framework", {
    "Framework": "Finished code parts with a fixed way to use them, which call your code at the right moment.",
    "Inversion of control": "The framework, not your program, decides when code runs and who creates the objects.",
  }),
  ...define("spring-from-zero/first-spring-project-by-hand", {
    "Application context": "The place in which Spring keeps the objects that it created and connects.",
    "Annotation": "A mark in Java code that begins with `@` and that other code can read.",
    "Maven": "A tool that fetches the needed libraries, compiles a Java project and packs it.",
  }),
  ...define("spring-from-zero/letting-spring-find-your-classes", {
    "Component scan": "Spring's search through packages for classes that are marked as beans.",
  }),
  ...define("spring-from-zero/wiring-beans-together", {
    "Circular dependency": "Two objects that each need the other one before they can be created.",
  }),
  ...define("spring-from-zero/several-beans-of-one-type", {
    "Qualifier": "A name at a parameter that says which of several matching beans is wanted.",
  }),
  ...define("spring-from-zero/one-object-or-many", {
    "Singleton scope": "Spring creates one object for each bean name and gives the same one to everybody.",
    "Prototype scope": "Spring creates a new object each time the bean is requested.",
  }),
  ...define("spring-from-zero/your-first-aspect", {
    "Advice": "The extra code of an aspect, together with the moment at which it runs.",
    "Pointcut": "An expression that says for which methods an aspect runs.",
  }),
  ...define("spring-from-zero/aspects-with-marks-and-order", {
    "Self-invocation": "A call from an object to its own method, which passes by the proxy and its aspects.",
  }),
  ...define("spring-from-zero/from-spring-to-spring-boot", {
    "Starter": "One dependency of Spring Boot that brings all libraries for a feature.",
  }),
  ...define("spring-from-zero/pages-from-the-server", {
    "Server-side rendering": "The server builds the finished page, and the browser only shows it.",
    "Path variable": "A value that is a part of the address itself, such as the 7 in `/orders/7`.",
    "Request parameter": "A pair of name and value after the question mark of an address or in a form.",
    "Redirect": "An answer that tells the browser to load another address.",
  }),
  ...define("spring-from-zero/remembering-a-visitor", {
    "Cookie": "A short text from the server that the browser keeps and sends back with each request.",
  }),
  ...define("spring-from-zero/a-rest-api-by-hand", {
    "Status code": "A three-digit number that tells the caller how the request ended.",
  }),
  ...define("spring-from-zero/calling-another-service-step-by-step", {
    "Reactive": "A style in which threads do not wait for slow answers but do other work meanwhile.",
  }),
  ...define("spring-from-zero/sql-from-spring", {
    "Data source": "The object that hands out connections to a database.",
    "Database driver": "A library that speaks the language of one database product.",
    "RowMapper": "A small function that turns one row of a result into one Java object.",
  }),
  ...define("spring-from-zero/all-or-nothing-with-transactions", {
    "Lost update": "Two transactions read the same value, and the later write overwrites the earlier one.",
  }),
  ...define("spring-from-zero/repositories-without-code", {
    "CRUD": "Create, read, update and delete, the four basic actions on stored data.",
  }),
  ...define("spring-from-zero/tests-with-the-context", {
    "Test slice": "A test that starts only one layer of a Spring program, such as the web part.",
  }),
  ...define("production-ready/how-a-crack-travels", {
    "Impulse": "A sudden, short blow to a system, such as ten times the usual visitors within one minute.",
    "Strain": "The visible effect of long stress inside a system, for example more waiting threads or fuller memory.",
    "Crack stopper": "A place in a design at which a spreading failure ends, such as a time limit or a separate pool.",
    "Longevity test": "A test that runs a system for days with steady load, to find faults that need time to appear.",
  }),
  ...define("production-ready/one-falls-then-all", {
    "Chain reaction": "The death of one of several equal servers gives the others more work, so that they die sooner from the same weakness.",
  }),
  ...define("production-ready/silence-on-the-line", {
    "Listen queue": "The line in which new network connections wait until a program accepts them.",
    "Keepalive": "A small regular message that shows that a quiet connection is still in use.",
  }),
  ...define("production-ready/answers-you-should-not-trust", {
    "Test harness": "Surroundings built for a test, here a server that misbehaves on purpose in ways that a real neighbour rarely does.",
  }),
  ...define("production-ready/blocked-threads-and-an-innocent-cache", {
    "Thread dump": "A list of all threads of a running program with the line at which each one stands.",
    "Synthetic customer": "A program that makes a real journey through a system at regular times and reports when it fails.",
  }),
  ...define("production-ready/small-rooms-and-a-polite-no", {
    "Fail fast": "To check at the beginning whether a task can be finished, and to refuse at once if it cannot.",
  }),
  ...define("production-ready/a-system-that-cleans-itself", {
    "Unbounded result": "The answer to a query or call without an upper limit for its size.",
  }),
  ...define("production-ready/let-it-crash-and-come-back", {
    "Supervisor": "A part of a program or platform that restarts workers when they die and gives up after too many deaths.",
    "Readiness check": "A question to an instance whether it can take new requests now.",
    "Liveness check": "A question to an instance whether it still works at all or has to be restarted.",
  }),
  ...define("production-ready/when-automation-does-the-damage", {
    "Governor": "A brake that slows automatic actions in their dangerous direction, so that people have time to notice.",
    "Control plane": "All programs that steer other programs, such as deployment, scaling and settings, but do not handle user data.",
  }),
  ...define("production-ready/a-release-nobody-notices", {
    "Shim": "A temporary bridge that lets an old and a new form work together, such as a trigger during a change of tables.",
    "Expand and contract": "To change a structure by first adding the new form and removing the old one only when nobody uses it.",
  }),
  ...define("production-ready/experiments-on-the-living-system", {
    "Blast radius": "The part of users or systems that a fault, a change or an experiment can reach at most.",
  }),
  ...define("terraform/why-describe-servers-in-code", {
    "Provisioning": "Creating the servers, networks, databases and rights that an application needs.",
    "Snowflake server": "A server that was changed by hand so often that nobody can build it again.",
    "Drift": "The slow movement of real systems away from what is written in the code.",
    "Declarative": "Describing the wanted result and letting the tool find the steps.",
    "Immutable infrastructure": "Replacing machines by new ones instead of changing them while they run.",
  }),
  ...define("terraform/first-run-on-your-laptop", {
    "Provider": "The part of Terraform that knows one cloud or service and talks to its API.",
    "Execution plan": "The list of things that Terraform would create, change or delete.",
    "Lock file": "The file that records the exact provider versions and their checksums.",
  }),
  ...define("terraform/reading-and-writing-the-language", {
    "HCL": "The language of blocks and arguments in which Terraform files are written.",
  }),
  ...define("terraform/a-server-in-the-cloud", {
    "AMI": "The image from which a server at AWS starts.",
    "User data": "A script that a cloud server runs once at its very first start.",
  }),
  ...define("terraform/a-group-behind-one-door", {
    "Auto Scaling group": "A group at AWS that keeps a wanted number of equal servers alive.",
    "Launch template": "The description from which an Auto Scaling group starts new servers.",
    "Target group": "The list of servers behind a load balancer, together with their health check.",
  }),
  ...define("terraform/what-the-state-knows", {
    "Backend": "The place where Terraform keeps its state, for example a storage bucket.",
    "State lock": "A mark that lets only one run at a time write the state.",
  }),
  ...define("terraform/keeping-environments-apart", {
    "Workspace": "One of several states for the same folder of Terraform code.",
  }),
  ...define("terraform/modules-one-recipe-many-uses", {
    "Root module": "The folder in which you start Terraform and which calls the other modules.",
  }),
  ...define("terraform/changes-without-an-outage", {
    "Tainted": "Marked as damaged, so that the next run replaces the resource.",
    "Instance refresh": "The step by step exchange of all servers in an Auto Scaling group.",
  }),
  ...define("terraform/secrets-out-of-code-and-state", {
    "Ephemeral value": "A value that exists only during a run and is not stored in the state or the plan.",
    "Write-only field": "A field that is sent to the provider but never stored by Terraform.",
  }),
  ...define("terraform/who-may-apply", {
    "OIDC": "OpenID Connect, a way to prove who you are with a signed, short-lived identity card.",
  }),
  ...define("terraform/regions-accounts-and-providers", {
    "Provider alias": "A second name for a provider with other settings, for example another account.",
  }),
  ...define("terraform/code-that-checks-itself", {
    "Provisioner": "A command that Terraform runs when it creates or deletes a resource.",
  }),
  ...define("terraform/bigger-tests-and-policies", {
    "Policy as code": "Rules of a company, written as a program that checks each plan.",
  }),
  ...define("terraform/terraform-opentofu-and-introducing-it", {
    "Business Source License": "A licence that shows the source but forbids competing paid products for some years.",
  }),
  ...define("kafka-in-depth/events-and-event-driven-design", {
    "Event": "A fact that has happened, written down with its time and details, and never changed afterwards.",
    "Command message": "A message that asks one receiver to do something, and that the receiver may refuse.",
    "Loose coupling": "Two programs know so little about each other that one can change without the other.",
    "Congestive collapse": "An overload that gets worse because impatient callers repeat their requests.",
  }),
  ...define("kafka-in-depth/order-and-the-parts-of-a-record", {
    "Partial order": "An order in which only some pairs have a fixed sequence, such as events of the same bike.",
    "Record key": "The part of a Kafka record that decides its partition; many records may share one key.",
    "High watermark": "The end of the part of a partition that is safely copied, up to which readers get records.",
  }),
  ...define("kafka-in-depth/your-first-broker-step-by-step", {
    "Kafka controller": "A node that keeps the list of topics, partitions and nodes and decides which broker leads a partition.",
  }),
  ...define("kafka-in-depth/moving-and-deleting-offsets", {
    "Poison record": "A record that makes its reader fail each time it is read.",
  }),
  ...define("kafka-in-depth/designing-topics-and-keys", {
    "Hot partition": "A partition that gets far more records than the others, mostly because of one frequent key.",
  }),
  ...define("kafka-in-depth/a-thin-layer-around-the-clients", {
    "Deserializer": "The part that turns stored bytes back into an object.",
    "Interceptor (Kafka)": "A class that a Kafka client calls for each record before sending and after the answer.",
  }),
  ...define("kafka-in-depth/finding-the-brokers", {
    "Bootstrap server": "The broker address that a client uses only for its first question about the cluster.",
    "Advertised listener": "The address that a broker tells its clients to use for all further connections.",
  }),
  ...define("kafka-in-depth/the-journey-of-a-sent-record", {
    "Idempotent producer": "A producer whose own retries are recognised by the broker, so a batch is stored only once.",
  }),
  ...define("kafka-in-depth/batches-and-compression-measured", {
    "Linger time": "How long a producer waits for more records before it sends a batch.",
  }),
  ...define("kafka-in-depth/copies-and-acknowledgements", {
    "In-sync replica": "A copy of a partition that is up to date with its leader.",
    "Preferred leader": "The first broker in the list of copies, which should lead the partition in normal times.",
    "Eligible leader replica": "A copy outside the in-sync list that is still known to have all confirmed records.",
  }),
  ...define("kafka-in-depth/segments-retention-and-compaction", {
    "Log segment": "One of the files into which a partition is divided; only whole segments are deleted.",
    "Log compaction": "A cleaning that keeps at least the newest record for each key.",
    "Tombstone": "A record with a key and an empty value that marks this key as deleted.",
  }),
  ...define("kafka-in-depth/groups-old-and-new-protocol", {
    "Group coordinator": "The broker that knows the members of a group and stores their positions.",
    "Static membership": "A fixed name for a group member, so that a quick restart moves no partitions.",
  }),
  ...define("kafka-in-depth/slow-consumers-and-zombies", {
    "Zombie process": "A process that was already replaced but goes on working because it does not know it.",
    "Fencing": "Refusing work from a replaced process by comparing a number that only grows.",
  }),
  ...define("kafka-in-depth/share-groups-as-queues", {
    "Share group": "A Kafka group whose members take single records from the same partition and confirm each one.",
  }),
  ...define("kafka-in-depth/encryption-and-logins", {
    "SCRAM": "A login method in which both sides prove that they know the password without sending it.",
  }),
  ...define("kafka-in-depth/who-may-do-what", {
    "Principal": "The name under which Kafka knows a logged-in user.",
  }),
  ...define("kafka-in-depth/quotas-for-a-shared-cluster", {
    "Quota (Kafka)": "A limit for bytes, requests or connections of a user, counted on each broker.",
  }),
  ...define("kafka-in-depth/transactions-step-by-step", {
    "Transactional ID": "The stable name of a writer across restarts, used to end old transactions and stop old processes.",
    "Last stable offset": "The place of the first open transaction, beyond which careful readers get nothing.",
  }),
  ...define("kubernetes-step-by-step/kubernetes-from-zero", {
    "Orchestrator": "A program that starts, watches, replaces and connects many containers on many machines.",
    "Reconcile": "To compare again and again how things are with how they should be, and to remove the difference.",
  }),
  ...define("kubernetes-step-by-step/inside-the-cluster", {
    "Control plane node": "A computer of the cluster that stores the wishes, makes decisions and answers requests, but normally runs no applications.",
    "etcd": "The small, careful database in which Kubernetes keeps the whole state of a cluster.",
    "Kubelet": "The program on each node that starts the containers of its Pods and reports how they are.",
    "Scheduler (Kubernetes)": "The part of the control plane that chooses a node for each new Pod.",
    "kube-proxy": "The program on each node that writes the network rules for Services.",
  }),
  ...define("kubernetes-step-by-step/kubectl-and-contexts", {
    "Kubeconfig": "A file with clusters, logins and contexts that tells kubectl where to go and as whom.",
    "Context (kubectl)": "A named combination of cluster, login and namespace.",
  }),
  ...define("kubernetes-step-by-step/your-first-pod", {
    "CrashLoopBackOff": "The state of a container that ends again and again, so that Kubernetes waits longer before each restart.",
  }),
  ...define("kubernetes-step-by-step/probes-and-resources-by-numbers", {
    "Resource request": "The amount of processor and memory that is reserved for a container on a node.",
  }),
  ...define("kubernetes-step-by-step/helpers-inside-a-pod", {
    "Init container": "A container that must finish its work before the main containers of the Pod start.",
    "Sidecar": "A helper container that runs beside the main one in the same Pod.",
  }),
  ...define("kubernetes-step-by-step/labels-and-namespaces", {
    "Label selector": "A condition on labels that decides which objects are meant.",
    "Kubernetes namespace": "A named area in a cluster that groups objects and carries rights and quotas.",
  }),
  ...define("kubernetes-step-by-step/replicasets-and-deployments", {
    "ReplicaSet": "An object that keeps a fixed number of equal Pods alive.",
    "Kubernetes Deployment": "An object that manages ReplicaSets, so that a program can be updated step by step and taken back.",
  }),
  ...define("kubernetes-step-by-step/rolling-updates-with-numbers", {
    "maxSurge": "How many Pods more than wanted may exist during an update.",
    "maxUnavailable": "How many of the wanted Pods may be missing during an update.",
  }),
  ...define("kubernetes-step-by-step/services-step-by-step", {
    "Cluster IP": "The lasting address of a Service, which works only inside the cluster.",
    "EndpointSlice": "The list of Pod addresses behind a Service, filled by a controller.",
    "NodePort": "A port on every node that leads to a Service.",
  }),
  ...define("kubernetes-step-by-step/finding-services-by-name", {
    "Headless Service": "A Service without an own address, whose name leads directly to the addresses of the Pods.",
    "Cluster DNS": "The name service inside a cluster, usually CoreDNS, which knows the names of all Services.",
  }),
  ...define("kubernetes-step-by-step/ingress-and-gateway-api", {
    "Ingress controller": "The program that reads Ingress rules and passes web calls to the right Service.",
    "HTTPRoute": "An object of the Gateway API that says which hosts and paths go to which Service.",
  }),
  ...define("kubernetes-step-by-step/volumes-and-claims", {
    "PersistentVolume": "The entry in the cluster for one real disk or network folder.",
    "PersistentVolumeClaim": "The request of a program for storage of a certain size and kind.",
    "StorageClass": "A kind of storage from which the cluster can create disks by itself.",
    "Container Storage Interface": "The common interface (CSI) through which drivers connect storage systems to a cluster.",
  }),
  ...define("kubernetes-step-by-step/configmaps-and-secrets", {
    "Kubernetes Secret": "An object for passwords, keys and certificates, which is not encrypted by its form alone.",
  }),
  ...define("kubernetes-step-by-step/daemonsets-jobs-and-cronjobs", {
    "DaemonSet": "An object that keeps one copy of a Pod on every fitting node.",
    "CronJob": "An object that starts a Job at fixed times.",
    "Taint (Kubernetes)": "A mark on a node that keeps away all Pods which do not tolerate it.",
  }),
  ...define("kubernetes-step-by-step/requests-rights-and-admission", {
    "RoleBinding": "An object that gives the rights of a role to people, groups or service accounts in one namespace.",
    "Service account": "The identity that programs in Pods use when they talk to the API server.",
    "Admission control": "The last check of a change, which can alter or refuse it because of its content.",
  }),
  ...define("kubernetes-step-by-step/the-api-and-your-own-objects", {
    "CustomResourceDefinition": "An object that teaches the API server a new kind of object.",
    "Finalizer": "A note in an object that delays its deletion until something has been cleaned up.",
    "Operator (Kubernetes)": "A controller that sets up and looks after one certain program, such as a database.",
  }),
  ...define("kubernetes-step-by-step/threats-and-defence", {
    "Seccomp": "A filter of the Linux kernel that decides which system calls a program may use.",
    "User namespace": "A technique in which root inside a container is a powerless user on the node.",
  }),
  ...define("kubernetes-step-by-step/security-in-daily-work", {
    "Pod Security Standards": "Three built-in levels of strictness for the security settings of Pods.",
    "NetworkPolicy": "A rule that says which Pods may call each other.",
  }),
  ...define("kubernetes-step-by-step/many-clusters-and-clean-files", {
    "Service mesh": "Proxies between all services that encrypt, measure and steer the calls.",
    "GitOps": "A way of working in which a tool keeps the cluster equal to the files in Git.",
  }),
  ...define("git-in-depth/git-first-hour", {
    "Staging area": "The list of contents that the next commit will save, filled by `git add`.",
    "Root commit": "The first commit of a history, which has no parent.",
  }),
  ...define("git-in-depth/git-read-the-log", {
    "Pickaxe": "The search with `git log -S`, which finds commits that changed how often a text occurs.",
    "Bisect": "A search by halves for the first commit that contains a fault.",
  }),
  ...define("git-in-depth/git-branches-by-hand", {
    "HEAD": "Git's name for the place where you are, normally a branch and through it a commit.",
    "Fast-forward": "A merge in which only the branch name moves, because the other side has nothing of its own.",
    "Merge base": "The latest common commit of two branches, with which Git compares both sides.",
    "Detached HEAD": "A state in which you stand directly on a commit and not on a branch.",
  }),
  ...define("git-in-depth/git-remotes-step-by-step", {
    "Remote-tracking branch": "A local bookmark such as `origin/main` that shows where the server's branch was at the last contact.",
    "Upstream branch": "The partner branch from which a local branch pulls and with which it is compared.",
  }),
  ...define("git-in-depth/git-rebase-by-hand", {
    "Patch id": "A fingerprint of the changed lines alone, by which Git recognises the same change under another commit id.",
  }),
  ...define("git-in-depth/git-staging-stash-clean", {
    "Hunk": "A group of changed lines close to each other that can be staged on its own.",
    "Stash": "A pile on which Git parks changes that are not committed yet.",
  }),
  ...define("git-in-depth/git-reset-three-places", {
    "Reflog": "A private log of all commits to which a branch or HEAD has pointed.",
  }),
  ...define("git-in-depth/git-rewrite-history", {
    "Interactive rebase": "A rebase that follows a list, in which you reorder, join, split or drop commits.",
  }),
  ...define("git-in-depth/git-conflicts-in-depth", {
    "Rerere": "A function that stores how you solved a conflict and uses the solution again.",
  }),
  ...define("git-in-depth/git-submodules-and-subtrees", {
    "Submodule": "A repository inside another one, tied to one exact commit.",
    "Superproject": "The outer repository that contains a submodule.",
    "Subtree": "Another project whose files and history were copied into a folder of your own.",
  }),
  ...define("git-in-depth/git-bundle-replace-worktree", {
    "Bundle": "One file with commits and names, from which others can clone or fetch without a network.",
    "Worktree": "A further working folder with its own branch that shares the store of the same repository.",
  }),
  ...define("git-in-depth/git-sign-and-log-in", {
    "Credential helper": "A small program that stores logins or tokens and gives them to Git.",
  }),
  ...define("git-in-depth/git-settings-and-attributes", {
    "Git attribute": "A rule in `.gitattributes` that says how Git treats a kind of file.",
    "Clean and smudge": "The two directions of a filter that changes content on its way into the index and out of it.",
  }),
  ...define("git-in-depth/git-hooks-in-depth", {
    "Git hook": "A program that Git starts at a fixed moment and that can stop some actions.",
  }),
  ...define("git-in-depth/git-patches-and-releases", {
    "Annotated tag": "A tag that is an object of its own, with a person, a date and a message.",
    "Cherry-pick": "Copying the change of one commit onto another branch as a new commit.",
  }),
  ...define("git-in-depth/git-hosting-platforms", {
    "Ruleset": "A set of rules on a hosting site that a push or merge into certain branches must meet.",
  }),
  ...define("git-in-depth/git-your-own-server", {
    "Bare repository": "A repository that has only the history and no visible files, as used on servers.",
  }),
  ...define("git-in-depth/git-objects-by-hand", {
    "Blob": "The object in which Git stores the content of a file, without its name.",
    "Plumbing and porcelain": "Git's low-level commands for scripts, and its comfortable commands for people.",
  }),
  ...define("git-in-depth/git-refs-packs-rescue", {
    "Packfile": "One file with many objects, in which similar ones are stored as differences.",
    "Reftable": "A newer store that keeps all branch and tag names in a few tables instead of single files.",
    "Dangling object": "An object to which no name and no other object points.",
  }),
  ...define("git-in-depth/git-wire-and-large-repositories", {
    "Shallow clone": "A clone whose older commits are cut off.",
    "Partial clone": "A clone that fetches old file contents only when they are needed.",
    "Sparse checkout": "A working folder that shows only some folders of the project.",
  }),
  ...define("git-in-depth/git-in-scripts-and-programs", {
    "Pathspec": "A pattern after a Git command that says which files are meant.",
    "Libgit2": "A library in C that lets programs work with repositories without calling the Git command.",
  }),
  ...define("command-line/your-first-hour-at-the-prompt", {
    "Working directory": "The directory in which you stand and from which relative paths are read.",
    "Absolute path": "A path that begins with a slash at the root and means the same place everywhere.",
    "Relative path": "A path that starts at the working directory.",
  }),
  ...define("command-line/copying-linking-and-choosing-by-pattern", {
    "Wildcard": "A pattern such as `*.txt` that the shell replaces with the names that fit.",
    "Hard link": "A further name for the same file on the same filesystem.",
    "Symbolic link": "A small file of its own that contains the path of another file.",
  }),
  ...define("command-line/help-history-and-fast-keys", {
    "Shell builtin": "A command that is part of the shell itself and not a separate program.",
    "Readline": "The library that gives Bash and other programs their keys for editing a line.",
  }),
  ...define("command-line/sending-output-where-you-want-it", {
    "Standard output": "Channel 1 of a program, on which it writes its results.",
    "Standard error": "Channel 2 of a program, on which it writes messages.",
    "Redirection": "Leading an input or output channel to a file, with signs such as `>` and `<`.",
  }),
  ...define("command-line/what-the-command-really-receives", {
    "Word splitting": "The step in which the shell cuts an unquoted value into several arguments.",
    "Command substitution": "Putting the output of a command into a line with `$( )`.",
  }),
  ...define("command-line/who-may-do-what-by-experiment", {
    "Umask": "The setting that says which rights new files and directories do not get.",
    "Sticky bit": "A mark on a directory that lets only the owner of a file remove it.",
  }),
  ...define("command-line/processes-under-your-control", {
    "Signal": "A short numbered message to a process, such as stop, go on or end.",
    "Exit status": "The number that a program leaves when it ends, where 0 means success.",
  }),
  ...define("command-line/your-environment-and-your-prompt", {
    "Login shell": "The first shell of a session, which reads the login files.",
  }),
  ...define("command-line/working-on-another-machine", {
    "Host key": "The key by which SSH recognises a server on later visits.",
  }),
  ...define("command-line/archives-and-a-disk-in-a-file", {
    "Tarball": "Many files packed into one with tar, usually compressed as well.",
    "Incremental backup": "A copy that holds only what has changed since the last one.",
    "Mount point": "The directory at which a filesystem appears in the tree.",
  }),
  ...define("command-line/regular-expressions-by-testing", {
    "Back reference": "A sign such as `\\1` that stands for the text a group has already matched.",
  }),
  ...define("command-line/programs-from-packages-and-from-source", {
    "Makefile": "The file that tells make which target needs which files and how to build it.",
  }),
  ...define("command-line/a-first-script-that-grows", {
    "Stub": "An almost empty function that holds the place of work that is not written yet.",
  }),
  ...define("command-line/tests-answers-and-decisions", {
    "Here string": "One text given to a command as its input, written with `<<<`.",
  }),
  ...define("command-line/text-numbers-and-lists-inside-bash", {
    "Associative array": "A list whose places have names and not numbers.",
  }),
  ...define("command-line/cleaning-up-and-working-side-by-side", {
    "Subshell": "A copy of the shell whose changes are forgotten when it ends.",
    "Process substitution": "The form `<(command)`, which offers the output of a command like a file.",
    "Named pipe": "A pipe with a place in a directory, so that separate programs can meet there.",
  }),
  ...define("java-good-habits/four-ways-to-get-an-object", {
    "Static factory method": "A static method with a name that returns an object of a type, in place of a public constructor.",
    "Singleton": "A class of which only one object may exist.",
    "Service provider": "A part of a program that supplies an implementation of an interface and is found only at run time.",
  }),
  ...define("java-good-habits/values-in-the-right-type", {
    "Boxed number": "An object such as `Integer` that wraps a plain number, so that it can stand in a collection or be `null`.",
  }),
  ...define("java-good-habits/names-scope-and-loops", {
    "Scope": "The part of the code in which a name is known.",
  }),
  ...define("java-good-habits/builders-and-reuse", {
    "Telescoping constructor": "A row of constructors, each with one parameter more than the last.",
  }),
  ...define("java-good-habits/equal-means-equal", {
    "Symmetry": "The rule that two objects give the same answer when each is asked whether it equals the other.",
    "Transitivity": "The rule that a equals c if a equals b and b equals c.",
  }),
  ...define("java-good-habits/order-and-copies", {
    "Natural order": "The order that a class defines for its own objects through `Comparable`.",
    "Shallow copy": "A copy that shares its inner objects with the original.",
  }),
  ...define("java-good-habits/extend-or-wrap", {
    "Forwarding class": "A class that passes each call on to an object that it holds inside.",
    "Hook method": "A protected method that exists so that subclasses can change one step.",
  }),
  ...define("java-good-habits/interfaces-that-last", {
    "Mixin": "A type that adds a side ability to a class with another main job.",
    "Skeletal implementation": "An abstract class that implements most of an interface and leaves a few basic methods open.",
  }),
  ...define("java-good-habits/methods-hard-to-misuse", {
    "Overloading": "Several methods with the same name and different parameters, between which the compiler chooses.",
  }),
  ...define("java-good-habits/generic-types-of-your-own", {
    "Raw type": "A generic type used without its type argument, which switches the checks off.",
    "Unchecked warning": "A message that the compiler can no longer promise that a cast will work.",
    "Heap pollution": "The state in which a variable of a generic type refers to something other than its type says.",
  }),
  ...define("java-good-habits/wildcards-and-typed-keys", {
    "Type token": "A class object that is passed to say which type is meant.",
  }),
  ...define("java-good-habits/labels-and-doc-comments", {
    "Marker interface": "An interface without methods that only says something about a type.",
    "Meta-annotation": "An annotation that describes another annotation.",
  }),
  ...define("java-good-habits/lambdas-with-taste", {
    "Method reference": "A short form of a lambda that only names the method to call, such as `String::length`.",
  }),
  ...define("java-good-habits/streams-with-taste", {
    "Collector": "An object that tells a stream how to gather its elements into a result.",
  }),
  ...define("java-good-habits/exceptions-as-a-contract", {
    "Failure atomicity": "The property that a failed call leaves the object as it was before.",
  }),
  ...define("java-good-habits/giving-resources-back", {
    "Suppressed exception": "A second failure, for example while closing, that is attached to the first one and not lost.",
    "Cleaner": "A Java class that can run an action after an object is no longer reachable.",
  }),
  ...define("java-good-habits/sharing-data-between-threads", {
    "Open call": "A call to unknown code that is made while no lock is held.",
    "Lazy initialization": "Creating a value only when it is needed for the first time.",
  }),
  ...define("java-good-habits/handing-work-to-threads", {
    "Pinning": "The state in which a waiting virtual thread cannot give its real thread back.",
    "Busy waiting": "Asking in a loop whether something is ready, which uses up a processor.",
  }),
  ...define("java-good-habits/objects-as-bytes", {
    "Serialized form": "The bytes in which an object is stored, which later versions must still be able to read.",
    "Serialization proxy": "A small stand-in object that is written to the bytes in place of the real one.",
  }),
  ...define("algorithms-toolbox/sorting-with-gaps", {
    "Shellsort": "Insertion sort in several rounds, first between places that are far apart and at last between neighbours.",
  }),
  ...define("algorithms-toolbox/heaps-inside-an-array", {
    "Heapsort": "A sort that builds a heap inside the array and moves the largest value to the end again and again.",
    "Indexed heap": "A heap that also knows the place of each entry, so that a priority can change later.",
  }),
  ...define("algorithms-toolbox/quicksort-made-safe", {
    "Pivot": "The value that quicksort uses to split the data into smaller and larger ones.",
    "Sentinel": "A value at the border that stops a loop, so that no extra test for the end is needed.",
  }),
  ...define("algorithms-toolbox/sorting-by-digits", {
    "Radix sort": "A sort that looks at the digits or bits of the keys and never compares two keys.",
  }),
  ...define("algorithms-toolbox/sorting-more-than-fits", {
    "Replacement selection": "A way to make sorted runs that are on average twice as long as the memory.",
  }),
  ...define("algorithms-toolbox/searching-with-a-good-guess", {
    "Interpolation search": "A search in sorted data that calculates from the values where the wanted one should be.",
    "Linear probing": "Hashing in one array, where a key takes the next free place if its own is taken.",
  }),
  ...define("algorithms-toolbox/finding-a-page-on-disk", {
    "Extendible hashing": "Hashing for disks, where a small directory doubles and only the full page is split.",
  }),
  ...define("algorithms-toolbox/skipping-through-text", {
    "Boyer-Moore": "A text search that compares a word from its right end and can jump over many letters.",
    "Rolling hash": "A hash of a group of signs that is updated in a few steps when the group moves by one.",
  }),
  ...define("algorithms-toolbox/a-machine-for-patterns", {
    "NFA": "A machine with states where several next states are possible at the same time, used to run patterns.",
    "Recursive descent": "A way to write a parser with one method for each rule of the grammar.",
    "ReDoS": "An attack with a text that makes a backtracking pattern run for a very long time.",
  }),
  ...define("algorithms-toolbox/squeezing-data", {
    "Run-length coding": "Compression that writes a count and a byte instead of many equal bytes.",
    "Huffman code": "A code that gives short bit patterns to frequent letters and long ones to rare letters.",
    "LZ77": "Compression that replaces repeated text by a distance back and a length.",
  }),
  ...define("algorithms-toolbox/random-numbers-put-to-the-test", {
    "Linear congruential generator": "A generator that multiplies the last number, adds a constant and keeps the remainder.",
    "Chi-square test": "A check that tells how far counted numbers are from the expected ones.",
  }),
  ...define("algorithms-toolbox/multiplying-the-clever-way", {
    "Karatsuba method": "Multiplying long numbers with three products of halves instead of four.",
    "FFT": "The fast Fourier transform, a quick way to change between coefficients and values at points on a circle.",
  }),
  ...define("algorithms-toolbox/curves-through-numbers", {
    "Cubic spline": "A smooth curve through given points, made of short pieces that fit together without a visible joint.",
    "Least squares": "Choosing the rule for which the sum of the squared errors is smallest.",
  }),
  ...define("algorithms-toolbox/rubber-bands-and-nearest-pairs", {
    "Graham scan": "A method for the outline of points that walks along a sorted path and removes every dent.",
    "Voronoi diagram": "A map that gives each place to its nearest point.",
  }),
  ...define("algorithms-toolbox/finding-things-near-you", {
    "K-d tree": "A search tree for points that asks for another direction on each level.",
    "Sweep line": "An imaginary line that moves over a drawing and handles each event in order.",
  }),
  ...define("algorithms-toolbox/one-search-many-answers", {
    "Articulation point": "A node whose loss cuts a network into pieces.",
    "Transitive closure": "The complete list of who can reach whom, also over several steps.",
  }),
  ...define("algorithms-toolbox/pairs-that-fit", {
    "Augmenting path": "A chain of exchanges that makes the number of pairs larger by one.",
    "Stable matching": "Pairs in which no two would both rather have each other than what they got.",
  }),
  ...define("algorithms-toolbox/algorithms-without-a-program", {
    "Zero-one principle": "A sorting network that sorts all inputs of zeros and ones sorts everything.",
    "Systolic array": "A grid or row of simple cells that pass data only to their neighbours with each beat.",
  }),
  ...define("algorithms-toolbox/the-best-mix", {
    "Simplex method": "A method for linear plans that walks from corner to corner until no neighbour is better.",
    "Shadow price": "How much more the best plan would bring if one limit were one unit larger.",
  }),
  ...define("algorithms-toolbox/round-trips-and-hard-questions", {
    "Branch and bound": "A search through all solutions that leaves every branch that cannot beat the best one so far.",
    "2-opt": "Improving a tour by exchanging two edges as long as this makes it shorter.",
  }),
  ...define("kafka-in-production/tuning-the-machine-under-a-broker", {
    "Page cache": "Free memory in which Linux keeps parts of files, so that reads often need no disk.",
    "Swapping": "Linux moves memory of a process to the disk to make room, which makes the process very slow.",
    "Dirty page": "A changed piece of a file in memory that is not on the disk yet.",
  }),
  ...define("kafka-in-production/the-way-of-a-request", {
    "Correlation id (Kafka)": "A number in each request that comes back in the answer, so that both can be matched.",
    "Purgatory": "The waiting room of a broker for requests whose answer must wait for something.",
    "Zero copy": "Data goes from the file memory to the network card without passing through the program.",
    "Fetch session": "A memory shared by reader and broker, so that only changes in the list of partitions are sent.",
  }),
  ...define("kafka-in-production/inside-the-files-of-a-partition", {
    "Control batch": "A small batch written by Kafka itself that says how a transaction ended.",
  }),
  ...define("kafka-in-production/tiered-storage", {
    "Tiered storage": "Old, closed segments lie in cheap remote storage, and only new ones on the disks of the brokers.",
  }),
  ...define("kafka-in-production/small-client-settings", {
    "Producer interceptor": "A class that sees and may change each record before it is sent.",
  }),
  ...define("kafka-in-production/first-steps-with-kafka-connect", {
    "Kafka Connect": "A program of the Kafka project that copies data into and out of Kafka by settings alone.",
    "Connect worker": "A process that runs connectors and their tasks.",
    "Source connector": "A connector that brings data from another system into Kafka.",
    "Sink connector": "A connector that takes data from Kafka into another system.",
  }),
  ...define("kafka-in-production/transforms-errors-and-secrets", {
    "Converter (Connect)": "The part that turns bytes in Kafka into values with fields, and back.",
    "Single message transform": "A small step in Connect that changes one record and remembers nothing.",
    "Config provider": "A part that replaces a placeholder in the settings with a secret when the task starts.",
  }),
  ...define("kafka-in-production/change-data-capture", {
    "Replication slot": "A bookmark in the log of PostgreSQL that keeps everything its reader has not read yet.",
  }),
  ...define("kafka-in-production/kafka-in-several-data-centres", {
    "Mirroring": "Copying topics from one Kafka cluster to another.",
    "Stretched cluster": "One cluster whose brokers stand in several data centres near each other.",
    "Recovery point": "How much of the newest data may be lost in a disaster, measured in time.",
    "Recovery time": "How long a service may be down after a disaster.",
  }),
  ...define("kafka-in-production/kafka-streams-first-topology", {
    "Topology (Kafka Streams)": "The plan of a program: all steps and the ways of the records between them.",
    "Serde": "A pair of serializer and deserializer for one type.",
    "Repartitioning": "Writing records with a new key into an inner topic, so that equal keys meet in one task.",
    "State store": "The local database in which a task keeps its sums and tables.",
    "Changelog topic": "An inner topic with every change of a store, from which the store can be built again.",
  }),
  ...define("kafka-in-production/time-windows-and-state", {
    "Stream time": "The highest timestamp that a task has seen, which is its clock.",
    "Grace period (streams)": "The extra time in which a window still accepts late records.",
    "Tumbling window": "Windows of equal length that follow each other without overlap.",
    "Hopping window": "Windows of equal length that overlap, because a new one starts before the old one ends.",
  }),
  ...define("kafka-in-production/joining-streams-and-tables", {
    "KTable": "A view of a topic in Kafka Streams that holds only the newest value of each key.",
    "Versioned store": "A store that also keeps older values with their times, so that a join can use the value of that time.",
  }),
  ...define("kafka-in-production/testing-and-running-streams", {
    "Standby replica": "A second copy of a store on another instance that is always kept up to date.",
    "Interactive query": "Asking a running Kafka Streams program directly for a value in its store.",
  }),
  ...define("spring-in-practice/text-becomes-objects", {
    "Data binding": "Filling the fields of an object from the named values of a web request.",
    "Mass assignment": "A hole where a stranger sets fields that the page never showed, because the program binds everything it receives.",
  }),
  ...define("spring-in-practice/rules-for-incoming-data", {
    "Bean Validation": "The Java standard for writing rules as annotations at fields and checking them with a library.",
    "Flash attribute": "A value that survives exactly one redirect and is then removed from the session.",
  }),
  ...define("spring-in-practice/files-in-and-files-out", {
    "Multipart": "A web request that consists of several parts, for example form fields and files.",
    "Content negotiation": "Choosing the form of an answer, such as JSON or CSV, by what the client says it accepts.",
  }),
  ...define("spring-in-practice/what-every-page-needs", {
    "HandlerInterceptor": "A Spring class that runs before and after the controller method of a request.",
  }),
  ...define("spring-in-practice/settings-outside-the-code", {
    "configtree": "A source of settings in Spring Boot where each file in a folder is one setting.",
  }),
  ...define("spring-in-practice/work-for-later", {
    "Cron expression": "A short text that says at which times a job runs, in Spring with six fields starting with the seconds.",
  }),
  ...define("spring-in-practice/jpa-relations-step-by-step", {
    "Persistence context": "The store in which JPA keeps every object loaded in a transaction, so that one row is one object.",
    "mappedBy": "The mark that makes one side of a JPA relation a mirror, while the other side writes the column.",
    "Orphan removal": "A JPA setting that deletes a child row when the child is taken out of its parent's list.",
  }),
  ...define("spring-in-practice/jpa-reads-bulk-changes-and-locks", {
    "Projection": "A query result that contains only the needed columns instead of whole entities.",
    "Optimistic locking": "Nobody waits, but a save is refused if the version of the row has changed since it was read.",
    "Pessimistic locking": "A row is locked while it is read, and others who want it must wait until the transaction ends.",
  }),
  ...define("spring-in-practice/jdbc-beyond-the-basics", {
    "Fetch size": "The number of rows that a database driver brings to the program in one trip.",
  }),
  ...define("spring-in-practice/transactions-that-meet", {
    "Transaction propagation": "The rule for what a transactional method does when a transaction is already running.",
    "Phantom read": "The same question finds additional rows later in the same transaction, because someone else added them.",
  }),
  ...define("spring-in-practice/answers-kept-for-a-while", {
    "Cache eviction": "Throwing stored answers out of a cache, because of their age, their number or a change of the data.",
  }),
  ...define("spring-in-practice/aspects-with-precision", {
    "Weaving": "Connecting the code of an aspect with the classes it touches, in Spring by proxies at run time.",
    "BeanPostProcessor": "A Spring helper that sees every new bean and may give back another object in its place.",
  }),
  ...define("spring-in-practice/the-security-filter-chain", {
    "Security filter chain": "The row of filters in Spring Security that a request passes before it reaches your code.",
  }),
  ...define("spring-in-practice/passwords-sessions-remember-me", {
    "Salt": "A random text mixed into a password before hashing, so that equal passwords get different entries.",
    "bcrypt": "A deliberately slow one-way function for storing passwords, with a strength that you can raise.",
  }),
  ...define("spring-in-practice/rules-on-methods", {
    "Method security": "Permission rules that are checked at the call of a Java method and not at a web address.",
  }),
  ...define("spring-in-practice/login-through-someone-else", {
    "OpenID Connect": "A standard on top of OAuth2 that tells a program who the logged-in person is.",
    "ID token": "A signed note from a login provider with facts about the visitor.",
    "PKCE": "A protection for OAuth2 that makes a stolen login code useless for everyone but the program that asked for it.",
  }),
  ...define("spring-in-practice/remote-calls-through-an-interface", {
    "HTTP interface": "A Java interface with web addresses at its methods, for which Spring creates the calling code.",
    "Idempotency key": "A random number sent with a wish, so that the server recognises a repetition and does the work only once.",
  }),
  ...define("spring-in-practice/queues-and-topics-with-jms", {
    "JMS": "The Jakarta Messaging standard, a common Java interface to message brokers.",
    "Dead letter queue": "The place where a broker puts messages that could not be worked on after several attempts.",
    "Durable subscription": "A subscription to a topic for which the broker keeps messages while the receiver is away.",
  }),
  ...define("spring-in-practice/rabbitmq-listeners-and-the-choice", {
    "Routing key": "A short text on a RabbitMQ message by which the exchange chooses the queues.",
  }),
  ...define("spring-in-practice/looking-into-a-running-program", {
    "Actuator": "The part of Spring Boot that shows health, numbers and settings of a running program.",
    "MBean": "An object that Java shows through JMX, so that tools can read and change its values.",
  }),
  ...define("linux-inside/inside-kernel-and-programs", {
    "User space": "The area in which normal programs run, with limited rights and separated from the kernel.",
    "System call": "A request of a program to the kernel, for example to open a file.",
    "Kernel module": "A part of the kernel, often a driver, that is loaded only when it is needed.",
  }),
  ...define("linux-inside/inside-devices", {
    "Block device": "A device with data in pieces of fixed size that can be read at any place, such as a disk.",
    "Character device": "A device that delivers a stream of data, such as a terminal.",
    "Major number": "The number in a device entry that selects the driver.",
  }),
  ...define("linux-inside/inside-partitions-and-mounts", {
    "fstab": "The file that lists which filesystems are mounted at the start.",
  }),
  ...define("linux-inside/inside-a-filesystem", {
    "Superblock": "The block that describes a whole filesystem, with copies in fixed places.",
    "Sparse file": "A file with holes that count for its length but use no room on the disk.",
  }),
  ...define("linux-inside/inside-lvm", {
    "Volume group": "A pool of disks from which LVM cuts volumes.",
    "Logical volume": "A piece of an LVM pool that is used like a partition and can grow.",
  }),
  ...define("linux-inside/inside-boot", {
    "initramfs": "A small first filesystem in memory with the drivers that are needed to reach the real root filesystem.",
    "Kernel panic": "The state in which the kernel cannot go on and stops the machine.",
  }),
  ...define("linux-inside/inside-systemd-graph", {
    "systemd unit": "One thing that systemd manages, such as a service, a mount or a timer.",
    "Drop-in file": "A small file that changes single lines of a unit without copying the whole unit.",
  }),
  ...define("linux-inside/inside-systemd-on-demand", {
    "Socket activation": "systemd holds the open socket and starts the service at the first connection.",
  }),
  ...define("linux-inside/inside-process-ids", {
    "Effective UID": "The user number whose rights count when a process opens a file.",
    "setuid bit": "A mark on a program file that makes it run with the rights of the file's owner.",
    "Linux capability": "One single part of root's power that can be given to a process alone.",
  }),
  ...define("linux-inside/inside-time-and-jobs", {
    "Monotonic clock": "A clock that only counts forward and is never set, made for measuring time spans.",
  }),
  ...define("linux-inside/inside-network-by-hand", {
    "veth pair": "A virtual network cable with two ends that can lie in different namespaces.",
  }),
  ...define("linux-inside/inside-firewall-names", {
    "nftables": "The part of the Linux kernel that filters and changes packets by rules.",
  }),
  ...define("linux-inside/inside-network-services", {
    "Unix domain socket": "A file at which two programs on the same machine meet to exchange data.",
  }),
  ...define("linux-inside/inside-moving-files", {
    "root_squash": "The rule of NFS that gives root of a client only the rights of nobody.",
  }),
  ...define("linux-inside/inside-session", {
    "D-Bus": "The exchange for messages between services and desktop programs.",
  }),
  ...define("linux-inside/inside-from-c-to-program", {
    "Object file": "Translated machine code of one source file that still has to be linked.",
    "Dynamic linker": "The helper that finds and loads the shared libraries of a program at its start.",
  }),
  ...define("linux-inside/inside-machines-and-containers", {
    "Overlay filesystem": "Several directories shown as one, with all changes kept in the top one.",
  }),
  ...define("ai-systems-in-depth/tokens-by-hand", {
    "Byte pair encoding": "A way to build a vocabulary by joining the most frequent neighbouring pieces again and again.",
    "Vocabulary": "The complete list of tokens that a model can read and write.",
    "Special token": "A token that never comes from normal text and marks, for example, the end of an answer.",
  }),
  ...define("ai-systems-in-depth/a-language-model-that-counts", {
    "Self-supervised learning": "Training in which the text itself gives the right answers, so nobody has to label it.",
    "Autoregressive model": "A model that writes one token, adds it to the text and then predicts the next one.",
    "Masked language model": "A model that fills a gap in a text by looking at both sides of it.",
  }),
  ...define("ai-systems-in-depth/choosing-the-next-token", {
    "Greedy decoding": "Always taking the token with the highest score.",
    "Top-k": "A rule that lets only the k most likely tokens take part in the choice.",
    "Top-p": "A rule that keeps the most likely tokens until their probabilities reach a chosen sum.",
    "Min-p": "A rule that keeps only tokens with at least a chosen share of the best token's probability.",
    "Logprob": "The logarithm of a token's probability, used because very small products would be rounded to zero.",
  }),
  ...define("ai-systems-in-depth/forcing-a-valid-answer", {
    "Constrained decoding": "Blocking all tokens that would break a given form before the next token is chosen.",
  }),
  ...define("ai-systems-in-depth/counting-a-transformer", {
    "Attention head": "One of several copies of attention that work side by side on smaller lists of numbers.",
    "Causal mask": "The rule that a token may not use tokens that come after it.",
    "Mixture of experts": "A model with several parts of which only a few work on each token.",
  }),
  ...define("ai-systems-in-depth/perplexity-step-by-step", {
    "Cross entropy": "The average surprise in bits when a model's guesses meet the real text.",
    "Bits per byte": "The surprise of a model divided by the size of the text, so that models with different tokens can be compared.",
    "Contamination": "Test questions were already in the training data, so the result looks too good.",
  }),
  ...define("ai-systems-in-depth/scoring-answers-exactly", {
    "Functional correctness": "Judging a result by whether it works, for example by running tests on generated code.",
    "Pass@k": "The chance that at least one of k generated solutions passes the tests.",
  }),
  ...define("ai-systems-in-depth/checking-the-judge", {
    "Kappa": "A value for agreement between two judges after the part explained by luck is removed.",
    "Position bias": "The habit of preferring an option because of its place and not its quality.",
  }),
  ...define("ai-systems-in-depth/which-system-is-better", {
    "Bootstrap": "Drawing many new samples from your own results to see how much a value can move by luck.",
    "Paired comparison": "Comparing two versions question by question on the same questions.",
  }),
  ...define("ai-systems-in-depth/ranking-by-duels", {
    "Bradley-Terry": "A method that finds one strength per system from all duels at once, whatever their order.",
  }),
  ...define("ai-systems-in-depth/defending-a-prompt-system", {
    "Indirect prompt injection": "An attack hidden in a text that the system reads, such as a web page or a mail.",
    "False refusal rate": "The share of honest requests that a guard blocks by mistake.",
  }),
  ...define("ai-systems-in-depth/search-by-words", {
    "Inverse document frequency": "A weight that is high for words found in few documents and low for words found everywhere.",
  }),
  ...define("ai-systems-in-depth/measuring-retrieval", {
    "NDCG": "A value from 0 to 1 for a ranking, in which helpful results count more the higher they stand.",
    "Reciprocal rank fusion": "Joining several rankings by adding points that depend only on the place in each list.",
    "Reranking": "Sorting the candidates of a quick search again with a slower and more exact method.",
  }),
  ...define("ai-systems-in-depth/training-data-by-program", {
    "MinHash": "A short list of numbers for a text that lets you estimate how much two texts overlap.",
    "Model collapse": "The loss of rare things when models learn again and again from the texts of other models.",
  }),
  ...define("ai-systems-in-depth/lora-by-numbers", {
    "QLoRA": "LoRA training in which the frozen weights are stored with only 4 bits.",
    "Gradient": "The value that says in which direction and how strongly a weight should move to reduce the error.",
    "Catastrophic forgetting": "A model loses an old skill while it is trained for a new one.",
    "Model merging": "Joining the weights of several tuned models into one model.",
  }),
  ...define("ai-systems-in-depth/fewer-bits-per-number", {
    "BF16": "A 16-bit format for decimal numbers with a large range and few exact digits.",
  }),
  ...define("ai-systems-in-depth/memory-and-speed-of-a-model", {
    "Prefill": "The phase in which a model reads the whole input at once.",
    "Key-value cache": "Stored results for earlier tokens, so that a model need not calculate them again for each new token.",
    "Time to first token": "The time from sending a request until the first piece of the answer appears.",
  }),
  ...define("ai-systems-in-depth/batching-and-guessing-ahead", {
    "Continuous batching": "Filling free places in a running group of answers after every single token.",
    "Prompt caching": "Keeping the calculated beginning of a prompt for later requests that begin in exactly the same way.",
  }),
  ...define("ai-systems-in-depth/the-system-around-the-model", {
    "Model gateway": "One door in front of all models that handles keys, limits, costs and a change of model.",
  }),
  ...define("ai-systems-in-depth/learning-from-user-feedback", {
    "Implicit feedback": "What users show by their actions, such as copying, stopping or asking again.",
  }),
  ...define("reliability-engineering/what-reliability-costs", {
    "Availability": "The part of the time, or of the requests, in which a service did what its users expected.",
  }),
  ...define("reliability-engineering/a-target-that-people-trust", {
    "Median": "The value in the middle: half of all measured values are smaller and half are larger.",
  }),
  ...define("reliability-engineering/alarms-tested-on-paper-outages", {
    "Burn rate": "How fast an error budget is being used, where 1 means that it lasts exactly for the whole period.",
  }),
  ...define("reliability-engineering/toil-and-automation-with-limits", {
    "Toil": "Repeated work by hand that keeps a service running but does not improve it.",
  }),
  ...define("reliability-engineering/a-rota-people-can-live-with", {
    "On call": "Being the person whom an alarm may call at any hour during a fixed time.",
    "Rota": "The plan that says who is on call when.",
  }),
  ...define("reliability-engineering/changes-in-small-doses", {
    "Canary": "A small group of servers or users that gets a change first, so that a fault shows itself early.",
  }),
  ...define("reliability-engineering/tests-that-buy-reliability", {
    "Smoke test": "A quick test that a program starts and that its most important action works.",
    "Flaky test": "A test that sometimes fails although nothing in the program has changed.",
  }),
  ...define("reliability-engineering/leading-an-incident", {
    "Incident command": "The role of the person who keeps the overview in an outage and decides who does what.",
  }),
  ...define("reliability-engineering/how-a-reliability-team-works", {
    "Near miss": "An accident that almost happened and can teach the same as a real one.",
  }),
  ...define("reliability-engineering/traffic-at-the-edge", {
    "Resolver": "A helper server that asks the name system for many users and keeps the answers for a while.",
    "Virtual IP address": "One network address behind which a load balancer hides many servers.",
  }),
  ...define("reliability-engineering/weights-instead-of-turns", {
    "Round robin": "Giving work to each server in turn, one after the other.",
  }),
  ...define("reliability-engineering/the-point-of-no-return", {
    "Deadline": "The moment after which nobody waits for an answer any more, so the work should stop.",
  }),
  ...define("reliability-engineering/agreeing-on-one-leader", {
    "Split brain": "A state in which two copies both believe that they are the leader and both write.",
    "Heartbeat": "A short message sent again and again to show that a program is still alive.",
    "Leader election": "A vote by which several copies of a program agree on the one that may act.",
    "Lease": "A right that ends by itself after a fixed time unless it is renewed.",
  }),
  ...define("reliability-engineering/backups-you-have-restored", {
    "Validator": "A program that walks through live data and checks rules that must always hold.",
  }),
  ...define("observability-in-depth/what-your-system-can-tell-you", {
    "Dimension": "One field of an event, by which you can filter and group.",
  }),
  ...define("observability-in-depth/one-wide-event-per-request", {
    "Structured log": "A log whose lines consist of names and values and not of sentences.",
    "Wide event": "One record with many fields that describes a complete unit of work, such as one request.",
    "JSON Lines": "A file format with one JSON object on each line.",
  }),
  ...define("observability-in-depth/what-belongs-in-an-event", {
    "N+1 pattern": "A mistake in which a program asks the database once for a list and then once more for each entry.",
    "Keyed hash": "A code calculated from a text and a secret key, so that nobody without the key can find the text by trying.",
  }),
  ...define("observability-in-depth/from-log-lines-to-a-trace", {
    "Root span": "The first span of a trace, which has no parent and covers the whole request.",
    "Orphan span": "A span whose parent is named but never arrived in the store.",
    "Waterfall view": "A picture of a trace in which each span is a bar placed by its start and its duration.",
    "W3C Trace Context": "The standard that says how a trace number travels from one program to the next in HTTP headers.",
  }),
  ...define("observability-in-depth/how-context-travels", {
    "Context propagation": "Carrying the facts \"which trace, which step\" along to the next thread or program.",
    "Span link": "A reference from one span to a span in another trace, used when one parent is not enough.",
  }),
  ...define("observability-in-depth/opentelemetry-with-python", {
    "OTLP": "The format in which OpenTelemetry sends traces, metrics and logs.",
    "Instrumentation library": "A ready piece of code that creates spans for a framework or driver without your help.",
  }),
  ...define("observability-in-depth/metrics-beside-events", {
    "Exemplar": "The number of one real trace that a metric keeps next to a value, so that you can open an example.",
  }),
  ...define("observability-in-depth/burn-alerts-that-look-ahead", {
    "Burn alert": "An alarm that rings when a forecast says that the error budget will soon be used up.",
    "Look-back window": "The recent period from which an alarm learns how bad the situation is at the moment.",
  }),
  ...define("observability-in-depth/a-build-as-a-trace", {
    "Critical path": "The chain of steps that decides how long the whole takes, because everybody waits for them.",
  }),
  ...define("observability-in-depth/a-tiny-column-store", {
    "Dictionary encoding": "Storing each different value once and only short codes for it in the rows.",
    "Delta encoding": "Storing only the difference from the value before, which gives small numbers.",
  }),
  ...define("observability-in-depth/sampling-with-correct-sums", {
    "Sample weight": "The number of original events for which one kept event stands.",
  }),
  ...define("observability-in-depth/head-tail-and-the-double-count", {
    "Head sampling": "Deciding at the start of a trace whether it is kept.",
    "Tail sampling": "Deciding whether a trace is kept after its spans have arrived and its result is known.",
  }),
  ...define("observability-in-depth/a-telemetry-pipeline", {
    "Telemetry pipeline": "The station between programs and stores that cleans, enriches, reduces and forwards their data.",
  }),
  ...define("observability-in-depth/telemetry-from-devices-and-models", {
    "Survivorship bias": "A wrong picture that arises because you hear only from those who came through.",
  }),
  ...define("search-in-depth/where-a-document-lives", {
    "Coordinating node": "The node that receives a request, passes the work to the right shards and joins their answers.",
    "Cluster manager": "The elected node that decides where shards live and keeps the common list of all indexes.",
    "Replica shard": "A copy of a shard on another node, which gives safety and answers searches.",
    "Primary shard": "The copy of a shard that checks and orders every write before the replicas get it.",
    "Routing value": "The text from which the shard of a document is calculated, normally its ID.",
    "Query phase": "The first round of a search, in which each shard returns only IDs and sort values of its best hits.",
    "Fetch phase": "The second round of a search, in which only the winning documents are read completely.",
    "Point in time": "A frozen view of an index that lets a program read many pages without disturbance by new data.",
  }),
  ...define("search-in-depth/inside-a-shard", {
    "Refresh interval": "The time between two moments at which new documents become visible to search.",
  }),
  ...define("search-in-depth/mapping-by-hand", {
    "Dynamic mapping": "The habit of the server to guess the type of a new field from its first value.",
    "Multi-field": "One value that is indexed in several ways, for example as words and as one exact piece.",
    "Index alias": "A second name for one or more indexes that can be moved without changing the program.",
  }),
  ...define("search-in-depth/build-an-analyzer", {
    "Tokenizer": "The part of an analyzer that cuts a text into tokens.",
    "Character filter": "The part of an analyzer that changes the raw text before it is cut.",
    "Normalizer": "A small chain of filters for exact values that changes letters but never cuts the text.",
  }),
  ...define("search-in-depth/exact-search-and-filters", {
    "Filter context": "The part of a query that only asks yes or no and gives no score.",
  }),
  ...define("search-in-depth/bm25-by-hand", {
    "Term saturation": "The effect that each further repetition of a word adds less to the score.",
  }),
  ...define("search-in-depth/phrases-and-half-words", {
    "Slop": "The number of steps by which words may be moved to make a phrase fit.",
    "Edge n-gram": "A token made from the beginning of a word, used for search while typing.",
    "Rescoring": "A second, more expensive look at only the best hits of a first search.",
  }),
  ...define("search-in-depth/steer-the-ranking", {
    "Decay function": "A function that gives 1 near an ideal value and falls softly with the distance from it.",
  }),
  ...define("search-in-depth/accents-stems-and-languages", {
    "Overstemming": "A mistake of a stemmer that gives different words the same stem.",
  }),
  ...define("search-in-depth/buckets-and-metrics-worked", {
    "Doc values": "A storage in columns that leads from a document to its value, used for sorting and counting.",
  }),
  ...define("search-in-depth/approximate-numbers-and-surprises", {
    "Significant terms": "An aggregation that finds values which are much more frequent in a group than in the whole index.",
  }),
  ...define("search-in-depth/maps-and-distances", {
    "Geohash": "A short text that names a cell on the map; a longer text means a smaller cell.",
  }),
  ...define("search-in-depth/relations-four-ways", {
    "Nested field": "A field type that keeps each object of a list as its own hidden document, so that its values stay together.",
  }),
  ...define("search-in-depth/grow-an-index", {
    "Cluster state": "The common list of all indexes, fields, settings and shard places that every node holds.",
  }),
  ...define("search-in-depth/three-nodes-hands-on", {
    "Disk watermark": "A limit of used disk space at which the cluster stops placing shards on a node or moves them away.",
  }),
  ...define("search-in-depth/read-the-vital-signs", {
    "Slow log": "A log file that records each query which took longer than a limit that you set.",
  }),
  ...define("search-in-depth/going-live-and-backup", {
    "Bootstrap checks": "Tests at the start of a node that refuse to run it on a badly prepared machine.",
    "Snapshot repository": "The registered place, such as a shared folder or cloud storage, where backups are kept.",
  }),
  ...define("delivery-in-depth/one-line-to-the-users", {
    "Cycle time": "The time from the decision to change something until users have the change.",
    "Value stream map": "A drawing of all steps on the way to the users, with the working time and the waiting time of each.",
    "Deployment pipeline": "The chain of automatic checks and steps that brings a change from version control to its users.",
  }),
  ...define("delivery-in-depth/integrate-every-day", {
    "Merge queue": "A service that tests each change together with main and the changes before it, and merges only if this is green.",
    "Semantic conflict": "Two changes that Git merges without a complaint although their meanings do not fit together.",
    "Ratchet": "A check that lets a number, such as the count of skipped tests, only get better and never worse.",
  }),
  ...define("delivery-in-depth/what-is-worth-a-test", {
    "Mutation testing": "Breaking the program on purpose in many small ways to see if the tests notice.",
  }),
  ...define("delivery-in-depth/one-package-one-identity", {
    "Digest": "A checksum of the content of a package that serves as its fixed identity.",
    "Candidate": "A package that may become a release if no stage finds a reason against it.",
    "Reproducible build": "A build that gives exactly the same package each time for the same source.",
  }),
  ...define("delivery-in-depth/the-first-five-minutes", {
    "Commit stage": "The quick first part of the pipeline that answers each push within minutes and makes the candidate.",
  }),
  ...define("delivery-in-depth/tests-that-speak-club", {
    "Acceptance test": "An automatic check from the user's view that the installed program does what was agreed.",
    "Test driver": "The one layer of the tests that knows how to talk to the program, while the tests use only words of the subject.",
  }),
  ...define("delivery-in-depth/how-much-can-it-carry", {
    "Capacity": "The largest throughput at which the response time is still good enough.",
  }),
  ...define("delivery-in-depth/plan-the-release-early", {
    "Recovery point objective": "The amount of data, measured in time, that may be lost at most after a disaster.",
    "Recovery time objective": "The time that a repair may take at most after a disaster.",
    "Continuous deployment": "A way of working in which each change that passes all stages goes to the users without a further decision.",
  }),
  ...define("delivery-in-depth/tables-forwards-and-backwards", {
    "Schema migration": "A numbered script that moves the tables of a database from one version to the next.",
  }),
  ...define("delivery-in-depth/rebuild-while-driving", {
    "Branch by abstraction": "Replacing a large part on main in small steps, behind a common interface for the old and the new part.",
  }),
  ...define("delivery-in-depth/parts-that-fit-together", {
    "Diamond dependency": "A program that needs the same part in two ways, perhaps in two different versions.",
  }),
  ...define("delivery-in-depth/what-a-branch-costs", {
    "Release branch": "A branch that receives only repairs for one release while main goes on.",
  }),
  ...define("delivery-in-depth/measure-the-way", {
    "Deployment rework rate": "The share of releases that nobody had planned, made because of a problem in production.",
  }),
  ...define("delivery-in-depth/next-step-and-proof", {
    "Four eyes": "The rule that whoever wrote a change must not be the only one who lets it pass.",
    "SLSA": "A public scale that says how well the origin of a package is proved and how well its build is protected.",
  }),
  ...define("microservices-in-depth/what-a-small-service-is", {
    "Independent deployability": "A service can be released alone, while all others keep running unchanged.",
  }),
  ...define("microservices-in-depth/the-bill-before-you-split", {
    "Distributed monolith": "Several programs that must still be released together, so they have the costs of services without the gain.",
    "Modular monolith": "One program that is released as a whole but has clear, separated parts inside.",
  }),
  ...define("microservices-in-depth/the-owner-may-say-no", {
    "State machine": "A list of the states a thing can have and of the allowed steps between them.",
    "Pass-through coupling": "A service receives data only to hand it on, so it must change whenever the receiver wants something new.",
  }),
  ...define("microservices-in-depth/finding-the-cuts-with-notes-and-numbers", {
    "Event storming": "A workshop in which people put everything that happens in the business on notes and group them.",
  }),
  ...define("microservices-in-depth/the-first-cut-behind-a-proxy", {
    "Strangler fig pattern": "Replacing an old program step by step by sending one kind of request after another to new services.",
  }),
  ...define("microservices-in-depth/when-the-data-moves-out", {
    "Reporting database": "A second store for readers, filled by the service that owns the data, with a stable form of its own.",
  }),
  ...define("microservices-in-depth/calls-that-fail-in-five-ways", {
    "Omission failure": "You ask or wait for something, and nothing ever comes.",
  }),
  ...define("microservices-in-depth/events-and-the-sick-message", {
    "Poison message": "A message that makes every worker fail that tries to handle it.",
  }),
  ...define("microservices-in-depth/is-this-change-safe", {
    "Sunset header": "A line in an HTTP answer that names the moment from which an address may stop working.",
  }),
  ...define("microservices-in-depth/share-less-and-find-services", {
    "Service catalogue": "A list of all services with owner, purpose and instructions, best made by a script from files beside the code.",
  }),
  ...define("microservices-in-depth/why-not-one-big-transaction", {
    "Prepared transaction": "A transaction that a database has promised to finish, and whose locks stay until somebody decides.",
  }),
  ...define("microservices-in-depth/a-loan-in-steps", {
    "Backward recovery": "Making the finished steps of a process good again after a later step was refused.",
    "Forward recovery": "Continuing a process after a failure by trying the open step again.",
  }),
  ...define("microservices-in-depth/test-only-what-you-own", {
    "Contract stub": "A stand-in for a service whose answers are checked against the same contract as the real one.",
  }),
  ...define("microservices-in-depth/secrets-zones-and-passes", {
    "Audience of a token": "The service for which a token was made; all others must refuse it.",
  }),
  ...define("microservices-in-depth/time-budgets-and-planned-failure", {
    "Time budget": "The time that is left for a request, passed on from service to service.",
  }),
  ...define("microservices-in-depth/is-the-shop-open", {
    "Semantic monitoring": "Checking sentences about the business, such as \"tools can be returned\", instead of single servers.",
    "Clock skew": "The difference between the clocks of two machines, which can put log lines into a wrong order.",
  }),
  ...define("microservices-in-depth/one-screen-many-services", {
    "Backend for frontend": "A small server part that collects and shapes data for exactly one kind of screen.",
  }),
  ...define("microservices-in-depth/who-owns-what", {
    "Internal open source": "People outside a team send changes, and the owners review them and stay responsible.",
    "Paved road": "Ready-made ways that are so convenient that teams choose them freely.",
  }),
  ...define("microservices-in-depth/the-architect-as-town-planner", {
    "Fitness function": "An automatic check that the system still has a quality that you want to keep.",
  }),
  ...define("data-systems-in-depth/waiting-time-measured-honestly", {
    "Tail latency amplification": "The effect that a page which needs many answers is almost always as slow as the slowest of them.",
    "Head-of-line blocking": "One slow request makes all the requests behind it in the queue wait.",
  }),
  ...define("data-systems-in-depth/documents-and-tables-on-trial", {
    "Schema-on-read": "The program that reads the data decides what its structure means, because the database does not check it.",
  }),
  ...define("data-systems-in-depth/any-number-of-steps", {
    "Datalog": "A language in which you write rules, and the system applies them until no new facts appear.",
  }),
  ...define("data-systems-in-depth/sorted-files-and-bloom-filters", {
    "Memtable": "The sorted table in memory that collects new writes before they go to disk as one file.",
    "Sparse index": "An index that holds only every n-th key, which is enough when the file itself is sorted.",
    "Write amplification": "How many bytes reach the disk in total for each byte that the program wanted to store.",
  }),
  ...define("data-systems-in-depth/columns-squeezed-by-hand", {
    "Run-length encoding": "Storing a value once together with the number of times that it is repeated.",
    "Data cube": "A table of sums that were calculated in advance for each combination of some columns.",
  }),
  ...define("data-systems-in-depth/a-record-in-bytes-by-hand", {
    "Varint": "A way to store small numbers in few bytes, where one bit in each byte says whether another byte follows.",
    "Zigzag encoding": "A trick that maps small negative numbers to small positive ones, so that they need few bytes.",
  }),
  ...define("data-systems-in-depth/writer-schema-and-reader-schema", {
    "Backward compatibility": "New programs can read data that old programs wrote.",
    "Forward compatibility": "Old programs can read data that new programs wrote.",
  }),
  ...define("data-systems-in-depth/a-follower-that-lags", {
    "Log sequence number": "The place in the log of PostgreSQL, which shows how far a follower has got.",
    "Monotonic reads": "The promise that a user who has seen a new state never sees an older one afterwards.",
    "Synchronous replication": "The leader confirms a write only after a follower has stored it, too.",
  }),
  ...define("data-systems-in-depth/quorums-under-the-magnifier", {
    "Sloppy quorum": "Other machines accept a write for the ones that cannot be reached, so that enough confirmations come together.",
    "Read repair": "A reader that sees different values writes the newest one back to the copies that are behind.",
  }),
  ...define("data-systems-in-depth/carts-that-merge", {
    "Siblings": "Two values of the same key that were written without knowing of each other and are both kept.",
    "CRDT": "A data type whose copies can be changed separately and always merge to the same result.",
  }),
  ...define("data-systems-in-depth/splitting-with-a-plan", {
    "Salting": "Adding a small random part to a very busy key, so that its writes are spread over several partitions.",
    "Compound key": "A key whose first part chooses the partition and whose second part gives the order inside it.",
  }),
  ...define("data-systems-in-depth/row-versions-you-can-see", {
    "Read skew": "One transaction reads some rows from before a change and others from after it, so that the numbers do not fit.",
    "Snapshot isolation": "Each transaction reads the state of one moment, whatever others change meanwhile.",
  }),
  ...define("data-systems-in-depth/write-skew-in-four-runs", {
    "Exclusion constraint": "A rule in PostgreSQL that forbids two rows which conflict, such as two bookings that overlap.",
  }),
  ...define("data-systems-in-depth/clocks-leases-and-frozen-programs", {
    "Fencing token": "A rising number that comes with a lock, so that the storage can refuse a late owner.",
  }),
  ...define("data-systems-in-depth/does-it-look-like-one-copy", {
    "Strict serializability": "Transactions behave as if they ran one after another, and this order also follows real time.",
  }),
  ...define("data-systems-in-depth/one-log-decides", {
    "Total order broadcast": "A method that delivers the same messages in the same order to all machines.",
    "State machine replication": "Several machines apply the same log with the same rules, so they all reach the same state.",
  }),
  ...define("data-systems-in-depth/joining-files-larger-than-memory", {
    "Merge join": "Joining two sorted inputs by going through both of them once, side by side.",
    "Broadcast join": "Each worker gets the complete small table and joins it with its part of the large one.",
    "Shuffle": "Sending each record to the worker that is responsible for its key, usually the most expensive step of a batch job.",
  }),
  ...define("data-systems-in-depth/two-writes-or-one-log", {
    "Dual write": "A program writes the same change into two systems, which can end up different without any error.",
  }),
  ...define("data-systems-in-depth/money-without-a-common-transaction", {
    "End-to-end argument": "Some guarantees can be given only by the two ends of a connection and not by the network between them.",
  }),
  ...define("data-systems-in-depth/people-behind-the-rows", {
    "Crypto-shredding": "Deleting data that cannot be changed by destroying the key with which it was encrypted.",
    "Feedback loop": "The result of a decision becomes the input of the next decision and makes it stronger.",
  }),
  ...define("java-step-by-step/java-first-program-by-hand", {
    "Compact source file": "A Java file that contains only methods, around which the compiler puts an invisible class.",
    "jshell": "A tool of the JDK that runs single lines of Java at once and shows their results.",
  }),
  ...define("java-step-by-step/java-numbers-to-the-last-bit", {
    "Literal": "A value that stands directly in the source, such as 42 or a text in quotes.",
  }),
  ...define("java-step-by-step/java-text-under-the-microscope", {
    "Surrogate": "One of two `char` values that together stand for a sign with a large number.",
    "Text block": "A text over several lines between three quotes on each side.",
  }),
  ...define("java-step-by-step/java-flow-and-array-puzzles", {
    "Fall-through": "In a switch with colons, running on into the next case because no `break` stopped it.",
  }),
  ...define("java-step-by-step/java-how-classes-are-found", {
    "Class path": "The list of folders and JAR files in which Java looks for classes.",
    "Initializer block": "A pair of braces directly in a class whose code runs before the body of the constructor.",
  }),
  ...define("java-step-by-step/java-jar-files-in-depth", {
    "Manifest": "The text file inside a JAR that holds facts about the archive, such as the main class.",
    "Multi-release JAR": "A JAR that holds different forms of a class for different Java versions.",
  }),
  ...define("java-step-by-step/java-which-method-runs", {
    "Boxing": "Packing a plain number such as an `int` into an object such as an `Integer`.",
  }),
  ...define("java-step-by-step/java-records-sealed-types-step-by-step", {
    "Canonical constructor": "The constructor of a record that takes exactly the parts listed in its head.",
    "Record pattern": "A test that checks for a record and takes its parts out at the same time.",
  }),
  ...define("java-step-by-step/java-lambdas-and-inner-classes-inside", {
    "Effectively final": "Said of a local variable that is set once and never changed, although `final` is not written.",
  }),
  ...define("java-step-by-step/java-reflection-workshop", {
    "Method handle": "A typed reference to a method that is checked once when it is looked up and can then be called quickly.",
  }),
  ...define("java-step-by-step/java-plug-ins-and-proxies", {
    "Service loader": "The part of Java that finds classes for an interface in the JAR files that are present.",
    "Dynamic proxy": "An object, created while the program runs, that receives all calls to an interface in one method.",
  }),
  ...define("java-step-by-step/java-exceptions-by-the-rules", {
    "Shutdown hook": "A thread that Java starts when the program is about to end.",
  }),
  ...define("java-step-by-step/java-logging-without-a-library", {
    "Log handler": "The part of a logging system that writes messages to a place, such as the screen or a file.",
  }),
  ...define("java-step-by-step/java-generics-behind-the-curtain", {
    "Bridge method": "A hidden method from the compiler that passes a call on to the method with the exact types.",
  }),
  ...define("java-step-by-step/java-lists-sets-and-queues-inside", {
    "Load factor": "The share of a hash table that may be filled before it grows.",
  }),
  ...define("java-step-by-step/java-threads-that-wait-and-hang", {
    "Reentrant lock": "A lock that its present owner may take again without waiting for itself.",
  }),
  ...define("java-step-by-step/java-workers-queues-and-futures", {
    "Blocking queue": "A queue that makes a thread wait while it is full or empty.",
    "Work stealing": "Idle workers take waiting pieces from the lists of busy workers.",
  }),
  ...define("java-step-by-step/java-write-an-annotation-processor", {
    "Annotation processor": "A class that the compiler calls to read annotations and to write further source files.",
  }),
  ...define("java-step-by-step/java-modules-built-by-hand", {
    "Module path": "The list of places in which Java looks for modules.",
    "Automatic module": "A JAR without a module description that is used as a module because of its place on the module path.",
  }),
  ...define("java-step-by-step/java-forms-dialogs-and-keys-in-swing", {
    "Modal dialog": "A dialog that blocks the other windows until it is closed.",
  }),
  ...define("software-design/three-signs-of-complexity", {
    "Change amplification": "One small change of an idea needs edits in many places of the code.",
    "Cognitive load": "The amount that you must know before you can do a task safely.",
    "Unknown unknowns": "Things you should know for a change, although nothing tells you that they exist.",
    "Obscurity": "Something important about the code cannot be seen.",
  }),
  ...define("software-design/one-general-method-for-many-needs", {
    "General-purpose code": "Code that serves many uses, also some that nobody has planned.",
    "Special-purpose code": "Code that is made for one use, such as a single button.",
    "False abstraction": "A simple view that hides something its users really need to know.",
  }),
  ...define("software-design/special-code-up-or-down", {
    "Device driver": "A module that translates general requests into the language of one device.",
  }),
  ...define("software-design/make-special-cases-disappear", {
    "Special case": "A situation that the normal code cannot handle, so it gets code of its own.",
    "Neutral value": "A start value that changes nothing, such as 0 for adding or an empty text for joining.",
  }),
  ...define("software-design/split-or-keep-together", {
    "Entangled methods": "Methods that you cannot understand one at a time.",
  }),
  ...define("software-design/comments-that-save-reading", {
    "Interface comment": "Text above a method that tells callers all they need, without describing the inside.",
    "Docstring": "A text at the start of a Python function that stays with it and is shown by the command help.",
    "Doctest": "A Python tool that runs the examples in a docstring and compares the results.",
  }),
  ...define("software-design/decide-what-matters", {
    "Leverage in design": "One fact or one method that settles many questions at once.",
  }),
  ...define("networking-in-depth/delay-in-milliseconds", {
    "Round-trip time": "The time from sending a packet until its answer is back, short RTT.",
    "Store and forward": "A router receives a packet completely before it sends it on.",
    "Bandwidth-delay product": "Rate times delay, which is the amount of data that is on its way inside a line at one moment.",
  }),
  ...define("networking-in-depth/queues-you-can-measure", {
    "Bottleneck": "The narrowest place of a way, which sets the rate for the whole.",
    "Bufferbloat": "Long delay caused by buffers that are too large and are allowed to fill up.",
  }),
  ...define("networking-in-depth/one-page-three-versions-of-http", {
    "Multiplexing": "Mixing the pieces of several conversations on one connection.",
    "0-RTT": "Sending a request in the very first packet, protected by a key from an earlier visit.",
  }),
  ...define("networking-in-depth/mail-that-proves-its-sender", {
    "SPF": "A DNS record that lists which servers may send mail for a domain.",
    "DKIM": "A signature on a mail that is checked with a public key from the DNS of the signing domain.",
    "DMARC": "A DNS record that ties SPF and DKIM to the visible sender and says what to do with mail that fails.",
  }),
  ...define("networking-in-depth/a-dns-question-byte-by-byte", {
    "Glue record": "The address of a name server that the level above hands out, because it could not be found otherwise.",
    "Cache poisoning": "Bringing a false answer into the memory of a DNS resolver.",
    "DNSSEC": "Signatures on DNS records that let a resolver notice changed answers.",
  }),
  ...define("networking-in-depth/reliable-delivery-from-nothing", {
    "Acknowledgement": "A message that says which data has arrived, short ACK.",
    "Stop-and-wait": "A protocol that sends the next packet only after the last one was confirmed.",
  }),
  ...define("networking-in-depth/a-window-that-fills-the-line", {
    "Cumulative ACK": "A confirmation that covers everything up to a certain point.",
  }),
  ...define("networking-in-depth/tcp-with-real-numbers", {
    "Selective acknowledgement": "A TCP option, short SACK, that reports later pieces that have arrived behind a gap.",
    "MSS": "The largest amount of data that one TCP segment carries, usually 1,460 bytes.",
    "Fast retransmit": "Sending a lost segment again after three repeated confirmations, without waiting for the clock.",
    "Delayed ACK": "Waiting a short moment before confirming, so that the confirmation can ride along with data.",
    "Nagle's rule": "TCP holds back a small piece of data while an earlier one is not yet confirmed.",
    "Flow control": "The receiver limits the sender to the amount for which it still has room.",
  }),
  ...define("networking-in-depth/finding-a-fair-speed", {
    "Slow start": "The first phase of a TCP connection, in which the window doubles in each round trip.",
    "Congestion window": "The amount of unconfirmed data that a sender allows itself, so that it does not overload the network.",
    "CUBIC": "The usual congestion control of today, which grows along a curve of time since the last loss.",
    "BBR": "A congestion control that measures the rate and the shortest round trip in place of waiting for loss.",
  }),
  ...define("networking-in-depth/inside-an-ip-packet", {
    "Path MTU discovery": "Finding the largest packet that fits through all lines of a way.",
  }),
  ...define("networking-in-depth/cutting-address-space", {
    "Route aggregation": "Writing several neighbouring networks as one shorter prefix.",
  }),
  ...define("networking-in-depth/shared-addresses-and-ipv6", {
    "STUN": "A service that tells a device under which public address and port it is seen.",
    "TURN": "A server that passes on the packets of two devices that cannot reach each other directly.",
    "SLAAC": "The way in which an IPv6 device builds its own address from the prefix that the router announces.",
    "NAT64": "A gateway through which devices with only IPv6 reach servers with only IPv4.",
  }),
  ...define("networking-in-depth/routes-from-a-map", {
    "Link state": "A family of routing methods in which every router gets the whole map and calculates alone.",
  }),
  ...define("networking-in-depth/routes-from-rumours", {
    "Distance vector": "A family of routing methods in which routers only tell their neighbours how far each target is.",
    "Count to infinity": "Two routers trust each other's old knowledge and raise the distance of a dead target step by step.",
    "Poisoned reverse": "Telling a neighbour that a target cannot be reached if the own way leads through this neighbour.",
  }),
  ...define("networking-in-depth/routes-between-companies", {
    "AS path": "The list of networks that a BGP route goes through.",
    "Route leak": "A network passes on routes that it should have kept to itself, and draws foreign traffic to it.",
    "ROA": "A signed statement that says which network may announce a block of addresses.",
  }),
  ...define("networking-in-depth/programmable-switches-and-equal-paths", {
    "Data plane": "The part of a router that moves packets by a finished table.",
    "ECMP": "Spreading flows over several equally good ways with a hash.",
    "VXLAN": "Ethernet frames packed into UDP, so that a local network can span many racks.",
    "Oversubscription": "The ratio between what the servers of a rack could send and what the lines out of it can carry.",
  }),
  ...define("networking-in-depth/frames-and-check-bits", {
    "Forward error correction": "Extra data with which the receiver repairs damage without asking again.",
  }),
  ...define("networking-in-depth/switches-that-learn", {
    "Broadcast storm": "Frames that circle and multiply between switches until all lines are full.",
    "Spanning tree": "A choice of lines that connects all switches without a circle.",
    "Trunk": "A line between switches that carries several VLANs, with a tag on each frame.",
  }),
  ...define("networking-in-depth/many-speakers-one-channel", {
    "Frame aggregation": "Sending many Wi-Fi frames in one go, so that the pauses count less.",
  }),
  ...define("networking-in-depth/radio-by-numbers", {
    "SNR": "The ratio of signal to noise, usually given in decibels.",
    "Proportional fair": "A way to share a cell that gives each phone time, and prefers moments with a good signal.",
  }),
  ...define("networking-in-depth/records-nobody-can-change", {
    "AEAD": "Encryption that also notices every change, in one step.",
  }),
  ...define("networking-in-depth/finding-the-faulty-layer", {
    "Flow record": "A short note on who talked with whom, when and how much, without the content.",
    "Streaming telemetry": "Devices send their measured values by themselves at short intervals.",
  }),
  ...define("interview-problems/numbers-made-of-bits", {
    "Parity": "Whether the number of ones in a row of bits is odd or even.",
    "Rejection sampling": "Drawing at random and drawing again if the result does not fit, so that the rest stays fair.",
  }),
  ...define("interview-problems/orders-and-random-picks", {
    "Permutation": "One possible order of all elements.",
  }),
  ...define("interview-problems/texts-with-odd-rules", {
    "Pruning": "Cutting off a branch of a search as soon as it surely cannot succeed.",
  }),
  ...define("interview-problems/rewiring-lists", {
    "Helper node": "An extra node in front of a list, so that the first real node needs no special case.",
  }),
  ...define("interview-problems/trees-without-a-stack", {
    "Postorder": "The order of a tree walk that lists both children before their parent.",
    "Preorder": "The order of a tree walk that lists a node before its children.",
    "Inorder": "The order of a tree walk that lists the left side, then the node, then the right side.",
  }),
  ...define("interview-problems/searching-beyond-sorted-lists", {
    "Exponential search": "Doubling the step until the value is passed, and then searching the last step by halving.",
  }),
  ...define("interview-problems/maps-that-remember-places", {
    "Zobrist hashing": "Hashing a board as the XOR of random numbers, so that one move changes only a few of them.",
  }),
  ...define("interview-problems/sort-first-then-think", {
    "Exchange argument": "A proof that swaps parts of any best solution step by step until it becomes ours, without making it worse.",
    "Max-min fairness": "Sharing in which small wishes are met completely and the rest is divided equally among the larger ones.",
  }),
  ...define("interview-problems/recursion-that-builds", {
    "Catalan numbers": "The series 1, 1, 2, 5, 14, 42, which counts for example the shapes of binary trees.",
    "Gray code": "A list of all bit texts in which neighbours differ in exactly one bit.",
  }),
  ...define("interview-problems/graphs-in-disguise", {
    "Bipartite graph": "A graph whose nodes fit into two groups so that every edge joins different groups.",
    "Iterative deepening": "Searching with a limit on the depth that grows by one after each failed search.",
  }),
  ...define("interview-problems/threads-that-share", {
    "Barrier": "A meeting point where threads wait until all of them have arrived.",
    "Livelock": "Threads that react to each other all the time but never get their work done.",
    "Starvation": "A thread that waits for ever because others are always served first.",
  }),
  ...define("interview-problems/drawing-large-systems", {
    "PageRank": "A measure for the importance of a page, based on the importance of the pages that link to it.",
  }),
  ...define("interview-problems/questions-about-java-and-tools", {
    "Duck typing": "Accepting any object that has the needed methods, without asking for its type.",
  }),
  ...define("algorithms-with-proof/loops-you-can-trust", {
    "Loop invariant": "A sentence about a loop that is true before every round and, at the end, says that the goal is reached.",
  }),
  ...define("algorithms-with-proof/count-every-line", {
    "Inversion": "A pair of values in a list in which the larger one stands before the smaller one.",
  }),
  ...define("algorithms-with-proof/guess-and-prove", {
    "Geometric sum": "A sum in which each part is the same fraction or multiple of the part before.",
    "Substitution method": "Proving a guessed running time by putting it into the recurrence and using it for all smaller sizes.",
  }),
  ...define("algorithms-with-proof/master-method-proved", {
    "Master theorem": "A rule that compares the work of the top level with the number of leaves to solve many recurrences.",
  }),
  ...define("algorithms-with-proof/counting-with-yes-and-no", {
    "Indicator": "A number that is 1 if something happens and 0 if not, so its average is the probability.",
    "Harmonic number": "The sum 1 + 1/2 + 1/3 and so on up to 1/n, which is close to the natural logarithm of n.",
  }),
  ...define("algorithms-with-proof/limits-by-questions", {
    "Decision tree": "A picture of all questions that a program can ask, in which each end is one possible result.",
  }),
  ...define("algorithms-with-proof/the-middle-for-sure", {
    "Median of medians": "A careful choice of pivot from groups of five that always leaves at most about seven tenths of the values.",
    "Weighted median": "The place where the weights on the left are less than half of the total and those on the right at most half.",
  }),
  ...define("algorithms-with-proof/hashing-with-promises", {
    "Universal hashing": "Choosing the hash function at random from a family in which any two keys rarely collide.",
    "Perfect hashing": "A table for keys known in advance in which no two keys ever share a place.",
  }),
  ...define("algorithms-with-proof/how-high-can-a-tree-be", {
    "Black height": "The number of black nodes on each way from a node of a red-black tree down to an empty place.",
  }),
  ...define("algorithms-with-proof/extra-facts-in-a-tree", {
    "Treap": "A search tree by key that is also a heap by random priorities, which keeps it flat on average.",
    "Interval tree": "A search tree of time spans in which each node also knows the latest end below it.",
    "Order-statistic tree": "A search tree in which each node knows how many keys are below it, so ranks are found quickly.",
  }),
  ...define("algorithms-with-proof/tables-with-proof", {
    "Optimal substructure": "The property that a best solution is made of best solutions of smaller problems.",
  }),
  ...define("algorithms-with-proof/when-greedy-must-work", {
    "Matroid": "A family of allowed sets with two rules that make the greedy choice right for all weights.",
  }),
  ...define("algorithms-with-proof/cost-over-time-proved", {
    "Potential function": "A number that says how much work has been paid in advance by earlier cheap operations.",
  }),
  ...define("algorithms-with-proof/lazy-heaps-counted", {
    "Binomial tree": "A tree of order k made from two trees of order k - 1, so it has exactly 2 to the power k nodes.",
  }),
  ...define("algorithms-with-proof/joining-groups-proved", {
    "Union by rank": "Joining two trees by hanging the one with the smaller rank below the other.",
    "Path compression": "After a search in union-find, letting all visited things point directly to the top.",
    "Iterated logarithm": "How often you can take the logarithm of a number until the result is at most 1, written lg*.",
  }),
  ...define("advanced-algorithms/reading-the-mathematics", {
    "Telescoping sum": "A sum in which each part cancels a piece of the next, so only the two ends remain.",
    "Equivalence relation": "A relation that is reflexive, symmetric and transitive, and so cuts a set into separate groups.",
  }),
  ...define("advanced-algorithms/why-relaxation-works", {
    "Edge relaxation": "Testing whether the way over an edge is shorter than the best known distance, and storing it if so.",
    "Negative circle": "A circle in a graph whose weights add up to less than 0, so that no shortest way exists behind it.",
  }),
  ...define("advanced-algorithms/difference-constraints", {
    "Difference constraint": "A rule that limits the difference of two unknowns, such as x2 - x1 <= 5.",
  }),
  ...define("advanced-algorithms/shortest-path-puzzles", {
    "Minimum mean cycle": "The circle in a graph with the smallest average weight per edge.",
  }),
  ...define("advanced-algorithms/all-pairs-min-plus", {
    "Min-plus product": "A matrix product in which times becomes plus and plus becomes minimum, used for shortest distances.",
  }),
  ...define("advanced-algorithms/max-flow-min-cut-proof", {
    "Residual network": "The room that is left on each edge of a flow, together with the flow that can still be undone.",
  }),
  ...define("advanced-algorithms/push-relabel", {
    "Preflow": "A flow in which nodes may for a while receive more than they send.",
  }),
  ...define("advanced-algorithms/modelling-with-flows", {
    "Integrality theorem": "If all capacities are whole numbers, there is a maximum flow in whole numbers.",
    "Hall's theorem": "All workers can get different jobs exactly if each group of workers together knows at least as many jobs as it has people.",
  }),
  ...define("advanced-algorithms/lu-by-hand", {
    "Schur complement": "The smaller matrix that remains after one step of elimination.",
    "Positive definite": "A symmetric matrix A for which x times A times x is above 0 for each x that is not all zeros.",
  }),
  ...define("advanced-algorithms/least-squares-proved", {
    "Normal equations": "The equations that say that the error of the best fit is at a right angle to each column of the table.",
    "Badly conditioned": "A problem in which a tiny change of the input changes the answer strongly.",
  }),
  ...define("advanced-algorithms/duality-certificates", {
    "Dual problem": "The mirror of a linear program, which looks for the best mixture of its limits.",
    "Complementary slackness": "In a best solution, each limit is completely used or has the price 0.",
  }),
  ...define("advanced-algorithms/fourier-from-the-inside", {
    "Root of unity": "A number whose n-th power is 1, used as a special point in the Fourier transform.",
    "Bit reversal": "Reading the binary digits of a position backwards, which gives the start order of a Fourier transform in loops.",
  }),
  ...define("advanced-algorithms/exact-products-and-counting", {
    "Toeplitz matrix": "A matrix with equal numbers along each diagonal from upper left to lower right.",
  }),
  ...define("advanced-algorithms/equations-on-a-clock", {
    "Modular inverse": "The number that gives the remainder 1 when multiplied by a given number.",
  }),
  ...define("advanced-algorithms/primes-by-witnesses", {
    "Carmichael number": "A composite number that passes the simple Fermat test for each base without a common divisor.",
  }),
  ...define("advanced-algorithms/borders-and-fingerprints", {
    "Border of a word": "A part that stands both at the beginning and at the end of a word, but is not the whole word.",
  }),
  ...define("advanced-algorithms/where-hardness-comes-from", {
    "co-NP": "The class of yes-or-no questions for which the answer no has a short proof that is quickly checked.",
  }),
  ...define("advanced-algorithms/translations-that-prove-hardness", {
    "Gadget": "A small building block in a translation between problems that imitates one part, such as a variable or a clause.",
  }),
  ...define("advanced-algorithms/near-the-best-with-proof", {
    "LP relaxation": "A linear program that allows fractions where the real question demands whole numbers.",
    "Approximation factor": "A proved limit for how many times worse than the best an answer can be.",
  }),
  ...define("web-security-in-depth/a-login-that-cannot-be-phished", {
    "Passkey": "A pair of keys that replaces a password, where the private key stays on the device and works only for the real site.",
    "WebAuthn": "The web standard with which a browser and a server use passkeys.",
    "Phishing": "Luring people to a copy of a site so that they type in their password or code there.",
    "Replay attack": "Sending a recorded, once valid message again to get its effect a second time.",
  }),
  ...define("web-security-in-depth/checking-a-password-well", {
    "Password spraying": "Trying one common password on very many accounts, so that no single account shows many failures.",
    "Argon2id": "A password hash function that needs memory and time on purpose, so that guessing is expensive.",
  }),
  ...define("web-security-in-depth/sessions-under-your-own-control", {
    "Cookie prefix __Host-": "A beginning of a cookie name that makes the browser accept the cookie only for one host and only over HTTPS.",
  }),
  ...define("web-security-in-depth/rights-as-a-table-of-tests", {
    "Rights table": "A table of functions and roles that says who may do what and serves as a test at the same time.",
  }),
  ...define("web-security-in-depth/values-that-never-become-commands", {
    "Bound value": "A value that is sent to the database apart from the query, so it can never become part of the command.",
    "Second-order injection": "An injection where the text was stored correctly and does harm later, when another query glues it in.",
  }),
  ...define("web-security-in-depth/talking-to-other-parts-of-the-system", {
    "Option injection": "A value that starts with a dash and is read by a called program as an option.",
  }),
  ...define("web-security-in-depth/when-the-server-fetches-an-address", {
    "Pinned address": "The network number that was checked and is then used for the connection, without a second look-up.",
  }),
  ...define("web-security-in-depth/rules-that-hold-in-any-order", {
    "Property-based testing": "Writing down what must always be true and letting the computer try many random cases.",
  }),
  ...define("web-security-in-depth/text-that-stays-text-on-the-page", {
    "Output encoding": "Writing characters in a form that the reader of this place sees as text and not as a command.",
  }),
  ...define("web-security-in-depth/a-second-wall-in-the-browser", {
    "Trusted Types": "A browser rule that stops plain text from being given to dangerous functions such as innerHTML.",
  }),
  ...define("web-security-in-depth/requests-that-nobody-wanted", {
    "Sec-Fetch-Site": "A request header in which the browser says whether a request came from the same origin, the same site or a foreign site.",
  }),
  ...define("web-security-in-depth/borders-between-sites", {
    "Same-origin policy": "The browser rule that a page may not read answers from another scheme, host or port without permission.",
    "Open redirect": "A page that sends visitors on to any address given in the request, also to a foreign one.",
  }),
  ...define("web-security-in-depth/the-native-parts-below-your-program", {
    "Fuzzing": "Feeding a function with very many random or changed inputs and watching for errors.",
    "AddressSanitizer": "A compiler option that makes a C or C++ program stop at each wrong access to memory.",
  }),
  ...define("web-security-in-depth/many-customers-in-one-system", {
    "Multi-tenancy": "Several customers share one running program and must never see each other's data.",
    "Row level security": "Rules inside the database that decide for each row who may see or change it.",
  }),
  ...define("web-security-in-depth/a-server-that-offers-little", {
    "Web application firewall": "A filter in front of a web application that stops requests that look like known attacks.",
  }),
  ...define("dsa-problem-notebook/circles-and-counting-out", {
    "Circular list": "A linked list whose last node points back to the first one.",
    "Counting-out game": "A puzzle in which every k-th person in a circle leaves until one is left.",
  }),
  ...define("dsa-problem-notebook/lists-with-clever-nodes", {
    "XOR list": "A two-way list that stores one mixed link per node, from which one neighbour gives the other.",
    "Unrolled list": "A linked list whose nodes each hold a small array of values.",
  }),
  ...define("dsa-problem-notebook/queues-bent-and-folded", {
    "Ring buffer": "An array used as a circle, so that a queue can go on at the front when the end is reached.",
  }),
  ...define("dsa-problem-notebook/trees-floor-by-floor", {
    "Half node": "A node of a binary tree with exactly one child.",
    "Full node": "A node of a binary tree with two children.",
  }),
  ...define("dsa-problem-notebook/trees-in-other-clothes", {
    "First child, next sibling": "A way to store a tree with any number of children by using two links per node.",
    "Parent array": "A tree stored as an array that holds the number of the parent for each node.",
    "Expression tree": "A formula as a tree, with signs as inner nodes and numbers or names as leaves.",
  }),
  ...define("dsa-problem-notebook/search-tree-questions", {
    "Floor and ceiling of a key": "The largest stored key that is not above x, and the smallest that is not below x.",
  }),
  ...define("dsa-problem-notebook/threads-through-a-tree", {
    "Threaded tree": "A binary tree whose empty links point to the next or the previous node in order.",
  }),
  ...define("dsa-problem-notebook/heap-questions", {
    "Lazy deletion": "To mark an item as gone and remove it only when it is met later.",
  }),
  ...define("dsa-problem-notebook/how-many-graphs", {
    "Planar graph": "A graph that can be drawn on paper so that no two edges cross.",
    "Isomorphic graphs": "Two graphs that become equal if you only rename the nodes of one of them.",
    "Degree of a node": "The number of edges that end at a node.",
  }),
  ...define("dsa-problem-notebook/one-way-plans", {
    "DAG": "A graph with arrows in which no way leads back to its beginning.",
  }),
  ...define("dsa-problem-notebook/every-street-every-town", {
    "Euler circuit": "A round trip through a graph that uses each edge exactly once.",
    "Hamilton tour": "A round trip through a graph that visits each node exactly once.",
    "NP-hard": "At least as hard as every problem whose yes answers can be checked quickly.",
  }),
  ...define("dsa-problem-notebook/words-in-a-three-way-tree", {
    "Ternary search tree": "A tree for words in which each node holds one letter and has ways for smaller, equal and larger letters.",
    "Suffix tree": "A tree of all endings of a text, in which chains without a fork are joined into one edge.",
  }),
  ...define("dsa-problem-notebook/valleys-peaks-and-far-pairs", {
    "Local minimum": "A place whose value is not higher than the values of its neighbours.",
  }),
];
