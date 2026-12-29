import { code, heading, list, note, steps, text } from "../blocks";
import type { Track } from "../types";
import { javaBasics, javaDeeper } from "./more/java";

export const java: Track = {
  id: "java",
  title: "Java",
  description: "How the language and the JVM behave, so the frameworks above them stop feeling like magic.",
  lessons: [
    {
      slug: "from-source-to-running-code",
      title: "From source to running code",
      summary: "Follow a Java class from source file to bytecode to machine code, and see where its data lives in memory.",
      level: "beginner",
      minutes: 8,
      body: [
        text("When you run a Java program, two separate compilers get involved. The first, `javac`, turns your source into bytecode: compact instructions for a machine that does not physically exist. The second lives inside the JVM and turns the busiest bytecode into real machine instructions while the program runs."),
        code("Terminal", `
javac Receipt.java   # writes Receipt.class (bytecode)
java Receipt         # starts a JVM, which loads and runs it
javap -c Receipt     # prints the bytecode, if you are curious`),
        heading("Why it starts slow and gets fast"),
        text("The JVM begins by interpreting bytecode one instruction at a time. It counts how often each method runs. Methods that cross a threshold are handed to the just-in-time compiler, which produces optimised native code based on what the program has actually been doing."),
        text("This is why a service often responds slowly for its first few hundred requests after a deployment. It is also why timing a single call to a method tells you almost nothing about its real speed."),
        heading("Two places for data"),
        list(
          "Each thread has its own stack. Every method call adds a frame holding that call's local variables, and the frame vanishes when the method returns.",
          "All threads share one heap. Every object lives there, and stays until nothing can reach it any more.",
        ),
        code("Receipt.java", `
void print() {
    int copies = 2;                       // value sits in the stack frame
    Receipt receipt = new Receipt("A17"); // reference on the stack, object on the heap
}`),
        text("When `print` returns, the frame disappears along with `copies` and the reference. The `Receipt` object is now unreachable, so the garbage collector is free to reclaim it at some later point."),
        note("The two kinds of memory fail differently. Endless recursion fills a stack and throws `StackOverflowError`. Holding on to too many objects fills the heap and throws `OutOfMemoryError`."),
      ],
      check: {
        question: "A service is slow for a minute after each deployment, then speeds up. What is the most likely JVM reason?",
        options: ["The garbage collector is disabled at first", "Hot methods have not been compiled to native code yet", "The heap starts on disk and moves to memory", "javac is still running"],
        answer: 1,
        why: "Code runs in the interpreter until the just-in-time compiler has seen enough calls to optimise the busy methods.",
      },
    },
    ...javaBasics,
    {
      slug: "how-hashmap-finds-your-key",
      title: "How HashMap finds your key",
      summary: "See how HashMap uses hashCode and equals together, and why getting either one wrong makes entries disappear.",
      level: "beginner",
      minutes: 9,
      body: [
        text("A `HashMap` is an array of buckets. To store or find a key, it asks the key for a number, uses that number to choose a bucket, and only then compares keys inside that bucket. The number comes from `hashCode`. The comparison uses `equals`."),
        steps(
          "Call `hashCode()` on the key and mix the bits so that high and low bits both matter.",
          "Use the result to choose one bucket in the array.",
          "Compare the key with each entry in that bucket until `equals` returns true.",
        ),
        heading("The contract"),
        text("If two objects are equal, they must return the same hash code. Break that rule and the map looks in the wrong bucket. The entry is still there, but you cannot find it."),
        code("Broken key", `
final class SeatId {
    private final String row;
    private final int number;

    SeatId(String row, int number) { this.row = row; this.number = number; }

    @Override public boolean equals(Object other) {
        return other instanceof SeatId s && s.number == number && s.row.equals(row);
    }
    // hashCode is missing, so equal seats usually land in different buckets
}`),
        text("The simplest repair is to let the language write both methods. A record generates `equals` and `hashCode` from its components."),
        code("Fixed key", `record SeatId(String row, int number) { }`),
        heading("Growth and collisions"),
        text("The array starts with 16 buckets and doubles when the map is more than 75 percent full. Different keys can still share a bucket. A bucket that collects many entries is converted from a linked list to a balanced tree, so a bad hash slows lookups down without making them hopeless."),
        note("Never change a field that `hashCode` uses while the object is a key. The entry stays in its old bucket, but lookups now go to a new one."),
      ],
      check: {
        question: "Two keys are equal according to equals but return different hash codes. What happens on lookup?",
        options: ["The map throws an exception", "The map compares every entry to be safe", "The map usually looks in the wrong bucket and returns null", "The map calls equals first, so it still works"],
        answer: 2,
        why: "The hash picks the bucket before equals is ever called, so the matching entry is normally never examined.",
      },
    },
    {
      slug: "threads-pools-and-virtual-threads",
      title: "Threads, pools and virtual threads",
      summary: "Learn what goes wrong when threads share data, why pools exist, and what virtual threads change.",
      level: "advanced",
      minutes: 10,
      body: [
        text("Two threads that touch the same data can interleave in ways the source code does not show. The line `count++` looks like one action, but it is three: read, add, write. If two threads read the same value before either writes, one increment is lost."),
        code("Lost updates and a fix", `
int count = 0;
count++;                       // unsafe when shared between threads

AtomicInteger safeCount = new AtomicInteger();
safeCount.incrementAndGet();   // one indivisible step`),
        text("Use an atomic class for a single value, and a lock when several values must change together. Better still, avoid sharing: give each task its own data and combine the results at the end."),
        heading("Why pools exist"),
        text("A platform thread is a thin wrapper around an operating system thread. Each one reserves a sizeable stack and takes time to create, so servers keep a fixed pool and reuse them. The pool size then becomes a limit: with 200 threads, the 201st slow request has to wait."),
        heading("Virtual threads"),
        text("Virtual threads became a permanent feature in Java 21. The JVM schedules them on a small number of platform threads. When a virtual thread blocks on a network call, it steps aside and lets another one use the platform thread."),
        code("One virtual thread per task", `
try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    for (URI page : pages) {
        executor.submit(() -> fetch(page));
    }
} // close() waits for every task to finish`),
        list(
          "They help when tasks spend most of their time waiting on a database, a queue or another service.",
          "They do not help when tasks are busy calculating. The number of processor cores is still the limit.",
          "Do not pool them. They are cheap enough to create for each task.",
        ),
        note("Virtual threads remove the thread limit, not the limits behind it. Ten thousand tasks will still queue for ten database connections."),
      ],
      check: {
        question: "Which workload gains the most from virtual threads?",
        options: ["Resizing thousands of images", "Calling a slow HTTP service for each of 5,000 orders", "Sorting a very large array", "Computing hashes in a tight loop"],
        answer: 1,
        why: "Those tasks mostly wait on the network, so thousands can share a few platform threads. The others are limited by the processor.",
      },
    },
    {
      slug: "records-sealed-types-and-patterns",
      title: "Records, sealed types and patterns",
      summary: "Model data that can only take valid shapes, and let the compiler tell you when a case is missing.",
      level: "beginner",
      minutes: 8,
      body: [
        text("Older Java code often describes a result with one class full of optional fields: a status, an error message that may be null, and a receipt that may be null. Nothing stops someone from filling in both. Newer language features let you describe exactly which combinations exist."),
        heading("Records hold data"),
        text("A record is a class whose purpose is its data. You list the components, and Java writes the constructor, accessors, `equals`, `hashCode` and `toString`. A compact constructor is the place for checks."),
        code("Money.java", `
record Money(String currency, long cents) {
    Money {
        if (cents < 0) throw new IllegalArgumentException("cents must not be negative");
    }
}`),
        text("Records are only shallowly immutable. If a component is a list, someone can still change what is inside it. Copy it with `List.copyOf` in the constructor."),
        heading("Sealed types limit the choices"),
        text("A sealed interface names every type that may implement it."),
        code("PaymentResult.java", `
sealed interface PaymentResult permits Paid, Declined, Pending { }

record Paid(String receiptId) implements PaymentResult { }
record Declined(String reason) implements PaymentResult { }
record Pending() implements PaymentResult { }`),
        heading("Patterns take it apart"),
        text("A `switch` can test the type and pull out the components in one step."),
        code("Describing a result", `
static String describe(PaymentResult result) {
    return switch (result) {
        case Paid(String receiptId) -> "Paid, receipt " + receiptId;
        case Declined(String reason) -> "Declined: " + reason;
        case Pending() -> "Still processing";
    };
}`),
        text("There is no `default`, and that is deliberate. The compiler knows all three cases. If someone adds `Refunded` next year, this method stops compiling until it handles the new case."),
        note("Records do not suit JPA entities, which need a constructor without arguments and fields that can change. Use them for requests, responses, events and results."),
      ],
      check: {
        question: "Why leave out `default` when you switch over a sealed type?",
        options: ["It makes the switch faster", "The compiler then reports any case you have not handled", "A sealed type does not allow it", "It saves memory"],
        answer: 1,
        why: "With a default, a newly added type would silently fall into it. Without one, the code stops compiling until you decide.",
      },
    },
    {
      slug: "streams-without-surprises",
      title: "Streams without surprises",
      summary: "Write readable stream pipelines, group and total data with collectors, and know when a loop is the better choice.",
      level: "beginner",
      minutes: 8,
      body: [
        text("A stream describes what you want done to a sequence of values. A pipeline has a source, some intermediate steps and one final operation. Nothing happens until the final operation runs."),
        code("Totals for each city", `
record Sale(String city, String product, int amount) { }

static Map<String, Integer> totalByCity(List<Sale> sales) {
    return sales.stream()
        .filter(sale -> sale.amount() > 0)
        .collect(Collectors.groupingBy(
            Sale::city,
            TreeMap::new,
            Collectors.summingInt(Sale::amount)));
}`),
        text("`groupingBy` takes up to three things: how to choose the group, which map to use, and what to do with the values in each group. `TreeMap::new` keeps the cities in alphabetical order."),
        heading("Three common surprises"),
        list(
          "A stream can be used once. Calling a second final operation throws `IllegalStateException`. Keep the collection, not the stream.",
          "`Collectors.toMap` throws an exception when two items have the same key. Pass a third argument that says how to combine them.",
          "`toList()` returns a list that cannot be changed. If you need to add to it, collect with `Collectors.toCollection(ArrayList::new)`.",
        ),
        heading("Keep the steps pure"),
        text("Steps such as `map` and `filter` should not change anything outside themselves. This version compiles, and can lose items or fail if the stream runs in parallel."),
        code("Avoid this", `
List<String> names = new ArrayList<>();
people.stream().map(Person::name).forEach(names::add);   // use toList() instead`),
        heading("When a loop is better"),
        text("If you need to stop halfway for several reasons, handle checked exceptions, or update two results at once, write a loop. It will be shorter and easier to debug."),
        note("Be wary of `parallelStream()`. It shares one pool with the whole application, and for small collections or anything that waits on a network it is usually slower."),
      ],
      check: {
        question: "`toMap` fails with \"Duplicate key\". What is the best fix?",
        options: ["Catch the exception", "Pass a merge function that says which value to keep", "Use a parallel stream", "Sort the list first"],
        answer: 1,
        why: "Two items share a key, and Java will not guess which one you want. The merge function states the rule.",
      },
    },
    {
      slug: "when-a-java-service-misbehaves",
      title: "When a Java service misbehaves",
      summary: "Use thread dumps, heap dumps and Flight Recorder to find out why a running Java service is stuck, slow or out of memory.",
      level: "advanced",
      minutes: 9,
      body: [
        text("A service stops answering, or its memory climbs all day. Restarting it hides the evidence. The JDK comes with tools that show what a running JVM is doing, and `jcmd` is the one to learn first."),
        code("Finding the process", `
jcmd                         # lists the Java processes on this machine
jcmd <pid> help              # lists what you can ask this one`),
        heading("It is stuck: take a thread dump"),
        text("A thread dump lists every thread and the line it has reached. Take three, about ten seconds apart. A thread that shows the same line in all three is waiting for something."),
        code("What every thread is doing", `
jcmd <pid> Thread.print > dump-1.txt
jcmd <pid> Thread.dump_to_file -format=json /tmp/threads.json   # includes virtual threads`),
        list(
          "Many threads waiting for a database connection: the pool is empty. Look for the code that holds connections too long.",
          "Many threads `BLOCKED` on the same lock: one thread holds it. The dump names that thread.",
          "\"Found one Java-level deadlock\" at the end: two threads each wait for the other. Only a restart frees them, and a fixed lock order prevents it.",
        ),
        heading("Memory climbs: look at the heap"),
        text("Memory that rises and falls is normal, because the garbage collector waits before it cleans up. Watch the level straight after a full collection. If that keeps rising, something holds on to objects."),
        code("A quick count, then the full picture", `
jcmd <pid> GC.class_histogram | head -20
jcmd <pid> GC.heap_dump /tmp/heap.hprof`),
        text("Open the dump in a tool such as Eclipse Memory Analyzer and ask which objects keep the most memory alive. The usual suspects are a cache without a limit, a static collection that only grows, and a `ThreadLocal` that is never cleared."),
        code("A leak in two lines", `
private static final Map<String, Report> CACHE = new HashMap<>();
Report load(String id) { return CACHE.computeIfAbsent(id, this::build); }   // nothing is ever removed`),
        heading("It is slow: record it"),
        text("Java Flight Recorder collects events about processor use, waiting, locks and allocation. Its cost is low enough for production."),
        code("Record for one minute", `
jcmd <pid> JFR.start duration=60s filename=/tmp/slow.jfr`),
        text("JDK Mission Control opens the file. Start with the methods that use the most processor time, then the longest waits."),
        heading("Prepare before you need it"),
        text("Start production services with `-XX:+HeapDumpOnOutOfMemoryError` and a path that survives a restart. A small image that holds only a Java runtime has no `jcmd`, so decide now how you would attach a JDK to a running container."),
        note("A heap dump contains everything the service had in memory, including passwords and customer data. It also pauses the service while it is written. Treat the file like a copy of the database."),
      ],
      check: {
        question: "Three thread dumps show 50 threads waiting at `getConnection`. What is the most likely problem?",
        options: ["The garbage collector is too slow", "Connections are held too long, so the pool is empty", "The heap is too small", "The service has a deadlock"],
        answer: 1,
        why: "The threads are waiting for a free connection. Find the code that keeps connections busy before you make the pool larger.",
      },
    },
    ...javaDeeper,
  ],
  questions: [
    { id: "java-1", question: "What is the difference between `==` and `equals` for objects?", answer: ["`==` asks whether two references point to the same object. `equals` asks whether two objects count as the same value, using whatever rule the class defines.", "A class that does not override `equals` inherits the version from `Object`, which behaves like `==`. Strings make the difference visible: two strings with the same text can be separate objects, so comparing them with `==` is a bug even when it happens to work."], followUp: "Why does comparing two small `Integer` values with `==` sometimes return true?" },
    { id: "java-2", question: "Why are strings immutable in Java?", answer: ["Because a string can never change, it can be shared safely: between threads, as a map key with a stable hash, and through the string pool, where identical literals reuse one object.", "It also protects security checks. A file path that has been validated cannot be altered afterwards by someone holding the same reference."], followUp: "When would you choose `StringBuilder`, and does `+` in a loop really matter?" },
    { id: "java-3", question: "When does an object become eligible for garbage collection?", answer: ["When it can no longer be reached from a root, such as a local variable on a live stack or a static field. Objects that only point at each other are still unreachable, so cycles are not a problem.", "Eligible does not mean collected. The JVM decides when to run, and a leak in Java usually means something long-lived, such as a static map, still holds a reference."], followUp: "How would you track down a slow memory leak in production?" },
    { id: "java-4", question: "What do lazy intermediate operations mean for streams?", answer: ["Operations such as `filter` and `map` only describe work. Nothing runs until a terminal operation, such as `toList` or `count`, asks for a result.", "Elements then flow through the whole chain one at a time, which lets `findFirst` stop early. It also means a stream can be used only once."], followUp: "What is risky about changing outside state inside `map`?" },
    { id: "java-5", question: "What does `volatile` guarantee, and what does it not?", answer: ["A write to a volatile field becomes visible to any thread that later reads it, and the write cannot be reordered with the operations before it.", "It does not make compound actions atomic. `volatile int n; n++` still loses updates, because the read and the write are separate steps."], followUp: "Give an example where `volatile` is exactly the right tool." },
    { id: "java-6", question: "Checked or unchecked exceptions: how do you decide?", answer: ["Use a checked exception when the caller can reasonably recover and should be made to think about it. Use an unchecked exception for programming mistakes and for failures that only a top-level handler can deal with.", "Many teams lean towards unchecked exceptions because checked ones spread through method signatures and do not fit well with lambdas. Whichever you choose, keep the original cause when you wrap."], followUp: "What is lost when you catch an exception and throw a new one without the cause?" },
    { id: "java-7", question: "How do you choose between `ArrayList`, `LinkedList` and `ArrayDeque`?", answer: ["Use `ArrayList` by default. Its elements sit next to each other in memory, so reading by position and looping are quick.", "Use `ArrayDeque` when you add and remove at the ends, as in a queue or a stack. `LinkedList` rarely wins, because each element is a separate object and finding a position means walking there."], followUp: "What does removing the first element of a large `ArrayList` cost?" },
    { id: "java-8", question: "How is `ConcurrentHashMap` different from a synchronised map?", answer: ["A synchronised map has one lock, so only one thread can use it at a time. `ConcurrentHashMap` lets reads run without locking and locks only a small part for a write.", "Each call is safe on its own, but two calls together are not. Use `merge`, `compute` or `putIfAbsent` instead of a check followed by a write."], followUp: "Why does `ConcurrentHashMap` not allow null values?" },
    { id: "java-9", question: "What is type erasure, and when do you notice it?", answer: ["Generic types are checked by the compiler and mostly removed afterwards. At run time, a `List<String>` and a `List<Integer>` are both simply a `List`.", "You notice it when you cannot write `new T()`, cannot test `instanceof List<String>` on an unknown object, and cannot overload a method on the type argument alone."], followUp: "How do JSON libraries still find out that you want a list of a certain type?" },
    { id: "java-10", question: "How should you use `Optional`?", answer: ["As a return type that says a result may be missing. The caller then has to decide what to do, with `orElseThrow`, `map` or `orElseGet`.", "Avoid it for fields and parameters, and do not call `get` without a check. For collections, return an empty one instead."], followUp: "What is the difference between `orElse` and `orElseGet`?" },
    { id: "java-11", question: "What is try-with-resources, and what problem does it solve?", answer: ["It closes files, connections and similar objects automatically when the block ends, even after an exception. Anything that implements `AutoCloseable` works, and resources close in reverse order.", "It also keeps the original exception. If closing fails as well, that second failure is attached as suppressed and does not hide the first."], followUp: "What happened to the first exception when `close` failed in an old `finally` block?" },
  ],
};
