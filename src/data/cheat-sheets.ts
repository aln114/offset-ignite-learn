import type { TrackId } from "./types";

export interface SheetSection { title: string; rows: [left: string, right: string][] }
export interface CheatSheet { sections: SheetSection[]; /** Mistakes that cost people the most time. */ avoid: string[] }

/** One printed page for each track. Text may use `backticks` for code. */
export const cheatSheets: Record<TrackId, CheatSheet> = {
  "maven-and-testing": {
    sections: [
      { title: "Commands", rows: [["`mvn -v`", "Which Maven, and which Java does it use?"], ["`mvn test`", "Compile everything and run the tests"], ["`mvn clean package`", "Build a fresh JAR in `target`"], ["`mvn test \"-Dtest=LoanTest\"`", "Run one test class"], ["`mvn dependency:tree`", "Who brought which library?"], ["`mvn -q compile exec:java \"-Dexec.mainClass=books.Shelf\"`", "Start a class with all its libraries"], ["`mvn wrapper:wrapper`", "Add the wrapper, then use `./mvnw`"]] },
      { title: "Where things belong", rows: [["`pom.xml`", "What the project is and needs"], ["`src/main/java`", "Your program"], ["`src/main/resources`", "Its settings and other files"], ["`src/test/java`", "The tests"], ["`target`", "Made by Maven, not for Git"], ["`.m2/repository`", "Downloaded libraries, in your home folder"]] },
      { title: "What does the message mean?", rows: [["there is no POM in this directory", "You are in the wrong folder"], ["release version 25 not supported", "Maven runs with an older Java"], ["Could not find artifact", "The name or version of a library is wrong"], ["package ... does not exist", "The dependency is missing in the `pom.xml`"], ["`NoClassDefFoundError`", "The program was started without a library"], ["There are test failures", "Look higher up for `expected` and `but was`"]] },
      { title: "JUnit", rows: [["`@Test`", "This method is a test"], ["`assertEquals(expected, actual)`", "The value you want comes first"], ["`assertThrows(Type.class, () -> ...)`", "The code must throw this exception"], ["`@ParameterizedTest` and `@CsvSource`", "One test for many lines of values"], ["`@TempDir`", "An empty folder for each test"], ["`Clock.fixed(...)`", "Stops the time"]] },
    ],
    avoid: ["Tests that depend on the date, the network or on another test.", "A test that you have never seen fail.", "The expected value calculated with the same formula as the program.", "`-DskipTests` as a habit.", "The folder `target` or library JARs in Git.", "A class name that does not end in `Test`. Maven passes it over silently."],
  },
  "java-step-by-step": {
    sections: [
      { title: "Which command does it?", rows: [["Compile into a folder", "`javac -d out --source-path src src/shop/Main.java`"], ["Start with libraries", "`java -cp \"out:lib/*\" shop.Main`"], ["Build a JAR that starts", "`jar --create --file a.jar --main-class shop.Main -C out .`"], ["Compile for an older Java", "`javac --release 17 ...`"], ["Look at the hidden parts of a class", "`javap -p Name`"], ["See what each thread is doing", "`jps`, then `jstack` with the number"]] },
      { title: "What does the message mean?", rows: [["wrong name: shop/Main", "You start in the wrong folder, or the package is missing in the name."], ["class file version 69.0", "Built by a newer Java. Subtract 44 from the number: Java 25."], ["no main manifest attribute", "The JAR does not say which class starts."], ["have the same erasure", "Two methods differ only in type arguments."], ["does not read it", "Your module lacks a `requires`."], ["does not export it", "The other module hides this package."]] },
      { title: "What do you get back?", rows: [["`map.put(k, v)`", "The old value, or `null`"], ["`map.merge(k, v, f)`", "The new value, or `null` if the entry was removed"], ["`queue.poll()`", "The head, or `null` if the queue is empty"], ["`queue.remove()`", "The head, or an exception if the queue is empty"], ["`binarySearch` with a negative r", "Not found, insert at `-r - 1`"], ["`process.waitFor()`", "The exit code, 0 for success"]] },
      { title: "Copy or window?", rows: [["`List.copyOf(x)`", "A fixed copy"], ["`Collections.unmodifiableList(x)`", "A window that you cannot write through"], ["`Arrays.asList(array)`", "A window on the array with a fixed length"], ["`list.subList(2, 5)`", "A window on a part, broken after a change of the list"], ["`map.keySet()`", "A window in which you can remove but not add"], ["`list.reversed()`", "A window from the other end"]] },
      { title: "The six states of a thread", rows: [["`NEW`", "Created, not started"], ["`RUNNABLE`", "Working, or ready to work"], ["`BLOCKED`", "Waits for a `synchronized` block"], ["`WAITING`", "Waits for a signal or a newer lock, without a limit"], ["`TIMED_WAITING`", "Waits or sleeps with a limit"], ["`TERMINATED`", "Finished, cannot be started again"]] },
    ],
    avoid: ["A `return` in `finally`. It throws away the exception that was on its way.", "Counting a loop with a `double`. Count with whole numbers and calculate the decimal inside.", "`get` and then `put` on a shared map. Use `merge` or `compute`.", "`waitFor()` before you have read the output of the other program.", "An empty `catch (InterruptedException e)` in a loop. The thread can then no longer be stopped.", "Changing an object that is a key in a map or an element of a hash set."],
  },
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
  start: {
    sections: [
      { title: "Terminal", rows: [["`pwd`", "Where am I?"], ["`ls` or `dir`", "What is here?"], ["`cd folder`, `cd ..`", "Go in, go up"], ["Tab key", "Complete a name"], ["Ctrl+C", "Stop the program"]] },
      { title: "Reading an error", rows: [["First line", "What went wrong"], ["First line with your file", "Where to look"], ["\"Caused by\"", "The deeper reason, often the last one"], ["\"Command not found\"", "Not installed, or not in `PATH`"], ["\"Permission denied\"", "You may not do this here"]] },
      { title: "Sizes", rows: [["1 byte", "8 bits, 256 values"], ["1 kB, 1 MB, 1 GB", "A thousand, a million, a billion bytes"], ["`int`", "About plus or minus 2 billion"], ["ASCII letter", "1 byte in UTF-8"], ["Emoji", "4 bytes or more in UTF-8"]] },
    ],
    avoid: ["Copying a command that you do not understand.", "Changing five things at once while looking for a mistake.", "Reading only, without typing the examples."],
  },
  maths: {
    sections: [
      { title: "Growth", rows: [["`log2(1,000,000)`", "About 20"], ["`1 + 2 + ... + n`", "`n(n + 1) / 2`"], ["`1 + 2 + 4 + ... + 2^k`", "`2^(k + 1) - 1`"], ["`2^10`", "1,024, about a thousand"]] },
      { title: "Counting", rows: [["Order of n things", "`n!`"], ["k of n, order counts", "`n! / (n - k)!`"], ["k of n, order does not count", "`n! / (k! (n - k)!)`"], ["Subsets of n things", "`2^n`"]] },
      { title: "Chance", rows: [["Not A", "`1 - P(A)`"], ["Both, if independent", "`P(A) * P(B)`"], ["At least once in n tries", "`1 - (1 - p)^n`"], ["Average number of tries until success", "`1 / p`"]] },
      { title: "Geometry", rows: [["Distance", "`sqrt(dx*dx + dy*dy)`"], ["Cross product", "`ax*by - ay*bx`, positive means left turn"], ["Dot product", "`ax*bx + ay*by`, zero means right angle"]] },
    ],
    avoid: ["Comparing decimal numbers with `==`.", "Forgetting that `%` can be negative.", "Averaging percentiles."],
  },
  "c-cpp": {
    sections: [
      { title: "Compile", rows: [["`gcc -Wall -Wextra -g a.c -o a`", "With warnings and debug information"], ["`-fsanitize=address,undefined`", "Find memory mistakes while running"], ["`-O2`", "Quick code"], ["`-lm`", "Add the maths library"], ["`make`", "Build only what changed"]] },
      { title: "Pointers", rows: [["`&x`", "Address of x"], ["`*p`", "Value at the address"], ["`p->name`", "Same as `(*p).name`"], ["`a[i]`", "Same as `*(a + i)`"], ["`NULL`, `nullptr`", "Points to nothing"]] },
      { title: "Memory", rows: [["`malloc`, `free`", "C, by hand"], ["`std::vector`", "A growing array"], ["`std::unique_ptr`", "One owner, freed by itself"], ["`std::string`", "Text that knows its length"]] },
    ],
    avoid: ["`gets`, `strcpy` and `sprintf` with foreign text.", "Returning the address of a local variable.", "`new` and `delete` in everyday C++.", "Ignoring compiler warnings."],
  },
  "java-desktop": {
    sections: [
      { title: "Window", rows: [["`SwingUtilities.invokeLater(...)`", "Start in the right thread"], ["`pack()`", "Fit the size to the content"], ["`setLocationRelativeTo(null)`", "In the middle of the screen"], ["`DISPOSE_ON_CLOSE`", "Close only this window"]] },
      { title: "Layout", rows: [["`BorderLayout`", "North, south, east, west, centre"], ["`FlowLayout`", "In a row"], ["`GridLayout(r, c)`", "Equal cells"], ["`GridBagLayout`", "Cells with weights"], ["`BoxLayout`", "One column or row"]] },
      { title: "Work", rows: [["`SwingWorker`", "Long work outside the event thread"], ["`javax.swing.Timer`", "Repeated small work in the event thread"], ["`repaint()`", "Please draw again soon"], ["`Preferences`", "Remember settings"], ["`jpackage`", "Make an installer"]] },
    ],
    avoid: ["Long work inside a listener.", "Fixed positions without a layout manager.", "Drawing outside `paintComponent`.", "`Thread.sleep` in the event thread."],
  },
  "java-good-habits": {
    sections: [
      { title: "Creating objects", rows: [["Two creators with the same parameters", "Static methods with names, `ofKilometres`, `ofMiles`"], ["Four or more parts, some optional", "Builder, with checks in the final constructor"], ["Only one object may exist", "Enum with one constant"], ["A class needs a clock, a table or a file", "Hand it in through the constructor"], ["A class with only static helpers", "`final`, with a private constructor"], ["The same pattern is used often", "`private static final Pattern`"]] },
      { title: "Which signature?", rows: [["The parameter only gives values", "`? extends T`"], ["The parameter only takes values", "`? super T`"], ["A comparator or comparable", "`Comparator<? super T>`"], ["At least one value is needed", "`(int first, int... rest)`"], ["Perhaps nothing is found", "`Optional<T>`, and an empty list for groups"], ["Two choices", "An enum and not a `boolean`"]] },
      { title: "Which exception?", rows: [["Another value would have worked", "`IllegalArgumentException`"], ["No value would have worked now", "`IllegalStateException`"], ["The caller can do something useful", "A checked exception with methods for the facts"], ["The caller broke a rule", "A runtime exception"], ["A failure from a lower level", "A new exception of your level, with the old one as cause"]] },
      { title: "Which tool for threads?", rows: [["One flag, one writer", "`volatile`"], ["A counter", "`AtomicLong` or `LongAdder`"], ["Many tasks that wait", "One virtual thread for each task"], ["Many tasks that calculate", "A fixed pool, one thread per processor"], ["At most n at once", "`Semaphore`"], ["Wait until n things are done", "`CountDownLatch`"]] },
      { title: "Old form and today's form", rows: [["`finalize()`", "`AutoCloseable` with try-with-resources, a `Cleaner` as a net"], ["A tag field with a `switch`", "Sealed interface with records"], ["`ordinal()` as an index", "`EnumMap`"], ["`clone()`", "A constructor that copies"], ["Java serialization", "JSON or Protocol Buffers, records for old streams"], ["`Math.abs(r.nextInt()) % n`", "`r.nextInt(n)`"]] },
    ],
    avoid: ["`==` between two `Integer` objects.", "`a - b` as a comparison.", "Calling a method that can be overridden from a constructor.", "Calling a listener while you hold a lock.", "An empty `catch` block.", "`.parallel()` without a measurement."],
  },
  "java-detail": {
    sections: [
      { title: "Generics", rows: [["`List<? extends T>`", "Read from it"], ["`List<? super T>`", "Put into it"], ["`<T extends Comparable<? super T>>`", "Anything that can be sorted"], ["`List<?>`", "Unknown type, only `null` can be added"], ["`@SafeVarargs`", "Your promise that the array is only read"]] },
      { title: "Streams", rows: [["`flatMap(f)`", "Each element gives a whole stream"], ["`groupingBy(f, counting())`", "Count for each group"], ["`toMap(k, v, (a, b) -> b)`", "Say what happens with equal keys"], ["`IntStream.range(0, n)`", "Numbers without boxing"], ["`takeWhile`, `dropWhile`", "Up to, or from, the first that does not fit"]] },
      { title: "Threads", rows: [["`volatile`", "Visible, but not one step"], ["`lock.tryLock(1, SECONDS)`", "Do not wait for ever"], ["`CountDownLatch`", "Wait until n things are done"], ["`Semaphore`", "At most n at once"], ["`Thread.currentThread().interrupt()`", "Pass an interrupt on"]] },
      { title: "Classes", rows: [["`static` nested class", "The usual choice"], ["`EnumMap`, `EnumSet`", "In place of numbers and bits"], ["`@Override`", "Always"], ["`ServiceLoader.load(X.class)`", "Find implementations at run time"], ["`getResourceAsStream`", "Files inside the JAR"]] },
    ],
    avoid: ["Reading serialized Java objects from outside.", "`==` for boxed numbers above 127.", "`wait` without a loop around it.", "`ordinal()` for stored values."],
  },
  "spring-from-zero": {
    sections: [
      { title: "Make and connect beans", rows: [["@Component, @Service, @Repository", "Spring creates one object of your class"], ["@Bean on a method", "You create the object, Spring keeps it"], ["One constructor", "Spring fills its parameters, no mark needed"], ["@Qualifier(\"sms\")", "Take exactly this bean"], ["@Primary", "The favourite of its type"], ["List<Notifier>", "All beans of this type"]] },
      { title: "How long a bean lives", rows: [["Singleton (default)", "One object for each bean name"], ["@Scope(\"prototype\")", "A new object at each request to Spring"], ["@RequestScope", "One object for each web request"], ["@SessionScope", "One object for each visitor"], ["ObjectProvider<Receipt>", "Ask for a new object when you need it"]] },
      { title: "Web", rows: [["@GetMapping(\"/breads\")", "Answers GET for this path"], ["@RequestParam", "Value after the question mark or from a form"], ["@PathVariable", "Value inside the path"], ["@RequestBody", "JSON text into an object"], ["ResponseEntity", "Choose status, headers and body"], ["@RestControllerAdvice", "One place that turns exceptions into answers"]] },
      { title: "Data and transactions", rows: [["JdbcClient", "SQL with named values, for new code"], ["JdbcTemplate", "The older tool, still fully valid"], ["ListCrudRepository<Stock, Integer>", "Usual methods without code"], ["@Transactional", "Commit at the end, rollback on an unchecked exception"], ["rollbackFor = IOException.class", "Rollback for this checked exception too"]] },
      { title: "Tests", rows: [["@Mock, @InjectMocks", "One class alone, without Spring"], ["@WebMvcTest(OrderApi.class)", "Only the web part"], ["@SpringBootTest", "The whole context"], ["@MockitoBean", "Replace one bean in the context"], ["@Transactional on a test", "Roll back after each test"]] },
    ],
    avoid: ["Fields in a singleton that remember one customer or one call.", "An `@Around` advice that forgets `proceed()` or does not return the result.", "Catching an exception inside a `@Transactional` method without throwing it again.", "Reading an amount, calculating in Java and writing back the finished number.", "Joining user input into SQL text.", "Calls to other programs without a time limit."],
  },
  "spring-in-practice": {
    sections: [
      { title: "Web requests", rows: [["`Converter<String, T>`", "Turns text into your own type; a bad text gives 400"], ["`@Valid` and `BindingResult`", "Check a form; the result stands directly behind the object"], ["`@InitBinder`", "Trim texts or add a `Validator` before binding"], ["`@SessionAttributes`, `setComplete()`", "Keep a form over several pages, then remove it"], ["`HandlerInterceptor`", "Work before and after each controller method"], ["`@ControllerAdvice`", "Common values and error pages for all controllers"]] },
      { title: "Which annotation for later or again?", rows: [["`@Async`", "Run in another thread; return a `CompletableFuture` if the result matters"], ["`@Scheduled(cron = \"0 0 6 * * *\")`", "Every day at six; the first field is the seconds"], ["`@Retryable(maxRetries = 3)`", "Up to four attempts in total"], ["`@ConcurrencyLimit(2)`", "At most two calls at the same time"], ["`@TransactionalEventListener`", "React only after the commit"], ["`@Cacheable(sync = true)`", "Remember the answer, and let only one caller fetch it"]] },
      { title: "Data", rows: [["`@EntityGraph(attributePaths = \"pier\")`", "Load a neighbour in the same question"], ["`@Version`", "Notice that somebody else saved in the meantime"], ["`@Modifying(clearAutomatically = true)`", "Bulk change, then forget old objects in memory"], ["`batchUpdate(sql, list, 500, ...)`", "Write many rows with few trips"], ["`withFetchSize(1000)` and `stream()`", "Read a large table inside a transaction"], ["`DuplicateKeyException`", "The value exists already; answer with 409"]] },
      { title: "Transactions", rows: [["`REQUIRED`", "Join or open; an inner error dooms the whole"], ["`REQUIRES_NEW`", "Separate transaction and a second connection"], ["`NESTED`", "Savepoint inside the outer one, for plain JDBC"], ["`MANDATORY`", "Refuse to run without a transaction"], ["`REPEATABLE_READ`", "All questions of a report see the same state"], ["`SERIALIZABLE`", "As if one after the other; be ready to run again"]] },
      { title: "What does this refusal mean?", rows: [["400", "A value could not be read or broke a rule"], ["401", "Unknown caller at an interface for programs"], ["403", "Known caller without permission, or a missing CSRF token"], ["406", "No method produces the wanted form"], ["413", "The uploaded file is too large"], ["415", "The form of the sent data is not accepted"]] },
    ],
    avoid: ["Binding a request straight into a stored entity.", "Using the file name or the content type of an upload as the truth.", "Sending mail or calling other services inside a database transaction.", "Calling an `@Async`, `@Cacheable` or `@Transactional` method from inside its own class.", "Evaluating text from users as a SpEL expression.", "Opening all Actuator endpoints with `*` on a public address."],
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
  "microservices-in-depth": {
    sections: [
      { title: "Should this become a service?", rows: [["One team, new product, unclear business", "One program with clear modules"], ["Teams wait for each other at each release", "A good reason to cut"], ["Two facts must never disagree", "Keep them in one service"], ["Two parts change in the same commits", "Do not cut between them"], ["One part needs much more power or protection", "A candidate for a service of its own"]] },
      { title: "What does this answer mean?", rows: [["404, 409, 422", "The question was wrong; do not repeat it"], ["429", "Too many requests; wait, then ask again"], ["503, 504", "May pass; ask again later with the same key"], ["501", "Not possible at all; stop"], ["No answer", "Unknown whether the work was done"], ["200 with nonsense", "Check the fields and treat it as a failure"]] },
      { title: "Changes of an interface", rows: [["New optional field", "Safe in a question, safe in an answer if readers ignore it"], ["New required field", "Breaks in a question, safe in an answer"], ["Field removed", "Mostly safe in a question, breaks in an answer"], ["Required becomes optional", "Safe in a question, breaks in an answer"], ["Same name, new meaning", "Always breaks, and no tool sees it"]] },
      { title: "Commands", rows: [["`git log --since=\"6 months ago\" --name-only`", "Shows which parts change together"], ["`git diff --name-only LAST_GOOD HEAD`", "Files that decide what to build"], ["`oasdiff breaking --fail-on ERR old.yaml new.yaml`", "Stops the build at a breaking change of an OpenAPI file"], ["`buf breaking --against '.git#branch=main'`", "The same for Protocol Buffers"], ["`SELECT * FROM pg_prepared_xacts;`", "Finds forgotten transactions in PostgreSQL"]] },
      { title: "When a neighbour is missing", rows: [["Extra, such as photos", "Leave it out"], ["List that may be old", "Show the last copy with a remark"], ["Action that may wait", "Accept it, put it in a queue, tell the user"], ["Action that must be right", "Refuse honestly"], ["Amount that is unknown", "Say \"not available\", never show 0"]] },
    ],
    avoid: ["A table that two services write.", "A shared library with business classes for all services.", "Going back in a process because of silence and not because of a clear \"no\".", "One large test stage that decides about the release of all services.", "Rules of the business in the gateway or in the message broker.", "A service with two owners, or with none."],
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
  "kafka-in-production": {
    sections: [
      { title: "Which number runs out first?", rows: [["Disk space", "average bytes per second x retention x copies, plus 10 percent, divided by 0.7"], ["Network out at the peak", "incoming bytes x (copies - 1 + reading groups)"], ["Partitions of a topic", "peak of the topic / speed of one member of the slowest group"], ["Controllers", "3 survive the loss of 1, 5 survive the loss of 2"], ["Copies", "one more than min.insync.replicas, normally 3 and 2"]] },
      { title: "Where does a slow request wait?", rows: [["Long RequestQueueTimeMs", "too few I/O threads, or they wait for slow disks"], ["Long LocalTimeMs", "the disk of this broker"], ["Long RemoteTimeMs, writing", "another broker that copies too slowly"], ["Long RemoteTimeMs, reading", "normal: there is nothing new to read"], ["ThrottleTimeMs above zero", "a quota is at work"]] },
      { title: "Tools for the person on duty", rows: [["kafka-topics.sh --describe --under-min-isr-partitions", "partitions that refuse writers with acks=all"], ["kafka-leader-election.sh --election-type PREFERRED", "give the leaders back after a restart"], ["kafka-consumer-groups.sh --reset-offsets --to-current --export", "save positions before you change them"], ["kafka-reassign-partitions.sh --verify", "check a move, and remove its speed limit"], ["kafka-dump-log.sh --print-data-log", "look at the records on the disk"], ["kafka-streams-groups.sh --describe --members", "which instance carries which tasks"]] },
      { title: "Connect in operation", rows: [["A task is FAILED", "repair the cause, then restart with includeTasks=true and onlyFailed=true"], ["errors.tolerance=all", "skips bad records silently, so also set a dead letter queue"], ["tasks.max", "an upper limit; a sink never uses more tasks than partitions"], ["Delete a connector", "its positions stay, and so does a replication slot in PostgreSQL"], ["Password in the settings", "use a config provider with allowed.paths"]] },
      { title: "Kafka Streams: which join or window?", rows: [["What is known about this now?", "stream with table"], ["Did B happen soon after A?", "stream with stream, and a window"], ["A small list needed by all", "global table"], ["One final result per hour", "suppress until the window closes"], ["The price at that time", "table in a versioned store"], ["Sums that must be right", "processing.guarantee=exactly_once_v2"]] },
    ],
    avoid: ["An alarm on the total time of consumer requests, because a quiet topic always waits.", "One fixed lag limit for all groups; look at the direction of the lag instead.", "Deleting log files by hand when a disk is full.", "A move of partitions without a speed limit, or without the final check that removes it.", "Stores and groupings without a name in Kafka Streams, because a new step then empties them.", "A plan for a disaster that nobody has ever tried."],
  },
  "kafka-in-depth": {
    sections: [
      { title: "Safe sending", rows: [["acks", "all (default)"], ["min.insync.replicas", "2, with 3 copies"], ["enable.idempotence", "true (default)"], ["delivery.timeout.ms", "at least linger.ms + request.timeout.ms"], ["max.block.ms", "how long send() may block, 60 s"], ["buffer.memory", "keep below allowed rate x delivery time"]] },
      { title: "Safe reading", rows: [["auto.offset.reset", "latest by default; earliest or by_duration:PT24H for real data"], ["max.poll.interval.ms", "5 min; more than records per poll x slowest time"], ["Automatic commit", "only if all work ends before the next poll"], ["isolation.level", "read_committed if writers use transactions"], ["group.protocol", "consumer for new programs"], ["group.instance.id", "fixed name, restarts move nothing"]] },
      { title: "Commands for groups", rows: [["All groups with type", "kafka-groups.sh --list"], ["Position and lag", "kafka-consumer-groups.sh --describe --group g"], ["Move back, only look", "--reset-offsets --to-earliest --dry-run"], ["Move for real", "same line with --execute, group stopped"], ["Share group", "kafka-share-groups.sh --describe --group g"]] },
      { title: "When something is wrong", rows: [["Connects, then times out", "look at advertised.listeners"], ["CommitFailedException", "too long between two polls"], ["NotEnoughReplicasException", "too few in-sync copies"], ["GroupAuthorizationException", "Read on the group is missing"], ["TimeoutException: Expiring records", "too slow or limited by a quota"], ["RecordDeserializationException", "broken record, position stands still"]] },
      { title: "Keeping records", rows: [["By age", "cleanup.policy=delete, retention.ms"], ["Last state for each key", "cleanup.policy=compact"], ["Delete a key", "key with value null"], ["Longest life", "retention.ms + segment.ms"], ["Smallest segment", "1 MB since 4.0; use segment.ms in tests"]] },
    ],
    avoid: ["Adding partitions to a topic with keys during normal work", "send() without a callback and without looking at the future", "min.insync.replicas equal to the number of copies", "An empty value for ssl.endpoint.identification.algorithm", "A random transactional.id at each start", "Trusting client.id as a security border"],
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
  "process-modelling": {
    sections: [
      { title: "Marbles at gateways", rows: [["X splits", "Exactly one line, so set a default"], ["X joins", "Lets every marble through at once"], ["+ splits", "All lines"], ["+ joins", "Waits for a marble from every line"], ["O splits", "All lines that are true, at least one"], ["Pentagon", "The event that comes first decides"]] },
      { title: "Which event?", rows: [["Message", "To one receiver"], ["Signal", "To everybody"], ["Error", "The step cannot be finished"], ["Escalation", "Somebody above should know, work may go on"], ["Compensation", "Undo what is finished"], ["Terminate", "Remove all marbles of the case"]] },
      { title: "Cells of a decision table", rows: [["`-`", "Does not matter"], ["`[6..8]`", "Both ends included"], ["`(6..8)`", "Ends not included"], ["`\"a\", \"b\"`", "One of them"], ["`not(\"a\", \"b\")`", "Neither"], ["`date(\"2027-12-31\")`", "A day, not a text"]] },
      { title: "Hit policies", rows: [["U", "At most one line fits"], ["F", "The first line from the top"], ["P", "The most important result"], ["A", "Several, all with the same result"], ["C", "All results as a list"], ["`C+`, `C<`, `C>`, `C#`", "Sum, smallest, largest, count"]] },
      { title: "Names", rows: [["Task", "Verb and object: Check invoice"], ["Event", "Object and state: Invoice paid"], ["Gateway", "A question, with answers on the lines"], ["Subprocess", "A noun: Selection of applicants"]] },
    ],
    avoid: ["An X that joins two parallel branches.", "Two waiting events in a row when the order is open.", "A decision of a person inside the engine's pool.", "One drawing for five services.", "`not(\"a\"), not(\"b\")`, which is always true."],
  },
  "jbpm-in-depth": {
    sections: [
      { title: "Commands of the demo", rows: [["`ant install.demo`", "Download and install"], ["`ant start.demo`", "Start server, database and tools"], ["`ant stop.demo`", "Stop them"], ["`ant clean.demo`", "Remove all, also your work"]] },
      { title: "REST", rows: [["`POST /runtime/{d}/process/{id}/start?map_x=1i`", "Start with a parameter"], ["`GET /task/query?potentialOwner=mina`", "Tasks of a person"], ["`POST /task/{id}/complete`", "Finish a task"], ["`GET /history/instance/{id}/node`", "Steps taken"], ["`POST /deployment/{d}/deploy`", "Deploy, then ask for the state"]] },
      { title: "Numbers in the history", rows: [["`status = 1`", "Active"], ["`status = 2`", "Completed"], ["`status = 3`", "Aborted"], ["`type = 0`", "Step entered"], ["`type = 1`", "Step left"]] },
      { title: "Settings", rows: [["`org.uberfire.nio.git.dir`", "Folder of all projects"], ["`org.kie.deployment.desc.location`", "Your default descriptor"], ["`org.kie.executor.pool.size`", "Threads for jobs"], ["`org.jbpm.ht.callback`", "Where users and groups come from"]] },
    ],
    avoid: ["Starting the server from another folder without `org.uberfire.nio.git.dir`.", "Web calls inside a script.", "A handler that never completes its item.", "Working with only one executor thread."],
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
  "sql-performance": {
    sections: [
      { title: "Order of columns in an index", rows: [["1. Columns with `=`", "In any order. Choose the one that helps other queries, too"], ["2. One range or the sort column", "The walk narrows only up to the first range"], ["3. Columns only to show", "`INCLUDE (...)` in PostgreSQL and SQL Server"]] },
      { title: "Write it like this", rows: [["`day >= :d and day < :d + 1`", "Not `date(day) = :d`"], ["`price > 100 / 1.19`", "Not `price * 1.19 > 100`"], ["`born > current_date - interval '43 years'`", "Not `age(born) = 42`"], ["`reverse(name) like 'fdp.%'`", "Not `name like '%.pdf'`"], ["`(day, id) < (:d, :id)`", "Not `offset 100000`"]] },
      { title: "Which index for which join", rows: [["Nested loops", "Condition on one side, join columns on the other"], ["Hash join", "Only the independent conditions, and few columns"], ["Merge join", "Both sides already sorted"]] },
      { title: "See the plan", rows: [["PostgreSQL", "`explain (analyze, buffers) ...`"], ["MySQL", "`explain analyze ...`"], ["Oracle", "`explain plan for ...`, then `dbms_xplan.display`"], ["SQL Server", "`set statistics profile on`"]] },
      { title: "Warning signs in a plan", rows: [["Many rows removed by a filter", "A column is missing in the index, or stands too far right"], ["Guess and reality differ by 10 times", "Collect statistics"], ["A sort below a limit", "The index does not deliver the order"], ["Loops in the thousands", "Another join, or a better guess, is needed"]] },
    ],
    avoid: ["The rule \"most selective column first\".", "`:x is null or col = :x` for every field of a form.", "Values glued into the SQL text.", "One index for each column.", "A bigger server for one slow query."],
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
  "command-line": {
    sections: [
      { title: "Keys at the prompt", rows: [["Ctrl+A, Ctrl+E", "Start and end of the line"], ["Alt+B, Alt+F", "One word back or forward"], ["Ctrl+U, Ctrl+K, Ctrl+Y", "Cut before, cut behind, put back"], ["Ctrl+R", "Search the history"], ["Ctrl+Z, then `bg` or `fg`", "Stop a job, go on behind or in front"], ["Tab twice", "Show all possible names"]] },
      { title: "Channels and pipes", rows: [["`> f` and `>> f`", "Start the file again, or add to it"], ["`2> f`", "Only the messages"], ["`> f 2>&1`", "Both, in this order"], ["`a | tee f | b`", "Keep a copy on the way"], ["`cmd <<< \"$text\"`", "One text as input"], ["`< <(cmd)`", "Input from a command without losing variables"]] },
      { title: "Quotes and values", rows: [["`\"$name\"`", "The value, kept in one piece"], ["`'$name'`", "Exactly these characters"], ["`${name:-x}`", "`x` if the value is missing"], ["`${path##*/}` and `${path%/*}`", "File name, and directory"], ["`$((10#$n))`", "A number that may begin with 0"]] },
      { title: "Finding and changing", rows: [["`find . -type f -mtime -7`", "Files changed in the last seven days"], ["`find . -name '*.tmp' -print0 | xargs -0 ls -l`", "Safe for names with spaces"], ["`grep -Ev '^($|#)' f`", "Without empty lines and comments"], ["`sort -k 2,2 -k 3,3nr f`", "By column 2, then by the number in column 3"], ["`sed -n '10,20p' f`", "Only lines 10 to 20"], ["`diff -u old new > f.patch`", "A change that `patch` can use"]] },
      { title: "A dependable script", rows: [["`[[ -f \"$f\" && -r \"$f\" ]]`", "An ordinary file that you can read"], ["`cd \"$dir\" || exit 1`", "Never go on in the wrong place"], ["`while IFS= read -r line; do ...; done < f`", "Line by line"], ["`trap 'rm -rf \"$tmp\"' EXIT`", "Tidy up after any ending"], ["`job & pid=$!; wait \"$pid\"`", "Side by side, with the result"], ["`bash -n s`, `bash -x s`, `shellcheck s`", "Grammar, trace, advice"]] },
    ],
    avoid: ["`sort f > f`, because the shell empties the file first.", "`rm *` with a variable directory that nobody has checked. Test with `echo rm -- ./*`.", "`chmod -R 644 dir`, because directories lose their `x`. Use `u=rwX,go=rX`.", "`find ... -delete` before the list has been read, or with `-o` and no brackets.", "`$@` without quotes, because arguments with spaces are cut apart.", "Taking away a changed SSH host key without asking why it changed."],
  },
  "linux-inside": {
    sections: [
      { title: "The first look at a problem", rows: [["What does the kernel say?", "`journalctl -k -b`"], ["Which units have failed?", "`systemctl --failed`"], ["Which system call fails?", "`strace -f -o trace.txt program`"], ["Who holds this file or port?", "`lsof file`, `ss -ltnp`"], ["What is the machine waiting for?", "`vmstat 1`, `cat /proc/pressure/io`"], ["How did the last run end?", "`journalctl -b -1 -r`"]] },
      { title: "Disks and filesystems", rows: [["Which disk is which?", "`lsblk -f`, `ls -l /dev/disk/by-id`"], ["Test fstab before a restart", "`findmnt --verify`, then `mount -a`"], ["Full, but no large file", "`df -i`, `lsof +L1`"], ["Look without repairing", "`e2fsck -n /dev/sdb1`"], ["Grow a volume with its filesystem", "`lvextend -r -L +10G vg0/data`"], ["Save the partition table", "`sfdisk --dump /dev/sdb > sdb.table`"]] },
      { title: "systemd", rows: [["Show a unit with all changes", "`systemctl cat name`"], ["Change single lines", "`systemctl edit name`"], ["Check a new unit", "`systemd-analyze verify file`"], ["Test a time", "`systemd-analyze calendar 'Mon 04:00'`"], ["Limit the memory", "`systemctl set-property name MemoryMax=500M`"], ["What slowed the start?", "`systemd-analyze critical-chain`"]] },
      { title: "Network from the bottom up", rows: [["Is the interface up?", "`ip -br link`"], ["Is there an address?", "`ip -br addr`"], ["Which way does a packet take?", "`ip route get 203.0.113.80`"], ["Is the name translated?", "`getent hosts example.com`"], ["Do packets arrive?", "`tcpdump -ni eth0 icmp`"], ["Which rules filter?", "`nft list ruleset`"]] },
      { title: "Programs and libraries", rows: [["Which libraries are missing?", "`ldd program`"], ["What does a strange file need?", "`readelf -d file | grep NEEDED`"], ["Rebuild the list of libraries", "`ldconfig`"], ["See commands without running them", "`make -n`"], ["Rehearse a patch", "`patch --dry-run -p1 < file.patch`"]] },
    ],
    avoid: ["Checking or repairing a filesystem while it is mounted for writing.", "Names such as `/dev/sdb1` in fstab, because they can change.", "`rsync --delete` without a rehearsal with `-n`.", "Loading firewall rules on a distant machine without a way back.", "`LD_LIBRARY_PATH` or `DISPLAY` with a fixed value in a startup file.", "`Requires=` without `After=` when you want a unit to wait."],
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
  "kubernetes-step-by-step": {
    sections: [
      { title: "Which object for what?", rows: [["Equal copies of a web program", "Deployment"], ["One helper on every node", "DaemonSet"], ["Work that ends, or work by the clock", "Job, CronJob"], ["Copies with own name and disk", "StatefulSet"], ["One lasting address for many Pods", "Service"], ["Host names and paths from outside", "Ingress, or Gateway with HTTPRoute"]] },
      { title: "A Pod does not run", rows: [["Pending", "No fitting node or no disk: `kubectl describe pod`"], ["ImagePullBackOff", "Wrong image name, or no login for the registry"], ["CreateContainerConfigError", "ConfigMap, Secret or key is missing, or root is forbidden"], ["CrashLoopBackOff", "The program ends: `kubectl logs POD --previous`"], ["Exit code 137", "Killed, often because of the memory limit"], ["0 Pods in a Deployment", "Look at the events of the ReplicaSet"]] },
      { title: "A call does not arrive", rows: [["Name unknown", "Right namespace? `name.namespace`; port 53 allowed?"], ["Slice is empty", "The selector does not fit the labels"], ["Slice says not ready", "The readiness probe fails"], ["Connection refused", "`targetPort` is wrong, or the program listens only on 127.0.0.1"], ["404 from the entrance", "Wrong class, host or path"]] },
      { title: "Numbers of a rolling update", rows: [["At most", "wanted number + maxSurge (percent rounded up)"], ["At least", "wanted number - maxUnavailable (percent rounded down)"], ["Default", "25% and 25%"], ["Duration", "copies / (surge + unavailable) x time per step"], ["Stuck after", "`progressDeadlineSeconds`, default 600, without any progress"]] },
      { title: "Rights and answers", rows: [["401", "Unknown caller: certificate, token or clock"], ["403", "Known caller without this right"], ["404", "Object or path does not exist"], ["409", "It exists already, or somebody changed it before you"], ["Test a right", "`kubectl auth can-i VERB KIND -n NS --as USER`"], ["Common role in one namespace", "ClusterRole + RoleBinding"]] },
    ],
    avoid: ["The tag `latest`, and images without a fixed version.", "Bare Pods in production: nobody replaces them when their node dies.", "Secrets in Git: base64 is no encryption.", "The role `cluster-admin` for programs and for daily work.", "Changes by hand that never reach the files.", "A NetworkPolicy without a test: some network add-ons ignore it."],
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
  "git-in-depth": {
    sections: [
      { title: "Undo: how far has the mistake travelled?", rows: [["Edited, not staged", "`git restore FILE` (the edit is gone for good)"], ["Staged by mistake", "`git restore --staged FILE`"], ["Committed, not pushed", "`git reset --soft HEAD~1`, or `git commit --amend`"], ["Rebase or reset went wrong", "`git reset --hard ORIG_HEAD`, or look in `git reflog`"], ["Pushed to a shared branch", "`git revert ID`, for a merge `git revert -m 1 ID`"], ["Branch deleted", "`git branch NAME ID`, with the id from `git reflog`"]] },
      { title: "Which reset changes what?", rows: [["`git reset --soft HEAD~1`", "Branch only"], ["`git reset HEAD~1`", "Branch and staging area"], ["`git reset --hard HEAD~1`", "Branch, staging area and files"], ["`git reset --keep HEAD~1`", "As hard, but stops if an edit would be lost"], ["`git reset -- FILE`", "Only this file in the staging area"]] },
      { title: "Names and ranges", rows: [["`HEAD~2`", "Two steps back along the first parents"], ["`HEAD^2`", "Second parent of a merge"], ["`main@{yesterday}`", "Where your `main` was a day ago"], ["`git log main..topic`", "Commits that only `topic` has"], ["`git log main...topic`", "Commits that only one of the two has"], ["`git diff main...topic`", "What `topic` changed since the lines split"]] },
      { title: "Look first, then act", rows: [["`git clean -n -d`", "Which untracked files would go?"], ["`git fetch`, then `git log HEAD..@{u}`", "What would a pull bring?"], ["`git merge-tree --write-tree --name-only main topic`", "Would the merge conflict?"], ["`git range-diff ORIG_HEAD~2..ORIG_HEAD main..topic`", "Did a rebase of two commits change anything?"], ["`git check-ignore -v FILE`", "Which rule ignores this file?"], ["`git config get --all --show-origin KEY`", "Which file sets this value?"]] },
      { title: "A small part of a large project", rows: [["`git clone --depth=1 URL`", "Newest state only, for one build"], ["`git clone --filter=blob:none URL`", "All commits, old contents on demand"], ["`git clone --filter=blob:none --sparse URL`", "In addition, only the top level at first"], ["`git sparse-checkout set web docs`", "Show these two folders"], ["`git fetch --unshallow`", "Get the missing past later"]] },
    ],
    avoid: ["`git reset --hard` and `git clean -f` without a look at `git status` first.", "A plain `git push --force`. Use `--force-with-lease --force-if-includes` on your own branches.", "Tokens in an address or in a commit. Replace a leaked one before you clean the history.", "Committing ` M icons` after a pull. Run `git submodule update` first.", "Reading `git status` in a script. Use `--porcelain -z`.", "Moving a published tag. Make a new version."],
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
  "terraform": {
    sections: [
      { title: "Daily commands", rows: [["`terraform init`", "Fetch providers and modules, connect the backend"], ["`terraform fmt -recursive`", "Usual layout in all folders"], ["`terraform validate`", "Do names and types fit?"], ["`terraform plan -out=p.tfplan`", "Show and save what would happen"], ["`terraform apply p.tfplan`", "Do exactly this"], ["`terraform console`", "Try out expressions"]] },
      { title: "Signs in the plan", rows: [["`+`", "Created"], ["`~`", "Changed in place"], ["`-`", "Deleted"], ["`-/+`", "Deleted, then created again. Stop and think"], ["`+/-`", "Created first, then the old one is deleted"], ["`(known after apply)`", "The value does not exist yet"]] },
      { title: "Which tool for which wish?", rows: [["Many things with names", "`for_each`"], ["Zero or one", "`count = var.on ? 1 : 0`"], ["Rename without rebuilding", "`moved`"], ["Adopt something that exists", "`import`"], ["Let go without deleting", "`removed` with `destroy = false`"], ["Build one thing new", "`terraform apply -replace=...`"]] },
      { title: "Rules inside the code", rows: [["`validation`", "One input is wrong, stops at once"], ["`precondition`", "Things do not fit together, stops before the change"], ["`postcondition`", "The result breaks a promise, the change stays"], ["`check`", "Only a warning"], ["`prevent_destroy`", "Stops a deletion while the block exists"]] },
      { title: "When something breaks", rows: [["Lock without an owner", "Ask, then `terraform force-unlock ID`"], ["`errored.tfstate`", "Save it, then `terraform state push errored.tfstate`"], ["Half of it is done", "Repair the reason, apply again"], ["What was changed by hand?", "`terraform plan -refresh-only`"], ["State is damaged", "Fetch an older version from the bucket"]] },
    ],
    avoid: ["Two folders with the same `key` in the backend.", "`count` over a list of names.", "Passwords in normal fields: they stand in the state as plain text.", "`-target` as a daily habit.", "Test and production in one state.", "Changing something by hand and not writing it into the code."],
  },
  "delivery-in-depth": {
    sections: [
      { title: "The stages and their questions", rows: [["commit", "Do the parts work alone, and does the package start? Under five minutes."], ["accept", "Does the installed whole do what the club ordered?"], ["capacity", "Does it carry the planned load with some room?"], ["approve", "Does a person who knows the subject agree to exactly this digest?"], ["release", "Start beside the old one, warm up, switch, ask through the door"]] },
      { title: "Rules for one package", rows: [["Build", "Once, in the first stage, then never again"], ["Name", "The digest for machines, the version for people"], ["Settings", "From outside at the start, checked before the old version is replaced"], ["Script", "The same steps for every environment, only the settings file differs"], ["Way back", "The same script with the older digest"], ["Proof", "One line in the ledger per stage: time, person, digest, commit, result"]] },
      { title: "Which way to release", rows: [["Short pause is fine", "Replace the program in its place"], ["No pause, quick way back", "Blue-green with one shared database"], ["Many visitors, unknown risk", "Canary with a judge and limits set before"], ["Decide the day later", "Feature flag with an end date"], ["Something cannot go back", "Few users first, and say openly: only forwards"]] },
      { title: "Tests that keep failing now and then", rows: [["`sleep` before a check", "Ask again and again, with a limit"], ["Red only when run together", "Look for a shared clock, setting, stand-in or row"], ["Red when a partner is down", "Use a stand-in with moods, and contract tests at night"], ["Fails on the second run", "Give each test its own member or database"], ["No time to repair it today", "Move it to a group that does not block, with a name and a date"]] },
      { title: "A change of the tables", rows: [["Add a table or an optional column", "One step, fits old and new programs"], ["Rename or split", "Add the new one, write both, copy, read the new one, remove the old one"], ["Remove a column", "First make it optional, next release remove it"], ["Before destroying data", "Copy it with its keys into a side table"], ["Test the way back with", "A normal row, a special row, and a row added after the step"], ["Large table", "Try it on a real amount, set `lock_timeout`, move rows in small parts"]] },
    ],
    avoid: ["Building again for production from the same source", "Changing a server by hand and telling nobody", "Restarting a red run until it turns green", "Merging main into your branch each day and calling it integration", "Leaving switches, side tables and old parts without an end date", "Rewarding people for numbers from the pipeline"],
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
  "search-in-depth": {
    sections: [
      { title: "Which query do I take?", rows: [["`match`", "Words in a text field, the normal search"], ["`term`, `terms`", "Exact values in a keyword field"], ["`range`, `exists`", "Borders, and fields that have a value"], ["`match_phrase`", "Words side by side, with `slop` near each other"], ["`multi_match`", "The same words in several fields"], ["`bool`", "Joins all of them: `must`, `should`, `filter`, `must_not`"]] },
      { title: "Why is my document not found?", rows: [["`GET /i/_doc/1`", "Is it stored at all?"], ["`POST /i/_refresh`", "Was it only not visible yet?"], ["`POST /i/_analyze`", "Which tokens did the text become?"], ["`GET /i/_mapping`", "Is the field `text` or `keyword`?"], ["`GET /i/_validate/query?explain=true`", "What did the server understand?"], ["`GET /i/_explain/1`", "Why does this document match or not?"]] },
      { title: "Which way to search several fields?", rows: [["`best_fields`", "Different fields, the best one counts"], ["`tie_breaker` 0.1 to 0.4", "A little credit for the other fields"], ["`most_fields`", "One text in several forms, all are added"], ["`cross_fields`", "One thing in pieces, such as first and last name"], ["`copy_to`", "One large field, built when storing"]] },
      { title: "What is wrong with my cluster?", rows: [["`_cat/health?v`", "Green, yellow or red"], ["`_cluster/health?level=indices`", "Which index has the problem"], ["`_cluster/allocation/explain`", "Why a shard has no home"], ["`_cat/thread_pool/search,write?v`", "Is work refused?"], ["`_nodes/stats/jvm`", "Heap and garbage collection"], ["`_cluster/pending_tasks`", "Does work wait for the cluster manager?"]] },
      { title: "Numbers to remember", rows: [["10 to 30 GB", "Size of a shard for quick searches"], ["30 to 50 GB", "Size of a shard for logs"], ["Half of the memory, at most about 30 GB", "Heap"], ["85, 90, 95 percent", "The three marks of the disk"], ["10,000", "Limit for `from` plus `size`"], ["1,000", "Fields per index by default"]] },
    ],
    avoid: ["Sending `refresh=true` with every document in production.", "Letting the server guess the field types of an important index.", "Raising a limit or a queue before you know why it was reached.", "Comparing scores of different queries, or showing them as percent.", "Calling replicas a backup.", "Going to the next node of a rolling restart while the status is yellow."],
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
  "observability-in-depth": {
    sections: [
      { title: "Which fields belong in an event", rows: [["Who runs", "Service, version, age of the release, region, machine, feature flags"], ["What was asked", "Method, route pattern, sizes, device, language"], ["Who asked", "Customer number, plan, limits, never names or passwords"], ["How it went", "Total time, times of the main steps, number and sum of calls"], ["What failed", "Fixed place name, error type, expected or not"], ["For counting", "A mark for the main event, the sample weight"]] },
      { title: "A broken trace and its usual cause", rows: [["Many traces with one span", "A caller does not send the header, or the service does not read it"], ["Work in a pool starts its own trace", "The context was not copied to the other thread"], ["A span with a foreign trace number", "The pool thread was not cleaned after the last task"], ["A named parent never arrives", "A service on the way does not send its spans, or was stopped"], ["A child starts before its parent", "The clocks of the two machines differ"], ["A gap before the first span of a service", "Network, connection, or work before your code"]] },
      { title: "Which tool for which question", rows: [["Is something wrong right now?", "Metric or objective with an alarm"], ["Where did the time go?", "One trace as a waterfall"], ["What do the slow ones have in common?", "Compare strange events with all the others"], ["Is the new build worse?", "Compare both builds at the same time, in small groups"], ["Is the machine healthy when nobody calls?", "Gauge, collected by the clock"], ["Why does the build take so long?", "Critical path of the build trace"]] },
      { title: "Weights in sampling", rows: [["Keep 1 of n at random", "Weight n"], ["Keep all errors", "Weight 1 for errors"], ["One of two rules is enough, same number", "1 divided by the larger chance"], ["One of two rules is enough, separate dice", "1 / (p + q - p * q)"], ["Both decisions must say yes, separate dice", "Product of both weights"], ["Average of sampled values", "Sum of weight times value, divided by the sum of weights"]] },
      { title: "Collector settings to know", rows: [["`memory_limiter`", "First processor, refuses data before the memory is full"], ["`sending_queue.batch.enabled`", "Packs many spans together, in place of the old batch processor"], ["`sending_queue.storage`", "Keeps waiting packets on disk, so they survive a restart"], ["`max_elapsed_time: 0`", "Never stop trying to send"], ["`span_metrics`", "Turns spans into counters and histograms, before sampling"], ["`tail_sampling`", "Holds a trace, then decides by error, duration or chance"]] },
    ],
    avoid: ["Averages of averages, and percentiles calculated from other percentiles.", "Sampled data counted without its weights.", "Values such as customer numbers in span names or metric labels.", "An error rate over all spans when you mean requests.", "Secrets and personal data in telemetry, also in plain hashed form.", "A pipeline whose only alarm runs through the pipeline itself."],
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
  "production-ready": {
    sections: [
      { title: "Where to put a limit", rows: [["connecting", "`connectTimeout` of `HttpClient`"], ["whole answer", "one limit around the call; from Java 26 also `timeout`"], ["free connection", "`connectionTimeout` of HikariCP, 1 to 2 s for a page"], ["query", "`statement_timeout` and `fetch first 50 rows only`"], ["lock, queue, future", "`tryLock`, `poll`, `offer`, `get` with a time"], ["waiting line", "finished per second x longest wait"]] },
      { title: "Sign and likely cause", rows: [["processors idle, users waiting", "threads that wait for a neighbour"], ["restarts cluster at the daily peak", "a leak that grows with traffic"], ["servers die before any visitor comes", "the work done at the start, an endless result"], ["hangs each morning", "idle connections dropped by a firewall"], ["two systems stop in the same minute", "something that both use"], ["chart fast, visitors slow", "the waiting line before the program"]] },
      { title: "Pattern and use", rows: [["time limit", "one thread"], ["circuit breaker", "you and the ill neighbour"], ["bulkhead", "the rest of the system"], ["load shedding", "the visitors who can still be helped"], ["supervisor", "work after a crash"], ["governor", "everything from your own tools"]] },
      { title: "Quick calculations", rows: [["extra work after one of n dies", "n / (n - 1)"], ["pairs among n servers", "n x (n - 1) / 2"], ["highest normal use if one of n may fail", "limit x (n - 1) / n"], ["requests in progress", "per second x seconds each"], ["days until the disk is full", "free / growth per day"]] },
      { title: "A change without a pause", rows: [["prepare", "only add: columns, bridge, files with versions"], ["roll out", "small group, look, then the rest"], ["clean up", "days later: bridge and old columns away"], ["interface", "ask the same or less, give the same or more"]] },
    ],
    avoid: ["A call to another system while you hold a lock.", "A new attempt at once, without a pause and without chance.", "A liveness check that asks the database.", "A longer queue as an answer to too much load.", "An automatic tool that may remove everything.", "An experiment that nobody has clearly agreed to."],
  },
  "reliability-engineering": {
    sections: [
      { title: "How much may fail in 30 days", rows: [["99 %", "7.2 hours of total outage"], ["99.9 %", "43 minutes"], ["99.95 %", "22 minutes"], ["99.99 %", "4 minutes, too short for a person alone"], ["99.999 %", "26 seconds"]] },
      { title: "Numbers to start with", rows: [["share of work by hand that keeps things running", "at most half of the time"], ["share of weeks on call", "at most a quarter: 8 people for 2 seats"], ["events in a 12-hour shift", "at most 2, usually 0"], ["first step of a rollout", "0.1 to 1 percent, then ten times more each day"], ["threads that may wait for one target", "about a quarter"], ["connections per client", "20 to 100 servers"]] },
      { title: "In a large outage", rows: [["first minutes", "name one person in command, tell everybody"], ["before the cause is known", "move traffic, switch off, go back"], ["who changes the system", "only the work group"], ["every 30 minutes", "a message, even without news"], ["at the end", "work through the list \"different from normal\""]] },
      { title: "How many voters", rows: [["1 or 2", "no failure allowed"], ["3", "one may fail; enough if repair is quick"], ["4", "also one, so no gain over 3"], ["5", "two may fail; usual for important things"], ["7", "three may fail; more to send, rarely needed"]] },
      { title: "Question and the program that answers it", rows: [["What do needed services cost me?", "`avail.py`: multiply what is needed"], ["Which alarm rule is late?", "`alarms.py`: replay paper outages"], ["How long must the first step run?", "`canary.py`: chance of three failures"], ["Do I have enough threads?", "requests per second x seconds per request"], ["Is my backup good?", "`recount.py`: restore, count, check the age"], ["How many servers for a goal?", "`capacity.py`: try the plans, take the cheapest"]] },
    ],
    avoid: ["An empty filter that means \"everything\" in a tool that deletes.", "Two copies that become leader when they no longer hear each other.", "A new setting that goes to all servers at once because it looks harmless.", "A server choice that takes quick errors for great speed.", "A backup job that is green although nobody has ever restored a copy.", "A review that ends with \"be more careful\"."],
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
      { title: "Signs of complexity", rows: [["Many places for one change", "Give the knowledge one home"], ["Much to know before a call", "Defaults, fewer parameters, a smaller interface"], ["A rule that nobody told you", "Remove the rule, or make breaking it an error"], ["A rule that must stay", "Write it where the caller looks"]] },
      { title: "General or special?", rows: [["Used in one situation, named after a page", "Too special"], ["Loops around every call", "Too general"], ["Rule of users or contracts", "Push it up"], ["Detail of a device or a format", "Push it down, into a driver"], ["Same mechanism in every program", "Keep it free of both"]] },
      { title: "Split or join?", rows: [["Each piece can be read alone", "The cut is good, even for three lines"], ["Fields only carry values between methods", "Join them"], ["One must always follow the other", "Join them"], ["Reading a line and writing a sentence", "Two methods with a record between them"]] },
    ],
    avoid: ["An interface with one implementation, \"just in case\".", "Sharing code that only looks the same.", "Inheritance to reuse three lines.", "Rewriting everything at once.", "One parameter for every wish that a caller ever had.", "An `if` for the empty case, when a length of zero does the same.", "Cutting a method only because a tool counts its lines.", "A method name as long as a sentence, in place of a comment.", "A comment that describes how the method calculates, above the method."],
  },
  "web-security-in-depth": {
    sections: [
      { title: "Weakness and first defence", rows: [["Value from the page is believed", "Take price, role and owner from the server"], ["Text becomes part of a query", "Bind every value, choose names from a fixed table"], ["Text becomes part of the page", "Encode for the exact place, then a policy with a nonce"], ["Foreign object by its number", "Owner inside the query, answer 404"], ["Foreign page sends a request", "Sec-Fetch-Site or Origin, a token, and SameSite"], ["Server is sent to an inner address", "Named partners, checked number, no redirects"]] },
      { title: "What to log and when to look", rows: [["Login failures", "Many for one account, or a rise on the whole site"], ["Refused rights", "One member with many numbers in a row"], ["Values the page cannot send", "Each one, with the name of the field"], ["Unknown tokens", "Many in a short time"], ["Faults with status 500", "Many different ones from one member"], ["Reports of the browser policy", "An inline script on a page with text from members"]] },
      { title: "Headers for every page", rows: [["Content-Security-Policy", "script-src with a new nonce, object-src 'none', base-uri 'none', frame-ancestors 'none'"], ["X-Content-Type-Options", "nosniff"], ["Referrer-Policy", "strict-origin-when-cross-origin"], ["Cache-Control", "no-store for private pages"], ["Set-Cookie", "__Host- name, Path=/, Secure, HttpOnly, SameSite=Lax"]] },
      { title: "Harmless test values", rows: [["O'Brien", "Queries and pages"], ["Duo <A&B>", "Pages, XML and mails"], ["100%", "Search with like"], ["--version", "Called programs"], ["A line break", "Headers, mails and logs"], ["-1, 0 and a very long text", "Every number and every field"]] },
      { title: "Numbers to remember", rows: [["Password length", "At least 15 alone, at least 8 with a second factor, up to 64 or more allowed"], ["Random token", "16 bytes or more from SecureRandom or secrets"], ["Reset link", "One use, about 15 minutes"], ["Session", "For example 30 quiet minutes and 8 hours in total"], ["Failures in a row for one account", "At most 100, with growing waits"]] },
    ],
    avoid: ["Lists of forbidden words, addresses or methods. Name what is allowed.", "Repairing bad input by cutting pieces out. Refuse it.", "Deleting only the cookie at logout. End the session on the server.", "Copying the caller's origin into a CORS header.", "Showing exception texts to visitors.", "Testing systems that are not yours without written permission."],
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
  "dsa-problem-notebook": {
    sections: [
      { title: "How often does the loop run?", rows: [["`i *= 3` until n", "log n"], ["`i * i <= n`", "√n"], ["step grows by 1 each round, sum up to n", "about √(2n)"], ["inner length n, n/2, n/4 ...", "below 2n"], ["inner length n, n/2, n/3 ...", "n log n"], ["body runs only for multiples", "count the multiples and also the tests"]] },
      { title: "Which walk through the tree?", rows: [["Task about floors, width, zigzag", "queue, floor by floor"], ["Remove or free nodes", "children first, postorder"], ["Sorted keys, compare two search trees", "inorder iterator"], ["Split point, nearest key, count of larger keys", "one walk down, O(h)"], ["Rebuild a tree from lists", "inorder plus one other order"]] },
      { title: "One list, one walk", rows: [["Place n/k", "second pointer moves at 1, k + 1, 2k + 1 ..."], ["Place √n", "second pointer moves at 1, 4, 9 ..."], ["Two groups, order kept", "two helper nodes, cut the end, join"], ["Both ends of a circle in O(1)", "remember the last node"], ["Add with large digits first", "remember the last digit below 9"]] },
      { title: "One word in the task changes the method", rows: [["sum nearest to a goal", "sort, two fingers, keep the best; O(n) after sorting"], ["three values nearest to a goal", "fix one, two fingers behind it; O(n²)"], ["first repeated value", "walk from the right for the earliest first visit, from the left for the first return"], ["longest distance with a rise", "lowest so far and highest from here, two fingers; O(n)"], ["fewest swaps to sort", "n minus the number of circles; with neighbours only: count the wrong pairs"], ["any local valley", "halve towards the lower neighbour; O(log n) without sorting"]] },
      { title: "Quick questions about graphs with n nodes", rows: [["most edges, undirected", "n (n - 1) / 2"], ["most edges, two groups", "n² / 4, rounded down"], ["number of graphs with names", "2 to the power n (n - 1) / 2"], ["number of trees with names", "n to the power n - 2"], ["flat drawing, n of 3 or more", "at most 3n - 6 edges; without triangles 2n - 4"], ["colours that are always enough", "largest degree + 1"]] },
      { title: "What does the cell mean?", rows: [["never three in a row", "best for the first i days; three cases at the end"], ["brackets in a formula", "ways to be true and to be false, for each span"], ["mirrored word with gaps", "longest one inside the span; take both ends or drop one"], ["hidden word", "ways to get the first j letters, loop backwards"], ["cheapest tour", "cheapest way for a set of towns and the last town"], ["number of valid orders", "orders that finish exactly this set"]] },
    ],
    avoid: ["Starting the search for a maximum with 0: with only negative numbers, the answer is wrong.", "Removing from the middle of a heap and only sinking: the moved value may have to rise.", "Taking a visited mark back while you measure a region: it finds long ways and not sizes.", "Using a minus sign as a mark when the array can contain 0.", "Storing the number of routes for each node when the graph has circles.", "Merging files in one fixed sorted order instead of asking a heap for the two smallest each time."],
  },
  "advanced-algorithms": {
    sections: [
      { title: "Which method for which question", rows: [["Negative weights, one start", "Bellman-Ford, n - 1 rounds, one more finds a negative circle"], ["Rules of the form x - y <= b", "Shortest paths from an extra node"], ["All pairs, few edges, negative weights", "Heights from Bellman-Ford, then Dijkstra from each node"], ["Choices that force other choices", "Smallest cut"], ["Many right sides, one matrix", "Split into L and U once"], ["Count sums of pairs, patterns with gaps", "One fast polynomial product"]] },
      { title: "Times to remember", rows: [["Bellman-Ford", "n * m"], ["Shortest augmenting paths", "n * m^2"], ["Push-relabel with a queue", "n^3"], ["Strassen", "about n^2.81"], ["Fourier transform", "n * lg n"], ["Rho method", "about the square root of the smallest prime factor"]] },
      { title: "How to prove that an answer is right", rows: [["A flow is the largest", "Show a cut of the same size"], ["A linear plan is the best", "Show allowed prices with the same value"], ["Rules cannot be fulfilled", "Show a mixture that says 0 <= a negative number"], ["A fitted line is the best", "The errors are at a right angle to each column"], ["A number is composite", "Show one witness"], ["An answer is at most twice the best", "Compare it with a lower bound"]] },
      { title: "Remainders in short", rows: [["a * x = b (mod n) can be solved", "Exactly if gcd(a, n) divides b"], ["Number of solutions", "gcd(a, n), at distance n / gcd(a, n)"], ["a^(p-1) for a prime p that does not divide a", "1 (mod p)"], ["Square roots of 1 modulo a prime", "Only 1 and -1"], ["Two remainders, moduli without common divisor", "Exactly one number below the product"]] },
      { title: "Easy or hard", rows: [["Shortest path is easy", "Longest simple path is hard"], ["2-SAT is easy", "3-SAT is hard"], ["Two colours are easy", "Three colours are hard"], ["Each road once is easy", "Each place once is hard"], ["Linear program with fractions is easy", "With whole numbers it is hard"]] },
    ],
    avoid: ["Adding the same number to all edges to remove negative weights.", "Inverting a matrix only to solve one system of equations.", "Judging a model by the error on the points used for fitting.", "Using self-written RSA, or RSA without padding.", "Multiplying polynomials with fewer points than the result has coefficients.", "Translating your problem into a hard one and calling this a proof that yours is hard."],
  },
  "algorithms-with-proof": {
    sections: [
      { title: "Which proof fits?", rows: [["A loop is right", "Invariant: true at the start, kept by each round, useful at the end"], ["A recursion is fast", "Draw the tree, guess, prove with the same constant"], ["Something is good on average", "Sum of indicators, one probability each"], ["A greedy choice is safe", "Take any best solution and swap the choice in"], ["A table formula is right", "Cut out a part and put a better one in"], ["Nobody can be faster", "Count the ends of the tree of questions"]] },
      { title: "Sums that come back everywhere", rows: [["1 + 2 + ... + n", "n * (n + 1) / 2"], ["1 + r + r^2 + ... with r below 1", "stays below 1 / (1 - r)"], ["1 + 1/2 + ... + 1/n", "about ln n + 0.58"], ["1/2 + 2/4 + 3/8 + 4/16 + ...", "2"], ["lg 1 + lg 2 + ... + lg n", "between 1/4 and 1 times n * lg n"]] },
      { title: "Limits with proof", rows: [["Sorting by comparing", "at least lg(n!) questions, so about n * lg n"], ["Merging two lists of n values", "2n - 1 in the worst case"], ["Smallest value", "n - 1"], ["Smallest and largest", "about 3n / 2 are enough"], ["Smallest and second smallest", "n + lg n - 2 are enough, lg n rounded up"]] },
      { title: "Heights of trees with n keys", rows: [["Simple search tree, random order", "on average at most 3 * lg n"], ["Red-black tree", "at most 2 * lg(n + 1)"], ["B-tree with at least t children per inner node", "at most the logarithm of (n + 1) / 2 to the base t"], ["Heap with d children", "logarithm of n to the base d"], ["Union-find with ranks", "at most lg n"]] },
      { title: "What is saved for later (potential)", rows: [["Binary counter", "number of ones, 2 per step"], ["Growing and shrinking list", "2 * num - size, or size / 2 - num, at most 3 per step"], ["Queue from two stacks", "values on the first stack, constant per step"], ["Fibonacci heap", "trees + 2 * marked nodes, constant except for removing the smallest"]] },
    ],
    avoid: ["Proving \"the same order\" in an induction step. You need the same constant.", "Saying \"at least O(n)\". O is an upper limit, so use Ω for a lower one.", "Swapping each card with any place of the whole list when you shuffle.", "Halving a list as soon as it is less than half full. Wait for a quarter.", "A greedy rule without a proof. First let a program search for a counterexample.", "A fixed, known hash function for keys that strangers choose."],
  },
  "algorithms-toolbox": {
    sections: [
      { title: "Which sort?", rows: [["Everyday Java", "`Arrays.sort` or `List.sort`"], ["No library, little memory", "shellsort"], ["A guaranteed time without a second array", "heapsort"], ["Millions of whole numbers", "LSD radix sort"], ["More data than memory", "sorted runs and one merge"], ["A circuit or thousands of small processors", "bitonic sort"]] },
      { title: "Which search structure?", rows: [["Only \"is it there?\", in memory", "hash table, at most half full with linear probing"], ["Also order and ranges, in memory", "red-black tree"], ["Order and ranges, on disk", "B+ tree"], ["Long keys, or \"begins with\"", "trie that skips single ways"], ["Points on a map", "grid, k-d tree or R-tree"]] },
      { title: "Cost for n things", rows: [["Shellsort with the gaps 1, 4, 13, 40", "at most about `n` to the power 1.5"], ["Heapsort, Graham scan, closest pair", "`n log n`"], ["LSD radix sort for `int`", "4 rounds of `n`"], ["Karatsuba", "`n` to the power 1.59"], ["FFT product", "`n log n`"], ["Best brackets or best tree", "`n * n * n`"]] },
      { title: "Text and data", rows: [["One fixed word", "Boyer-Moore, it skips letters"], ["A pattern from a stranger", "an engine that keeps a set of states, such as RE2/J"], ["Many equal bytes", "run-length coding"], ["Letters with different frequency", "Huffman code"], ["Repeated words", "LZ77"]] },
      { title: "Hard or not?", rows: [["As many pairs as possible", "easy, with augmenting paths"], ["Pairs that last", "easy, with offers"], ["Best mix with parts allowed", "easy, with a linear solver"], ["Best mix in whole numbers", "hard, use a solver"], ["Shortest round trip", "hard: branch and bound, or 2-opt for a good one"]] },
    ],
    avoid: ["Comparing slopes to find out if lines cross. Use the turn test, and check points on one line separately.", "Setting a place to empty in a table with linear probing without closing the hole.", "Taking the lowest bits of a simple random generator.", "Using `Random` for passwords, keys or links that must stay secret.", "A repeat inside a repeat, such as `(a+)+`, in a backtracking pattern.", "Rounding the result of a linear plan when whole numbers are needed."],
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
  "interview-problems": {
    sections: [
      { title: "Words in the task and the first idea", rows: [["What can be paid, reached or covered so far?", "Sort, and carry one number that says how far you are"], ["Nearest, last or since when?", "A map from each value to its last place"], ["Next larger, still visible?", "A stack whose values only fall"], ["The k best", "A heap of k with the weakest on top"], ["How many ways?", "A table, after deciding whether the order counts"], ["Fewest steps without a map of the graph", "A search with a limit that grows"]] },
      { title: "Turn the question around", rows: [["The stretch passes the end of a ring", "Total minus the worst normal stretch"], ["Which areas do not touch the border?", "Mark those that do, starting from the border"], ["How many drops for 100 floors?", "How many floors with d drops?"], ["Is this piece mirrored?", "Grow all mirrored pieces from their centres"], ["Cells are removed one after the other", "Go backwards and add them"], ["My points against those of the other", "Store only the difference"]] },
      { title: "Work in place", rows: [["Keep some elements", "A write position behind the read position"], ["Make elements longer", "Count first, then copy from the back"], ["Bring many kinds together", "Count, compute the sections, swap each one home"], ["Carry out a given order", "Follow each circle of moves"], ["Turn an array by k places", "Three reversals, or follow the circles"]] },
      { title: "Short proofs", rows: [["Invariant", "A sentence that is true before every round"], ["Exchange", "Swap two parts of a best solution, and it gets no worse"], ["Staying ahead", "After each step, no other plan is farther"], ["Excluding", "Everything we skip is provably not better"], ["Counting work", "Each element enters once and leaves once, so O(n)"]] },
      { title: "What one operation costs", rows: [["One step in a heap of k elements", "O(log k)"], ["The largest k in a max-heap of any size", "O(k log k)"], ["The k-th smallest of two sorted lists", "O(log k)"], ["One next larger key in a balanced tree", "O(log n)"], ["`subSet(a, b).size()` of a `TreeSet`", "One step for each element between a and b"], ["Joining two groups with union-find", "Nearly constant"]] },
    ],
    avoid: ["Writing the clever solution first, without a slow one to compare it with.", "Shrinking a sliding window when the numbers may be negative.", "Trusting a greedy idea without a proof or a random test.", "Changing an object while it is a key in a map or an element of a tree.", "Comparing `Integer` objects with `==`, or decimal numbers for exact equality.", "Forgetting the second pass that counts the candidates of a vote exactly."],
  },
  "coding-workshop": {
    sections: [
      { title: "Five steps for each task", rows: [["1. Ask", "Type, size, order, repeats, empty, how often?"], ["2. Idea", "The simplest first, with its cost"], ["3. Sketch", "Say that it is a sketch"], ["4. Code", "Calmly, with good names"], ["5. Test", "A normal case by hand, then the borders"]] },
      { title: "No idea?", rows: [["Examples", "Two normal ones and a strange one"], ["A relative", "Which known problem looks similar?"], ["Easier", "Change one condition, solve, go back"], ["Tiny", "One element, two, three"], ["Your tools", "Would a map, heap, stack or tree help?"]] },
      { title: "Tricks that return", rows: [["Fill from the back", "Things grow in the same array"], ["Two pointers with a gap", "k-th from the end"], ["Sum from the root in a map", "Paths and stretches with a given sum"], ["Mark when you put it in line", "Wide search"], ["Smallest on top", "The k largest of a stream"], ["Choose, go deeper, take back", "All selections, orders, ways"]] },
      { title: "Your stories", rows: [["Situation, task", "Two sentences each"], ["Action", "What you did, the longest part"], ["Result", "With a number, and what you learned"], ["Ready before the talk", "Hard problem, mistake, conflict, something you led"]] },
      { title: "Test cases for everything", rows: [["Nothing, one, two", "Empty, a single one, wrong order"], ["All equal", "`5 5 5 5`"], ["Borders", "Exactly full, 9 to 10, 999 to 1000"], ["Large", "Overflow, depth of the stack"], ["Slow against fast", "Thousands of small random inputs"]] },
    ],
    avoid: ["Writing code before you have asked.", "Changing `n` to `n + 1` until the example fits.", "Long silence, or talking without a break.", "Learning solutions by heart.", "Speaking badly about a former team."],
  },
  "dsa-theory": {
    sections: [
      { title: "Balanced trees", rows: [["AVL", "Heights differ by one at most"], ["Red-black", "Longest path at most twice the shortest. `TreeMap`"], ["B-tree", "Many keys in a node, few reads from disk"], ["Skip list", "Sorted list with fast lanes. `ConcurrentSkipListMap`"]] },
      { title: "What a recursion costs", rows: [["`2 T(n/2) + n`", "n log n"], ["`T(n/2) + 1`", "log n"], ["`2 T(n/2) + 1`", "n"], ["Doubling a list", "Constant per call, amortised"]] },
      { title: "Sorting", rows: [["Only by comparing", "Never better than n log n"], ["Small whole numbers", "Counting sort"], ["Many digits", "Radix sort, last digit first"], ["Larger than memory", "Sorted files, then merge with a heap"]] },
      { title: "Hard problems", rows: [["Small input", "Try all, cut early"], ["Small numbers", "Dynamic programming"], ["Nearly the best is enough", "Approximation or heuristic"], ["Linear limits and goal", "A solver"]] },
    ],
    avoid: ["Proving hardness in the wrong direction. Translate the known problem into yours.", "Writing your own encryption for real use.", "Splitting parallel work into tiny pieces.", "Compressing data that is already compressed."],
  },
  "networking-in-depth": {
    sections: [
      { title: "Numbers to remember", rows: [["Signal in glass", "about 200 km per millisecond"], ["Full Ethernet frame on the wire", "1,538 bytes for 1,460 bytes of TCP data"], ["First TCP window", "10 segments, about 14 kB"], ["Data in the line", "rate * round-trip time"], ["Waiting time at load u (random traffic)", "u / (1 - u) packets"], ["Delay in a call", "up to 150 ms one way is not noticed"]] },
      { title: "Which layer is at fault?", rows: [["\"Name not known\"", "DNS or a spelling mistake"], ["\"Connection refused\" at once", "machine reachable, no program on this port"], ["Timeout on connect", "firewall, route, or machine off"], ["Small answers work, large ones hang", "MTU, blocked ICMP"], ["Certificate error", "name, date, chain, or the clock of the computer"], ["Connect quick, first byte slow", "the program on the server"]] },
      { title: "Networks at a glance", rows: [["/30", "4 addresses, 2 usable"], ["/27", "32 addresses, 30 usable"], ["/24", "256 addresses, 254 usable"], ["/22", "1,024 addresses, begins at a multiple of 4 in the third number"], ["/20", "4,096 addresses, begins at a multiple of 16"], ["IPv6 local network", "always /64"]] },
      { title: "Two of a kind, but different", rows: [["Flow control and congestion control", "protects the receiver; protects the network"], ["Forwarding and routing", "move one packet; calculate the tables"], ["MAC and IP address in a frame", "next device; final device"], ["Link state and distance vector", "whole map to all; distances to neighbours"], ["CRC and HMAC", "against accidents; against people"], ["SPF and DKIM", "which server may send; who signed"]] },
      { title: "Look for yourself on Linux", rows: [["ss -ti", "window, round trip and losses of each connection"], ["ss -tlnp", "which programs listen, and where"], ["ip route get ADDRESS", "the way that would be used"], ["ip -s link", "errors and drops of each card"], ["tracepath HOST", "the routers and the MTU on the way"], ["ping -M do -s 1472 HOST", "does a full packet of 1,500 bytes fit?"]] },
    ],
    avoid: ["Counting on one `recv` for one message. TCP has no borders.", "Blocking all ICMP. Large packets then vanish without a word.", "Turning off the certificate check because a test server has its own certificate.", "Planning a line for its average. Queues grow long before 100 percent.", "Reading one slow router in the middle of a traceroute as a fault.", "Starting DMARC with `p=reject` before you have read any reports."],
  },
  networking: {
    sections: [
      { title: "Layers", rows: [["Application", "HTTP, DNS, email"], ["Transport", "TCP, UDP. From program to program"], ["Network", "IP. From host to host"], ["Link", "Ethernet, Wi-Fi. To the next device"], ["Physical", "Bits on a wire or in the air"]] },
      { title: "DNS records", rows: [["`A`, `AAAA`", "Address in IPv4, in IPv6"], ["`CNAME`", "Another name"], ["`MX`", "Mail server"], ["`NS`", "Responsible name server"], ["`TXT`", "Free text, proof of ownership"]] },
      { title: "TCP or UDP?", rows: [["TCP", "Everything arrives, in order"], ["UDP", "Fast start, no promise. Calls, games, DNS"], ["Flow control", "Do not flood the receiver"], ["Congestion control", "Do not flood the network"]] },
      { title: "Look for yourself", rows: [["`dig example.com A +short`", "Ask for an address"], ["`traceroute example.com`", "The way there"], ["`curl -v https://example.com`", "Request and answer"], ["`ss -tlnp`", "Which programs listen?"]] },
    ],
    avoid: ["Mixing up bits and bytes. A byte has 8 bits.", "Blaming the network before you have checked DNS.", "Moving a server without lowering its time to live first.", "Believing that private addresses are protection enough."],
  },
  "data-systems-in-depth": {
    sections: [
      { title: "Which copy may answer?", rows: [["The user has just saved something", "Read from the leader, or wait on the follower for this place in the log"], ["The user has already seen a newer state", "Always the same follower, or remember the place in the log"], ["A list that may be a few seconds old", "Any follower"], ["Whether a name or a seat is still free", "Only the place that decides, never a follower"], ["A lock or the choice of a leader", "A service that decides by majority"]] },
      { title: "Which protection for which rule?", rows: [["One number in one row", "update with set n = n - 1 where n > 0, then count the changed rows"], ["Unique value", "Unique constraint"], ["No overlap in time", "Exclusion constraint"], ["Rule about several rows that exist", "select for update, always in the same order"], ["Rule about rows that do not exist yet", "Lock a parent row, or use serializable with a retry loop"], ["Request may arrive twice", "A unique number for the request, stored in the same transaction"]] },
      { title: "Which storage for which work?", rows: [["Many writes, reading by key", "Sorted files that are merged in the background (LSM tree)"], ["Mixed work, short ranges, transactions", "B-tree"], ["Sums over a few columns and many rows", "Column storage"], ["A question for a key that often does not exist", "Bloom filter in front of the files"], ["Connections with an unknown number of steps", "Recursive query, or a graph database if this is the main work"]] },
      { title: "Changing the form of a record", rows: [["Add a field", "Give it a default and a new number"], ["Remove a field", "Reserve its number and never use it again"], ["Rename a field", "Harmless where the bytes hold numbers, not where they hold names"], ["Make a number field larger", "Old programs may cut off large values"], ["Order of the update", "Those who read the new form first, then those who write it"]] },
      { title: "Words that are easy to mix up", rows: [["Linearizable", "One value, real time: after a write is confirmed, everybody sees it"], ["Serializable", "Many values: as if the transactions ran one after another"], ["Two-phase commit", "All must agree, and a dead coordinator blocks"], ["Consensus", "A majority is enough, and a new leader can go on"], ["Late", "It gets better by waiting"], ["Wrong", "It does not get better by waiting"]] },
    ],
    avoid: ["Calculating the average of percentiles from several machines.", "Using the time of day to decide which of two writes from different machines is newer.", "Trusting a lease without a number that the storage checks.", "Writing the same change into two systems, one after the other.", "Leaving a transaction open while the program waits for a user or a network.", "Changing the input of a batch job, or writing its results into a live table row by row."],
  },
  "data-systems": {
    sections: [
      { title: "Storage", rows: [["B-tree", "Good for reading and for ranges"], ["LSM tree", "Good for many writes"], ["Column store", "Analysis over few columns and many rows"], ["Write-ahead log", "Survives a crash"]] },
      { title: "Copies", rows: [["One leader", "Simple. Followers may lag"], ["Several leaders", "Writes in many places, conflicts possible"], ["No leader", "`w + r > n` makes reads and writes overlap"]] },
      { title: "What can go wrong", rows: [["Dirty read", "Seeing what is not committed yet"], ["Lost update", "Two change the same value, one change is gone"], ["Write skew", "Each step is fine, together they break the rule"], ["Phantom", "New rows appear in a repeated search"]] },
      { title: "Dividing", rows: [["By range", "Good for ranges, danger of hot spots"], ["By hash", "Even, but ranges are spread out"], ["Index per part", "Easy to write, ask all to read"]] },
    ],
    avoid: ["Trusting clocks to order events on different machines.", "Locks without a rising number that storage checks.", "Writing the same thing to two systems from your code.", "Dividing data before one machine is really too small."],
  },
  "ai-systems-in-depth": {
    sections: [
      { title: "Which setting for the next token?", rows: [["Temperature low", "More uniform answers, but the same mistakes each time"], ["Temperature high", "More variety and more nonsense"], ["Top-k", "A fixed number of tokens, blind to how sure the model is"], ["Top-p", "Few tokens when the model is sure, many when it is not"], ["Stop reason \"limit\"", "The answer is cut off, do not use it"]] },
      { title: "Which check for which answer?", rows: [["Code, database query", "Run it and compare the result"], ["Label, number, date", "Exact comparison in its own field"], ["Names, typing mistakes", "Edit distance"], ["Free text", "A judge that was compared with people"], ["Two versions", "Same questions, compared in pairs"]] },
      { title: "Search", rows: [["Exact codes and names", "Search by words"], ["Everyday questions", "Search by meaning"], ["Both kinds", "Join the places: 1 / (60 + place)"], ["Right text is missing", "Look at recall and at how the text is cut"], ["Right text is there, answer is wrong", "Look at the prompt and the model"]] },
      { title: "Quick calculations", rows: [["Weights in GB", "Billions of weights × bits / 8"], ["Key-value cache", "2 × chats × tokens × layers × kv heads × numbers per head × bytes"], ["Fastest writing for one user", "Memory bandwidth / size of the weights"], ["Total time", "Time to first token + time per token × (tokens - 1)"], ["Full training with Adam", "Weights × 4, plus stored results"], ["LoRA for one square matrix", "2 × width × rank"]] },
      { title: "Answers too slow: what helps?", rows: [["Long wait at the start", "Shorter input, stored beginning, more computing power"], ["Slow writing", "Fewer bits, more memory bandwidth, guessing ahead"], ["Many users wait", "Continuous batching, more copies"], ["Few users fit", "Shorter chats, fewer key-value heads, cache with fewer bits"]] },
    ],
    avoid: ["Rules for money or private data that stand only in the prompt.", "A cache for personal answers without the user in the key.", "Comparing two versions on different questions.", "Splitting data into training and test before copies are removed.", "A time or a name in the first line of a long prompt.", "Trusting a judge that nobody has compared with people."],
  },
  "ai-engineering": {
    sections: [
      { title: "What to try first", rows: [["1. A better prompt", "Cheapest, always first"], ["2. Examples in the prompt", "For format and tone"], ["3. Retrieval", "Facts are missing or change"], ["4. Finetuning", "Behaviour is wrong, not knowledge"]] },
      { title: "Settings", rows: [["Temperature low", "Steady answers"], ["Temperature high", "More variety"], ["Context", "All that the model sees at once, in tokens"], ["Structured output", "Ask for a fixed format, and still check it"]] },
      { title: "Testing", rows: [["Exact check", "Code that runs, numbers, formats"], ["A model as judge", "Quick, but biased. Compare with people"], ["Side by side", "Which of two answers is better?"], ["Own test set", "Real cases, and the ones that failed"]] },
      { title: "In production", rows: [["Cache", "Never across users with private data"], ["Router", "Small model for easy questions"], ["Guards", "Check input and output"], ["Watch", "Cost, time, refusals, feedback"]] },
    ],
    avoid: ["Finetuning to add facts that change.", "Trusting text from outside as an instruction.", "Giving an agent more rights than the task needs.", "Judging by three examples that happened to work."],
  },
  "design-cases": {
    sections: [
      { title: "Estimate", rows: [["One day", "About 100,000 seconds"], ["1 million a day", "About 12 per second"], ["Peak", "2 to 5 times the average"], ["12 bits, 41 bits of ms", "4,096 values, about 69 years"]] },
      { title: "Rate limits", rows: [["Token bucket", "Bursts allowed. The usual choice"], ["Leaking bucket", "Steady outflow"], ["Fixed window", "Simple, twice the limit at the border"], ["Sliding log", "Exact, much memory"]] },
      { title: "Pieces that return", rows: [["Consistent hashing", "Few keys move"], ["Virtual nodes", "Even shares"], ["Fan-out on write", "Quick reading, costly for famous people"], ["WebSocket", "Server can speak first"], ["Signed address", "Upload straight to storage"]] },
      { title: "Order of the talk", rows: [["1. Questions", "Who, how many, what not"], ["2. Numbers", "Rough"], ["3. Whole picture", "Boxes and arrows"], ["4. Depth", "One or two hard parts"], ["5. Failures", "What if this part dies?"]] },
    ],
    avoid: ["Drawing boxes before you have asked anything.", "Naming products without a reason.", "Forgetting what happens when a part fails.", "Sending large files through application servers."],
  },
};
