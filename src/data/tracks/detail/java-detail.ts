import { code, heading, list, note, text } from "../../blocks";
import type { Lesson } from "../../types";

export const javaDetailLessons: Lesson[] = [
  {
    slug: "every-day-syntax-in-detail",
    title: "The small rules of the language",
    summary: "Try small pieces in jshell, and learn the rules for arrays, shifts, labels, formatting and big numbers.",
    level: "beginner",
    minutes: 9,
    body: [
      text("These rules are small, and each of them has surprised somebody. Try them in `jshell`, a program that comes with Java and runs single lines at once."),
      code("Start jshell and play", `
jshell
> int a = 17 / 5            // 3, the rest is dropped
> -17 % 5                   // -2, the sign follows the left side
> Math.floorMod(-17, 5)     // 3, useful for clocks and weekdays
> /exit`),
      heading("Operators"),
      list(
        "`&&` and `||` stop as soon as the result is clear. `&` and `|` always look at both sides, and on whole numbers they work bit by bit.",
        "`<<` moves bits to the left. `>>` moves them right and keeps the sign, and `>>>` fills up with zeros.",
        "`x += 2.5` on an `int` compiles, because it contains a hidden conversion that cuts off the decimals.",
        "`condition ? a : b` chooses a value.",
        "A cast such as `(int) 9.99` gives 9. `Math.round` rounds.",
      ),
      heading("Numbers without limits"),
      text("`BigInteger` and `BigDecimal` hold numbers of any size. They have methods in place of signs. Build a `BigDecimal` from text, because `new BigDecimal(0.1)` takes over the small error of the `double`."),
      code("Exact amounts", `
var price = new BigDecimal("0.10");
var total = price.multiply(BigDecimal.valueOf(3));     // 0.30
total.compareTo(new BigDecimal("0.3")) == 0            // true
total.equals(new BigDecimal("0.3"))                    // false, 0.30 has another scale
total.divide(new BigDecimal("7"), 2, RoundingMode.HALF_UP);   // without rounding, this could throw`),
      heading("Reading and printing"),
      text("`Scanner` reads words, numbers and lines from the keyboard. `printf` puts values into a pattern."),
      code("Patterns for output", `
System.out.printf("%s has %d points, %.2f on average%n", name, points, average);
String line = "%-10s|%6d".formatted("tea", 40);    // left aligned, then right aligned`),
      heading("Blocks, loops and labels"),
      list(
        "A variable lives until the end of its block. You cannot declare the same local name again in an inner block.",
        "`do { } while (x)` runs at least once.",
        "`break outer;` leaves the loop that you marked with `outer:` in front. `continue` goes on with the next round.",
        "An old `switch` with `case 1:` falls through to the next case if `break` is missing. The arrow form does not.",
        "In a `switch` used as a value, `yield` returns the result of a longer block.",
      ),
      heading("Arrays"),
      list(
        "Length is fixed. New elements are 0, `false` or `null`.",
        "`Arrays.toString(a)` prints one, and `Arrays.deepToString(a)` prints a table.",
        "`b = a` copies only the reference. `Arrays.copyOf(a, a.length)` copies the content.",
        "A table is an array of arrays, so rows may have different lengths.",
        "`main(String[] args)` receives the words after the program name.",
        "A parameter `int... values` accepts any number of values and arrives as an array. It must be the last one.",
      ),
      heading("Characters"),
      text("A `char` holds 16 bits. Many symbols, such as emoji, need two of them, so `length()` can be larger than what you see. `codePoints()` gives the real characters."),
    ],
    check: {
      question: "What is `-17 % 5` in Java?",
      options: ["3", "-2", "2", "-3"],
      answer: 1,
      why: "The remainder takes the sign of the left number. `Math.floorMod` gives 3.",
    },
  },
  {
    slug: "the-contract-of-every-object",
    title: "The contract of every object",
    summary: "Write equals, hashCode, toString and compareTo that keep their promises, and copy objects without clone.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Every class inherits a few methods from `Object`. Collections rely on them. If yours break the rules, a `HashSet` loses things and a sort throws strange errors."),
      heading("What equals must promise"),
      list(
        "Reflexive: `x.equals(x)` is true.",
        "Symmetric: if x equals y, then y equals x.",
        "Transitive: if x equals y and y equals z, then x equals z.",
        "Consistent: the answer stays the same while nothing changes.",
        "`x.equals(null)` is false, never an exception.",
      ),
      code("A full example", `
@Override public boolean equals(Object other) {
    if (this == other) return true;
    return other instanceof Isbn that && prefix == that.prefix && number == that.number;
}
@Override public int hashCode() { return 31 * Integer.hashCode(prefix) + Integer.hashCode(number); }`),
      text("Symmetry breaks easily. Suppose your type for codes that ignores capitals says that it equals the text \"ab-1\". The text does not know your type and says no. So compare only with your own kind."),
      text("A subclass that adds a field cannot be equal to its parent type and keep all promises. Do not extend, but keep the other object in a field."),
      heading("Details for fields"),
      list(
        "Compare `double` with `Double.compare`, because of special values such as \"not a number\".",
        "Compare arrays with `Arrays.equals`.",
        "Compare the cheap or most different fields first.",
        "Do not include values that can be calculated from the others.",
        "Same fields in `hashCode`. If two objects are equal, their hashes must be equal. Leaving out a field to save time leads to crowded buckets.",
        "The parameter must be `Object`. With another type, you write a second method, and `@Override` reveals the mistake.",
      ),
      heading("toString"),
      text("Include everything a person needs when it shows up in a log, and no secrets. If other programs might read the format, say in the comment whether it can change, and offer methods for the parts."),
      heading("Order"),
      code("Comparing by several things", `
record Version(int major, int minor, String tag) implements Comparable<Version> {
    private static final Comparator<Version> ORDER =
            Comparator.comparingInt(Version::major).thenComparingInt(Version::minor).thenComparing(Version::tag);
    @Override public int compareTo(Version other) { return ORDER.compare(this, other); }
}`),
      list(
        "Do not subtract numbers to compare them. A large and a negative number overflow.",
        "`compareTo` should agree with `equals`. Where it does not, as in `BigDecimal`, a `TreeSet` and a `HashSet` treat the same values differently.",
        "`Comparator.nullsLast(...)` and `reversed()` help with special wishes.",
      ),
      heading("Copies"),
      text("`clone` skips the constructor, copies only the surface and needs a marker interface without a method. If a field refers to a list, both objects then share it. Offer a copy constructor instead: `new Basket(other)`. Arrays are the one place where `clone` works well."),
      heading("Overriding in detail"),
      text("The type of the variable decides which methods you may call, and the object decides which version runs. For `private`, `static` and `final` methods, the compiler decides alone. An overriding method may return a narrower type and may not be less visible or throw new checked exceptions."),
      note("Records do `equals`, `hashCode` and `toString` for you. With an array inside, write them yourself, because arrays are compared by identity."),
    ],
    check: {
      question: "Two objects are equal, but have different hash codes. What happens?",
      options: ["Nothing", "A hash set may keep both or fail to find one", "The compiler complains", "They are no longer equal"],
      answer: 1,
      why: "The set looks into the bucket for the hash and never meets the equal object.",
    },
  },
  {
    slug: "classes-inside-classes",
    title: "Classes inside classes and interface tricks",
    summary: "Choose between four kinds of nested class, share code through interfaces, and avoid classes that carry a type tag.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("Sometimes a class makes sense only together with another one. Java offers four ways to put it inside."),
      heading("Four kinds"),
      list(
        "Static nested class: only lives in the name of the other, such as `Map.Entry`. The normal choice.",
        "Inner class without `static`: each object is tied to an object of the outer class and can use its fields. `Outer.this` names it.",
        "Local class: declared within a method, and can use its unchangeable variables.",
        "Anonymous class: declared and created in one expression, for one use. A lambda replaces it if the interface has a single open method.",
      ),
      text("If an inner class does not use the outer object, make it static. The hidden reference costs memory and can keep the outer object alive."),
      code("An iterator that needs its owner", `
class Shelf implements Iterable<Book> {
    private final Book[] books;
    Shelf(Book... books) { this.books = books.clone(); }
    @Override public Iterator<Book> iterator() {
        return new Iterator<>() {
            private int next = 0;
            @Override public boolean hasNext() { return next < books.length; }
            @Override public Book next() {
                if (!hasNext()) throw new NoSuchElementException();
                return books[next++];
            }
        };
    }
}`),
      text("In a lambda, `this` is the surrounding object. In an anonymous class, it is the anonymous object itself."),
      heading("What interfaces can carry"),
      list(
        "`default` methods with a body, so that an interface can grow without breaking its users. Do not count on them fitting every class that already exists.",
        "`static` methods, for example factories, and `private` ones for shared code.",
        "No fields except constants. Do not use an interface only to hand out constants.",
      ),
      text("If two interfaces bring the same default method, the class must decide: `First.super.name()`. A method from a parent class always beats a default one."),
      heading("Half-finished classes"),
      text("For a large interface, offer an abstract class beside it that implements most methods with the help of a few open ones, as `AbstractList` does. If somebody cannot extend it, they can implement the interface and pass the calls on to an inner object that does."),
      list(
        "A mixin adds a side ability to a class with another main job, such as being comparable.",
        "A marker interface has no methods and says something about a type. Unlike an annotation, the compiler can check it.",
      ),
      heading("Tags are hidden types"),
      code("From tag to types", `
// before: half of the fields are always unused
class Figure { Kind kind; double radius, width, height; }
// after
sealed interface Shape permits Circle, Box { double area(); }
record Circle(double radius) implements Shape { public double area() { return Math.PI * radius * radius; } }
record Box(double width, double height) implements Shape { public double area() { return width * height; } }`),
      heading("Classes that need no objects"),
      text("A class of static helpers gets a private constructor, so that nobody creates it by accident. Making it abstract would not help, because one can extend it."),
      note("Write one top-level class per file. With two, the result can depend on the order in which you compile."),
    ],
    check: {
      question: "An inner class never uses its outer object. What should it be?",
      options: ["Anonymous", "A static nested class", "A local class", "An interface"],
      answer: 1,
      why: "Without `static`, every object carries a useless reference to the outer one.",
    },
  },
  {
    slug: "enums-and-annotations-in-depth",
    title: "Enums and annotations in depth",
    summary: "Give enum constants their own behaviour, replace bit flags and number tricks, and write an annotation of your own.",
    level: "intermediate",
    minutes: 8,
    body: [
      text("An enum is a full class with a fixed number of objects. That makes many tricks with numbers unnecessary."),
      heading("Behaviour for each constant"),
      code("Each constant knows its rule", `
enum Rounding {
    DOWN { long apply(double v) { return (long) Math.floor(v); } },
    UP   { long apply(double v) { return (long) Math.ceil(v); } };
    abstract long apply(double value);
}`),
      text("A new constant without the method does not compile. A `switch` far away would only fail while running. If groups of constants share behaviour, let each one take a strategy: `SATURDAY(PayRule.WEEKEND)`."),
      list(
        "`values()` lists all constants, and `valueOf(\"UP\")` finds one or throws.",
        "Never store or use `ordinal()`, because a new constant in the middle shifts all numbers. Give a field its own number.",
        "For a search by another text, build a map once: symbol to constant.",
      ),
      heading("Sets and maps"),
      text("Old code combines options with bits: `BOLD | ITALIC`. `EnumSet.of(BOLD, ITALIC)` is just as compact inside, readable when printed, and cannot be mixed up with other numbers. `EnumMap` replaces arrays that use `ordinal()` as the place. For two keys, use an `EnumMap` of `EnumMap`s."),
      heading("Enums that others extend"),
      text("An enum cannot be extended. Let it implement an interface, and accept the interface in your methods. Others can then add an enum of their own, for example extra operations of a calculator."),
      heading("Your own annotation"),
      text("An annotation adds information that a tool reads. By itself, it does nothing."),
      code("A mark for methods that a job runs every night", `
@Retention(RetentionPolicy.RUNTIME)      // still visible while the program runs
@Target(ElementType.METHOD)
public @interface Nightly { int priority() default 5; }

for (Method method : job.getClass().getDeclaredMethods())
    if (method.isAnnotationPresent(Nightly.class))
        method.invoke(job);`),
      list(
        "Retention: `SOURCE` for the compiler only, `CLASS` in the file, `RUNTIME` for reflection.",
        "`@Repeatable` allows it several times at one place. Then read it with `getAnnotationsByType`.",
        "`@Inherited` passes a class annotation on to subclasses.",
        "An annotation processor reads marks during compilation and can create source files.",
      ),
      text("Before annotations, tools relied on names such as \"all methods that begin with test\". A typing mistake then meant that a test silently never ran."),
      text("Use `@Override` everywhere it fits. It turns a wrong name or parameter into an error."),
      note("For a one-element enum that serves as the only object of its kind, Java itself makes sure that there is never a second one, even with serialization."),
    ],
    check: {
      question: "Why should you not save `ordinal()` in a database?",
      options: ["It is slow", "It changes when somebody inserts or reorders constants", "It is private", "It starts at 1"],
      answer: 1,
      why: "Save the name or a number of your own, which stays the same.",
    },
  },
  {
    slug: "generics-beyond-the-basics",
    title: "Generics beyond the basics",
    summary: "Read and write flexible signatures, understand warnings about arrays and varargs, and store many types safely in one map.",
    level: "advanced",
    minutes: 9,
    body: [
      text("Generics are checked by the compiler and then mostly forgotten. This explains nearly all of their odd rules."),
      heading("Reified or erased"),
      text("An array knows its element type while the program runs. A `List<String>` knows only that it is a list. So `new List<String>[3]` is forbidden: the array could not check what goes in. Types that are fully known while running are `String`, `int`, raw `List` and `List<?>`."),
      code("The difference shows up here", `
Object[] boxes = new Long[1];
boxes[0] = "text";                 // compiles, throws ArrayStoreException
List<Object> list = new ArrayList<Long>();    // does not even compile`),
      heading("Flexible parameters"),
      text("Remember: a parameter that gives you values gets `? extends T`, and one that takes values gets `? super T`."),
      code("As wide as possible", `
static <T> void moveAll(Collection<? extends T> from, Collection<? super T> to) { to.addAll(from); }
static <T extends Comparable<? super T>> T max(Collection<? extends T> values) { return Collections.max(values); }`),
      list(
        "`? super T` at `Comparable` lets a type inherit its order from a parent.",
        "If a type variable appears only once in a method, a wildcard is simpler: `swap(List<?> list, int i, int j)`. Inside, a private helper with a type variable gives the unknown type a name.",
        "A recursive bound such as `<T extends Comparable<T>>` says: things that can be compared with themselves.",
        "A builder that can be extended uses the same idea: `abstract class Builder<T extends Builder<T>>` with a method `self()`, so that each step returns the right type.",
      ),
      heading("Dirt in the heap"),
      text("If a variable of type `List<String>` holds something else, one speaks of heap pollution. It happens through raw types and unchecked casts. The error appears later, at a harmless line."),
      text("A method with `List<String>... lists` creates an array of an erased type, so callers get a warning. If your method only reads the array and never passes it on, mark it `@SafeVarargs`. It must be `static`, `final` or `private`, or a constructor. Otherwise, take a `List<List<String>>`."),
      heading("Many types in one map"),
      code("The class object is the key", `
final class Settings {
    private final Map<Class<?>, Object> values = new HashMap<>();
    <T> void put(Class<T> type, T value) { values.put(Objects.requireNonNull(type), type.cast(value)); }
    <T> T get(Class<T> type) { return type.cast(values.get(type)); }
}`),
      text("`type.cast` checks, so no unchecked cast is needed. It does not work for `List<String>`, because there is only one `List.class`."),
      heading("What the compiler adds"),
      list(
        "Casts, where you read a value.",
        "Bridge methods: hidden ones that connect the erased form with your overriding method.",
        "You cannot catch a `T`, use a static field of type `T`, or have two methods that become equal after erasing.",
      ),
      note("If you must suppress a warning, do it on one variable and write down why it is safe."),
    ],
    check: {
      question: "A method only reads numbers from a list. Which parameter is best?",
      options: ["`List<Number>`", "`List<Object>`", "`List<? extends Number>`", "`List<? super Number>`"],
      answer: 2,
      why: "It accepts lists of `Integer`, `Double` and so on, because the list only gives values.",
    },
  },
  {
    slug: "streams-in-depth",
    title: "Streams in depth",
    summary: "Build your own streams, collect into any shape, reduce correctly, and know when parallel streams hurt.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("A stream describes work. Nothing runs until a final step asks for a result, and each stream can be used once."),
      heading("Where streams come from"),
      list(
        "`list.stream()`, `Arrays.stream(array)`, `Stream.of(a, b)`.",
        "`IntStream.range(0, 10)` for numbers without boxing.",
        "`Stream.iterate(1, x -> x < 1000, x -> x * 2)` and `Stream.generate(supplier)`.",
        "`Files.lines(path)`, in a `try` block that closes it.",
        "`text.chars()` gives numbers. Convert each with `(char)`, or avoid streams for characters.",
      ),
      heading("Steps in the middle"),
      list(
        "`flatMap` turns each element into several and joins them.",
        "`distinct` and `sorted` must remember elements. `sorted` waits for all.",
        "`limit`, `skip`, `takeWhile` and `dropWhile` cut.",
        "`peek` is only for looking while you search for a fault.",
      ),
      heading("Collecting"),
      code("From words to an answer", `
Map<Integer, Long> countByLength = words.stream().collect(groupingBy(String::length, TreeMap::new, counting()));
Map<Boolean, List<String>> split = words.stream().collect(partitioningBy(w -> w.length() > 5));
String line = words.stream().collect(joining(", ", "[", "]"));
Map<String, Order> newest = orders.stream()
        .collect(toMap(Order::customer, o -> o, BinaryOperator.maxBy(comparing(Order::time))));`),
      list(
        "The second collector in `groupingBy` works on each group: `counting`, `summingInt`, `mapping`, `filtering`, `reducing`.",
        "`toMap` throws if a key appears twice, unless you say how to merge.",
        "`teeing` sends everything to two collectors and joins the results, for example sum and count.",
      ),
      heading("Reducing"),
      text("`reduce(0, Integer::sum)` combines all elements. The starting value must change nothing, and the grouping must not matter: `(a + b) + c` equals `a + (b + c)`. Subtraction does not qualify. To fill a container, use `collect` and not `reduce`."),
      text("Functions inside a stream should not change anything outside. A `forEach` that adds to a map is a loop in disguise."),
      heading("Stream or loop?"),
      text("A loop may change local variables, leave early and throw checked exceptions. A stream is clearer for \"filter, change, group\". Name lambda parameters well, because their types are not visible. If a later step needs an earlier value, reverse the mapping or carry a small record along."),
      heading("What should your method return?"),
      text("A collection if possible, because callers can both loop and stream. If the elements do not fit in memory, return a stream."),
      heading("Parallel"),
      text("`parallel()` splits the source, works on the parts and joins them. It pays only with much work per element, an array, `ArrayList` or range as the source, and a cheap join. `Stream.iterate` and `limit` split badly and can even make it hang. All parallel streams share one pool, so one that waits for the network slows down the others. Measure before and after."),
      text("The splitting is done by a `Spliterator`, an iterator that can give away half of its work."),
      note("`Optional` belongs in results. Do not use it for fields, parameters or inside collections. For numbers, there are `OptionalInt` and its relatives."),
    ],
    check: {
      question: "Why is `reduce(0, (a, b) -> a - b)` wrong for a parallel stream?",
      options: ["Zero is not allowed", "The grouping changes the result", "It is too slow", "Lambdas cannot subtract"],
      answer: 1,
      why: "The parts are calculated separately and then joined, so `(a - b) - c` and `a - (b - c)` get mixed.",
    },
  },
  {
    slug: "threads-in-depth",
    title: "Threads in depth",
    summary: "Interrupt, wait and signal correctly, create things lazily, use the ready-made helpers, and document what is thread-safe.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Most programs should use pools, queues and futures. You still need the foundations to read old code and to understand strange behaviour."),
      heading("The life of a thread"),
      text("New, runnable, blocked (waits for a lock), waiting, waiting with a time limit, terminated. `Thread.getState()` tells you. A daemon thread does not keep the program alive. Priorities are only a wish."),
      text("You cannot stop a thread from outside. You can ask: `thread.interrupt()`. If it sleeps or waits, it gets an `InterruptedException`. If it calculates, it must look at `Thread.currentThread().isInterrupted()`."),
      code("React to an interrupt", `
try {
    queue.take();
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();     // keep the message for the caller
    return;
}`),
      text("An exception that nobody catches ends its thread. An `UncaughtExceptionHandler` can write it to the log."),
      heading("Seeing changes"),
      text("Without a lock or `volatile`, a thread may never see that another has set `stop = true`. Both the reader and the writer need the same lock. Publish an object to other threads safely: through a `final` or `volatile` field, a static start value, a lock or a concurrent collection."),
      heading("Waiting for a condition"),
      code("Always wait in a loop", `
synchronized (lock) {
    while (!ready) lock.wait();     // may wake up without a reason
    use();
}
// elsewhere
synchronized (lock) { ready = true; lock.notifyAll(); }`),
      text("`notify` wakes only one, perhaps the wrong one. With `ReentrantLock`, `newCondition()` gives several waiting rooms, with `await` and `signalAll`. A `ReentrantLock` can also be tried for a limited time, and one thread may take it several times."),
      heading("Ready-made helpers"),
      list(
        "`BlockingQueue`: one side puts, the other takes, and both wait when needed.",
        "`CountDownLatch`: wait until n things have happened. Works once.",
        "`CyclicBarrier` and `Phaser`: all meet at a point, again and again.",
        "`Semaphore`: at most n at a time.",
        "`ReadWriteLock`: many readers or one writer.",
        "`ConcurrentHashMap`: `merge`, `computeIfAbsent` and `putIfAbsent` do their work in one step.",
        "`LongAdder`: counters with many writers.",
        "`CopyOnWriteArrayList`: lists that are read often and changed rarely, such as listeners.",
        "`ThreadLocal`: one value for each thread. Remove it at the end when threads are reused.",
        "`ScheduledExecutorService`: later, or repeatedly. Better than the old `Timer`, where one exception ends everything.",
      ),
      heading("Chains of futures"),
      text("`supplyAsync(...)` starts work. `thenApply` changes the result, `thenCompose` starts the next step, `thenCombine` joins two, `exceptionally` replaces a failure, and `orTimeout` sets a limit. `invokeAll` waits for all tasks, and `invokeAny` takes the first success."),
      heading("Too much of a good thing"),
      text("While you hold a lock, do not call code that you do not know, such as a listener. It may take other locks or change your list. Copy the list first, then call outside the lock. Do as little as possible inside."),
      heading("Creating something late"),
      code("Two safe ways", `
// for a static field: the inner class is loaded at the first call
private static class Holder { static final Index VALUE = buildIndex(); }
static Index index() { return Holder.VALUE; }

// for a field of an object: look, lock, look again
private volatile Parser parser;
Parser parser() {
    Parser local = parser;
    if (local == null) synchronized (this) {
        local = parser;
        if (local == null) parser = local = new Parser();
    }
    return local;
}`),
      text("Most of the time, create it at once. That is simpler."),
      heading("Tell your users"),
      text("Write in the documentation: unchangeable, safe without a lock, safe except for some sequences, or not safe. A private lock object keeps strangers from blocking you by locking your object."),
      heading("Other programs"),
      text("`ProcessBuilder` starts another program, sets its folder and variables, and joins its output. `ProcessHandle` shows running processes. Read the output, or the other program may block because its buffer is full."),
    ],
    check: {
      question: "Why does `wait()` belong in a loop?",
      options: ["It is faster", "A thread can wake up although the condition is not true", "The lock would be lost", "Java demands it"],
      answer: 1,
      why: "Waking up does not mean that the condition holds. Another thread may have been quicker, or there was no reason at all.",
    },
  },
  {
    slug: "reflection-modules-and-resources",
    title: "Reflection, modules and resources",
    summary: "Look into classes while the program runs, create proxies, divide code into modules, and load files from a JAR.",
    level: "advanced",
    minutes: 9,
    body: [
      text("Frameworks create your objects and call your methods without knowing them beforehand. Reflection makes this possible."),
      heading("Looking into a class"),
      code("Names, constructors, methods", `
Class<?> type = Class.forName("app.Invoice");
Object invoice = type.getDeclaredConstructor().newInstance();
Method method = type.getMethod("total");
Object result = method.invoke(invoice);
Field field = type.getDeclaredField("number");
field.setAccessible(true);                 // may be refused by a module`),
      text("The compiler cannot help you here. Mistakes show up while running, the code is long, and calls are slower. A good compromise: create the object through reflection, and use it through a normal interface."),
      list(
        "`getDeclared...` lists what the class itself declares, private things too. The forms without it list public things, with the inherited ones.",
        "An exception inside the called method arrives as an `InvocationTargetException`. Its cause is the real one.",
        "`java.lang.reflect.Array.newInstance` creates an array of a type that is known only now.",
        "Generic types of fields and methods can be read, although objects have forgotten theirs.",
      ),
      heading("Proxies"),
      code("Log every call of an interface", `
Pricing logged = (Pricing) Proxy.newProxyInstance(
        Pricing.class.getClassLoader(), new Class<?>[] { Pricing.class },
        (proxy, method, args) -> {
            System.out.println(method.getName());
            return method.invoke(real, args);
        });`),
      text("This is how transactions and security get around your methods. For classes without an interface, frameworks create a subclass while running."),
      heading("Services"),
      text("`ServiceLoader.load(Codec.class)` finds all implementations that JARs on the path offer. The program knows only the interface, and a new JAR adds a new ability."),
      heading("Modules"),
      text("A module is a group of packages with a file that says what it needs and what it shows."),
      code("module-info.java", `
module shop.billing {
    requires java.sql;
    requires transitive shop.model;       // users of billing also get the model
    exports shop.billing.api;             // everything else stays hidden
    opens shop.billing.data;              // reflection may look inside
    provides shop.model.Codec with shop.billing.CsvCodec;
    uses shop.model.Codec;
}`),
      list(
        "`public` then means public within the module, unless the package is exported.",
        "A plain JAR on the module path becomes an automatic module. Everything on the class path forms the unnamed module.",
        "`jdeps` shows what a JAR needs, and `jlink` builds a small Java with only the modules you use.",
        "Libraries need the most care: once somebody uses a package, you can hardly remove it.",
      ),
      heading("Files inside a JAR"),
      text("`MyClass.class.getResourceAsStream(\"texts.properties\")` finds a file next to the class, also inside a JAR. A normal file path does not work there. `MANIFEST.MF` in the JAR names the main class. A multi-release JAR holds variants for several Java versions."),
      text("Small settings can live in `Properties` files. `Preferences` stores them for each user in the place that the system provides."),
      heading("Code outside Java"),
      text("Methods marked `native` run C code through JNI. Newer Java has a safer way, the foreign function and memory interface. You rarely need either for speed, and a fault there can end the whole program."),
      note("`StackWalker` gives a program its own call stack. Loggers use it to name the calling class."),
    ],
    check: {
      question: "Why does a framework need `opens` in a module?",
      options: ["To compile", "To look at private members through reflection", "To export the package", "To start faster"],
      answer: 1,
      why: "`exports` allows normal use. Deep reflection needs `opens`.",
    },
  },
  {
    slug: "why-serialization-is-dangerous",
    title: "Why serialization is dangerous",
    summary: "See how Java's own way to save objects opens doors for attackers, and what to do with old code that needs it.",
    level: "advanced",
    minutes: 7,
    body: [
      text("Java can turn any object marked `Serializable` into bytes and back. It looks easy. Today the advice is clear: do not use it for anything new, and use JSON or another plain data format."),
      heading("Why"),
      text("Reading the bytes creates objects without your constructors, and any class on the path can take part. Attackers combine harmless classes, called gadgets, so that reading runs their code. Even a small input can keep the computer busy for years: sets inside sets, whose hash needs endless calculation."),
      list(
        "Never read serialized bytes from a source you do not fully trust.",
        "If you must, set an `ObjectInputFilter` that allows only named classes and limits the size and depth.",
      ),
      heading("If an old class needs it"),
      list(
        "The private fields become part of your public promise. Every later version must read the old bytes.",
        "Declare `private static final long serialVersionUID = 1L;`. Otherwise, Java calculates a number, and a harmless change makes old data unreadable.",
        "Mark fields that can be calculated or that are secret as `transient`. After reading, they are `null` or 0.",
        "Prefer to store the logical content, such as the words of a list, and not the inner chain of nodes.",
        "Inner classes that are not static should not be serializable.",
      ),
      heading("Reading is a constructor"),
      text("`readObject` must do everything a constructor does: copy changeable parts first, then check them. Otherwise, somebody can craft bytes in which a period ends before it begins, or keep a reference to your inner date and change it later. Do not call methods that can be overridden."),
      code("The safest form: a stand-in", `
public final class Period implements Serializable {
    private final Instant from, to;
    public Period(Instant from, Instant to) {
        if (from.isAfter(to)) throw new IllegalArgumentException("ends before it begins");
        this.from = from; this.to = to;
    }
    private Object writeReplace() { return new Stand(from, to); }
    private void readObject(ObjectInputStream in) throws InvalidObjectException {
        throw new InvalidObjectException("use the stand-in");
    }
    private record Stand(Instant from, Instant to) implements Serializable {
        private Object readResolve() { return new Period(from, to); }     // through the constructor
    }
}`),
      text("Records are always read through their constructor, so they need none of this."),
      heading("Only one object"),
      text("If a class promises a single instance, reading creates a second one. An enum with one constant is protected by Java itself. The older way is `readResolve`, with all object fields `transient`."),
      note("Old finalizers have similar risks and are on their way out. Use `AutoCloseable` with `try`, and at most a `Cleaner` as a safety net."),
    ],
    check: {
      question: "What makes reading serialized data from strangers dangerous?",
      options: ["It is slow", "It can run code of classes on the path, chosen by the sender", "The files are large", "It needs a network"],
      answer: 1,
      why: "The sender decides which objects are created, and their reading methods run.",
    },
  },
  {
    slug: "collections-in-detail",
    title: "Collections in detail",
    summary: "Use views, iterators and special maps with confidence, and know the ready-made algorithms.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("The collection library is larger than `ArrayList` and `HashMap`. Knowing the rest saves much code."),
      heading("Views"),
      text("A view shows another collection and holds no data itself."),
      list(
        "`list.subList(0, 10)`: a part. `subList(0, 10).clear()` removes the first ten from the list.",
        "`map.keySet()`, `values()`, `entrySet()`: removing there removes from the map.",
        "`Collections.unmodifiableList(list)`: cannot be changed through this view, but still shows later changes. `List.copyOf(list)` is a real copy.",
        "`Arrays.asList(array)`: can change elements but not the size.",
        "`treeSet.headSet(x)`, `tailSet(x)`, `descendingSet()`.",
        "Since Java 21, `reversed()`, `getFirst()` and `getLast()` work on everything with an order.",
      ),
      text("`List.of(...)` cannot be changed at all and does not accept `null`."),
      heading("Iterators"),
      code("Remove while walking", `
for (var it = orders.iterator(); it.hasNext(); )
    if (it.next().isPaid()) it.remove();
orders.removeIf(Order::isPaid);          // the same, shorter`),
      text("If you change a list in a `for` loop, you usually get a `ConcurrentModificationException`. It is a warning and no guarantee. A `ListIterator` also walks backwards, adds and replaces."),
      heading("Finding neighbours"),
      text("`TreeMap` and `TreeSet` answer questions about order: `floorKey(x)` gives the largest key up to x, `ceilingKey(x)` the smallest from x, `lowerKey` and `higherKey` exclude x itself. `pollFirstEntry()` takes the first one out."),
      heading("Maps for special cases"),
      list(
        "`LinkedHashMap` in access order with `removeEldestEntry` makes a small cache.",
        "`WeakHashMap` forgets an entry when nobody else uses its key.",
        "`IdentityHashMap` compares with `==`.",
        "`EnumMap` for enum keys.",
        "`Properties` for text settings, with defaults.",
      ),
      heading("Useful map methods"),
      text("`getOrDefault`, `putIfAbsent`, `computeIfAbsent`, `merge` and `replaceAll`. Counting: `counts.merge(word, 1, Integer::sum)`."),
      heading("Queues"),
      list(
        "`ArrayDeque`: queue and stack. It does not accept `null`.",
        "`PriorityQueue`: the smallest comes first. Walking through it does not show sorted order.",
        "`offer`, `poll` and `peek` answer with `false` or `null`. `add`, `remove` and `element` throw.",
      ),
      heading("Algorithms"),
      text("`Collections` offers `sort`, `shuffle`, `reverse`, `rotate`, `frequency`, `disjoint`, `nCopies`, `max` and `binarySearch`. A binary search needs sorted data. If the value is missing, the result is `-(place) - 1`, where `place` tells you where it belongs."),
      list(
        "`list.toArray(String[]::new)` makes an array.",
        "`retainAll` keeps what both have, and `removeAll` takes the others away.",
        "`BitSet` holds many yes or no values in little space.",
        "Old classes such as `Vector`, `Hashtable`, `Stack` and `Enumeration` still exist. Use the newer ones.",
      ),
      heading("Your own methods"),
      text("Accept `Collection` or `List`, return an interface, and return an empty collection and never `null`. If you only offer a few operations, extend `AbstractList` with `get` and `size`."),
      note("A `HashMap` for n entries needs room for about n / 0.75. `HashMap.newHashMap(n)` calculates this for you."),
    ],
    check: {
      question: "`binarySearch` returns -4. Where would the value belong?",
      options: ["At place 4", "At place 3", "It is an error", "At the end"],
      answer: 1,
      why: "The result is `-(3) - 1`.",
    },
  },
  {
    slug: "windows-with-swing",
    title: "Windows and buttons with Swing",
    summary: "Build a small desktop window, arrange its parts, react to clicks and keep it responsive during long work.",
    level: "beginner",
    minutes: 8,
    body: [
      text("Most Java programs run on servers. Java can also open windows, and tools inside companies still use Swing. The ideas return in every other interface kit."),
      code("A window that counts clicks", `
public class Counter {
    private int clicks;
    public static void main(String[] args) { SwingUtilities.invokeLater(() -> new Counter().show()); }
    void show() {
        var label = new JLabel("0 clicks");
        var button = new JButton("Click me");
        button.addActionListener(event -> label.setText(++clicks + " clicks"));
        var panel = new JPanel(new BorderLayout(8, 8));
        panel.add(label, BorderLayout.CENTER);
        panel.add(button, BorderLayout.SOUTH);
        var frame = new JFrame("Counter");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.add(panel);
        frame.pack();                       // as large as the parts need
        frame.setVisible(true);
    }
}`),
      heading("Arranging"),
      list(
        "`FlowLayout`: one after another, like words in a line.",
        "`BorderLayout`: four edges and a centre that takes the rest.",
        "`GridLayout`: equal cells.",
        "`BoxLayout`: a row or a column.",
        "`GridBagLayout`: a table in which each part says its place, width, share of extra room and margin.",
        "Put panels into panels, each with its own layout.",
      ),
      heading("Events"),
      text("A component informs its listeners. A button sends an action, a window reports closing, the mouse reports press, move and drag, and the keyboard reports keys. An adapter class such as `MouseAdapter` has empty methods, so that you write only the ones you need. An `Action` holds text, icon, shortcut and code together, so that menu, toolbar and key do the same thing."),
      heading("Parts you will need"),
      list(
        "`JTextField` and `JTextArea`, the second one inside a `JScrollPane`.",
        "`JCheckBox`, and `JRadioButton` in a `ButtonGroup` so that only one is chosen.",
        "`JComboBox` and `JSlider`.",
        "`JMenuBar` with `JMenu` and `JMenuItem`, with letters to reach them and shortcuts.",
        "`JOptionPane` for short questions, `JFileChooser` for files, and `JDialog` for your own. A modal dialog blocks the window behind it.",
        "`JTable`, `JList` and `JTree` show data from a model. You change the model, and the view follows.",
      ),
      heading("Drawing"),
      text("Extend `JPanel` and override `paintComponent(Graphics g)`. Call `super.paintComponent(g)` first, then draw lines, shapes, text and pictures. Never call the method yourself. Ask with `repaint()`."),
      heading("The one thread"),
      text("Everything on the screen happens in one thread. If your click handler loads a file for ten seconds, the window is frozen for ten seconds. A `SwingWorker` does the long part elsewhere in `doInBackground`, sends steps through `publish`, and shows the result in `done`."),
    ],
    check: {
      question: "Why does a window freeze during a long download?",
      options: ["The memory is full", "The download runs in the thread that also draws the window", "Swing is old", "The layout is wrong"],
      answer: 1,
      why: "Clicks and drawing wait until the handler returns. Do long work in a `SwingWorker`.",
    },
  },
  {
    slug: "idioms-of-experienced-programmers",
    title: "Idioms of experienced programmers",
    summary: "Copy objects safely, share code between implementations, create values late, and use the newest tools for threads.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Some solutions appear in good Java code again and again. Knowing their names helps you to read it."),
      heading("Copying"),
      text("`Cloneable` is a strange interface: it has no method, and it changes what `Object.clone()` does. The copy is made without a constructor, and inner lists are shared. Offer a copy constructor or a factory instead."),
      code("A copy that shares nothing", `
public Order(Order other) {
    this.id = other.id;
    this.items = new ArrayList<>(other.items);
}`),
      text("A defensive copy works in both directions: copy a list that comes in before you check it, and give out a copy or `List.copyOf`. A `Date` can be changed by others, but an `Instant` cannot. `clone()` is only good for arrays."),
      heading("Sharing code between implementations"),
      text("A skeletal implementation is an abstract class beside an interface, such as `AbstractList` beside `List`. You write two methods, and it adds the rest. Default methods do something similar, but cannot have fields or replace `equals`."),
      text("A method that others may override and that you call yourself is part of your promise, so write down when it is called. Never call such a method in a constructor, because the subclass is not ready yet."),
      text("A covariant return type means that an overriding method may return a more exact type."),
      text("A utility class with only static methods gets a private constructor."),
      heading("Creating late"),
      text("Usually, create at once. If it is expensive and rarely needed:"),
      code("Two safe ways", `
// static: the inner class is loaded at the first call
private static class Holder { static final Table TABLE = Table.load(); }
static Table table() { return Holder.TABLE; }

// in an object: double-check with volatile
private volatile Table table;
Table get() {
    Table t = table;
    if (t == null) {
        synchronized (this) {
            t = table;
            if (t == null) table = t = Table.load();
        }
    }
    return t;
}`),
      heading("A map with different types"),
      text("A typesafe heterogeneous container uses the class as the key: `<T> void put(Class<T> type, T value)` and `<T> T get(Class<T> type) { return type.cast(map.get(type)); }`."),
      text("An enum cannot be extended. But it can implement an interface, and others can write a second enum with the same interface. This is called an extensible enum."),
      heading("Dynamic calls"),
      text("`Proxy.newProxyInstance` creates an object for an interface at run time. Every call lands in an `InvocationHandler`, which can log, measure or pass on. A `MethodHandle` is a quicker, typed way to call a method that you find at run time."),
      heading("Tools for threads"),
      list(
        "`CompletionService` gives results in the order in which they are ready.",
        "`CyclicBarrier` lets a group wait for each other, again and again. `Phaser` does so with a changing number. `Exchanger` swaps two values between two threads.",
        "Structured concurrency treats several subtasks as one unit: if one fails, the others are stopped. Scoped values hand unchangeable data down to them. Check whether they are final in your version or still a preview.",
      ),
      heading("Letters are not always one char"),
      text("A `char` has 16 bits. Many signs, such as emojis, need two. `length()` counts chars, and `codePointCount` counts signs. Go through them with `text.codePoints()`. What a reader sees as one sign can even consist of several code points."),
      note("`jpackage` makes an installer with its own small Java. `jlink` makes that small Java out of the modules you need."),
    ],
    check: {
      question: "Why should a constructor not call a method that can be overridden?",
      options: ["It is too slow", "The subclass version runs before the subclass's fields are set", "It does not compile", "It hides the method"],
      answer: 1,
      why: "The parent's constructor runs first, so the fields of the child are still empty.",
    },
  },
  {
    slug: "dates-files-and-patterns",
    title: "Dates, files and text patterns",
    summary: "Three everyday parts of the library: time without mistakes, reading and writing files, and regular expressions.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Almost every program works with dates, files and text. The library has good tools for all three."),
      heading("Dates and times"),
      text("Choose the type by what you mean."),
      list(
        "`LocalDate`: a day without a time, such as a birthday. `LocalTime`, `LocalDateTime`: without a zone.",
        "`Instant`: a moment on the world's time line. Store this for \"when did it happen\".",
        "`ZonedDateTime`: a moment with a zone such as `Asia/Kolkata`, for showing it and for planning.",
        "`Duration`: hours, minutes, seconds. `Period`: years, months, days.",
      ),
      code("Calculate and format", `
LocalDate due = LocalDate.of(2026, 1, 31).plusMonths(1);       // 2026-02-28
long days = ChronoUnit.DAYS.between(LocalDate.now(), due);
DateTimeFormatter f = DateTimeFormatter.ofPattern("d MMMM uuuu", Locale.ENGLISH);
String text = due.format(f);                                   // 28 February 2026
LocalDate back = LocalDate.parse(text, f);
ZonedDateTime call = LocalDateTime.of(2026, 3, 1, 9, 0).atZone(ZoneId.of("Europe/Berlin"));
ZonedDateTime there = call.withZoneSameInstant(ZoneId.of("Asia/Kolkata"));`),
      text("All these objects are unchangeable: `date.plusDays(1)` returns a new one. Forgetting to keep the result is the most common mistake. In the night when clocks change, a day has 23 or 25 hours. So plus one day is not always plus 24 hours. For tests, pass a `Clock`."),
      heading("Files"),
      code("Read and write", `
Path p = Path.of("data", "names.txt");
Files.createDirectories(p.getParent());
Files.writeString(p, "Asha\\nBen\\n");                           // UTF-8
List<String> all = Files.readAllLines(p);                      // small files
try (Stream<String> lines = Files.lines(p)) {                  // large files, line by line
    System.out.println(lines.filter(l -> !l.isBlank()).count());
}
Files.writeString(p, "Chen\\n", StandardOpenOption.APPEND);
try (Stream<Path> tree = Files.walk(Path.of("src"))) {
    tree.filter(x -> x.toString().endsWith(".java")).forEach(System.out::println);
}`),
      text("`Files.copy`, `move`, `delete`, `exists` and `size` do what they say. To replace a file safely, write a new one beside it and use `move` with `ATOMIC_MOVE`. For bytes there are `InputStream` and `OutputStream`, for text `Reader` and `Writer`. Always close them with try-with-resources."),
      text("Never join a name from a user to a path without checking: `base.resolve(name).normalize()` must still start with `base`."),
      heading("Regular expressions"),
      code("Find, take parts, replace", `
Pattern order = Pattern.compile("(?<shop>[A-Z]{2})-(?<no>\\\\d{4,})");
Matcher m = order.matcher("Orders DE-20417 and IN-88120");
while (m.find()) System.out.println(m.group("shop") + " " + m.group("no"));
String clean = "a   b \\t c".replaceAll("\\\\s+", " ");           // a b c
boolean ok = "2026-01-31".matches("\\\\d{4}-\\\\d{2}-\\\\d{2}");`),
      text("In a Java string, each backslash is written twice. `matches` must fit the whole text, `find` looks for a part. Compile a pattern once and keep it in a constant. `Pattern.quote(input)` takes a text literally."),
      text("`.*` takes as much as possible, `.*?` as little as possible. Patterns with a repeat inside a repeat, such as `(a+)+`, can take for ever on bad input."),
    ],
    check: {
      question: "What do you store for \"this payment arrived at\"?",
      options: ["`LocalDateTime`", "`Instant`", "`LocalDate`", "A text in the user's language"],
      answer: 1,
      why: "An `Instant` is the same moment everywhere. Turn it into a local time only for showing it.",
    },
  },
  {
    slug: "bits-numbers-and-the-database",
    title: "Bits, numbers and plain database access",
    summary: "How numbers are stored, how to play with their bits, what limits doubles have, and how JDBC talks to a database.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Frameworks hide these things. It is good to have seen them once without a cover."),
      heading("Bits"),
      code("Six operators", `
int a = 0b1100, b = 0b1010;
a & b     // 1000  both
a | b     // 1110  at least one
a ^ b     // 0110  exactly one
~a        // all bits turned
a << 2    // 110000  times 4
a >> 1    // 110     half, keeps the sign;  >>> fills with zeros`),
      text("Useful: `x & 1` is 1 for odd numbers. `x & (x - 1)` removes the lowest 1. `1 << n` is a number with only bit n. A set of rights fits into one `int`: `rights |= WRITE` adds, `rights &= ~WRITE` removes, `(rights & WRITE) != 0` asks. In normal code, `EnumSet` does the same and is easier to read."),
      text("Negative numbers are stored as the complement plus one: `-x == ~x + 1`. Java has no unsigned types, but `Integer.toUnsignedLong`, `Integer.divideUnsigned` and `b & 0xFF` for a byte."),
      text("Shifting an `int` by 32 does nothing, because only the last five bits of the distance count."),
      heading("Numbers with a point"),
      text("A `double` has 1 bit for the sign, 11 for the size and 52 for the digits, which gives about 15 to 17 exact digits. There are special values: `1.0 / 0` is `Infinity`, `0.0 / 0` is `NaN`, and `NaN` is not equal even to itself. Ask with `Double.isNaN(x)`."),
      text("Compare with a small tolerance: `Math.abs(a - b) < 1e-9`. For money use `BigDecimal` from text: `new BigDecimal(\"0.10\")`. `setScale(2, RoundingMode.HALF_EVEN)` rounds. Compare with `compareTo`, because `equals` sees 1.0 and 1.00 as different. `Math.addExact` throws an exception in place of a silent overflow."),
      text("Small numbers hide a trap: `Integer` objects from -128 to 127 are shared, so `==` seems to work there and fails above. Use `equals`."),
      heading("JDBC: SQL without a framework"),
      code("Ask and change, always with parameters", `
String url = "jdbc:postgresql://localhost:5432/shop";
try (Connection c = DriverManager.getConnection(url, user, password)) {
    c.setAutoCommit(false);
    try (PreparedStatement ps = c.prepareStatement("update account set balance = balance - ? where id = ? and balance >= ?")) {
        ps.setBigDecimal(1, amount); ps.setLong(2, from); ps.setBigDecimal(3, amount);
        if (ps.executeUpdate() != 1) { c.rollback(); throw new IllegalStateException("not enough money"); }
        // ... add it to the other account
        c.commit();
    } catch (SQLException e) { c.rollback(); throw e; }
    try (PreparedStatement ps = c.prepareStatement("select id, name from customer where city = ?")) {
        ps.setString(1, "Pune");
        try (ResultSet rs = ps.executeQuery()) {
            while (rs.next()) System.out.println(rs.getLong("id") + " " + rs.getString("name"));
        }
    }
}`),
      text("The driver of your database must be on the class path. Never glue values into the SQL text. `addBatch` and `executeBatch` send many rows at once. `prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)` gives the new id back. `rs.wasNull()` tells whether a number was really NULL. In a server, take connections from a pool such as HikariCP, because opening one is slow."),
    ],
    check: {
      question: "What does `0.1 + 0.2 == 0.3` give?",
      options: ["`true`", "`false`", "An exception", "`NaN`"],
      answer: 1,
      why: "None of the three numbers has an exact form in twos, and the tiny errors do not cancel out.",
    },
  },
  {
    slug: "small-rules-and-useful-tools",
    title: "Small rules and useful tools",
    summary: "Order of initialization, varargs, formatted text, languages of the world, calling web services and other programs.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("None of these fills a lesson alone. Together they fill many gaps."),
      heading("In which order things happen"),
      code("What does this print?", `
class Base {
    static { System.out.print("1 "); }
    { System.out.print("3 "); }
    Base() { System.out.print("4 "); }
}
class Child extends Base {
    static { System.out.print("2 "); }
    { System.out.print("5 "); }
    Child() { System.out.print("6 "); }
}
// new Child(); new Child();   ->  1 2 3 4 5 6 3 4 5 6`),
      text("Static parts run once, parents first. Then for each object: the parent's fields, blocks and constructor, then the child's. So never call a method from a constructor that a child may override: the child's fields are still empty."),
      heading("Any number of arguments"),
      text("`static int max(int first, int... more)` accepts one or more values. Inside, `more` is an array. It must be the last parameter. `args` in `main` is an array of the words after the program's name on the command line."),
      text("Rows of a two-dimensional array may differ in length: `int[][] t = new int[4][]; t[0] = new int[1];`."),
      heading("Text with a pattern"),
      code("printf and formatted", `
System.out.printf("%-10s|%8.2f|%05d|%x%n", "tea", 3.5, 42, 255);
// tea       |    3.50|00042|ff
String s = "%d%% done".formatted(80);       // 80% done`),
      text("A minus sign aligns to the left. The number is the width, and after the point come the digits. `%n` is a new line."),
      heading("Other countries"),
      text("The same number is `1,234.5` in one place and `1.234,5` in another. `NumberFormat.getCurrencyInstance(Locale.GERMANY).format(1234.5)` does it right. Texts belong into files, one for each language: `messages.properties`, `messages_de.properties`. `ResourceBundle.getBundle(\"messages\", locale).getString(\"hello\")` finds the best one. `MessageFormat` puts values in, in the order that the language needs. For sorting names use a `Collator`."),
      heading("Call a web service"),
      code("The built-in client", `
HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();
HttpRequest req = HttpRequest.newBuilder(URI.create("https://api.example.com/books/7"))
    .timeout(Duration.ofSeconds(5)).header("Accept", "application/json").GET().build();
HttpResponse<String> res = http.send(req, HttpResponse.BodyHandlers.ofString());
if (res.statusCode() != 200) throw new IOException("status " + res.statusCode());`),
      text("`sendAsync` returns a `CompletableFuture`. Reuse one client for the whole program."),
      heading("Start another program"),
      code("ProcessBuilder", `
Process p = new ProcessBuilder("git", "status", "--short")
    .directory(new File("/work/shop")).redirectErrorStream(true).start();
String out = new String(p.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
int code = p.waitFor();`),
      text("Give each argument separately, so that a space or a quote in it does no harm. Read the output before you wait, or a full buffer stops both programs."),
      heading("Two special tools for threads"),
      text("`ThreadLocal` gives each thread its own copy, for example of an object that is not thread-safe. In a pool, call `remove()` at the end, because the thread lives on. The fork-join pool divides a task into halves until they are small. Idle threads take work from the queues of busy ones. Parallel streams use it."),
      heading("Comments that become pages"),
      text("`/** ... */` before a class or method, with `@param`, `@return`, `@throws` and `{@code ...}`. The command `javadoc -d docs *.java` makes web pages. The first sentence is the summary."),
      heading("When a constructor has too many parameters"),
      text("A row of constructors with one more parameter each is hard to read. Setters leave the object half finished. A builder names each value and checks everything in `build()`. For up to three or four values, a record is enough."),
    ],
    check: {
      question: "Why is a constructor that calls an overridable method dangerous?",
      options: ["It is slow", "The child's method runs before the child's fields are set", "It does not compile", "It runs twice"],
      answer: 1,
      why: "The parent's constructor runs first, so the child's part is not ready.",
    },
  },
];
