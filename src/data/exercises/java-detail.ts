import type { ExerciseSet } from "../types";

export const javaDetail: ExerciseSet = {
  "every-day-syntax-in-detail": [
    {
      task: "It is 22 o'clock. Write an expression for the hour 30 hours earlier that never becomes negative.",
      answer: "`Math.floorMod(22 - 30, 24)` gives 16. With `%`, the result would be -8.",
    },
    {
      task: "What does `int x = 10; x *= 1.5; x += 0.9;` leave in `x`, and why does it compile?",
      answer: "15. The combined operators convert back to `int` by themselves. 10 times 1.5 is 15, and 15.9 is cut to 15.",
    },
    {
      task: "Print a triangle of numbers from an array whose rows have 1, 2, 3 and 4 places.",
      answer: "Create `int[][] t = new int[4][];`, then `t[r] = new int[r + 1];` in a loop, fill it, and print each row with `Arrays.toString`.",
    },
  ],
  "the-contract-of-every-object": [
    {
      task: "`return a.size - b.size;` stands in a comparator. Give two values for which it is wrong.",
      answer: "2,000,000,000 and -2,000,000,000. The difference does not fit into an `int` and becomes negative. Use `Integer.compare(a.size, b.size)`.",
    },
    {
      task: "A `Point` has x and y. A `ColourPoint` extends it. Show that `equals` with a colour cannot stay both symmetric and transitive.",
      answer: "If a red and a blue point both equal the plain point at the same place, transitivity demands that red equals blue. If they do not equal the plain one, a `Point` that accepts any point breaks symmetry. A field of type `Point` avoids the trouble.",
    },
    {
      task: "A key object is put into a `HashMap`, and then a field used in `hashCode` changes. What does `get` return?",
      answer: "Almost always `null`, because it searches in another bucket. The entry is still there and wastes memory. Keys should be unchangeable.",
    },
  ],
  "classes-inside-classes": [
    {
      task: "A long-living listener is a non-static inner class of a window. The window is closed. Why does its memory stay in use?",
      answer: "The listener refers to the window through the hidden reference. Make the class static and give it only what it needs, or remove the listener.",
    },
    {
      task: "Two interfaces both have `default String label()`. Write a class that implements both and joins the texts.",
      answer: "`public String label() { return A.super.label() + \" \" + B.super.label(); }`. Without it, the class does not compile.",
    },
    {
      task: "Turn this into types: `class Payment { int kind; String cardNumber; String iban; }`.",
      answer: "A sealed interface `Payment` with two records, `CardPayment(String cardNumber)` and `BankPayment(String iban)`. A `switch` over them is checked for completeness.",
    },
  ],
  "enums-and-annotations-in-depth": [
    {
      task: "Write an enum `Op` for `+` and `*` with a method `apply(double, double)` and a search by symbol.",
      answer: "`PLUS(\"+\", (a, b) -> a + b), TIMES(\"*\", (a, b) -> a * b);` with a field of type `DoubleBinaryOperator`. A static map from symbol to constant, filled from `values()`, answers `of(\"+\")`.",
    },
    {
      task: "An access right is stored as `int rights = READ | WRITE`. Rewrite the check `(rights & WRITE) != 0`.",
      answer: "`Set<Right> rights = EnumSet.of(READ, WRITE);` and `rights.contains(WRITE)`.",
    },
    {
      task: "Why does `isAnnotationPresent` return false although the annotation is there in the source?",
      answer: "Its retention is not `RUNTIME`. Without the setting, the default `CLASS` applies, and the program cannot see it.",
    },
  ],
  "generics-beyond-the-basics": [
    {
      task: "Why does `static void add(List list, Object o) { list.add(o); }` lead to an error far away?",
      answer: "The raw type switches the check off. A number lands in a `List<String>`, and the hidden cast fails when somebody reads it. With `List<?>`, the `add` would not compile.",
    },
    {
      task: "Write a signature for a method that fills a list with the same value and also accepts a `List<Object>` for a `String`.",
      answer: "`static <T> void fill(List<? super T> list, T value)`. The list takes values, so `super` is right.",
    },
    {
      task: "`static <T> T[] both(T a, T b) { return pick(a, b); }` with a varargs `pick` that returns its array. Why can the caller get a `ClassCastException`?",
      answer: "Inside `both`, the type is unknown, so an `Object[]` is created. The caller expects a `String[]`, and the hidden cast fails. Return a `List<T>`.",
    },
  ],
  "streams-in-depth": [
    {
      task: "Find the three most frequent words in a list.",
      answer: "First count: `collect(groupingBy(w -> w, counting()))`. Then stream over `entrySet()`, sort with `Map.Entry.<String, Long>comparingByValue().reversed()`, and use `limit(3)`.",
    },
    {
      task: "List all pairs (a, b) with 1 <= a < b <= 5 using streams.",
      answer: "`IntStream.rangeClosed(1, 5).boxed().flatMap(a -> IntStream.rangeClosed(a + 1, 5).mapToObj(b -> List.of(a, b))).toList()` gives ten pairs.",
    },
    {
      task: "`var s = names.stream(); s.count(); s.toList();` What happens?",
      answer: "The second final step throws an `IllegalStateException`, because the stream has been used. Create a new one from the list.",
    },
  ],
  "threads-in-depth": [
    {
      task: "Three workers load data, and the main thread must wait for all of them. Name two solutions.",
      answer: "A `CountDownLatch(3)`, which each worker counts down in `finally`, and `await()` in the main thread. Or `invokeAll` on an executor, which returns finished futures.",
    },
    {
      task: "`if (!map.containsKey(k)) map.put(k, create());` runs in two threads on a `ConcurrentHashMap`. What is wrong?",
      answer: "Between the two calls, the other thread may put its value. Use `map.computeIfAbsent(k, x -> create())`, which is one step.",
    },
    {
      task: "A class calls its listeners inside `synchronized`. A listener removes itself. What can happen, and what is the cure?",
      answer: "The list changes while it is being walked through, which throws, or a deadlock arises if the listener waits for another thread. Copy the list and call outside the lock, or use `CopyOnWriteArrayList`.",
    },
  ],
  "reflection-modules-and-resources": [
    {
      task: "A program loads `new File(\"src/main/resources/tax.csv\")`. It works in the editor and fails as a JAR. Repair it.",
      answer: "Use `getResourceAsStream(\"/tax.csv\")` on a class of the program. In the JAR, there is no such folder.",
    },
    {
      task: "Write a proxy handler that measures the time of each call.",
      answer: "Store `System.nanoTime()`, call `method.invoke(real, args)` in `try`, and print the difference in `finally`. Unwrap an `InvocationTargetException` and throw its cause.",
    },
    {
      task: "Your plug-in interface is found through `ServiceLoader`, but the list is empty. Name two causes.",
      answer: "The file `META-INF/services/<interface name>` or the `provides` line is missing. Or the class has no public constructor without parameters.",
    },
  ],
  "why-serialization-is-dangerous": [
    {
      task: "A class stores a password in a serializable object. What do you change?",
      answer: "At least mark the field `transient`. Better, do not make the class serializable at all.",
    },
    {
      task: "A field was renamed, and stored objects can no longer be read, although `serialVersionUID` is the same. What do they contain now?",
      answer: "They can be read, but the new field is empty, because the old name is ignored. Provide a value in `readObject`, or read the old name through `readFields()`.",
    },
  ],
  "collections-in-detail": [
    {
      task: "Rotate a list of players so that the first one moves to the end, without a loop.",
      answer: "`Collections.rotate(players, -1)`, or `players.addLast(players.removeFirst())` for a list in Java 21.",
    },
    {
      task: "Given sorted opening hours, find the next opening after 14:30.",
      answer: "`openings.higher(LocalTime.of(14, 30))` on a `TreeSet<LocalTime>`. It returns `null` if there is none.",
    },
    {
      task: "Build a cache that keeps the 100 entries used last.",
      answer: "`new LinkedHashMap<K, V>(16, 0.75f, true) { protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > 100; } }`. For several threads, use a cache library.",
    },
  ],
  "windows-with-swing": [
    {
      task: "Add a button \"Reset\" beside the first one.",
      answer: "Put both buttons into a panel with `FlowLayout`, and that panel into `SOUTH`. The listener sets `clicks = 0` and the label.",
    },
    {
      task: "A drawing disappears after the window is resized. Why?",
      answer: "It was drawn once from outside. Store what should be drawn in fields, and draw it in `paintComponent`, which is called again after each change.",
    },
    {
      task: "Which layouts would you use for a form with labels on the left, fields on the right and two buttons below?",
      answer: "A `BorderLayout` with the form in the centre and a `FlowLayout` panel in the south. The form uses `GridBagLayout`, in which only the fields grow in width.",
    },
  ],
  "idioms-of-experienced-programmers": [
    {
      task: "What does this print? `class A { A() { show(); } void show() {} } class B extends A { String s = \"hi\"; void show() { System.out.println(s); } }` and `new B();`",
      answer: "`null`. `show` of `B` runs before `s` gets its value.",
    },
    {
      task: "Write a class `Range` whose list of numbers cannot be changed from outside.",
      answer: "In the constructor, `this.numbers = List.copyOf(numbers);`. This list can be returned directly, because nobody can change it.",
    },
    {
      task: "Write a proxy that prints the name of every called method of a `List`.",
      answer: "The handler receives proxy, method and arguments, and passes on.",
      code: `
@SuppressWarnings("unchecked")
static List<String> loud(List<String> target) {
    return (List<String>) java.lang.reflect.Proxy.newProxyInstance(List.class.getClassLoader(), new Class<?>[] { List.class },
            (proxy, method, args) -> { System.out.println(method.getName()); return method.invoke(target, args); });
}`,
    },
  ],
  "dates-files-and-patterns": [
    {
      task: "How many days are left until the next 1 January?",
      answer: "Take the first day of next year.",
      code: `
LocalDate today = LocalDate.now();
long left = ChronoUnit.DAYS.between(today, LocalDate.of(today.getYear() + 1, 1, 1));`,
    },
    {
      task: "Count how often each word occurs in a large text file.",
      answer: "Read line by line and split at everything that is not a letter.",
      code: `
try (Stream<String> lines = Files.lines(path)) {
    Map<String, Long> n = lines.flatMap(l -> Pattern.compile("\\\\P{L}+").splitAsStream(l.toLowerCase()))
        .filter(w -> !w.isEmpty()).collect(Collectors.groupingBy(w -> w, Collectors.counting()));
}`,
    },
    {
      task: "What is wrong with `date.plusDays(7); return date;`?",
      answer: "The new date is thrown away. Write `return date.plusDays(7);`.",
    },
  ],
  "bits-numbers-and-the-database": [
    {
      task: "Write a method that counts the 1 bits of an `int` without the library.",
      answer: "Remove the lowest 1 until nothing is left. The library has `Integer.bitCount`.",
      code: `
static int ones(int x) {
    int n = 0;
    while (x != 0) { x &= x - 1; n++; }
    return n;
}`,
    },
    {
      task: "Every number in an array occurs twice, except one. Find it without extra memory.",
      answer: "XOR of all: equal numbers cancel out.",
      code: `
int only = 0;
for (int x : numbers) only ^= x;`,
    },
    {
      task: "Insert 10,000 rows quickly with JDBC. What do you do?",
      answer: "One transaction, one prepared statement, `addBatch` for each row, `executeBatch` every 500 to 1,000 rows, and one `commit` at the end.",
    },
  ],
  "small-rules-and-useful-tools": [
    {
      task: "Print a table with name (12 wide, left) and price (8 wide, two digits).",
      answer: "One pattern for all rows.",
      code: `
for (Item i : items) System.out.printf("%-12s%8.2f%n", i.name(), i.price());`,
    },
    {
      task: "Write `average(double first, double... more)`.",
      answer: "The first parameter makes sure that there is at least one value.",
      code: `
static double average(double first, double... more) {
    double sum = first;
    for (double d : more) sum += d;
    return sum / (more.length + 1);
}`,
    },
  ],
};
