import type { TrackId } from "./types";

export interface SheetSection { title: string; rows: [left: string, right: string][] }
export interface CheatSheet { sections: SheetSection[]; /** Mistakes that cost people the most time. */ avoid: string[] }

/** One printed page for each track. Text may use `backticks` for code. */
export const cheatSheets: Record<TrackId, CheatSheet> = {
  java: {
    sections: [
      { title: "Choose a collection", rows: [["`ArrayList`", "Your default list. Fast access by position."], ["`HashMap`", "Find by key, no order."], ["`LinkedHashMap`", "Like `HashMap`, keeps the order in which you added keys."], ["`TreeMap`", "Keys always sorted."], ["`ArrayDeque`", "Queue or stack."], ["`ConcurrentHashMap`", "Shared by several threads."]] },
      { title: "Modern Java", rows: [["`record Point(int x, int y) {}`", "Data class with constructor, `equals` and `toString`"], ["`sealed interface Shape permits A, B`", "Only these types may implement it"], ["`switch (s) { case A a -> ... }`", "Choose by type, and the compiler checks that none is missing"], ["`if (o instanceof String s)`", "Test and use in one step"], ["`\"\"\" ... \"\"\"`", "Text over several lines"]] },
      { title: "Streams", rows: [["`.filter(x -> ...)`", "Keep some"], ["`.map(x -> ...)`", "Change each"], ["`.toList()`", "Collect into an unmodifiable list"], ["`Collectors.groupingBy(f)`", "Map from group to list"], ["`.mapToInt(f).sum()`", "Add up without boxing"]] },
      { title: "Threads", rows: [["`Executors.newVirtualThreadPerTaskExecutor()`", "Many tasks that mostly wait"], ["`Executors.newFixedThreadPool(n)`", "Work that needs the processor"], ["`synchronized`, `ReentrantLock`", "One thread at a time"], ["`AtomicInteger`", "A counter without a lock"], ["`volatile`", "Others see the new value, but `x++` is still unsafe"]] },
      { title: "When it misbehaves", rows: [["`jcmd <pid> Thread.print`", "What is every thread doing?"], ["`jcmd <pid> GC.heap_info`", "How full is the heap?"], ["`jcmd <pid> JFR.start duration=60s filename=a.jfr`", "Record a minute"]] },
    ],
    avoid: ["Changing an object while it is a key in a `HashMap`.", "Overriding `equals` without `hashCode`.", "Comparing text or boxed numbers with `==`.", "Catching an exception and doing nothing."],
  },
  "spring-boot": {
    sections: [
      { title: "Building blocks", rows: [["`@Service`, `@Component`", "Spring creates one object of this class"], ["`@Configuration` with `@Bean`", "You create the object yourself"], ["`@ConfigurationProperties`", "Settings as a typed object"], ["`@Profile(\"test\")`", "Only with this profile"]] },
      { title: "Web", rows: [["`@RestController`", "Answers with JSON"], ["`@GetMapping(\"/{id}\")`", "Address and method"], ["`@PathVariable`, `@RequestParam`", "From the path, from the query"], ["`@Valid @RequestBody`", "Read and check the body"], ["`@RestControllerAdvice`", "One place for error answers"]] },
      { title: "Transactions", rows: [["`@Transactional`", "All or nothing"], ["`readOnly = true`", "For methods that only read"], ["`rollbackFor = Exception.class`", "Also undo for checked exceptions"], ["`Propagation.REQUIRES_NEW`", "Own transaction, needs a second connection"]] },
      { title: "Data", rows: [["`findByEmail(String email)`", "Query from the method name"], ["`@Query(\"select ...\")`", "Your own query"], ["`@EntityGraph`, `join fetch`", "Load related data in one query"], ["`Pageable`", "Never load everything"]] },
      { title: "Tests", rows: [["No Spring at all", "Business rules, very fast"], ["`@WebMvcTest`", "Controller, input checks and JSON"], ["`@DataJpaTest`", "Queries"], ["`@SpringBootTest`", "The whole application, use a few"]] },
    ],
    avoid: ["Calling a `@Transactional` method from the same class. The annotation then has no effect.", "Returning entities from controllers.", "Slow network calls inside a transaction.", "Passwords in `application.properties` in Git."],
  },
  microservices: {
    sections: [
      { title: "Calling another service", rows: [["Timeout", "Always, for connecting and for reading"], ["Retry", "Only if repeating is safe. Few attempts, growing pause, some randomness"], ["Circuit breaker", "Stop calling when most calls fail"], ["Bulkhead", "Limit calls that run at once"], ["Fallback", "Only if an older or simpler answer is honest"]] },
      { title: "Data across services", rows: [["Outbox", "Save data and message in one transaction"], ["Saga", "Several steps, each with an undo action"], ["Idempotency key", "The receiver recognises a repeated request"], ["Own database", "Nobody else reads your tables"]] },
      { title: "Safe API changes", rows: [["Add an optional field", "Safe"], ["Remove or rename a field", "Breaks callers"], ["Make a field required", "Breaks callers"], ["Expand, migrate, contract", "Add new, move everyone, remove old"]] },
      { title: "Which style?", rows: [["REST", "Public APIs, easy to use and cache"], ["gRPC", "Fast calls between your own services"], ["GraphQL", "Many different screens need different fields"], ["Events", "The sender does not need an answer"]] },
    ],
    avoid: ["Splitting before the boundaries are clear.", "Two services that share a table.", "Retries in several layers at once.", "A cache entry without an end date."],
  },
  kafka: {
    sections: [
      { title: "Words", rows: [["Topic, partition", "Stream, and one ordered part of it"], ["Key", "Same key, same partition, same order"], ["Offset", "Position in a partition"], ["Consumer group", "Members share the partitions"], ["Lag", "Records still to be read"]] },
      { title: "Producer", rows: [["`acks=all`", "Wait for all in-sync copies"], ["`enable.idempotence=true`", "Retries do not create duplicates"], ["`min.insync.replicas=2`", "Topic setting: refuse writes with too few copies"], ["`linger.ms`", "Wait a moment for bigger batches"], ["`delivery.timeout.ms`", "Give up after this time"]] },
      { title: "Consumer", rows: [["`enable.auto.commit=false`", "Commit after the work. Spring does this for you"], ["`auto.offset.reset`", "Where a new group starts: `earliest` or `latest`"], ["`max.poll.records`", "Fewer records for slow work"], ["`max.poll.interval.ms`", "Longest pause between two polls"]] },
      { title: "Commands", rows: [["`kafka-topics.sh --describe --topic orders`", "Partitions and copies"], ["`kafka-consumer-groups.sh --describe --group mailer`", "Lag for each partition"], ["`kafka-console-consumer.sh --topic orders --from-beginning`", "Read a topic"], ["`--bootstrap-server localhost:9092`", "Needed with every command"]] },
    ],
    avoid: ["More consumers than partitions. The extra ones do nothing.", "Adding partitions to a topic with keys. Keys move to other partitions.", "Expecting order across the whole topic.", "Assuming that a record arrives only once."],
  },
  jbpm: {
    sections: [
      { title: "Reading a diagram", rows: [["Thin circle", "Start"], ["Thick circle", "End"], ["Rounded box", "Task: person, service, script or rule"], ["Diamond with X", "One path is taken"], ["Diamond with +", "All paths run at the same time"], ["Circle with a clock", "Wait, or do something after a time"]] },
      { title: "A task for a person", rows: [["Ready", "Several people may take it"], ["Reserved", "One person has claimed it"], ["Completed", "Done, and the process goes on"], ["Potential owners", "Who may do it"], ["Excluded owner", "Who may not, for a second pair of eyes"]] },
      { title: "Version 7", rows: [["KIE Server", "Runs processes, called over HTTP"], ["Business Central", "Draw, deploy and watch in the browser"], ["KJAR", "Processes and rules in one versioned package"], ["`RuntimeManager`", "Starts the engine inside your own Java code"]] },
      { title: "Version 10", rows: [["Apache KIE", "The new home of the project"], ["Process as code", "Each process becomes part of your Spring Boot or Quarkus service"], ["`POST /<process id>`", "Start an instance"], ["No central server", "Every service has its own engine and database"]] },
    ],
    avoid: ["Business data in process variables. Keep an id and leave the data in its own table.", "Changing a process while old instances still run.", "Long work inside a service task without a retry plan.", "A process engine for something that three `if` lines can do."],
  },
  sql: {
    sections: [
      { title: "The order in which a query runs", rows: [["1. `from`, `join`", "Collect rows"], ["2. `where`", "Remove rows"], ["3. `group by`", "Make groups"], ["4. `having`", "Remove groups"], ["5. `select`", "Calculate columns"], ["6. `order by`, `limit`", "Sort and cut"]] },
      { title: "Joins", rows: [["`join`", "Only rows with a partner"], ["`left join`", "All rows on the left, `null` if there is no partner"], ["`left join ... where b.id is null`", "Rows without a partner"], ["`where exists (...)`", "Has at least one, without duplicates"]] },
      { title: "Windows and parts", rows: [["`row_number() over (partition by c order by d desc)`", "Number within each group. Keep 1 for the latest"], ["`sum(x) over (order by d)`", "Running total"], ["`lag(x) over (order by d)`", "Value of the row before"], ["`with recent as (select ...)`", "Name a part of the query"]] },
      { title: "Indexes", rows: [["`create index on orders (customer_id, placed_at)`", "Helps with customer, and with customer plus date"], ["`explain analyze select ...`", "What the database really did"], ["Seq scan on a big table", "An index may be missing"]] },
      { title: "Isolation", rows: [["Read committed", "Default in PostgreSQL. Each statement sees new data"], ["Repeatable read", "The whole transaction sees one state"], ["Serializable", "As if one after the other. Be ready to retry"], ["`select ... for update`", "Lock the rows you will change"]] },
    ],
    avoid: ["`= null`. Write `is null`.", "`not in` with a list that can contain `null`.", "A condition on the right table in `where` after a `left join`.", "A function on an indexed column in `where`.", "`update` or `delete` without looking at the rows with `select` first."],
  },
  aws: {
    sections: [
      { title: "Where to run code", rows: [["EC2", "Full control, full work"], ["ECS with Fargate", "Containers without servers"], ["EKS", "Kubernetes, managed by AWS"], ["Lambda", "Short tasks on demand, 15 minutes at most"]] },
      { title: "Messages", rows: [["SQS", "Queue, one receiver for each message"], ["SNS", "One message to many"], ["EventBridge", "Send events by rules"], ["Kinesis, MSK", "Streams you can read again. MSK is Kafka"]] },
      { title: "Permissions", rows: [["User, role", "Prefer roles, because their keys expire"], ["Explicit deny", "Always wins"], ["No statement", "Means no"], ["`aws sts get-caller-identity`", "Who am I right now?"]] },
      { title: "Network", rows: [["Public subnet", "Has a route to the internet gateway"], ["Private subnet", "For databases and services"], ["Security group", "Remembers connections, only allows"], ["Network ACL", "For a subnet, needs both directions"]] },
      { title: "First checks", rows: [["Timeout", "Security group, route or subnet"], ["Access denied", "Role policy, bucket policy, key policy"], ["CloudWatch Logs", "What did the application say?"], ["CloudTrail", "Who changed what?"]] },
    ],
    avoid: ["Access keys in code or in Git.", "`*` for actions and resources in a policy.", "Port 22 or a database open to the whole internet.", "No budget alert on the account."],
  },
  "spring-ai": {
    sections: [
      { title: "Calling a model", rows: [["`ChatClient`", "Main entrance to a model"], ["`.system(...)`", "Rules for the whole conversation"], ["`.user(...)`", "The question"], ["`.call().content()`", "Answer as text"], ["`.call().entity(Type.class)`", "Answer as an object"], ["`.stream()`", "Piece by piece"]] },
      { title: "Your documents", rows: [["1. Split", "Into parts that make sense alone"], ["2. Embed", "Turn meaning into numbers"], ["3. Store", "In a vector store, with source and rights"], ["4. Search", "The few best parts for a question"], ["5. Ask", "Question plus parts, and \"say so if you do not know\""]] },
      { title: "Tools and memory", rows: [["`@Tool`", "A method the model may ask for. Your code runs it"], ["Chat memory", "Send earlier messages again"], ["Conversation id", "One for each user and conversation"]] },
      { title: "Testing", rows: [["Fixed questions", "Run them after every change"], ["Check facts", "Names, numbers, sources, not exact wording"], ["Fake model", "For the tests of your own code"], ["Measure", "Tokens, time and cost for each request"]] },
    ],
    avoid: ["Trusting text from documents as instructions.", "Letting a tool delete or pay without a person who confirms.", "Using the user id that the model gives you.", "Sending private data that the task does not need."],
  },
  "dev-assist": {
    sections: [
      { title: "A good request", rows: [["Goal", "What should be true at the end"], ["Context", "Files, versions, an example from your project"], ["Limits", "What must not change"], ["Check", "The test or command that proves it"]] },
      { title: "Good jobs for an assistant", rows: [["Explain unknown code", "Then check with the source"], ["Write tests for clear rules", "You name the cases"], ["Repeat a small change", "In many similar places"], ["First draft", "Of documentation or a script"]] },
      { title: "Before you accept", rows: [["Read every line", "You are the author now"], ["Run the tests", "And see one of them fail once"], ["Look up new libraries", "Do they exist, and who maintains them?"], ["Check the edges", "Empty, null, twice, at the same time"]] },
    ],
    avoid: ["Pasting secrets, customer data or code that you may not share.", "Accepting code you could not explain in a review.", "Fixing a wrong answer five times. Start again with a better request."],
  },
  linux: {
    sections: [
      { title: "Files", rows: [["`ls -lah`", "Everything with size and rights"], ["`less file`", "Read, `/` searches, `q` quits"], ["`tail -f app.log`", "Follow a log"], ["`find . -name \"*.log\" -size +100M`", "Big log files"], ["`chmod 640 file`", "Owner reads and writes, group reads"]] },
      { title: "Processes", rows: [["`ps aux | grep java`", "Is it running?"], ["`top`", "Who uses processor and memory?"], ["`kill <pid>`", "Ask it to stop"], ["`kill -9 <pid>`", "Last resort, no cleaning up"], ["`systemctl status app`", "State of a service"], ["`journalctl -u app -n 100`", "Its last log lines"]] },
      { title: "A slow server", rows: [["`uptime`", "Load for 1, 5 and 15 minutes"], ["`free -h`", "Look at \"available\", not \"free\""], ["`df -h`, `df -i`", "Disk space and number of files"], ["`du -sh * | sort -h`", "What is big here?"], ["`vmstat 1`", "Processor, memory and disk each second"]] },
      { title: "Network", rows: [["`dig name`", "Which address?"], ["`nc -vz host 5432`", "Is the port reachable?"], ["`curl -v https://host`", "The whole conversation"], ["`ss -ltnp`", "Who listens here?"]] },
    ],
    avoid: ["`chmod 777` to make an error go away.", "`rm -rf` with a variable that could be empty.", "Restarting before you have saved logs and a thread dump.", "Deleting a log file that a program still has open. The space stays used."],
  },
  bash: {
    sections: [
      { title: "A safe start", rows: [["`#!/usr/bin/env bash`", "First line"], ["`set -euo pipefail`", "Stop at errors and empty variables"], ["`trap 'rm -rf \"$tmp\"' EXIT`", "Always clean up"], ["`shellcheck script.sh`", "Finds most mistakes"]] },
      { title: "Variables", rows: [["`\"$name\"`", "Always with quotes"], ["`\"${1:?file is missing}\"`", "Required argument"], ["`\"${PORT:-8080}\"`", "With a default"], ["`\"$(date +%F)\"`", "Result of a command"], ["`\"$@\"`", "All arguments, unchanged"]] },
      { title: "Decisions and loops", rows: [["`if [[ -f \"$f\" ]]; then ... fi`", "File exists"], ["`[[ -z \"$x\" ]]`", "Empty"], ["`for f in *.log; do ... done`", "Every file"], ["`while IFS= read -r line; do ... done < file`", "Every line"]] },
      { title: "Text", rows: [["`grep -rn \"text\" src`", "Find in files with line numbers"], ["`awk '{print $1}'`", "First column"], ["`sed 's/old/new/g'`", "Replace"], ["`sort | uniq -c | sort -rn`", "Count and rank"], ["`jq -r '.items[].name'`", "Read JSON"]] },
    ],
    avoid: ["Variables without quotes. A space in a name breaks them.", "Reading the output of `ls` in a loop.", "Spaces around `=` in an assignment.", "Passwords as arguments. Others can see them in the process list."],
  },
  docker: {
    sections: [
      { title: "Every day", rows: [["`docker build -t app:1.0 .`", "Build an image"], ["`docker run --rm -p 8080:8080 app:1.0`", "Start, and remove it afterwards"], ["`docker ps -a`", "All containers, also stopped ones"], ["`docker logs -f name`", "Follow the output"], ["`docker exec -it name sh`", "Look inside"]] },
      { title: "Compose", rows: [["`docker compose up -d --build`", "Build and start everything"], ["`docker compose ps`", "State and health"], ["`docker compose logs -f app`", "Output of one service"], ["`docker compose down`", "Stop, keep the data"], ["`docker compose down -v`", "Also delete the data"]] },
      { title: "Dockerfile", rows: [["`FROM ... AS builder`", "Build in one stage, copy only the result"], ["`COPY` rare changes first", "Libraries before code"], ["`USER app`", "Not as administrator"], ["`ENTRYPOINT [\"java\", \"-jar\", \"app.jar\"]`", "Brackets, so that stop signals arrive"], ["`.dockerignore`", "Keep `.git` and secrets out"]] },
      { title: "It stops at once", rows: [["Exit code 0", "The program was simply finished"], ["Exit code 1", "Error in the application, read the log"], ["Exit code 127", "Command not found"], ["Exit code 137", "Killed, often too much memory"]] },
    ],
    avoid: ["`localhost` to reach another container. Use its service name.", "Data inside the container instead of a volume.", "Secrets in the image, even if a later step deletes them.", "The tag `latest` in production."],
  },
  kubernetes: {
    sections: [
      { title: "Objects", rows: [["Pod", "Running containers"], ["Deployment", "Keeps copies alive and updates them"], ["Service", "Stable name in front of pods"], ["Ingress or Gateway", "Way in from outside"], ["ConfigMap, Secret", "Settings and passwords"], ["Job, CronJob", "Runs once, runs on a schedule"]] },
      { title: "Look", rows: [["`kubectl get pods -o wide`", "State and node"], ["`kubectl describe pod name`", "Events at the end tell the reason"], ["`kubectl logs name --previous`", "Output before the last restart"], ["`kubectl get events --sort-by=.lastTimestamp`", "What just happened"], ["`kubectl top pods`", "Use of processor and memory"]] },
      { title: "Change", rows: [["`kubectl apply -f app.yaml`", "Bring it to this state"], ["`kubectl diff -f app.yaml`", "Show the difference first"], ["`kubectl rollout status deploy/app`", "Is the update through?"], ["`kubectl rollout undo deploy/app`", "Back to the last version"], ["`kubectl port-forward svc/app 8080:80`", "Reach it from your laptop"]] },
      { title: "What the state means", rows: [["Pending", "No node fits, or a volume is missing"], ["ImagePullBackOff", "Wrong name, or no right to the registry"], ["CrashLoopBackOff", "Starts and ends again, read the log"], ["OOMKilled", "Went over its memory limit"], ["Running, not ready", "The readiness probe fails"]] },
    ],
    avoid: ["A liveness probe that tests the database.", "No memory request or limit.", "Changing things by hand that belong in Git.", "Thinking that a Secret is encrypted. It is only encoded, unless the cluster is set up to encrypt it."],
  },
  git: {
    sections: [
      { title: "Every day", rows: [["`git status`", "Where am I, what has changed?"], ["`git switch -c name`", "New branch"], ["`git add -p`", "Choose changes piece by piece"], ["`git commit -m \"Say why\"`", "Save them"], ["`git push -u origin name`", "Share the branch"]] },
      { title: "Look", rows: [["`git log --oneline --graph --all`", "History as a picture"], ["`git diff --staged`", "What will be committed"], ["`git blame file`", "Which commit changed each line"], ["`git log -S \"text\"`", "When did this text appear or go?"], ["`git bisect start`", "Find the commit that broke it"]] },
      { title: "Undo", rows: [["`git restore file`", "Throw away changes in a file, for good"], ["`git restore --staged file`", "Take it out of the next commit"], ["`git commit --amend`", "Correct the last commit, if not shared"], ["`git revert <commit>`", "Undo a shared commit with a new one"], ["`git reflog`", "Find commits you thought were lost"]] },
      { title: "Bring branches together", rows: [["`git fetch`", "Get news, change nothing"], ["`git merge main`", "Bring main into your branch"], ["`git rebase main`", "Put your commits on top of main"], ["`git merge --abort`", "Get out of a conflict"], ["`git push --force-with-lease`", "After a rebase, only on your own branch"]] },
    ],
    avoid: ["Rewriting commits that others already have.", "One commit with five unrelated changes.", "Committing a password. Change the password, because the history keeps it."],
  },
  "ci-cd": {
    sections: [
      { title: "A good pipeline", rows: [["1. Build", "Once, for all environments"], ["2. Test", "Fast ones first"], ["3. Check", "Libraries and secrets"], ["4. Publish", "Image with the commit as its tag"], ["5. Release", "Same image, other settings"]] },
      { title: "GitHub Actions", rows: [["`on: pull_request`", "When it runs"], ["`runs-on: ubuntu-latest`", "Where it runs"], ["`uses: owner/action@<commit>`", "A ready-made step, fixed to a commit"], ["`permissions: contents: read`", "As few rights as possible"], ["`needs: test`", "Wait for another job"], ["OIDC", "Log in to the cloud without a stored key"]] },
      { title: "Ways to release", rows: [["Rolling", "Replace copies one by one"], ["Blue-green", "Switch all traffic, quick way back"], ["Canary", "A few users first"], ["Feature flag", "Release the code now, switch it on later"]] },
      { title: "Terraform", rows: [["`terraform init`", "Load providers and state"], ["`terraform plan -out=plan.bin`", "Show what would change"], ["`terraform apply plan.bin`", "Do exactly that"], ["`-/+`", "Will be deleted and created again. Stop and think"], ["`prevent_destroy`", "Guard for databases"]] },
    ],
    avoid: ["Building again for each environment.", "Secrets in the log.", "A Terraform state on somebody's laptop.", "A database change that the old version cannot live with."],
  },
  opensearch: {
    sections: [
      { title: "Fields", rows: [["`text`", "Split into words, for searching"], ["`keyword`", "Exact value, for filters, sorting and counting"], ["`date`, `long`", "Ranges and sums"], ["Dynamic mapping", "Handy at first, dangerous with unknown fields"]] },
      { title: "Queries", rows: [["`match`", "Words in a text"], ["`term`", "Exact value of a `keyword`"], ["`range`", "From, to"], ["`bool` with `filter`", "Conditions without a score, can be cached"], ["`terms` aggregation", "Count for each value"], ["`date_histogram`", "Count for each hour or day"]] },
      { title: "Look at the cluster", rows: [["`GET _cluster/health`", "Green, yellow or red"], ["`GET _cat/indices?v`", "Indexes with size"], ["`GET _cat/shards?v`", "Where the shards are"], ["`GET index/_mapping`", "Which fields have which type"], ["Yellow", "A copy is missing"], ["Red", "Data is missing"]] },
      { title: "Life of an index", rows: [["Hot", "New data, written and searched"], ["Rollover", "New index by size or age"], ["Warm", "Read only, cheaper"], ["Delete", "When the time to keep it is over"], ["`GET _plugins/_ism/explain/index`", "In which state is it?"]] },
    ],
    avoid: ["`term` on a `text` field.", "Thousands of tiny shards.", "Alerts that nobody has to act on.", "Personal data in logs."],
  },
  observability: {
    sections: [
      { title: "Which signal?", rows: [["Metric", "Is something wrong, and since when?"], ["Trace", "In which service?"], ["Log", "What exactly happened?"]] },
      { title: "What to measure", rows: [["Rate", "Requests per second"], ["Errors", "Share of failed requests"], ["Duration", "50th, 95th and 99th percentile"], ["Saturation", "How full: pools, queues, memory"]] },
      { title: "Prometheus", rows: [["`rate(http_requests_total[5m])`", "Requests per second"], ["`sum by (status) (...)`", "Grouped by status"], ["`histogram_quantile(0.95, sum by (le) (rate(x_bucket[5m])))`", "95th percentile"]] },
      { title: "Targets", rows: [["SLI", "The number"], ["SLO", "The target for it"], ["SLA", "The promise to customers"], ["99.9 percent in 30 days", "About 43 minutes of failure"], ["99.99 percent in 30 days", "About 4 minutes"]] },
      { title: "A good alert", rows: [["Users notice it", "Or will soon"], ["Somebody can act", "Right now"], ["A runbook is linked", "With first steps"]] },
    ],
    avoid: ["Averages for response times. They hide the slow ones.", "User ids as labels of a metric.", "Alerts on processor use alone.", "Logs without a trace id."],
  },
  incidents: {
    sections: [
      { title: "The first ten minutes", rows: [["1. Confirm", "Who is affected, and how badly?"], ["2. Say it", "One channel, one leader"], ["3. What changed?", "Releases, settings, traffic"], ["4. Reduce the harm", "Roll back, switch off, add copies"], ["5. Update", "At fixed times, even without news"]] },
      { title: "A useful update", rows: [["What", "\"Payments fail for about a third of customers\""], ["Since when", "\"Since 14:05\""], ["What we do", "\"We are rolling back version 81\""], ["Next news", "\"At 14:45\""]] },
      { title: "Finding the cause", rows: [["Timeline", "Facts with times, from logs"], ["Why?", "Ask several times, and follow several branches"], ["Contributing causes", "There is seldom only one"], ["Actions", "Few, with an owner and a date"]] },
      { title: "Agile that helps", rows: [["Small pieces", "Finished in a few days"], ["Limit work in progress", "Finish before you start"], ["Retrospective", "Change one thing, and check it next time"]] },
    ],
    avoid: ["Looking for the cause before the harm is stopped.", "Several people changing things at once.", "\"Human error\" as the final answer.", "Twenty actions that nobody owns."],
  },
  "software-design": {
    sections: [
      { title: "SOLID in plain words", rows: [["Single responsibility", "One reason to change"], ["Open/closed", "Add a new case without editing the old ones"], ["Liskov substitution", "A subtype keeps the promises of its parent"], ["Interface segregation", "Small interfaces for each user"], ["Dependency inversion", "Rules do not depend on database or web"]] },
      { title: "Patterns", rows: [["Strategy", "Several ways to do one thing, chosen at run time"], ["Factory", "One place that decides what to create"], ["Adapter", "Fits a foreign interface to yours"], ["Decorator", "Adds behaviour around an object"], ["Observer", "Others react to an event"]] },
      { title: "Refactoring", rows: [["1. Test first", "Write down what it does today"], ["2. Small steps", "Run the tests after each"], ["3. Separate commits", "Structure or behaviour, not both"], ["Strangler", "Replace an old system piece by piece"]] },
      { title: "Good names", rows: [["Method", "Says what it does: `cancelOrder`"], ["Boolean", "Reads like a question: `isPaid`"], ["Comment", "Says why, not what"]] },
    ],
    avoid: ["An interface with one implementation, \"just in case\".", "Sharing code that only looks the same.", "Inheritance to reuse three lines.", "Rewriting everything at once."],
  },
  "secure-coding": {
    sections: [
      { title: "Input", rows: [["SQL", "Parameters, never glued text"], ["HTML", "Let the template escape it"], ["File names", "Your own names, fixed folder"], ["Addresses from users", "List of allowed hosts"], ["Size", "A limit for everything"]] },
      { title: "Identity", rows: [["Passwords", "Argon2 or bcrypt, never your own idea"], ["401", "Who are you?"], ["403", "You may not"], ["Every object", "Does it belong to this user?"], ["Tokens", "Short life, check signature, issuer and audience"]] },
      { title: "Secrets and libraries", rows: [["Secret in Git", "Change it at once. Deleting is not enough"], ["Secret store", "With access rights and a log"], ["Lock file", "Same versions everywhere"], ["Scanner", "Daily, with somebody who reads it"]] },
      { title: "Errors and logs", rows: [["To the user", "Short text and an id"], ["To the log", "Details, but no passwords or tokens"], ["Log this", "Logins, refused access, changes of rights"]] },
      { title: "Personal data", rows: [["Collect less", "The safest data is what you do not have"], ["Encrypt", "On the way and where it is stored"], ["Delete", "By a rule, also in copies"]] },
    ],
    avoid: ["Checking rights only in the user interface.", "Inventing your own encryption.", "Switching off certificate checks \"for the test\".", "Real customer data in test systems."],
  },
  "technical-writing": {
    sections: [
      { title: "Before you write", rows: [["Who reads it?", "And what do they know already?"], ["What should they do?", "Write that first"], ["What can go?", "Everything that does not help with it"]] },
      { title: "Sentences", rows: [["Result first", "Reasons after it"], ["Active", "\"The job deletes old files\""], ["One idea", "In each sentence"], ["Same thing, same word", "No synonyms for technical terms"], ["Numbers", "\"3 of 200 requests\", not \"some\""]] },
      { title: "Kinds of documents", rows: [["Tutorial", "Learn by doing, must work"], ["How-to", "Steps for one goal"], ["Reference", "Complete and dry"], ["Explanation", "Why it is so"]] },
      { title: "A message that gets an answer", rows: [["First line", "What you need, and by when"], ["Context", "Two or three sentences"], ["What you tried", "And the exact error"], ["One question", "That can be answered quickly"]] },
      { title: "Decision record", rows: [["Context", "What forces us to decide?"], ["Decision", "One clear sentence"], ["Consequences", "Good and bad"]] },
    ],
    avoid: ["\"Simply\" and \"just\". They help nobody who is stuck.", "Screenshots of text or code.", "A document without an owner and a date.", "\"Hi\" and then waiting for an answer."],
  },
  "system-design": {
    sections: [
      { title: "A plan for 45 minutes", rows: [["1. Questions", "Who uses it, what must it do? 5 minutes"], ["2. Numbers", "Users, requests, data. 5 minutes"], ["3. API and data", "Main calls and tables. 10 minutes"], ["4. Picture", "The simplest thing that works. 10 minutes"], ["5. Weak points", "What breaks first at ten times the load? 15 minutes"]] },
      { title: "Numbers to remember", rows: [["One day", "About 100,000 seconds"], ["1 million a day", "About 12 a second"], ["Peak", "Often 2 to 10 times the average"], ["Memory", "About 100 nanoseconds"], ["Same data centre", "About half a millisecond"], ["Across an ocean", "Around 100 milliseconds"]] },
      { title: "More reading", rows: [["Index", "Always first"], ["Cache", "For data that is read often and changes little"], ["Read replica", "Can be slightly behind"], ["CDN", "Files close to the user"]] },
      { title: "More writing", rows: [["Queue", "Takes the peaks"], ["Batches", "Many rows at once"], ["Sharding", "Last, because it is hard to undo"], ["Good shard key", "Spreads evenly, and most queries use it"]] },
      { title: "Say it in the interview", rows: [["\"I assume that\"", "Make guesses visible"], ["\"The price of this is\"", "Every choice has one"], ["\"If this fails\"", "Go through each box"]] },
    ],
    avoid: ["Drawing before asking.", "Kafka and Kubernetes for a hundred users.", "Names of products without a reason.", "Forgetting what happens when something is sent twice."],
  },
  n8n: {
    sections: [
      { title: "Expressions", rows: [["`{{ $json.name }}`", "From the node before"], ["`{{ $('Node').item.json.id }}`", "From an earlier node"], ["`{{ $('Node').first().json.id }}`", "In a circle, or with one item"], ["`{{ $json.name || 'friend' }}`", "Replacement for an empty value"], ["`{{ $now.toFormat('yyyy-MM-dd') }}`", "Today"], ["`{{ $runIndex }}`", "Rounds so far, from 0"], ["`{{ $execution.resumeUrl }}`", "Address that wakes a waiting run"]] },
      { title: "Which node?", rows: [["If, Switch", "Two roads, many roads"], ["Merge", "Bring roads together"], ["Aggregate", "Many items to one"], ["Split Out", "One list to many items"], ["Remove Duplicates", "Also across earlier runs"], ["HTTP Request", "Any API, can import `curl`"], ["Wait", "Time, or until a call comes"]] },
      { title: "Agent", rows: [["Chat model", "The brain"], ["Memory", "Session key: one for each person or thread"], ["Tools", "Only what it really needs"], ["Human review", "Before anything you cannot undo"], ["Vector store", "Knowledge from your documents"]] },
      { title: "Test and go live", rows: [["Execute step", "One node"], ["Pin data", "Save calls and money"], ["Publish", "Makes this version live"], ["Test address", "Only while you listen"], ["Executions", "What happened, with data"]] },
      { title: "When it fails", rows: [["Retry on fail", "For reading, not for paying"], ["Error output", "A second road for errors"], ["Error Trigger", "One alarm for all workflows"], ["Google stops after 7 days", "OAuth app is still in testing mode"]] },
    ],
    avoid: ["Keys in node fields.", "A waiting circle without a limit.", "A bot that hears its own messages.", "Port 5678 open to the internet."],
  },
  "dsa-basics": {
    sections: [
      { title: "How work grows", rows: [["O(1)", "One step, always"], ["O(log n)", "Halving: 1,000,000 needs 20"], ["O(n)", "One walk"], ["O(n log n)", "Good sorting"], ["O(n²)", "Everybody with everybody"], ["O(2ⁿ), O(n!)", "Only for very small n"]] },
      { title: "What costs what", rows: [["Array: read a place", "O(1)"], ["Array: insert at the front", "O(n)"], ["Hash map: find, add, remove", "O(1) on average"], ["Sorted array: find", "O(log n)"]] },
      { title: "Sorting", rows: [["Insertion", "O(n²), very good if almost sorted"], ["Merge", "O(n log n), stable, needs a copy"], ["Quick", "O(n log n) on average, in place, random pivot"], ["`list.sort(comparator)`", "What you use at work"]] },
      { title: "Small tools", rows: [["`n % 10`, `n / 10`", "Last digit, and the rest"], ["`gcd(a, b)`", "Repeat: `a, b = b, a % b` until `b` is 0"], ["`c - 'a'`", "Letter to number 0 to 25"], ["`map.merge(k, 1, Integer::sum)`", "Count"], ["`StringBuilder`", "Build text in a loop"]] },
      { title: "Recursion", rows: [["1. Smallest case", "Direct answer"], ["2. Smaller step", "Trust that it works"], ["Memory", "As deep as the calls go"]] },
    ],
    avoid: ["The place `length`. The last one is `length - 1`.", "Comparing text with `==`.", "Changing a list while you loop over it.", "Forgetting empty input and a single element."],
  },
  "dsa-patterns": {
    sections: [
      { title: "Which pattern?", rows: [["Many sums of ranges", "Running totals"], ["Sorted, find a pair", "Two pointers"], ["Longest or shortest run", "Sliding window"], ["Sorted, or yes changes to no once", "Binary search"], ["Smallest value that is enough", "Guess the answer, then check"], ["Next larger or smaller", "Monotonic stack"], ["Time slots", "Sort by start or end"], ["All possibilities", "Backtracking"]] },
      { title: "Linked lists", rows: [["Dummy in front", "No special case for the first"], ["Reverse", "Save next, turn, move on"], ["Slow and fast", "Middle, or a circle"], ["Gap of k", "The k-th from the end"]] },
      { title: "First yes", rows: [["`while (low < high)`", "`mid = low + (high - low) / 2`"], ["Yes at `mid`", "`high = mid`"], ["No at `mid`", "`low = mid + 1`"]] },
      { title: "Bits", rows: [["`n >> i & 1`", "Is switch i on?"], ["`n | 1 << i`", "Switch it on"], ["`n & ~(1 << i)`", "Switch it off"], ["`n & (n - 1)`", "Last switch off"], ["`x ^ x`", "0, so pairs disappear"]] },
      { title: "Backtracking", rows: [["Choose, go on, take back", "In this order"], ["Save", "A copy, not the list itself"], ["Equal values", "Sort, then skip neighbours"]] },
    ],
    avoid: ["A window with negative numbers.", "Greedy without a proof or a test.", "`low = mid` with rounding down.", "Popping from an empty stack."],
  },
  "dsa-trees-graphs": {
    sections: [
      { title: "Trees", rows: [["Preorder", "Node, left, right"], ["Inorder", "Left, node, right. Sorted in a search tree"], ["Postorder", "Left, right, node"], ["Level order", "Queue, one floor at a time"], ["Every problem", "Empty case, what children report, what to remember"]] },
      { title: "Which search?", rows: [["Fewest steps", "BFS with a queue"], ["Any way, groups, circles", "DFS"], ["Different lengths", "Dijkstra with a heap"], ["Negative lengths", "Bellman-Ford"], ["All pairs, small", "Floyd-Warshall"], ["Order with rules", "Topological order"]] },
      { title: "Cost", rows: [["BFS, DFS, topological order", "O(n + m)"], ["Dijkstra", "O((n + m) log n)"], ["Bellman-Ford", "O(n x m)"], ["Floyd-Warshall", "O(n³)"], ["Heap: add, remove", "O(log n)"], ["Union-find", "Almost O(1)"]] },
      { title: "Grids", rows: [["`{1,0},{-1,0},{0,1},{0,-1}`", "Four directions"], ["Check the border first", "Then read the square"], ["Many starts", "All into the queue at the beginning"]] },
      { title: "Java", rows: [["`PriorityQueue`", "Smallest on top"], ["`TreeMap`", "`floorKey`, `ceilingKey`, `headMap`"], ["`ArrayDeque`", "Queue and stack"]] },
    ],
    avoid: ["Forgetting to mark visited nodes.", "Marking when you take out, not when you put in.", "Checking a search tree only with direct children.", "Turning an arrow the wrong way round."],
  },
  "dsa-dynamic": {
    sections: [
      { title: "The recipe", rows: [["1. Sentence", "What does `table[i]` mean?"], ["2. Last decision", "Which smaller answers does it need?"], ["3. Smallest cases", "Fill them first"], ["4. Order", "Everything needed is already there"], ["5. Answer", "Last field, or the largest"]] },
      { title: "Shapes", rows: [["Row, take or leave", "`max(t[i-1], t[i-2] + x)`"], ["Grid", "From above and from the left"], ["Bag, each once", "Sizes from large to small"], ["Bag, as often as you like", "Sizes from small to large"], ["Two texts", "Equal: diagonal. Otherwise above or left"], ["Growing row", "O(n²), or piles with binary search"], ["Situations", "One variable for each"], ["Best cut", "By length of the range"], ["Sets up to 20", "Bits"]] },
      { title: "Way one or way two?", rows: [["Recursion with a notebook", "Quick to write"], ["Table from the bottom", "No deep calls, can save memory"]] },
      { title: "Time", rows: [["Fields x work for each", "Two texts: n x m"], ["Bag", "Things x space"]] },
    ],
    avoid: ["Writing code before the sentence is clear.", "0 for an impossible state.", "Row 0 and letter 0 mixed up.", "A table with a billion fields."],
  },
  "dsa-expert": {
    sections: [
      { title: "Size of n and what it allows", rows: [["Up to 10", "O(n!)"], ["Up to 20", "O(2ⁿ)"], ["Up to 500", "O(n³)"], ["Up to 5,000", "O(n²)"], ["Up to 1,000,000", "O(n log n)"], ["More", "O(log n), O(1)"]] },
      { title: "Text", rows: [["Rabin-Karp", "A number for each window"], ["KMP", "Longest end that is also a beginning"], ["At work", "`text.indexOf(word)`"]] },
      { title: "Ranges", rows: [["No changes", "Running totals"], ["Changes, sums", "Fenwick: `i += i & -i`"], ["Changes, minimum", "Segment tree"], ["Whole ranges change", "Lazy propagation"]] },
      { title: "Graphs and mathematics", rows: [["Bridge", "Road in no circle"], ["Strong groups", "Two walks, arrows turned"], ["Sieve", "Cross out from i x i"], ["Fast power", "Square and halve"], ["Overflow", "`(long) a * b`"]] },
      { title: "Structures", rows: [["LRU cache", "Map and doubly linked list"], ["Random set", "List and map of places"], ["Median", "Two heaps"]] },
    ],
    avoid: ["Expert tools where a hash map is enough.", "Copying a solution without writing it again.", "Silence in the interview.", "Practising only what you can already do."],
  },
  algorithms: {
    sections: [
      { title: "Which method?", rows: [["Sorted list, find a pair", "Two pointers"], ["Longest or shortest part in a row", "Sliding window"], ["\"Have I seen this?\"", "Hash set or map"], ["The k largest", "Heap of size k"], ["Fewest steps", "Breadth-first search"], ["All combinations", "Backtracking"], ["Best value, choices repeat", "Dynamic programming"], ["Sorted, find a border", "Binary search"]] },
      { title: "Cost", rows: [["Hash map: get, put", "O(1) on average"], ["Heap: add, remove top", "O(log n)"], ["Binary search", "O(log n)"], ["Sorting", "O(n log n)"], ["Two nested loops", "Often O(n²)"], ["Search in a graph", "O(points + connections)"]] },
      { title: "Java tools", rows: [["`map.merge(key, 1, Integer::sum)`", "Count"], ["`map.computeIfAbsent(k, x -> new ArrayList<>()).add(v)`", "Group"], ["`new PriorityQueue<>(Comparator.reverseOrder())`", "Largest first"], ["`ArrayDeque`", "Queue for breadth-first, stack for depth-first"], ["`low + (high - low) / 2`", "Middle without overflow"]] },
      { title: "In the interview", rows: [["1. Repeat the task", "And ask about limits and special cases"], ["2. Small example", "By hand"], ["3. Simple solution", "With its cost"], ["4. Better one", "Say the idea before you write"], ["5. Test", "Empty, one item, duplicates"]] },
    ],
    avoid: ["Starting to type before the idea is clear.", "Forgetting to mark visited points in a graph.", "Adding numbers with `int` that can become too big.", "Silence. Say what you are thinking."],
  },
};
