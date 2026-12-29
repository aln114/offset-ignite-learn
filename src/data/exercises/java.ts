import type { ExerciseSet } from "../types";

export const java: ExerciseSet = {
  "from-source-to-running-code": [
    {
      task: "Create `Hello.java`, compile it with `javac`, and look at the bytecode with `javap -c Hello`. Which file is new, and what do you see?",
      answer: "`Hello.class` is new. `javap -c` lists short instructions such as `getstatic`, `ldc` and `invokevirtual`, which the virtual machine carries out.",
    },
    {
      task: "A program is slow in its first minute and then quick. Explain it to a colleague in two sentences.",
      answer: "At first, the machine interprets the bytecode and loads classes. Parts that run often are then translated into fast machine code.",
    },
  ],
  "how-hashmap-finds-your-key": [
    {
      task: "A class overrides `equals` but not `hashCode`. You put a key in a `HashMap` and look it up with an equal new object. What happens?",
      answer: "Usually `null`. The new object has another hash and is searched for in another place.",
    },
    {
      task: "You change a field of a key that is already in the map, and the field counts in `hashCode`. What is the result, and what is the rule?",
      answer: "The entry can no longer be found, although it is still there. Use only unchangeable keys.",
    },
  ],
  "threads-pools-and-virtual-threads": [
    {
      task: "1,000 tasks each wait 1 second for the network. How long does it take with a pool of 50 threads, and with a virtual thread for each?",
      answer: "About 20 seconds, and a little more than 1 second.",
    },
    {
      task: "Why do virtual threads not help with 1,000 tasks that calculate for 1 second each on 8 cores?",
      answer: "They do not wait, they need a processor. It takes at least 125 seconds however many threads there are.",
    },
  ],
  "records-sealed-types-and-patterns": [
    {
      task: "Write a sealed interface `Shape` with `Circle` and `Rectangle`, and a method `area` that needs no `default`.",
      answer: "The compiler knows all kinds, so the `switch` is complete.",
      code: `
sealed interface Shape permits Circle, Rectangle {}
record Circle(double r) implements Shape {}
record Rectangle(double a, double b) implements Shape {}

static double area(Shape shape) {
    return switch (shape) {
        case Circle(double r) -> Math.PI * r * r;
        case Rectangle(double a, double b) -> a * b;
    };
}`,
    },
    {
      task: "Add a check to a record `Range(int low, int high)` that refuses `low > high`.",
      answer: "A compact constructor: `Range { if (low > high) throw new IllegalArgumentException(\"low > high\"); }`.",
    },
  ],
  "streams-without-surprises": [
    {
      task: "From a list of words, get the three longest different ones in capitals.",
      answer: "`words.stream().distinct().sorted(Comparator.comparingInt(String::length).reversed()).limit(3).map(String::toUpperCase).toList()`.",
    },
    {
      task: "What does this print, and why? `Stream.of(1, 2).peek(System.out::println);`",
      answer: "Nothing. Without a final step such as `toList()`, a stream does no work.",
    },
  ],
  "when-a-java-service-misbehaves": [
    {
      task: "Write a program with an endless loop, start it, and find the line with `jps` and `jstack`.",
      answer: "`jps -l` gives the number. `jstack NUMBER` shows the thread `main` as `RUNNABLE` with the line of your loop on top.",
    },
    {
      task: "Memory rises after every full garbage collection. What do you record, and what do you look for?",
      answer: "Two heap dumps some time apart. Compare which class has grown, and which object holds it, often a static map or cache.",
    },
  ],
  "values-variables-and-flow": [
    {
      task: "Say the results: `7 / 2`, `7 / 2.0`, `-7 % 3`, `(byte) 200`, `'a' + 1`.",
      answer: "`3`, `3.5`, `-1`, `-56`, `98`.",
    },
    {
      task: "Print the numbers from 1 to 20. For multiples of 3 print \"fizz\", of 5 \"buzz\", of both \"fizzbuzz\".",
      answer: "Check 15 first, or build the word from two parts. Otherwise 15 only prints \"fizz\".",
      code: `
for (int i = 1; i <= 20; i++) {
    String s = (i % 3 == 0 ? "fizz" : "") + (i % 5 == 0 ? "buzz" : "");
    System.out.println(s.isEmpty() ? i : s);
}`,
    },
  ],
  "classes-and-objects": [
    {
      task: "Write a class `Counter` with `up()`, `value()` and a static number of all counters created.",
      answer: "A private field `value`, a private static field `created` that the constructor increases, and no setter.",
    },
    {
      task: "`Counter a = new Counter(); Counter b = a; b.up();` What does `a.value()` return?",
      answer: "1. Both variables refer to the same object.",
    },
  ],
  "inheritance-interfaces-and-enums": [
    {
      task: "`class Stack extends ArrayList`. Why is this a bad idea, and what is better?",
      answer: "Everyone could insert in the middle with `add(0, x)`. Keep a private list inside, and offer only `push`, `pop` and `peek`.",
    },
    {
      task: "Write an enum `Size` with a price for each value and a method that says whether it costs more than another.",
      answer: "`enum Size { SMALL(2), LARGE(3); final int price; Size(int p) { price = p; } boolean dearerThan(Size o) { return price > o.price; } }`.",
    },
  ],
  "exceptions-assertions-and-logging": [
    {
      task: "Read the first line of a file so that it is closed in every case.",
      answer: "`try (var in = Files.newBufferedReader(path)) { return in.readLine(); }`.",
    },
    {
      task: "Find two faults: `try { save(); } catch (Exception e) { log.error(\"failed\"); }`.",
      answer: "It catches everything, and it drops the cause. Catch the kind you can handle and write `log.error(\"saving failed\", e)`.",
    },
  ],
  "generics": [
    {
      task: "Why does `List<Number> n = new ArrayList<Integer>();` not compile, and which type accepts both?",
      answer: "Someone could add a `Double` through `n`. `List<? extends Number>` accepts it for reading.",
    },
    {
      task: "Write a method that returns the largest element of any list whose elements can be compared.",
      answer: "`static <T extends Comparable<? super T>> T max(List<? extends T> xs)`, which walks through and keeps the largest so far.",
    },
  ],
  "choosing-a-collection": [
    {
      task: "Choose: visited pages in order without doubles, the next most urgent task, telephone numbers by name sorted.",
      answer: "`LinkedHashSet`, `PriorityQueue`, `TreeMap`.",
    },
    {
      task: "`for (var x : list) if (x.isBlank()) list.remove(x);` throws an error. Repair it in one line.",
      answer: "`list.removeIf(String::isBlank);`",
    },
  ],
  "lambdas-and-optional": [
    {
      task: "Turn into a method reference: `s -> s.length()`, `x -> System.out.println(x)`, `n -> new Book(n)`.",
      answer: "`String::length`, `System.out::println`, `Book::new`.",
    },
    {
      task: "Replace `if (user != null && user.city() != null) return user.city(); else return \"unknown\";` with `Optional`.",
      answer: "`Optional.ofNullable(user).map(User::city).orElse(\"unknown\")`.",
    },
  ],
  "creating-objects-well": [
    {
      task: "A constructor has nine parameters, six of them optional. What do you offer?",
      answer: "A builder with the three required ones in its start and a method for each optional one. `build()` checks the rules.",
    },
    {
      task: "`new Duration(5)` and `Duration.ofMinutes(5)`: name two advantages of the second.",
      answer: "It has a name that says the unit, and it may return an existing object or another subtype.",
    },
  ],
  "locks-atomics-and-futures": [
    {
      task: "Two threads each do `count++` 100,000 times. Why is the result often less than 200,000? Give two repairs.",
      answer: "Reading, adding and writing are three steps, and two threads mix them. Use `AtomicInteger.incrementAndGet()` or a `synchronized` block.",
    },
    {
      task: "Load a price and a stock number at the same time, and join them.",
      answer: "`var p = supplyAsync(this::price); var s = supplyAsync(this::stock); return p.thenCombine(s, Offer::new).join();`.",
    },
  ],
  "methods-others-can-trust": [
    {
      task: "Improve the signature `ArrayList<String> find(String a, boolean b)`.",
      answer: "Return `List<String>`, give the parameters names, and replace the boolean by an enum or two methods. Return an empty list and never `null`.",
    },
    {
      task: "`remove(int)` and `remove(Object)` exist on `List<Integer>`. What does `list.remove(3)` do?",
      answer: "It removes the entry at position 3. For the value 3, write `list.remove(Integer.valueOf(3))`.",
    },
  ],
};
