import type { ExerciseSet } from "../types";

export const javaGoodHabits: ExerciseSet = {
  "names-scope-and-loops": [
    {
      task: "What would you expect from a method called `asMap()` and from one called `toMap()`?",
      answer: "`asMap()` should return a view: changes in the original show up in it. `toMap()` should build a new map that lives independently.",
    },
    {
      task: "A loop doubles every price in a list of whole numbers. Can you write it with for-each?",
      answer: "No. The loop variable is only a copy of each element. Use `prices.replaceAll(p -> p * 2)` or a loop with an index and `set`.",
    },
    {
      task: "You find `String result = \"\";` at the top of a method of 60 lines, and the variable is used in line 48. What do you change?",
      answer: "Move the declaration to line 48 and give it its real value there. Then see whether the method does two jobs and can be split.",
    },
  ],
  "values-in-the-right-type": [
    {
      task: "A web form sends the text `\"2026-05-01\"` and a price `\"12.90\"`. Which types do you use inside the program?",
      answer: "`LocalDate.parse(...)` for the day and `new BigDecimal(\"12.90\")` or 1290 cents in a `long` for the price. Convert once, where the data enters.",
    },
    {
      task: "Why is `new BigDecimal(0.1)` a mistake although `BigDecimal` is exact?",
      answer: "The number is already wrong before the constructor sees it. `BigDecimal` then stores the wrong number exactly. Give it the text `\"0.1\"`.",
    },
    {
      task: "`Integer free = seats.get(\"A4\"); if (free > 0) ...` sometimes throws a `NullPointerException`. Where does it come from?",
      answer: "The map has no entry for this key and returns `null`. The comparison opens the box and fails. Use `getOrDefault(\"A4\", 0)` or check for the missing seat.",
    },
  ],
  "hide-what-you-can": [
    {
      task: "A class has `private static final int[] PRIMES = {2, 3, 5};` and `static int[] primes() { return PRIMES; }`. What is wrong?",
      answer: "The field is private, but the method hands out the array itself. A caller can change it for everybody. Return `PRIMES.clone()`, or keep a `List.of(2, 3, 5)`.",
    },
    {
      task: "Which three things do you lose with a public field that can change?",
      answer: "The freedom to store the value differently, the chance to check new values, and safety with several threads.",
    },
    {
      task: "Two files both contain a class `Helper` at the top level. How do you repair it?",
      answer: "Move each into the class that uses it, as a `private static` class, or give them different names in their own files.",
    },
  ],
  "four-ways-to-get-an-object": [
    {
      task: "A class `Route` needs one creator for a distance in kilometres and one for a distance in miles. Why are two constructors no solution?",
      answer: "Both would take one `double`, so the compiler cannot tell them apart. Write `Route.ofKilometres(double)` and `Route.ofMiles(double)`.",
    },
    {
      task: "`DeliveryPlanner` reads the current day with `LocalDate.now()` in the middle of a method. What do you hand in to make it testable?",
      answer: "A `java.time.Clock`. The method calls `LocalDate.now(clock)`, and the test passes `Clock.fixed(...)`.",
    },
    {
      task: "Why does a `private` constructor alone not guarantee a single object?",
      answer: "Reflection can open it, and deserialization creates objects without it. Use an enum. If that is impossible, let the constructor throw when it is called a second time.",
    },
  ],
  "builders-and-reuse": [
    {
      task: "A class has the constructor `Trip(String from, String to, int adults, int children, int bags, boolean window)`. Name two dangers.",
      answer: "The two texts and the three numbers can be swapped without an error, and nobody can read a call such as `new Trip(\"A\", \"B\", 2, 1, 3, true)`. A builder names each value.",
    },
    {
      task: "A method checks 10,000 lines with `line.matches(\"\\\\s*#.*\")`. What do you change?",
      answer: "Compile the pattern once into a `private static final Pattern COMMENT` and call `COMMENT.matcher(line).matches()`.",
    },
    {
      task: "A colleague keeps 500 used `StringBuilder` objects in a list to save memory allocations. What do you say?",
      answer: "Such objects are cheap to create and to collect. The pool costs memory, needs locks with several threads, and can hand out a builder that still holds old text. Remove it, and measure if there is any doubt.",
    },
    {
      task: "When is a builder too much?",
      answer: "When there are only two or three values, all required and of different types. A record with a check in its constructor is shorter and safe.",
    },
  ],
  "objects-that-cannot-change": [
    {
      task: "`record Team(String name, String[] members)` is meant to be unchangeable. Is it?",
      answer: "No. The array can be changed from outside, before and after. Use a `List<String>` and `List.copyOf` in the compact constructor.",
    },
    {
      task: "You add up 50,000 `BigInteger` values in a loop. Is `BigInteger` a mistake because it creates an object per step?",
      answer: "Usually not. Objects are cheap, and the code is simple and safe. Only if a measurement shows a problem do you look for a changeable partner or a smaller type such as `long`.",
    },
    {
      task: "Where would you use `assert`, and where an exception, to check `percent <= 100`?",
      answer: "In a public method, throw an `IllegalArgumentException` that names the value. In a private helper that only your class calls, use `assert`.",
    },
    {
      task: "A class stores a `Date` that it was given. Name two repairs.",
      answer: "Copy it with `new Date(d.getTime())` on the way in and out, or better, change the field to `Instant`, which cannot change.",
    },
  ],
  "equal-means-equal": [
    {
      task: "`equals(Box other)` compiles, but a `HashSet` still keeps two equal boxes. Why?",
      answer: "The parameter type is `Box`, so this is a second method and not an override. The set calls `equals(Object)`. With `@Override`, the compiler would have reported it.",
    },
    {
      task: "A record contains an `int[]`. Two records with the same numbers are not equal. Why, and what do you do?",
      answer: "Records compare each part with its own `equals`, and arrays compare by identity. Use a `List<Integer>`, or write `equals` and `hashCode` with `Arrays.equals` and `Arrays.hashCode`.",
    },
    {
      task: "Give one correct but bad `hashCode` and say what it does to a map.",
      answer: "`return 1;` is correct, because equal objects have equal hashes. All entries land in one place, so the map becomes slower with each entry.",
    },
  ],
  "order-and-copies": [
    {
      task: "Sort customers by city, then by turnover with the highest first. Write the comparator.",
      answer: "Use a reversed order for the second part only.",
      code: `
Comparator<Customer> order = Comparator.comparing(Customer::city)
        .thenComparing(Comparator.comparingLong(Customer::turnover).reversed());`,
    },
    {
      task: "What does `int[][] copy = table.clone();` share with `table`?",
      answer: "All rows. Only the outer array is new. Copy each row: `Arrays.stream(table).map(int[]::clone).toArray(int[][]::new)`.",
    },
    {
      task: "Why does `copy.songs = songs.clone()` not work if `songs` is `final`?",
      answer: "`Object.clone` has already filled the field, and a final field cannot be set again outside a constructor. A copy constructor has no such problem.",
    },
  ],
  "extend-or-wrap": [
    {
      task: "A class `Library` extends `ArrayList<Book>` and must not hold a book twice. Its `add` checks this. Name two ways around the check.",
      answer: "`addAll`, `set`, `add(index, book)`, `listIterator().add` and methods of future versions. Keep the list in a field and offer only what you check.",
    },
    {
      task: "When is `extends` fine for a normal class?",
      answer: "When both classes are in the same package under one team, or when the parent was designed and documented for it, and when each child really is a kind of the parent.",
    },
    {
      task: "A constructor calls `start()`, which is public and not final. How do you repair it with little change?",
      answer: "Move the body into a `private void doStart()`, and call that from both the constructor and `start()`. Better: do not start anything in a constructor, but let the caller call `start()`.",
    },
  ],
  "interfaces-that-last": [
    {
      task: "Why can `equals` not be a default method?",
      answer: "Java forbids it. Every class already gets `equals` from `Object`, and a method from a class always wins over a default one, so it would never be used. Put it into a skeleton class.",
    },
    {
      task: "`class Notice { Kind kind; String mail; String phone; int retries; }` uses `mail` only for the kind MAIL. Sketch the better form.",
      answer: "One sealed interface and one record per kind.",
      code: `
sealed interface Notice permits MailNotice, PhoneNotice {}
record MailNotice(String mail) implements Notice {}
record PhoneNotice(String phone, int retries) implements Notice {}`,
    },
    {
      task: "An iterator class inside your `Garden` class reads the outer field `plants`. Should it be static?",
      answer: "Not as it is written, because each iterator belongs to one garden. If you pass the array to its constructor, it can be static.",
    },
  ],
  "methods-hard-to-misuse": [
    {
      task: "Improve `void print(String text, boolean a, boolean b, int copies, int from, int to)`.",
      answer: "Replace each `boolean` with an enum such as `Sides.BOTH` and `Colour.GREY`, and join `from` and `to` in a record `Pages`. Then four or five clear parts remain, and a builder is an option.",
    },
    {
      task: "`Optional<List<Order>> ordersOf(Customer c)`: what do you change?",
      answer: "Return `List<Order>`. An empty list already says \"none\". If \"unknown customer\" is something different, throw an exception for it.",
    },
    {
      task: "What is the difference between `orElse(expensive())` and `orElseGet(() -> expensive())`?",
      answer: "In the first form, `expensive()` runs always, before `orElse` is called. In the second form, it runs only when the box is empty.",
    },
  ],
  "generic-types-of-your-own": [
    {
      task: "A method returns `Object[]` from `toArray()` and you write `(String[]) list.toArray()`. What happens, and what is right?",
      answer: "The real array is an `Object[]`, so the cast throws a `ClassCastException`. Write `list.toArray(new String[0])` or `list.toArray(String[]::new)`.",
    },
    {
      task: "Where do you put `@SuppressWarnings` if the warning is in a `return` statement?",
      answer: "Create a local variable for the result, put the annotation on its declaration with a comment, and return the variable. Do not silence the whole method.",
    },
    {
      task: "You write a class that picks a random element from a `Collection<T>`. Array or list inside?",
      answer: "A `List<T>`, for example `List.copyOf(choices)`. With a `T[]`, you would need an unchecked cast. The class then uses `list.get(random.nextInt(list.size()))`.",
    },
  ],
  "wildcards-and-typed-keys": [
    {
      task: "Which wildcard does the comparator in `static <T> void sortBy(List<T> list, Comparator<...> c)` need?",
      answer: "`Comparator<? super T>`. It takes values. A comparator for `Object` or for a parent type can then sort your list, too.",
    },
    {
      task: "`static <T> List<T> flat(List<? extends T>... parts)` copies all elements into a new list. May it carry `@SafeVarargs`?",
      answer: "Yes. It only reads the array and does not let it out. It must be static, final or private, and it is static.",
    },
    {
      task: "Why does `Preferences` call `cast` in `put` although the compiler already checks the type?",
      answer: "Code with raw types gets around the compiler. The cast stops such a value at once, and not months later in `get`.",
    },
  ],
  "enums-that-do-the-work": [
    {
      task: "The database holds the number of `status.ordinal()`. Somebody adds `PAUSED` in second place. What happens?",
      answer: "All old rows with 1 and higher now mean another status, without any error. Store the name or your own fixed code.",
    },
    {
      task: "Can you write `EnumSet.of(...)` for a parameter of type `Set<Style>`, and why is that type better than `EnumSet<Style>`?",
      answer: "Yes. The interface lets callers pass other sets as well, and you can change your mind later. The caller still gets the speed of the `EnumSet`.",
    },
    {
      task: "Why does `Shirt` fill `BY_CODE` in a static field and not in the constructor?",
      answer: "The constants are built first. At that time, `BY_CODE` is still empty, so Java forbids the constructor to use it.",
    },
  ],
  "labels-and-doc-comments": [
    {
      task: "Improve this comment for the method `int limit(String user)`: \"Gets the limit. Uses a HashMap internally.\"",
      answer: "Say what a caller needs: \"Returns the largest number of open orders for the given user, or 0 if there is no limit.\" Add `@throws` for an unknown user. The map inside is nobody's business.",
    },
    {
      task: "You plan `void archive(Object o)` that works only for certain classes of yours. Marker interface or annotation?",
      answer: "A marker interface, `interface Archivable {}`. The method becomes `archive(Archivable a)`, and the compiler refuses the rest.",
    },
    {
      task: "What does `@Override` tell you when you write `public int hashcode()`?",
      answer: "The compiler reports an error, because no parent has a method `hashcode`. The real name is `hashCode`.",
    },
  ],
  "lambdas-with-taste": [
    {
      task: "A method takes `Function<Integer, Boolean>`. What do you change?",
      answer: "Take `IntPredicate`. Its name says that the answer is yes or no, and no number is boxed.",
    },
    {
      task: "A lambda has eight lines with two `if` statements. What do you do?",
      answer: "Move it into a private method with a good name and pass `this::thatMethod`. The method can be tested, and its name appears in error reports.",
    },
    {
      task: "An abstract class `Importer` has only one open method, `String clean(String line)`. How would you design it today?",
      answer: "One final class `Importer` with a constructor that takes a `UnaryOperator<String>`. Callers write `new Importer(String::strip)`.",
    },
  ],
  "streams-with-taste": [
    {
      task: "`toMap(Guest::room, Guest::name)` throws for a room with two guests. You want all names per room. What do you write?",
      answer: "`groupingBy(Guest::room, mapping(Guest::name, toList()))`. A map with one value per key is the wrong shape here.",
    },
    {
      task: "`Stream.iterate(1L, n -> n * 3).parallel().limit(1000)`: why is this a bad idea?",
      answer: "Each element depends on the one before, so the work cannot be cut into parts, and `limit` needs exactly the first ones. The threads only disturb each other.",
    },
    {
      task: "Your method returns all lines of a log file of 20 GB. Which return type?",
      answer: "`Stream<String>`, because the lines do not fit in memory. Say in the comment that the caller must close it, best with try-with-resources.",
    },
  ],
  "exceptions-as-a-contract": [
    {
      task: "A method throws the checked `ConfigException`, and all 14 callers write `catch (ConfigException e) { throw new RuntimeException(e); }`. What do you learn?",
      answer: "No caller can do anything. Make it a runtime exception, and the 14 blocks disappear.",
    },
    {
      task: "Improve `throw new IllegalArgumentException(\"bad date range\");`.",
      answer: "Name the values: `\"start \" + start + \" is after end \" + end`. Then the log explains the failure without a debugger.",
    },
    {
      task: "`void addAll(List<Item> items)` checks and adds each item in one loop. The seventh is bad. What is wrong, and how do you repair it?",
      answer: "Six items are already added. Check all items first, then add them, or build a new list and swap it in at the end.",
    },
  ],
  "giving-resources-back": [
    {
      task: "A map `Map<Session, Stats>` grows for ever. Sessions are dropped elsewhere in the program. What fits?",
      answer: "A `WeakHashMap`, because an entry has a meaning only while its session is alive. This works only if the value itself does not refer to the session.",
    },
    {
      task: "Why is `try { return readAll(in); } finally { in.close(); }` worse than try-with-resources?",
      answer: "If both reading and closing fail, only the second error is reported. The real reason is lost.",
    },
    {
      task: "Your class has a `finalize()` that closes a socket. Give two steps to modernise it.",
      answer: "Implement `AutoCloseable`, move the code to `close()`, and let callers use try-with-resources. If a net is wanted, register a static action with a `Cleaner`. Then delete `finalize()`.",
    },
  ],
  "sharing-data-between-threads": [
    {
      task: "`ConcurrentHashMap<String, Integer> m`: two threads run `m.put(k, m.get(k) + 1)`. Is this safe?",
      answer: "No. Each call is safe, but another thread can come between `get` and `put`. Use `m.merge(k, 1, Integer::sum)`.",
    },
    {
      task: "A class comment says: \"All methods are synchronized.\" What is missing?",
      answer: "The level of safety and the lock. Can a user walk through the elements safely? Must several calls be bundled, and with which lock?",
    },
    {
      task: "Why does the holder class need neither `synchronized` nor `volatile` in your code?",
      answer: "Java loads and starts a class exactly once, at its first use, and locks during that time. Afterwards every thread sees the finished value.",
    },
  ],
  "handing-work-to-threads": [
    {
      task: "A nightly job with `scheduleAtFixedRate` stopped weeks ago, and the log is empty. What is your first guess?",
      answer: "The task threw an exception once. The scheduler then stops it silently. Put a `try` and `catch` with a log line around the body of the task.",
    },
    {
      task: "What is wrong with `while (!done) Thread.yield();`?",
      answer: "It is busy waiting, and it depends on the scheduler. If `done` is a plain field, it may also never see the change. Use a `CountDownLatch` or a `Future`.",
    },
    {
      task: "Why must `lock.wait()` stand in a `while` and not in an `if`?",
      answer: "After waking up, the condition may be false again, or may never have been true. Only a new look tells.",
    },
  ],
  "use-what-exists-and-measure": [
    {
      task: "A field is declared as `private final ArrayList<Order> open`. When would you leave it like that?",
      answer: "Only if the code needs a method that `List` does not have, such as `ensureCapacity`. Otherwise declare it as `List<Order>`.",
    },
    {
      task: "A colleague rewrites a clear loop with bit tricks \"for speed\". Which two questions do you ask?",
      answer: "Did a profiler show that this loop costs much of the time? And what did a measurement before and after the change show?",
    },
    {
      task: "Your program reads the name of a class from a settings file. Which danger do you have to think of besides typing mistakes?",
      answer: "Whoever can change the file decides which class is created. Allow only names from a fixed list, or use `ServiceLoader`.",
    },
  ],
  "objects-as-bytes": [
    {
      task: "Which fields of a class `Playlist` with `songs`, `totalSeconds` (a sum) and `lock` are `transient`?",
      answer: "`totalSeconds`, because it can be calculated, and `lock`, because it belongs to this run. Restore both after reading. Without that, `lock` is `null`, and `synchronized (lock)` fails.",
    },
    {
      task: "You add a private method to a serializable class without `serialVersionUID`. Does the calculated number change?",
      answer: "Not by this one, because private methods do not count. A new method that is not private does change it. Do not rely on such details, and declare the number.",
    },
    {
      task: "Your team stores objects with Java serialization in a cache between two services. What is your plan?",
      answer: "Move to JSON or Protocol Buffers with a clear plan of the data. Until then, close the cache to outsiders, set a filter with allowed classes and limits, and declare the version numbers.",
    },
  ],
};
