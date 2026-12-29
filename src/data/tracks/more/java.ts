import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

/** The language from the ground up. Read before the lessons on the JVM. */
export const javaBasics: Lesson[] = [
  {
    slug: "values-variables-and-flow",
    title: "Values, variables and flow",
    summary: "Store numbers, text and lists in Java, make decisions and repeat work, and avoid the classic number traps.",
    level: "beginner",
    minutes: 10,
    body: [
      text("A program keeps values and decides what to do with them. This lesson shows the building blocks that every other Java lesson uses."),
      heading("Eight simple types"),
      text("A type says what kind of value a variable can hold. Java has eight primitive types, which hold a plain value and not an object."),
      list(
        "Whole numbers: `byte` (8 bits), `short` (16), `int` (32, up to about 2.1 billion) and `long` (64). Use `int` by default and `long` for ids, file sizes and milliseconds.",
        "Numbers with a decimal point: `float` (32 bits) and `double` (64). Use `double`, except for money.",
        "`char` holds one 16-bit unit of text. Some characters, such as emoji, need two of them.",
        "`boolean` is `true` or `false`. It is not a number.",
      ),
      code("Variables, constants and conversions", `
int seats = 40;
var city = "Pune";              // the compiler works out the type: String
final double VAT = 0.18;        // final: cannot be assigned again
long total = seats * 1_000_000L; // L makes the sum a long, so it cannot overflow an int
int rounded = (int) 3.99;       // a cast cuts off the decimals: 3`),
      heading("Number traps"),
      list(
        "`7 / 2` is `3`, because both sides are whole numbers. Write `7 / 2.0` to get `3.5`.",
        "An `int` that grows too large wraps round to a negative number without a warning. `Math.addExact` throws an error instead.",
        "`0.1 + 0.2` is not exactly `0.3`, because `double` stores binary fractions. Use `BigDecimal` for money, and build it from text: `new BigDecimal(\"0.10\")`.",
        "`BigInteger` holds whole numbers of any size. Both big types use methods such as `add` instead of `+`.",
        "`-7 % 3` is `-1` in Java. Use `Math.floorMod` when the result must not be negative.",
      ),
      heading("Text"),
      text("A `String` is immutable, which means that it never changes. A method such as `toUpperCase` returns a new string. Compare text with `equals`, because `==` only asks whether two variables point at the same object. To join many pieces in a loop, use a `StringBuilder`."),
      code("Text blocks and formatting", `
String mail = """
    Hello %s,
    your order costs %.2f.
    """.formatted("Asha", 12.5);`),
      heading("Decide and repeat"),
      code("The control structures", `
String size = switch (seats) {       // a switch that gives back a value
    case 0 -> "none";
    case 1, 2 -> "small";
    default -> "large";
};
for (int i = 0; i < 3; i++) { }      // a counter
for (String name : names) { }        // each item of a list or array
while (queue.hasWork()) { }          // zero or more times
do { roll(); } while (!won());       // at least once`),
      text("`break` leaves a loop, and `continue` jumps to its next round. An older form of `switch` uses `case 1:` and runs on into the next case unless you write `break`. Prefer the arrow form."),
      heading("Arrays"),
      text("An array holds a fixed number of values of one type. Positions start at 0, and a wrong position throws an exception. New number arrays start filled with zeros. An array of arrays gives you a table, and its rows may differ in length."),
      code("Working with an array", `
int[] marks = {7, 9, 4};
int[] copy = Arrays.copyOf(marks, 5);   // 7, 9, 4, 0, 0
Arrays.sort(marks);
System.out.println(Arrays.toString(marks)); // [4, 7, 9]`),
      note("Try small pieces in JShell. Type `jshell` in a terminal, and Java answers each line straight away."),
    ],
    check: {
      question: "What does `int x = 7 / 2;` store?",
      options: ["3.5", "3", "4", "It does not compile"],
      answer: 1,
      why: "Dividing two whole numbers gives a whole number, and the rest is dropped.",
    },
  },
  {
    slug: "classes-and-objects",
    title: "Classes and objects",
    summary: "Bundle data with the methods that protect it, understand constructors and static members, and see how arguments are passed.",
    level: "beginner",
    minutes: 9,
    body: [
      text("A class is a plan for a kind of thing, and an object is one thing made from it. Keeping data next to the code that guards it means that a mistake has fewer places to hide."),
      code("A class that protects its data", `
public class Account {
    private static int opened = 0;      // one value shared by the whole class
    private final String owner;         // one per object, set once
    private long cents;

    public Account(String owner) {      // the constructor builds a valid object
        this.owner = Objects.requireNonNull(owner);
        opened++;
    }

    public void deposit(long amount) {
        if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
        cents += amount;
    }

    public long balance() { return cents; }
    public static int opened() { return opened; }
}`),
      heading("Who may see what"),
      list(
        "`private`: only this class. Start here for every field.",
        "No keyword: every class in the same package.",
        "`protected`: the package, and subclasses elsewhere.",
        "`public`: everyone. From then on, changing it can break other people's code.",
      ),
      text("Hiding fields behind methods is called encapsulation. You can later store the balance in another way, and no caller notices."),
      heading("A variable holds a reference"),
      text("A variable of a class type does not contain the object. It holds a reference, which is the way to find it. After `Account b = a;` there is still one account with two names. A variable that refers to nothing is `null`, and calling a method on it throws a `NullPointerException`."),
      text("Java always passes copies of values to a method. For an object, the copy is a copy of the reference. The method can change the object, but it cannot make your variable point at a different one."),
      code("What a method can and cannot do", `
void change(Account a) {
    a.deposit(100);             // the caller sees this
    a = new Account("other");   // the caller does not
}`),
      heading("Static members"),
      text("A `static` method belongs to the class, so it has no `this` and cannot use the fields of an object. `Math.max` is a good example. Static fields that change are shared by the whole program, which makes testing and threads harder. Static constants are fine."),
      heading("Building objects"),
      text("If you write no constructor, Java supplies one without parameters. Constructors can call each other with `this(...)`. Fields start as `0`, `false` or `null`, but local variables have no starting value, and the compiler insists that you set them."),
      heading("Packages, JAR files and comments"),
      text("A package groups classes and prevents name clashes: `com.example.shop.Account`. `import` only saves typing. A JAR is a zip file of compiled classes, and the class path tells Java where to look for them. Comments that start with `/**` are documentation comments, which the `javadoc` tool turns into web pages."),
      note("Signs of a good class: private fields, a name that is a noun, one clear responsibility, and no method that merely hands out a list that others can then change."),
    ],
    check: {
      question: "A method receives your `Account` and runs `a = new Account(\"x\")`. What happens to your variable?",
      options: ["It points at the new account", "Nothing", "It becomes null", "The code does not compile"],
      answer: 1,
      why: "The method had its own copy of the reference, and only that copy changed.",
    },
  },
  {
    slug: "inheritance-interfaces-and-enums",
    title: "Inheritance, interfaces and enums",
    summary: "Share behaviour through interfaces and superclasses, know when composition is safer, and model fixed choices with enums.",
    level: "beginner",
    minutes: 10,
    body: [
      text("Different things can often be used in the same way. A card and a voucher can both pay for an order. Java lets you write code against that shared ability."),
      heading("Extending a class"),
      text("A subclass takes over the fields and methods of its superclass, and may replace a method. Mark this with `@Override`, so that the compiler reports a misspelt name. When you call a method, Java picks the version that belongs to the real object, not to the type of the variable. This is called polymorphism."),
      code("A superclass and a subclass", `
abstract class Employee {               // abstract: cannot be created itself
    private final String name;
    Employee(String name) { this.name = name; }
    abstract long monthlyPay();         // each subclass must answer this
    String line() { return name + ": " + monthlyPay(); }
}
class Contractor extends Employee {
    private final long hours, rate;
    Contractor(String name, long hours, long rate) {
        super(name);                    // build the superclass part first
        this.hours = hours;
        this.rate = rate;
    }
    @Override long monthlyPay() { return hours * rate; }
}`),
      text("A `final` class cannot be extended. A `sealed` class names exactly which classes may extend it."),
      heading("Interfaces"),
      text("An interface is a promise: any class that implements it offers these methods. A class has one superclass but can implement many interfaces. An interface can contain `default` methods with code, which let you add a method later without breaking the classes that already exist."),
      code("Program against the promise", `
interface Payment { boolean pay(long cents); }

class Checkout {
    private final Payment payment;               // any kind will do
    Checkout(Payment payment) { this.payment = payment; }
}`),
      heading("Prefer composition"),
      text("Inheritance ties a class to the inner workings of its superclass. Suppose your `Basket` extends `ArrayList`, and your `add` refuses more than ten items. Callers can still use `addAll`, `set` or a method that a later Java version adds, and your rule is skipped. Composition avoids this: keep the list in a private field and offer only the methods you want."),
      text("Use inheritance only when a subclass really is a kind of the superclass and can stand in for it everywhere. Otherwise, write \"has a\" instead of \"is a\". If you do design a class for extension, document which methods call which, and never call a method that can be overridden from a constructor."),
      heading("What every object can do"),
      text("Every class extends `Object`, which supplies `equals`, `hashCode` and `toString`. Override `toString` so that logs are readable. Override `equals` and `hashCode` together, or not at all."),
      heading("Enums"),
      text("An enum lists every allowed value, so that a wrong one does not compile. Each value is an object and can carry data and methods."),
      code("An enum with data", `
enum Size {
    SMALL(250), LARGE(500);
    private final int millilitres;
    Size(int millilitres) { this.millilitres = millilitres; }
    int millilitres() { return millilitres; }
}`),
      text("Do not store the position given by `ordinal()`, because it changes when somebody reorders the list. `EnumMap` and `EnumSet` are quick, compact collections for enum keys."),
      heading("Classes inside classes"),
      list(
        "A static nested class is simply grouped with its outer class. Use this form by default.",
        "An inner class, without `static`, keeps a hidden reference to its outer object. That can keep large objects in memory by accident.",
        "An anonymous class has no name and is created on the spot. For an interface with one method, a lambda is shorter.",
      ),
      note("Analogy: an interface is a wall socket. The lamp does not care how the power is made, as long as the plug fits."),
    ],
    check: {
      question: "Why is keeping a list in a field often safer than extending `ArrayList`?",
      options: ["It is faster", "Callers can use only the methods that you chose to offer", "Interfaces need less memory", "`ArrayList` is final"],
      answer: 1,
      why: "With composition, nobody can go around your rules through an inherited method.",
    },
  },
  {
    slug: "exceptions-assertions-and-logging",
    title: "Exceptions, assertions and logging",
    summary: "Report failures so that callers can act on them, always release resources, and write logs that explain what happened.",
    level: "beginner",
    minutes: 9,
    body: [
      text("Files go missing and networks fail. An exception is an object that describes such a problem and jumps out of the normal flow until some code catches it."),
      heading("Three families"),
      list(
        "Checked exceptions, such as `IOException`: outside problems. The compiler makes you catch them or declare them with `throws`.",
        "Unchecked exceptions, which extend `RuntimeException`: usually bugs, such as `NullPointerException`. Fix the code instead of catching them.",
        "Errors, such as `OutOfMemoryError`: the JVM itself is in trouble. Do not try to handle these.",
      ),
      code("Catch what you can handle", `
try {
    return Files.readString(path);
} catch (NoSuchFileException e) {
    return "";                                    // a sensible answer exists
} catch (IOException e) {
    throw new ReportException("Cannot read " + path, e); // keep the cause
}`),
      text("Order matters: put the more specific type first. When you throw a new exception, pass the old one along as the cause. Without it, the person who reads the log cannot see where the trouble began."),
      heading("Release what you open"),
      text("A `finally` block runs whether or not something failed. For anything that must be closed, try-with-resources is shorter and safer. It closes resources in reverse order, and an error during closing does not hide the first one."),
      code("Closed automatically", `
try (var in = Files.newBufferedReader(source);
     var out = Files.newBufferedWriter(target)) {
    in.transferTo(out);
}`),
      heading("Good habits"),
      list(
        "Use exceptions for exceptional cases. Do not use one to leave a loop.",
        "Never leave a `catch` block empty. If ignoring is right, say why in a comment.",
        "Use the standard types: `IllegalArgumentException` for a bad argument, `IllegalStateException` for a call at the wrong time, `UnsupportedOperationException` for something not offered.",
        "Put the values that caused the failure in the message, but no passwords or card numbers.",
        "Throw early and catch late: check arguments at once, and catch where someone can decide what to do.",
        "Leave the object as it was before the failed call, whenever you can.",
      ),
      heading("Assertions"),
      text("`assert total >= 0 : total;` states something you believe is always true. Assertions are switched off unless you start Java with `-ea`, so never use them to check input from users."),
      heading("Logging"),
      text("A log line has a level, such as DEBUG, INFO, WARN or ERROR. Settings decide which levels are written, without a change to the code. Most projects write through SLF4J, a common front for several logging libraries."),
      code("Pass values, and pass the exception last", `
log.info("Order {} paid in {} ms", orderId, millis);
log.error("Payment failed for order {}", orderId, exception);`),
      note("Read a stack trace from the top for the place where it failed. Then look for the last \"Caused by\", which is often the real reason."),
    ],
    check: {
      question: "Which kind of exception does the compiler force you to handle or declare?",
      options: ["Checked", "Unchecked", "Errors", "All of them"],
      answer: 0,
      why: "Checked exceptions describe outside problems that a caller is expected to think about.",
    },
  },
  {
    slug: "generics",
    title: "Generics",
    summary: "Write classes and methods that work for many types and still let the compiler catch a wrong one.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("A list of names should refuse a number. Generics let you say what a container holds, so mistakes appear while you compile and not while customers wait."),
      code("A generic class and a generic method", `
class Pair<A, B> {                      // A and B stand for types chosen later
    private final A first;
    private final B second;
    Pair(A first, B second) { this.first = first; this.second = second; }
    A first() { return first; }
    B second() { return second; }
}

static <T extends Comparable<? super T>> T largest(List<T> items) {
    T best = items.getFirst();
    for (T item : items) if (item.compareTo(best) > 0) best = item;
    return best;
}`),
      text("`T extends Comparable` is a bound. It promises that every `T` can be compared, so the method may call `compareTo`. With `new Pair<>(\"a\", 1)`, the compiler works out the types itself."),
      heading("A list of apples is not a list of fruit"),
      text("You might expect a `List<Apple>` to be usable as a `List<Fruit>`. Java forbids it, because someone could then add a pear. Wildcards give back the flexibility where it is safe."),
      list(
        "`List<? extends Fruit>`: some kind of fruit. You can read a `Fruit` from it, but not add one.",
        "`List<? super Apple>`: something that can hold apples. You can add an `Apple`, but reading gives only an `Object`.",
        "`List<?>`: a list of something unknown.",
      ),
      text("A way to remember it: a source of values takes `extends`, and a place for values takes `super`. Do not use wildcards as return types, because callers would have to deal with them."),
      code("Source and destination", `
static <T> void copy(List<? extends T> from, List<? super T> to) {
    for (T item : from) to.add(item);
}`),
      heading("The types disappear"),
      text("After compiling, Java removes the type arguments and adds casts where they are needed. This is called type erasure. It keeps old code working, and it explains several limits:"),
      list(
        "`List<int>` is not allowed. Use `List<Integer>`, and remember that boxing each number costs memory.",
        "`x instanceof List<String>` does not compile, because the running program cannot know that.",
        "You cannot write `new T()` or `new T[10]`. Pass in a `Supplier<T>` or use a list.",
        "Two methods that differ only in `List<String>` and `List<Integer>` clash.",
      ),
      heading("Arrays behave differently"),
      text("An `Apple[]` is allowed where a `Fruit[]` is expected, and storing a pear fails while the program runs. Generic lists catch the same mistake earlier, so prefer lists. Avoid raw types such as plain `List`, which switch the checks off."),
      note("An \"unchecked\" warning means that the compiler cannot prove your cast. Remove it if you can. If you are sure, put `@SuppressWarnings(\"unchecked\")` on the smallest possible piece and explain why."),
    ],
    check: {
      question: "You want to read fruit from a list that may be a `List<Apple>` or `List<Pear>`. Which parameter type fits?",
      options: ["`List<Fruit>`", "`List<? extends Fruit>`", "`List<? super Fruit>`", "`List`"],
      answer: 1,
      why: "The list is a source of fruit, so any list of a kind of fruit will do.",
    },
  },
  {
    slug: "choosing-a-collection",
    title: "Choosing a collection",
    summary: "Know what lists, sets, queues and maps are good at, copy and view them safely, and sort with comparators.",
    level: "beginner",
    minutes: 9,
    body: [
      text("Programs spend much of their time keeping groups of things. The right collection makes the code short and quick, and the wrong one can be a thousand times slower."),
      heading("Start with the question you ask"),
      list(
        "\"What is at position 5?\" An `ArrayList`. Reading is immediate, and adding at the end is quick. Inserting at the front moves everything.",
        "\"Have I seen this before?\" A `HashSet`. It keeps no order.",
        "\"What belongs to this key?\" A `HashMap`.",
        "\"What is the next key after this one?\" A `TreeMap` or `TreeSet`. They stay sorted, and each step takes a little longer.",
        "\"What came first, or last?\" An `ArrayDeque`, for both queues and stacks.",
        "\"What is most urgent?\" A `PriorityQueue`. Only its head is certain to be in order.",
      ),
      text("`LinkedHashMap` remembers the order in which keys were added. A `LinkedList` looks attractive for inserting in the middle, but finding the middle is slow, so `ArrayList` nearly always wins. Leave the old `Vector`, `Hashtable` and `Stack` alone."),
      heading("Walking and removing"),
      text("A for-each loop uses an iterator, which is a pointer that moves through the collection. If you change the collection in another way during the loop, you get a `ConcurrentModificationException`."),
      code("Remove safely", `
orders.removeIf(order -> order.isCancelled());

Map<String, Integer> count = new HashMap<>();
for (String word : words) count.merge(word, 1, Integer::sum);
List<String> list = groups.computeIfAbsent(key, k -> new ArrayList<>());`),
      heading("Copies and views"),
      list(
        "`List.of(1, 2)` creates a list that cannot change and allows no `null`.",
        "`List.copyOf(items)` makes an unchangeable copy.",
        "`Collections.unmodifiableList(items)` is a view. It refuses changes itself but still shows changes made to the original.",
        "`items.subList(0, 10)` is also a view. Clearing it removes those items from the original list.",
      ),
      heading("Sorting"),
      text("A class that implements `Comparable` has a natural order. A `Comparator` describes any other order from the outside."),
      code("Orders built from small parts", `
people.sort(Comparator.comparing(Person::city)
        .thenComparing(Person::age, Comparator.reverseOrder()));`),
      text("Java's sort is stable, which means that equal items keep their earlier order. `Collections.binarySearch` finds an item quickly, but only in a sorted list. Do not write a comparator as `a - b`, because large numbers overflow. Use `Integer.compare`."),
      note("Declare variables by their interface: `List<Order> orders = new ArrayList<>();`. Changing your mind later then affects one word."),
    ],
    check: {
      question: "You often need the smallest key that is larger than a given one. Which map fits?",
      options: ["`HashMap`", "`LinkedHashMap`", "`TreeMap`", "`Hashtable`"],
      answer: 2,
      why: "A `TreeMap` keeps its keys sorted, so `higherKey` finds the next one directly.",
    },
  },
];

/** Deeper lessons that build on the ones about the JVM. */
export const javaDeeper: Lesson[] = [
  {
    slug: "lambdas-and-optional",
    title: "Lambdas and Optional",
    summary: "Pass behaviour as a value, pick the right functional interface, and say honestly that a result may be missing.",
    level: "intermediate",
    minutes: 7,
    body: [
      text("Sometimes a method needs a piece of behaviour: how to compare, what to do on a click, which items to keep. A lambda is a small function that you can hand over like any other value."),
      code("Three ways to say the same", `
names.sort(new Comparator<String>() {
    @Override public int compare(String a, String b) { return a.length() - b.length(); }
});
names.sort((a, b) -> Integer.compare(a.length(), b.length()));
names.sort(Comparator.comparingInt(String::length));   // a method reference`),
      text("A lambda can stand in for any interface that leaves exactly one method open. Java calls it a functional interface. The most useful ones come with Java:"),
      list(
        "`Predicate<T>`: takes a value, answers yes or no.",
        "`Function<T, R>`: turns one value into another. `UnaryOperator<T>` keeps the type.",
        "`Consumer<T>`: does something with a value and returns nothing.",
        "`Supplier<T>`: takes nothing and produces a value, often later.",
        "`BinaryOperator<T>`: combines two values into one.",
      ),
      text("Variants such as `IntPredicate` avoid boxing numbers. Write your own interface only when a name such as `RetryRule` really helps, and mark it with `@FunctionalInterface`."),
      heading("What a lambda may use"),
      text("A lambda can read local variables around it, if they never change after being set. Java calls them effectively final. The value is captured, so the lambda can run much later. Inside a lambda, `this` means the surrounding object."),
      heading("Keep them short"),
      text("One line is ideal and three are plenty. Longer code deserves a named method, which also appears by name in a stack trace. A lambda cannot throw a checked exception unless its interface allows it."),
      heading("When there may be no answer"),
      text("Returning `null` leaves the caller to discover the problem. `Optional` puts it in the method's type."),
      code("Using an Optional", `
Optional<User> found = users.findByEmail(email);
String name = found.map(User::name).orElse("guest");
User user = found.orElseThrow(() -> new NotFoundException(email));`),
      list(
        "Use `Optional` for return values, not for fields or parameters.",
        "Never return `null` where an `Optional` is promised.",
        "For a list, return an empty list. An `Optional<List<T>>` says the same thing twice.",
        "`orElse(create())` always runs `create`. `orElseGet(() -> create())` runs it only if needed.",
      ),
    ],
    check: {
      question: "Which interface describes \"takes a value and answers true or false\"?",
      options: ["`Supplier`", "`Consumer`", "`Predicate`", "`Function`"],
      answer: 2,
      why: "A `Predicate<T>` has one method, `test`, which returns a boolean.",
    },
  },
  {
    slug: "creating-objects-well",
    title: "Creating objects well",
    summary: "Choose between constructors, factory methods and builders, prefer objects that never change, and avoid memory leaks.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("How an object comes to life decides how easily it can be misused later. A few habits prevent whole groups of bugs."),
      heading("Factory methods"),
      text("A static factory method returns an object and has a name. `Duration.ofMinutes(5)` is clearer than a constructor with a number. It may also return a stored object, or a hidden subclass. Common names are `of`, `from`, `valueOf` and `create`."),
      heading("Builders"),
      text("A constructor with seven parameters is easy to call wrongly, especially when four of them are numbers. A builder names each value and can check them all at the end."),
      code("Readable at the place of use", `
Search search = Search.builder()
        .from("Pune")
        .to("Delhi")
        .travellers(2)
        .directOnly(true)
        .build();          // checks the combination and creates the object`),
      heading("Hand in what a class needs"),
      text("A class that creates its own database connection can only ever use that one. Pass resources in through the constructor. This is dependency injection, and it makes testing simple. For a single shared object, an enum with one value is the safest hand-made singleton. In a Spring application, let the container do it."),
      heading("Prefer immutable objects"),
      text("An immutable object cannot change after it is built. It can be shared between threads, used as a map key and cached without fear."),
      steps(
        "Offer no methods that change the object.",
        "Make the class `final`, or a record.",
        "Make every field `private final`.",
        "Copy lists and arrays on the way in and on the way out.",
      ),
      code("A defensive copy", `
record Team(String name, List<String> members) {
    Team {
        members = List.copyOf(members);   // later changes outside cannot reach us
    }
}`),
      text("Copy first and validate the copy. Otherwise, another thread could change the original between the check and the copy."),
      heading("Do not create for nothing"),
      text("`Long sum = 0L` in a loop boxes a new object on every step, while `long sum` does not. Compile a regular expression once and keep the `Pattern`. On the other hand, small short-lived objects are cheap, so do not build your own object pool."),
      heading("Memory leaks in a language that cleans up"),
      text("The garbage collector frees only what nobody can reach. An entry in a static map that is never removed stays for ever. Usual suspects are caches without a limit, listeners that never unregister, and your own array-based structures that keep old references. Set a limit, or use a cache library that has one."),
      note("Do not use `finalize`. It ran at an unknown time or never, and it is deprecated for removal. Implement `AutoCloseable` and use try-with-resources."),
    ],
    check: {
      question: "Why should a record copy a list that it receives?",
      options: ["To save memory", "So that the caller cannot change it afterwards", "Because records allow only arrays", "To sort it"],
      answer: 1,
      why: "The field is final, but the list behind it is not. A copy cuts the link to the caller.",
    },
  },
  {
    slug: "locks-atomics-and-futures",
    title: "Locks, atomics and futures",
    summary: "Protect shared data, understand visibility between threads, use concurrent collections and combine background results.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Two threads that read, change and write the same number can lose one of the changes. This lesson covers the tools that prevent it."),
      heading("Locks"),
      text("`synchronized` lets one thread at a time through a block that is guarded by the same object. Every access must use the same lock, including reads."),
      code("Guard the data with a private lock", `
private final Object lock = new Object();
private long total;

void add(long amount) { synchronized (lock) { total += amount; } }
long total()          { synchronized (lock) { return total; } }`),
      text("`ReentrantLock` does the same with extra abilities, such as giving up after a waiting time. Always unlock in a `finally` block. A `ReadWriteLock` lets many readers in together."),
      list(
        "Hold a lock briefly, and never call unknown code or a slow network while holding it.",
        "If you need two locks, take them in the same order everywhere. This prevents a deadlock.",
        "Say in the documentation whether a class is safe to share between threads.",
      ),
      heading("Seeing each other's changes"),
      text("Without a rule, a thread may never notice a change made by another, because values are kept in processor caches and code is reordered. A `volatile` field makes a write visible to every later read. It does not make `count++` safe, because that is three steps."),
      code("One flag, one writer", `
private volatile boolean running = true;
void stop() { running = false; }
void run()  { while (running) work(); }`),
      heading("Ready-made tools"),
      list(
        "`AtomicLong` and `LongAdder` count without a lock. The second is quicker when many threads count at once.",
        "`ConcurrentHashMap` is safe to share. Use `merge` and `computeIfAbsent` for steps that belong together.",
        "`CopyOnWriteArrayList` suits lists that are read often and rarely changed.",
        "`BlockingQueue` connects threads that produce with threads that consume. A full queue makes producers wait.",
        "`CountDownLatch` waits for several events, and `Semaphore` limits how many may enter.",
      ),
      text("Prefer these to `wait` and `notify`. If you meet the old pair, `wait` must always stand in a loop that checks its condition again."),
      heading("States and interrupts"),
      text("A thread is new, runnable, blocked on a lock, waiting, waiting with a time limit, or terminated. You cannot kill a thread from outside. `interrupt()` is a polite request: a sleeping thread wakes with an `InterruptedException`. Stop your work, or restore the mark with `Thread.currentThread().interrupt()`."),
      heading("Results that arrive later"),
      text("Submitting a `Callable` to an executor returns a `Future`, and its `get` waits for the result. A `CompletableFuture` lets you describe the next step instead of waiting."),
      code("Two calls at the same time", `
var price = CompletableFuture.supplyAsync(() -> prices.find(id), pool);
var stock = CompletableFuture.supplyAsync(() -> stocks.find(id), pool);
Offer offer = price.thenCombine(stock, Offer::new)
        .orTimeout(2, TimeUnit.SECONDS)
        .join();`),
      text("Pass your own pool. Without one, the work lands on a pool shared by the whole program. The fork-join pool splits a large calculation into halves until the pieces are small, and idle threads take pieces from busy ones. Parallel streams use it."),
      note("The safest shared data is data that nobody changes. Before adding a lock, ask whether the object could be immutable."),
    ],
    check: {
      question: "Does `volatile int count` make `count++` safe for many threads?",
      options: ["Yes", "No, because it reads, adds and writes in separate steps", "Only on one processor", "Only with virtual threads"],
      answer: 1,
      why: "Two threads can read the same old value. Use an `AtomicInteger` or a lock.",
    },
  },
  {
    slug: "methods-others-can-trust",
    title: "Methods others can trust",
    summary: "Design clear method signatures, avoid overloading traps, and handle reflection, modules and serialization with care.",
    level: "advanced",
    minutes: 9,
    body: [
      text("A method is a small contract. The easier it is to use correctly, the fewer questions and bugs come back to you."),
      heading("Check and explain"),
      text("Check arguments on the first lines and fail with a clear message. `Objects.requireNonNull(user, \"user\")` does it in one step. In the documentation comment, say what must be true before the call, what the method promises, and which exceptions it throws."),
      heading("Signatures"),
      list(
        "Use at most four parameters. Several in a row of the same type are easy to swap.",
        "Prefer an enum with two values to a `boolean`. `print(Page.LANDSCAPE)` explains itself, and `print(true)` does not.",
        "Accept interfaces: `Collection<Order>`, not `ArrayList<Order>`.",
        "Return an empty collection, never `null`.",
        "Refer to numbers of things through types such as `Money` or `OrderId`, not plain text and numbers.",
      ),
      heading("The overloading trap"),
      text("Overloaded methods share a name but differ in parameters. The compiler chooses by the declared type, before the program runs. Overridden methods are chosen by the real object. Mixing up the two is a common source of surprises."),
      code("Which one runs?", `
static String show(Object value) { return "something"; }
static String show(String value) { return "text"; }

Object value = "hello";
show(value);                 // "something", decided from the declared type

List<Integer> numbers = new ArrayList<>(List.of(5, 6, 7));
numbers.remove(1);                     // removes the item at position 1
numbers.remove(Integer.valueOf(5));    // removes the value 5`),
      text("Variable numbers of arguments, written `int... values`, arrive as an array. If at least one is required, ask for it separately: `min(int first, int... rest)`."),
      heading("Reflection and proxies"),
      text("Reflection lets code inspect classes while it runs: list the methods, read annotations, create objects by name. Frameworks depend on it. In your own code it costs you compiler checks, speed and readability, so create objects reflectively and then use them through an interface."),
      text("A dynamic proxy is an object made at run time that stands in front of another one and handles each call. Spring uses this idea for transactions. An annotation is a label on code. It does nothing itself until a tool reads it."),
      heading("Modules and services"),
      text("A `module-info.java` file states which packages a JAR offers and which modules it needs. Everything else stays hidden, even if it is `public`. A `ServiceLoader` finds implementations of an interface on the path, so that a plug-in can be added without changing the main program."),
      heading("Avoid Java serialization"),
      text("Java can turn an object into bytes with `Serializable`. Reading such bytes can run code that an attacker chose, so never do it with data from outside. Use JSON or Protocol Buffers for new work. If old code must read serialized objects, set an `ObjectInputFilter` that names the allowed classes."),
      heading("Measure before you tune"),
      text("Write clear code first. Then measure with a profiler, because guesses about slow code are often wrong. For small comparisons use JMH, a tool that lets the JVM warm up first."),
      note("Desktop windows in Java are built with Swing or JavaFX. A frame holds panels, layout managers place the parts, and listeners react to clicks. All changes to the screen must happen on one special thread, the event dispatch thread. Backend work rarely needs this."),
    ],
    check: {
      question: "How does Java choose between overloaded methods?",
      options: ["By the real type of the object while running", "By the declared types while compiling", "By their order in the file", "At random"],
      answer: 1,
      why: "Overloading is settled by the compiler. Only overriding looks at the real object.",
    },
  },
];
