import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const javaGoodHabitsLessons: Lesson[] = [
  {
    slug: "names-scope-and-loops",
    title: "Names, small scopes and safe loops",
    summary: "Give names that tell the truth, keep every variable short-lived, and write loops that cannot go wrong.",
    level: "beginner",
    minutes: 10,
    body: [
      text("This course assumes that you can write a small class. It does not teach the language again. It teaches choices: two ways both compile, and one of them causes trouble later."),
      text("Three ideas return in every lesson. Code is read far more often than it is written. A mistake is cheapest when the compiler finds it. A part that others use should never surprise them."),
      heading("Names follow a pattern"),
      text("Readers learn a pattern once and then see at a glance what a name stands for. If you break the pattern, they guess wrong."),
      list(
        "Package: short words in small letters, beginning with your reversed internet address, such as `com.example.tours.billing`. Abbreviations like `util` are normal here. Names that begin with `java` or `javax` belong to Java itself.",
        "Class, interface, enum: nouns with capitals, `TourPlan`. An interface may be an adjective, `Printable`. A class that only holds static helpers often has a plural name, `Collections`.",
        "Method and variable: small first letter, `bookSeat`. A constant is `MAX_GUESTS`. Short names such as `i` are fine for a variable that lives for three lines. A parameter deserves a full word, because it appears in the documentation.",
        "Type parameter: one letter. `T` is any type, `E` an element, `K` and `V` a key and a value, `R` a result, `X` an exception.",
      ),
      text("Write a short form as a word: `HttpUrl`, not `HTTPURL`. In the second form nobody sees where one word ends and the next one begins."),
      text("Only a value that can never change deserves capital letters. A `static final` list that others can still fill is not a constant."),
      heading("Method names that promise something"),
      list(
        "An action is a verb: `cancel`, `printTicket`.",
        "A question that is answered with yes or no begins with `is` or sometimes `has`: `isEmpty`, `hasSeats`.",
        "A value is a noun or begins with `get`: `size()`, `getOwner()`. Some tools need the `get` form. Records use the plain noun.",
        "`toList` makes a new, independent object of another type. `asList` gives a view, which is another way to look at the same data. `intValue` gives the plain number behind an object.",
        "Methods that create objects are often called `of`, `from`, `valueOf` or `create`.",
      ),
      heading("Let variables live briefly"),
      text("The scope of a variable is the part of the code where its name is known. A small scope means less to remember and fewer wrong uses."),
      text("Declare a variable where you first need it, not at the top of the method. Give it its value in the same line. If you do not know the value yet, it is too early to declare it."),
      text("One exception: when the first value comes from a call that may throw, and you need the variable after the `try` block, you must declare it before the block."),
      text("Keep methods small, too. If a method does two jobs, the variables of the first job are still in the way during the second. Two methods solve that."),
      heading("The loop that never ran"),
      text("Here somebody copied a loop and forgot to change one name."),
      code("A copied loop with a silent mistake", `
Iterator<String> it = morning.iterator();
while (it.hasNext()) print(it.next());

Iterator<String> it2 = evening.iterator();
while (it.hasNext()) print(it2.next());   // wrong name, compiles, prints nothing`),
      text("The first iterator is empty by then, so the second loop ends at once. No error appears. With `for`, the variable dies with the loop, and the same slip does not compile."),
      code("The compiler finds it now", `
for (Iterator<String> it = morning.iterator(); it.hasNext(); ) print(it.next());
for (Iterator<String> it = evening.iterator(); it.hasNext(); ) print(it.next());`),
      text("If the limit of a loop is costly to calculate and stays the same, calculate it once in the head: `for (int i = 0, n = countRows(); i < n; i++)`."),
      heading("The for-each loop is the default"),
      text("`for (String name : names)` needs no index and no iterator, so neither can be wrong. It works for arrays and for everything that implements `Iterable`. It costs no speed."),
      text("The gain is largest when loops are nested. This code should pair every table with every evening:"),
      code("next() is called too often", `
for (Iterator<String> t = tables.iterator(); t.hasNext(); )
    for (Iterator<Evening> e = evenings.iterator(); e.hasNext(); )
        slots.add(t.next() + " " + e.next());`),
      text("With three tables and two evenings, it threw a `NoSuchElementException` in my test. With two tables and two evenings, it was worse: it ended normally with only `[T1 FRI, T2 SAT]`. The inner loop takes a new table each time."),
      code("Every pair, and nothing to get wrong", `
for (String table : tables)
    for (Evening evening : evenings)
        slots.add(table + " " + evening);`),
      text("Three jobs do not fit into a for-each loop:"),
      list(
        "Removing while you walk. Use `removeIf`, or an iterator with `remove`.",
        "Replacing elements in a list or an array. You need the position, or `replaceAll`.",
        "Walking through two collections side by side. You need two iterators or an index.",
      ),
      text("If you write a type that is a group of things, let it implement `Iterable`, even if it is not a full collection. Then your users can write for-each loops over it."),
      note("If a rule of style makes a piece of code harder to read, drop the rule there. But know the rule first, and have a reason."),
    ],
    check: {
      question: "Why is a `for` loop often safer than a `while` loop with an iterator?",
      options: ["It runs faster", "It works without an iterator", "The loop variable is unknown after the loop, so a copied name does not compile", "It cannot throw exceptions"],
      answer: 2,
      why: "A mistake that the compiler reports costs seconds. The same mistake in a `while` loop just skips the work silently.",
    },
  },
  {
    slug: "values-in-the-right-type",
    title: "Money, boxes and text",
    summary: "Choose the right type for amounts, plain numbers and words, and see what the wrong one costs.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Most wrong totals and many slow loops come from one small decision: the type of a variable. This lesson shows four traps with their real output."),
      heading("Money is not a double"),
      text("A `double` stores numbers in twos, like the rest of the computer. One tenth has no exact form there, just as one third has none in our decimal system. So `3 * 1.10` prints `3.3000000000000003`."),
      text("The errors look harmless until you count with them. Stamps cost 0.20, then 0.40, then 0.60 and so on. How many can you buy for 2.00?"),
      code("Counting with double", `
double cash = 2.00;
int bought = 0;
for (double price = 0.20; cash >= price; price += 0.20) {
    cash -= price;
    bought++;
}
// bought is 3, and 0.7999999999999998 is left. Correct: 4 stamps, nothing left.`),
      text("You have two good choices."),
      list(
        "`BigDecimal`, made from text: `new BigDecimal(\"0.20\")`. It is exact, and you choose how to round, from eight ways. It is slower and longer to write. Always use the constructor with text, because `new BigDecimal(0.2)` copies the error of the `double`.",
        "Whole cents in an `int` or a `long`. This is quick and simple, but you must place the decimal point yourself. An `int` holds up to nine digits safely, a `long` up to eighteen. Beyond that, take `BigDecimal`.",
      ),
      text("`double` stays right for measurements such as distances and temperatures, where a tiny error does not matter."),
      heading("Plain numbers and boxed numbers"),
      text("`int` is a primitive type: just a number. `Integer` is an object with a number inside, a so-called boxed number. Java converts between them silently. That hides three differences."),
      text("First, a boxed number has an identity, so `==` asks \"is it the same object?\" and not \"is it the same number?\"."),
      code("A comparator that finds 5000 unequal to 5000", `
Comparator<Integer> byNumber = (a, b) -> a < b ? -1 : (a == b ? 0 : 1);
byNumber.compare(50, 50);        // 0
byNumber.compare(5000, 5000);    // 1, wrong`),
      text("The `<` opens the boxes and compares numbers. The `==` compares two objects. Small numbers from -128 to 127 are shared, so a quick test with 50 looks fine. Use `Comparator.naturalOrder()` or `Integer.compare(a, b)`."),
      text("Second, a box can be `null`. When a primitive and a box meet in one expression, Java opens the box, and an empty variable ends in a `NullPointerException`. So `Integer limit = null; if (limit == 10)` fails in the `if`, although nobody calls a method."),
      text("Third, boxes cost time. One capital letter is enough:"),
      code("One letter makes the loop slower", `
Long sum = 0L;                               // should be: long sum = 0L;
for (long i = 0; i <= 536_870_911; i++) sum += i;`),
      text("On my test machine, this took 0.9 to 1.7 seconds with `Long` and about 0.2 seconds with `long`. Every round builds a new object."),
      text("Use primitives wherever you can choose. You need boxes in three places: as elements and keys of collections, as type arguments such as `List<Integer>`, and when you call methods through reflection."),
      note("Never write `new Integer(5)`. Such constructors are deprecated, which means that Java advises against them. Use plain values or `Integer.valueOf(5)`. For the same reason, do not lock on a boxed number with `synchronized`."),
      heading("Text is for text"),
      text("A `String` can hold anything, so people use it for everything. It is a poor stand-in for other types."),
      list(
        "Data that arrives as text but is a number, a date or a yes: convert it at the border of your program, and work with `int`, `LocalDate` or `boolean` inside.",
        "A fixed set of choices: use an enum. The compiler then refuses `\"Gren\"`.",
        "Several parts in one string, such as `row + \"#\" + seat`: use a small record. With text, you must cut it apart again, a `#` inside a part breaks it, and `equals` or sorting works on the glued text and not on the parts.",
        "A key that gives access to something: use an object that nobody else can create. Two teams that both choose the text `\"user\"` as the key for a shared store overwrite each other's data by accident, or on purpose.",
      ),
      code("A key that nobody can guess or repeat", `
final class Shelf {
    static final class Key<T> {}                 // equals means: the same object
    private final Map<Key<?>, Object> content = new HashMap<>();
    <T> void put(Key<T> key, T value) { content.put(key, value); }
    @SuppressWarnings("unchecked")               // put allows only a T for a Key<T>
    <T> T get(Key<T> key) { return (T) content.get(key); }
}`),
      text("Whoever has the `Key` object can reach the value. Everybody else cannot, even if they know its name. The letter `T` ties the type of the value to its key. The lessons on generics explain it."),
      heading("Joining text in a loop"),
      text("A `String` never changes. So `s += next` copies all the old text into a new string each time. With twice as many pieces, the work becomes four times as much."),
      code("Builder for loops", `
StringBuilder out = new StringBuilder();
for (int i = 0; i < lines; i++) out.append("line ").append(i);
String text = out.toString();`),
      text("For 100,000 lines, the version with `+=` needed about 9 seconds on my machine. The builder needed less than 10 milliseconds. If you know the final length roughly, `new StringBuilder(size)` saves some copying, but that is a small gain."),
      text("For a single line such as `name + \": \" + count`, the plus sign is perfect. The compiler builds the text in one go. The rule is about loops. For a list of texts, `String.join(\", \", names)` is shorter still."),
    ],
    check: {
      question: "`a` and `b` are both `Integer` variables with the value 1000. What is true about `a == b`?",
      options: ["It is always true, because the numbers are equal", "It asks whether both refer to one object, so it is usually false", "It does not compile", "It compares the text of both numbers"],
      answer: 1,
      why: "Use `a.equals(b)` or unbox one side. That `==` works for small numbers is only because Java shares those boxes.",
    },
  },
  {
    slug: "hide-what-you-can",
    title: "Hide what you can",
    summary: "Give every class and field the smallest visibility, use methods instead of open fields, and place constants and helpers well.",
    level: "beginner",
    minutes: 12,
    body: [
      text("What nobody can see, nobody can depend on. You may change, replace or delete it tomorrow without asking. That is the reason for hiding, and it lets several people work on different parts at once."),
      heading("As closed as possible"),
      text("For a class at the top of a file, there are two levels: `public`, or no word at all. Without a word, only its own package can use it. If you make it public, you support it for as long as others use it."),
      text("For members, which are fields, methods and nested classes, begin with `private`. If another class of the same package really needs one, remove the word `private`. If this happens often, ask whether the package is cut badly."),
      text("The large step is from the package to `protected` or `public`. A `protected` member can be used by every subclass anywhere. It is therefore part of your promise to the world, and it should be rare."),
      list(
        "If only one class uses a small helper class, put the helper inside that class as a `private static` class.",
        "A method that overrides another one may not be less visible than the original. Otherwise a subclass could not stand in for its parent. For the same reason, a method that comes from an interface is always `public` in your class.",
        "For tests, you may open a private member to the package, because tests can live in the same package. Do not make anything public only for a test.",
        "If a class can be saved with Java serialization, even private fields can become a public promise. The last lesson shows this.",
      ),
      heading("Fields"),
      text("Fields of a public class should be private. With an open field, you give up three things: you can never store the value in another way, you cannot check new values, and no lock protects it. Classes with open fields that change are not safe for several threads."),
      code("An open field and a closed one", `
public class OpenLamp { public int level; }        // anyone may write -5

public class Lamp {
    private int level;
    public int level() { return level; }
    public void dim(int newLevel) {
        if (newLevel < 0 || newLevel > 100)
            throw new IllegalArgumentException("level must be 0 to 100: " + newLevel);
        level = newLevel;
    }
}`),
      text("Fixed fields, marked `final`, are less harmful, because they can be checked in the constructor. You still cannot change how the value is stored. If the class is private or used only in its package, open fields are fine. Then all users sit next to it, and you can change them together. For data without secrets, a record is shorter anyway."),
      text("A public constant is allowed: `public static final`, with a primitive value or an object that cannot change. Take care with arrays:"),
      code("A constant that is not constant", `
public static final String[] SIZES = {"S", "M", "L"};     // anyone can write SIZES[0] = "XXL"
public static final List<String> GOOD_SIZES = List.of("S", "M", "L");`),
      text("An array with at least one place can always be changed. The same hole opens if a method returns the inner array itself. Return an unchangeable list, or a copy: `return sizes.clone();`."),
      heading("Where constants belong"),
      text("Some people write an interface with nothing but constants and let their classes implement it, so that they can use the short names. This is a misuse. Which constants a class uses is its private matter, but `implements` tells it to the whole world. The names also flow into all subclasses, and you can never remove them."),
      list(
        "Constants of one class belong into that class, as `Integer.MAX_VALUE` does.",
        "Values of one kind belong into an enum.",
        "Others go into a class that cannot be created. Users can write `import static` for the short names.",
      ),
      text("Long numbers are easier to read with lines between the digits: `150_000_000`."),
      heading("Classes with helpers only"),
      text("A class such as `Collections` has only static methods. An object of it makes no sense. But if you write no constructor, Java adds a public one without telling you."),
      code("A class for helpers", `
public final class Distances {
    private Distances() { throw new AssertionError("no objects"); }   // not even from inside
    public static double kmToMiles(double km) { return km / 1.609344; }
}`),
      text("Making the class abstract would not help: people could write a subclass, and it even invites them to. The private constructor also prevents subclasses, because each of them would have to call it. Do not use such classes where an object would be better. Ten static methods with the same first parameter are often a class that nobody has written yet."),
      heading("One class per file"),
      text("Java allows several top-level classes in one file, if only one is public. Do not do this. If two files contain a class with the same name, the result depends on the order in which the files are given to the compiler. The program can print one thing today and another tomorrow. If small classes belong together, nest them as `private static` classes, or use separate files."),
      heading("Modules add a wall"),
      text("Since Java 9, packages can be grouped into modules. A file named `module-info.java` lists the packages that others may use. A public class in any other package is then public only inside the module. Two limits are important: the wall stands only if your JAR, the archive with your compiled classes, is on the module path. On the older class path, everything public is open again. Inside the JDK itself, the wall is real, and code that reaches for the inner classes of Java fails."),
      note("A public, protected or exported name is easy to add and nearly impossible to remove. When in doubt, leave it out."),
    ],
    check: {
      question: "You need to call a private method from a test. What is acceptable?",
      options: ["Make it public", "Make it protected", "Remove `private`, so that the package can see it", "Copy the method into the test"],
      answer: 2,
      why: "Tests can sit in the same package. Everything more open than that becomes a promise to strangers.",
    },
  },
  {
    slug: "four-ways-to-get-an-object",
    title: "Four ways to get an object",
    summary: "Use named factory methods, hand in what a class needs, load parts by service, and create a single object safely.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("`new` looks like the only way to create an object. Often it is not the best one. This lesson compares four ways and says when each is right."),
      heading("A method with a name"),
      text("A static factory method is a static method that returns an object of a type. It has five advantages over a constructor."),
      code("Two creators that a constructor could not offer", `
public final class Temperature {
    private static final Temperature FREEZING = new Temperature(0);
    private final double celsius;
    private Temperature(double celsius) { this.celsius = celsius; }

    public static Temperature ofCelsius(double c) { return c == 0 ? FREEZING : new Temperature(c); }
    public static Temperature ofFahrenheit(double f) { return ofCelsius((f - 32) * 5 / 9); }
    public double celsius() { return celsius; }
}`),
      list(
        "It has a name. A class cannot have two constructors that both take one `double`. Swapping the order of parameters to get a second one is a trap for every caller.",
        "It need not create anything. `ofCelsius(0)` always gives the same object. `Boolean.valueOf` works like this. A class that controls which objects exist can even promise that equal values are the same object.",
        "It may return a subtype. The caller sees an interface, and the real class stays hidden. That keeps the visible part of a library small. `List.of` does this.",
        "The class of the result may depend on the arguments, and may change with a new version. `EnumSet` returns one class for up to 64 constants and another for more. No user notices.",
        "The real class need not exist when you write the method. This leads to services, further below.",
      ),
      text("It has two drawbacks. If a class has only private constructors, nobody can extend it, which is often an advantage. And factory methods do not stand out in the documentation, so follow the usual names:"),
      list(
        "`from` converts one thing: `Date.from(instant)`. `of` joins several: `Set.of(a, b)`. `valueOf` is a longer word for both.",
        "`getInstance` may return a shared object. `newInstance` or `create` promises a new one.",
        "`getFileStore`, `newBufferedReader` and the short form `list` are used when the method sits in another class.",
      ),
      text("An interface can hold such static methods itself, so you no longer need a second class with an `s` at the end just for them."),
      heading("Hand in what a class needs"),
      text("A class often depends on something else: a list of holidays, a price table, a clock. Do not build it in."),
      code("The holidays come from outside", `
public final class DeliveryPlanner {
    private final Set<LocalDate> holidays;
    public DeliveryPlanner(Set<LocalDate> holidays) { this.holidays = Set.copyOf(holidays); }
    public LocalDate firstDayFrom(LocalDate day) {
        while (day.getDayOfWeek() == DayOfWeek.SUNDAY || holidays.contains(day))
            day = day.plusDays(1);
        return day;
    }
}`),
      text("If the class held the holidays of one country in a static field, it would serve that country only, and tests could not use a short list. A method `setHolidays` for a shared object is no solution either. It is easily forgotten and unsafe with several threads."),
      text("The idea is called dependency injection. It works with constructors, factory methods and builders. If the class needs many objects over time, hand in a `Supplier`, which is a small factory: `Supplier<? extends Tile>`. In large programs, a framework such as Spring does the passing, but your classes stay the same."),
      heading("Parts that arrive later"),
      text("A service has three pieces: an interface, somebody who offers an implementation, and a method that gives it to users. `ServiceLoader` in Java does the search. A program asks for all implementations of `Exporter`, and each JAR on the path may bring some. JDBC works in this style: your code asks for a `Connection`, and the driver of the database supplies its own class."),
      code("Ask for whatever is there", `
interface Exporter { String name(); byte[] export(String text); }

static Exporter find(String name) {
    for (Exporter e : ServiceLoader.load(Exporter.class))
        if (e.name().equals(name)) return e;
    throw new IllegalArgumentException("no exporter called " + name);
}`),
      heading("Exactly one object"),
      text("A singleton is a class with a single object. Use it rarely. Code that uses it is hard to test, because you cannot put a stand-in there, unless the class implements an interface."),
      code("Three forms", `
public class PlainCounter {                       // form 1: a public field
    public static final PlainCounter ONLY = new PlainCounter();
    private PlainCounter() {}
}
public class HiddenCounter {                      // form 2: a method
    private static final HiddenCounter ONLY = new HiddenCounter();
    private HiddenCounter() {}
    public static HiddenCounter get() { return ONLY; }
}
public enum Counter {                             // form 3: an enum with one constant
    ONLY;
    private int last;
    public synchronized int next() { return ++last; }
}`),
      text("The field in form 1 shows clearly what is meant. The method in form 2 leaves a door open: you can later return one object per thread, and you can pass `HiddenCounter::get` as a `Supplier`."),
      text("Both have two holes. Reflection is the part of Java that can look into classes at run time, and it can call the private constructor. In my test, it made a second `PlainCounter` without any complaint. And Java serialization creates a second object when it reads the first one back."),
      text("The enum has neither hole. Java itself refuses with \"Cannot reflectively create enum objects\". It is the best choice, except when your class must extend another class, because enums cannot."),
      note("Do not hide a shared, changing object behind a singleton just because passing it on is tedious. That is a global variable with better clothes."),
    ],
    check: {
      question: "Which statement about static factory methods is true?",
      options: ["They always create a new object", "They can be inherited like constructors", "They can return an object of a hidden subclass", "They make it easier to extend the class"],
      answer: 2,
      why: "The caller only sees the declared type. That is why libraries can replace the class behind such a method in a new version.",
    },
  },
  {
    slug: "builders-and-reuse",
    title: "Builders, and objects you need not create",
    summary: "Replace long parameter lists with a builder, extend a builder safely, and stop creating the same object again and again.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Two questions belong together here. How do you create an object with many optional parts? And when should you not create one at all?"),
      heading("The problem with many parameters"),
      text("Suppose a campsite booking needs a name and a number of nights. Optional are power, a dog, an extra tent, late arrival and more."),
      list(
        "A row of constructors, each with one parameter more, works but is hard to read. In `new Booking(\"Ana\", 3, 0, 1, true, false)`, nobody knows what 0 and 1 mean. If you swap two numbers, the compiler says nothing.",
        "An empty constructor and a setter for each value is readable. But the object is half finished between the calls, and it can never be unchangeable. If other threads can see it, you must also protect this half-finished state yourself.",
      ),
      text("A builder keeps the good side of both."),
      code("A builder with checks", `
public final class Booking {
    private final String name;
    private final int nights;
    private final int tents;
    private final boolean dog;

    public static class Builder {
        private final String name;               // required, so they are in the constructor
        private final int nights;
        private int tents = 1;                   // optional, with a default
        private boolean dog = false;

        public Builder(String name, int nights) {
            this.name = Objects.requireNonNull(name);
            this.nights = nights;
        }
        public Builder tents(int n) { tents = n; return this; }
        public Builder dog() { dog = true; return this; }
        public Booking build() { return new Booking(this); }
    }

    private Booking(Builder b) {
        name = b.name; nights = b.nights; tents = b.tents; dog = b.dog;
        if (nights < 1) throw new IllegalArgumentException("nights must be at least 1: " + nights);
        if (dog && tents > 3) throw new IllegalArgumentException("no dogs in group bookings");
    }
}`),
      code("How it reads", `
Booking b = new Booking.Builder("Ana", 3).tents(2).dog().build();`),
      text("Check a single value as early as possible, in the constructor or method of the builder. Check rules between several values in the constructor of the finished object, after the values have been copied out of the builder. In the message, name the wrong value."),
      text("Further strengths: one builder can make several objects with small changes in between, it can fill in a serial number, and it can take several lists with any number of values, one per method."),
      text("The price is a second object and more code. A builder pays from about four parameters, or when you expect more to come. It is easier to begin with one than to change later. For three fixed values, a record is enough."),
      heading("Builders in a family of classes"),
      text("If an abstract class has a builder, each subclass needs one too, and each step must return the builder of the subclass. This pattern does it:"),
      code("A builder that can be extended", `
abstract class Report {
    final Set<String> sections;
    abstract static class Builder<T extends Builder<T>> {
        private final Set<String> sections = new TreeSet<>();
        T section(String s) { sections.add(s); return self(); }
        protected abstract T self();             // each subclass returns itself
        abstract Report build();
    }
    Report(Builder<?> b) { sections = Set.copyOf(b.sections); }
}

final class YearReport extends Report {
    private final int year;
    static class Builder extends Report.Builder<Builder> {
        private final int year;
        Builder(int year) { this.year = year; }
        @Override protected Builder self() { return this; }
        @Override YearReport build() { return new YearReport(this); }
    }
    private YearReport(Builder b) { super(b); year = b.year; }
}`),
      text("`Builder<T extends Builder<T>>` says: T is the type of the builder itself. So `new YearReport.Builder(2026).section(\"costs\").build()` returns a `YearReport` without a cast. An overriding method may return a more exact type than its parent, and `build` makes use of that."),
      heading("Do not create the same thing twice"),
      text("An object that cannot change can be used again as often as you like."),
      list(
        "`new String(\"tea\")` makes a second object for nothing. Write `\"tea\"`.",
        "`Boolean.valueOf(text)` returns one of two existing objects. The constructor is deprecated.",
        "A regular expression is costly to prepare. `text.matches(regex)` prepares it at each call and throws it away.",
      ),
      code("Prepare the pattern once", `
class OrderNumbers {
    private static final Pattern FORM = Pattern.compile("[A-Z]{2}-\\\\d{4,6}(-[a-z]+)?");
    static boolean isValid(String text) { return FORM.matcher(text).matches(); }
}`),
      text("One million checks took 0.4 to 0.6 seconds with `text.matches` on my machine, and 0.1 to 0.17 seconds with the kept pattern. The name also explains the pattern. If `isValid` is never called, the pattern was prepared for nothing. Creating it late would avoid that, but the extra code is hardly ever worth it."),
      text("Some objects look new and are not. `map.keySet()` is a view. Each call may return the same view, and that is fine, because it holds no data of its own. The most hidden waste is automatic boxing, which the lesson about values has shown."),
      heading("The opposite mistake"),
      text("Do not conclude that objects are expensive. Small, short-lived ones cost almost nothing in a modern Java. Create one more if it makes the code clearer. Do not keep your own pool of light objects: it makes the code harder and is usually slower than the garbage collector. A pool is right only for really heavy things, such as database connections."),
      text("And sometimes you must create a copy to protect your object. The next lesson shows when. If you leave out a needed copy, you get bugs and security holes. If you make a needless one, you lose a little time. The first is much worse."),
      heading("Which way fits?"),
      text("The last two lessons in one picture. A constructor is the plain beginning. Move on only if you have the need that the picture names."),
    ],
    check: {
      question: "Where should a builder check a rule that involves two of its values?",
      options: ["In each setter method", "In the constructor of the finished object, on the copied values", "In the code that calls the builder", "Nowhere, because the builder is safe"],
      answer: 1,
      why: "Only at the end are all values known. After copying, nobody can change them between the check and the use.",
    },
  },
  {
    slug: "objects-that-cannot-change",
    title: "Objects that cannot change",
    summary: "Build unchangeable classes, copy what comes in and goes out, and check parameters before anything else happens.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("An unchangeable object, also called immutable, keeps the state of its first moment for ever. You never have to ask who changed it. This lesson shows how to build one that really holds."),
      heading("Five rules"),
      steps(
        "Offer no method that changes the state.",
        "Prevent subclasses that could pretend to be unchangeable: make the class `final`, or make all constructors private and offer factory methods.",
        "Make all fields `final`.",
        "Make all fields `private`.",
        "Never share an inner part that can change. Copy it when it comes in and when it goes out.",
      ),
      text("A record gives you rules 1 to 4 for its fields. Rule 5 stays your job."),
      text("Instead of changing, methods return a new object. A good name shows this. `BigInteger` uses `add`, and people keep believing that it changes the number. A small word such as `plus` or `with` is clearer."),
      code("A length that answers with new objects", `
record Length(long millimetres) {
    static final Length ZERO = new Length(0);
    Length {
        if (millimetres < 0) throw new IllegalArgumentException("negative length: " + millimetres);
    }
    Length plus(Length other) { return new Length(Math.addExact(millimetres, other.millimetres)); }
}`),
      heading("What you gain, and what it costs"),
      list(
        "It is simple. If the constructor checks the rules, they hold for ever.",
        "Threads may share it without any lock. The `final` fields matter here: Java promises that another thread that gets the object sees them completely filled. You never need to copy it, so it needs no `clone` method and no copy constructor.",
        "You can offer common values as constants, and two objects may share their inner data.",
        "It is a perfect key for a map and element of a set.",
        "A failed method leaves nothing half done, because nothing was changed.",
      ),
      text("The one cost is a new object for each new value. For large values and many steps, this hurts. The answer is a changeable partner, as `StringBuilder` is for `String`: do the steps there, and make the final object at the end. Or offer the usual series of steps as one method, so that the objects in between never leave your class."),
      text("If a class cannot be unchangeable, limit the change. Make each field `private final` unless you have a reason against it. Let the constructor finish the object completely, and offer no public `init` or `reset` method."),
      text("A hidden field that only stores a calculated result, such as a hash code, need not be `final`. From outside, nothing changes."),
      text("Old classes have a gap here: `BigInteger` and `BigDecimal` are not final. If security depends on such a value from a stranger, check that its class is exactly `BigDecimal.class`, and otherwise make a real one from it."),
      heading("Copy at both doors"),
      text("Look at this class. It seems to protect its rule, \"every route has at least two stops\"."),
      code("Two open doors", `
final class LooseRoute {
    private final List<String> stops;
    LooseRoute(List<String> stops) {
        if (stops.size() < 2) throw new IllegalArgumentException("need two stops");
        this.stops = stops;                     // door 1: the caller still holds this list
    }
    List<String> stops() { return stops; }      // door 2: every caller gets it
}`),
      text("A caller can write `list.clear()` later, or `route.stops().clear()`. The field is `final`, but that protects only the arrow to the list and not the list."),
      code("Both doors closed", `
record Route(List<String> stops) {
    Route {
        stops = List.copyOf(stops);             // copy first
        if (stops.size() < 2) throw new IllegalArgumentException("need two stops");   // then check
    }
}`),
      text("The order is important. If you check first and copy then, another thread can change the list in between. A list written by an attacker can even give a good answer to the check and a bad one to the copy. So test the copy, which nobody else knows."),
      text("Do not copy with `clone()` if the class of the parameter can be extended by others. A stranger's subclass decides what its `clone` returns. Use a constructor or a method such as `List.copyOf`. On the way out, `List.copyOf` already gives an unchangeable list, so the record above may return it as it is. For arrays, return `array.clone()`, or a list."),
      text("The best cure is to use unchangeable parts from the start: `Instant` or `LocalDate` and not the old `Date`. Then you need no copies at all."),
      text("Also think of this when you put a stranger's object into a map or set. If it changes there, the map is broken."),
      heading("When you may skip the copy"),
      text("Copies cost a little. You may leave them out if you trust the caller, for example inside one package. Write it into the documentation then: \"The caller must not change the list afterwards.\" The same applies if a method takes over an object completely. Do this only if a broken promise would harm nobody but the caller."),
      heading("Check at the door"),
      text("Check parameters at the start of a method. A bad value that slips in causes a strange error much later, or a wrong result without any error. This is most important for values that you store, because the later place is far from the cause. Constructors store everything, so they always check."),
      code("Ready-made checks", `
static String seatLabel(List<String> rows, int row, String guest) {
    Objects.requireNonNull(guest, "guest");     // gives the value back
    Objects.checkIndex(row, rows.size());             // throws IndexOutOfBoundsException
    return rows.get(row) + ": " + guest;
}`),
      text("There are also `checkFromToIndex` and `checkFromIndexSize`. In these index checks, the upper end does not belong to the range, and you cannot give a message of your own. Say in the documentation comment which exception follows from which mistake. The rule \"null is not allowed\" can stand once at the class."),
      text("Private methods are called only by you. There, `assert count >= 0;` is the right tool. It runs only when Java is started with `-ea`."),
      text("You may skip a check that is very expensive and happens anyway during the work. A sort, for example, notices by itself that two elements cannot be compared. But look at two points: the exception must be the one you promised, or you must translate it, and the object must not be left half changed."),
      text("This does not mean that restrictions are good. Accept as much as makes sense. The fewer limits, the better."),
    ],
    check: {
      question: "A constructor receives a list. What is the safest order?",
      options: ["Check the list, then copy it", "Copy the list, then check the copy", "Check it twice, no copy", "Copy it with `clone`, no check"],
      answer: 1,
      why: "Between check and copy, the original could change. The copy is known only to you.",
    },
  },
  {
    slug: "equal-means-equal",
    title: "When are two objects equal?",
    summary: "Decide whether to write equals at all, keep its promises, and give equal objects equal hashes and a helpful text form.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Every object can be asked three things: are you equal to that one, what is your hash number, and how do you look as text? The first two decide whether sets and maps work. The hash number tells a `HashSet` or `HashMap` in which place to look."),
      heading("Often you should write nothing"),
      text("The version that every class inherits says: an object equals only itself. Leave it alone if one of these is true."),
      list(
        "Each object stands for something active, such as a thread or a connection. Its identity is what counts.",
        "Nobody will ever need to compare values.",
        "A parent class already compares in the right way, as `AbstractList` does for lists.",
        "The class is private, and you are sure that nobody compares it.",
        "There can be only one object for each value, as with enums. Then \"the same\" and \"equal\" mean the same.",
      ),
      text("Write your own for value classes, whose objects stand for a value, such as an amount or a code. The shortest correct way is a record: it compares all parts. So the rest of this lesson matters when a record does not fit, and when you read older code."),
      heading("How promises break"),
      text("Three promises of `equals` are easy to keep. An object equals itself. No object equals `null`. And as long as nothing changes, the answer stays the same. Two others break more easily."),
      text("`equals` must give the same answer in both directions. This is called symmetry. A class for postcodes that ignores capitals wants to be friendly and also equals plain text. Then `code.equals(\"ab1\")` is true, but `\"ab1\".equals(code)` is false, because `String` knows nothing about your class. A list may now find the element or not, depending on which side asks."),
      text("The second danger is a subclass that adds a value. A box has a weight. A labelled box also has a label."),
      code("No good answer exists here", `
class Box {
    final int weight;
    Box(int weight) { this.weight = weight; }
    @Override public boolean equals(Object o) { return o instanceof Box b && b.weight == weight; }
    @Override public int hashCode() { return Integer.hashCode(weight); }
}
class LabelledBox extends Box {
    final String label;
    LabelledBox(int weight, String label) { super(weight); this.label = label; }
    // compare the label? ignore it for plain boxes? both are wrong, see below
}`),
      text("Take three boxes of weight 5: `plain` is a `Box`, `red` and `blue` are labelled ones."),
      list(
        "If `LabelledBox` wants a label on the other side, then `plain.equals(red)` is true and `red.equals(plain)` is false. Symmetry is broken.",
        "If it ignores the label when it meets a plain box, then red equals plain and plain equals blue, but red does not equal blue. This breaks the third promise, transitivity.",
        "If `equals` compares with `getClass()` in place of `instanceof`, the promises hold. But now even a harmless subclass, which only counts its objects, is never equal to its parent. A set of boxes no longer finds it. A subclass should be usable wherever the parent is.",
      ),
      text("There is no way out as long as both classes can be created. Do not extend: let the labelled box hold a `Box` in a field, and offer a method `box()`. With an abstract parent that nobody can create, the problem does not appear. `java.sql.Timestamp` in the Java library made this mistake with `java.util.Date`, and mixing the two gives strange results."),
      text("An answer must also not depend on things outside. `java.net.URL` asks the network for addresses when it compares. The same two values can then be equal today and unequal tomorrow, and the comparison is slow. Use `URI` for comparing and as keys."),
      heading("Writing it by hand"),
      steps(
        "The parameter type is `Object`, and `@Override` stands above. With another type you write a second method, and collections never call it.",
        "Return true at once if both are the same object. This only saves time.",
        "Use `instanceof` with a pattern. It is false for `null`, so you need no extra check.",
        "Compare each important field. Use `==` for primitives, `Double.compare` and `Float.compare` for decimals, `Arrays.equals` for arrays, and `Objects.equals` for objects that may be `null`.",
        "Test the promises, or let a tool write the method.",
      ),
      text("`Double.compare` is needed for two odd values: \"not a number\" is not `==` to itself, and 0.0 and -0.0 are `==` although they are different values."),
      text("Compare first what is cheap and often different. Leave out locks and fields that follow from others. One exception: if a stored total, such as an area, quickly shows a difference, compare it first. If equality is complicated, store one normal form, for example the postcode in capital letters, and compare that. Do not be too clever. A file class should not try to find out whether two paths lead to the same file."),
      heading("Equal objects need equal hashes"),
      text("If you write `equals` and forget `hashCode`, equal objects usually have different hashes. `map.put(new Box(5), \"tea\")` followed by `map.get(new Box(5))` then gives `null`. A `HashMap` even remembers the hash of each key and does not call `equals` if the hashes differ."),
      text("The opposite is allowed: different objects may have the same hash. It is only slow. I tested a class whose `hashCode` always returns 42. Filling a set with 20,000 objects took about 1,300 milliseconds. With a good hash, it took 2. With half as many objects, it took about 220, so the time grows much faster than the number."),
      code("A good recipe", `
@Override public int hashCode() {
    int result = street.hashCode();                       // first important field
    result = 31 * result + Integer.hashCode(number);      // then each further one
    result = 31 * result + Objects.hashCode(floor);       // 0 for null
    return result;
}`),
      list(
        "Use exactly the fields that `equals` uses. A field that `equals` ignores must not be here.",
        "For arrays, use `Arrays.hashCode`. The factor 31 makes the order count. Without it, \"tea\" and \"eat\" would have the same hash.",
        "`Objects.hash(street, number, floor)` does the same in one line. It is slower, because it needs an array and boxes. That rarely matters.",
        "For an unchangeable object with a costly hash, you may store the result at the first call.",
        "Never leave out an important field to save time. Many old addresses that differ only in that part would all land in one place of the table.",
        "Do not promise the exact number in your documentation. You may want a better formula later.",
      ),
      heading("A text that helps"),
      text("Without your own `toString`, a log shows something like `Box@7a4f0f29`. That is the class name and a number, and it helps nobody. Texts are used in logs, in the debugger and in every message such as `\"no price for \" + box`."),
      list(
        "Show everything interesting. For a huge object, show a summary: `Archive of Pune, 1281990 files`.",
        "Leave out secrets such as passwords.",
        "Do not leave out the one part that differs. A test that reports \"expected Box 5 but was Box 5\" is a riddle.",
        "Decide whether the format is a promise. If yes, describe it exactly and offer a method that reads it back. If no, say that it may change.",
        "In both cases, offer methods for the parts. Otherwise people will cut your text apart, and it becomes a promise without your consent.",
      ),
      text("Helper classes with only static methods need no `toString`, and enums have a good one. An abstract class whose children share a form should have it."),
    ],
    check: {
      question: "A subclass adds a field that matters for equality, and both classes can be created. What is the clean solution?",
      options: ["Compare with `getClass()`", "Ignore the new field when the other object is of the parent class", "Hold the parent object in a field and do not extend it", "Return a constant hash"],
      answer: 2,
      why: "With inheritance, one promise always breaks: symmetry, transitivity, or the use of a subclass in place of its parent.",
    },
  },
  {
    slug: "order-and-copies",
    title: "Order, and copies without clone",
    summary: "Write compareTo so that sorting is reliable, know when it disagrees with equals, and copy objects the simple way.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("Two more abilities are common to many objects: they can be put in order, and they can be copied. Java's interface for the first is good. The one for the second is a historical accident."),
      heading("A natural order"),
      text("If your value class has an obvious order, such as time or size, let it implement `Comparable<T>`. For very little work, you can use it in sorting, searching, `TreeSet`, `TreeMap`, minimum and maximum."),
      text("`compareTo` returns a negative number, zero or a positive number. Its promises are like those of `equals`:"),
      list(
        "If a is smaller than b, then b is larger than a. If one direction throws an exception, so does the other.",
        "If a is larger than b and b is larger than c, then a is larger than c.",
        "If a and b count as the same, they compare in the same way with every third object.",
      ),
      text("Different types need not be compared. A `ClassCastException` is the normal answer there, and `null` gives a `NullPointerException`."),
      text("The trouble with subclasses that add a value is the same as for `equals`, and so is the cure: hold the first object in a field."),
      heading("Order and equality should agree"),
      text("It is strongly advised, though not required, that `a.compareTo(b) == 0` means the same as `a.equals(b)`. Sorted collections use only `compareTo`. They never ask `equals`."),
      code("One class, two opinions", `
Set<BigDecimal> hash = new HashSet<>();
hash.add(new BigDecimal("1.0"));
hash.add(new BigDecimal("1.00"));                 // size 2: equals sees different scales
Set<BigDecimal> tree = new TreeSet<>(hash);       // size 1: compareTo sees equal numbers`),
      text("If your class must differ like this, write it into the documentation: \"This order does not agree with equals.\""),
      heading("Writing the comparison"),
      text("Begin with the most important field. If it decides, stop. Otherwise go on with the next."),
      code("A comparator from parts", `
record Train(int day, int minute, String number) implements Comparable<Train> {
    private static final Comparator<Train> ORDER =
            Comparator.comparingInt((Train t) -> t.day)
                    .thenComparingInt(t -> t.minute)
                    .thenComparing(t -> t.number);
    @Override public int compareTo(Train other) { return ORDER.compare(this, other); }
}`),
      text("The type `(Train t)` in the first line is needed because the compiler cannot find it out there. In the later lines, it can. This style is a little slower than hand-written code with `Integer.compare`. Change it only if a measurement tells you to."),
      text("Do not use `<` and `>` in such a method. They invite mistakes and are wrong for decimals. `Integer.compare(a, b)`, `Double.compare(a, b)` and their relatives do it right."),
      text("And never subtract:"),
      code("The clever trick that fails", `
Integer[] v = {2_000_000_000, -2_000_000_000, 5, -5};
Arrays.sort(v, (a, b) -> a - b);     // [2000000000, -2000000000, -5, 5]
Arrays.sort(v);                      // [-2000000000, -5, 5, 2000000000]`),
      text("2,000,000,000 minus -2,000,000,000 is too large for an `int`. The result wraps round and becomes negative, so the largest number counts as the smallest."),
      text("For somebody else's class, or for a second order, write a separate `Comparator`."),
      heading("Why clone is a trap"),
      text("`Object` has a method `clone`, and there is an interface `Cloneable`. The interface contains no method. Its only effect: without it, `Object.clone` throws a `CloneNotSupportedException`. With it, `Object.clone` makes a copy field by field and calls no constructor."),
      text("A copy field by field shares everything inside:"),
      code("A copy that is not independent", `
class Playlist implements Cloneable {
    private Song[] songs = new Song[4];
    private int size;
    void add(Song s) {
        if (size == songs.length) songs = Arrays.copyOf(songs, 2 * size);
        songs[size++] = s;
    }
    Song get(int i) { return songs[i]; }
    @Override public Playlist clone() {
        try {
            Playlist copy = (Playlist) super.clone();
            copy.songs = songs.clone();           // without this line, both lists share one array
            return copy;
        } catch (CloneNotSupportedException e) {
            throw new AssertionError(e);          // cannot happen, we are Cloneable
        }
    }
}`),
      text("If you maintain such code, these rules help:"),
      list(
        "Call `super.clone()`, never a constructor. Otherwise a subclass gets an object of the wrong class.",
        "Return your own type, and leave out `throws`, so that callers need neither a cast nor a `catch`.",
        "Copy everything inside that can change. A chain of linked nodes must be copied node by node, in a loop. With recursion, a long chain overflows the stack.",
        "The field to be repaired cannot be `final`. This is a real conflict with the rule for unchangeable fields.",
        "Call no method that a subclass may override, because the copy is not finished yet. If the class can empty and refill itself through its own private or final methods, the copy may also be rebuilt that way. This is simple but slower.",
        "A field with a serial number or a unique id needs a new value.",
        "A class that several threads use must lock in `clone`, too.",
      ),
      heading("The simple way"),
      text("Do not let new interfaces extend `Cloneable`, and do not implement it in new classes. Offer a constructor or a factory method that takes an object of the same kind."),
      code("A constructor that copies", `
final class Mixtape {
    private final List<Song> songs;
    Mixtape(Collection<? extends Song> songs) { this.songs = new ArrayList<>(songs); }
    Mixtape(Mixtape other) { this(other.songs); }
}`),
      text("It uses a normal constructor, works with `final` fields, needs no cast and throws no odd exception. It can also accept an interface. That is why you can turn any collection into a sorted one with `new TreeSet<>(names)`, which `clone` could never do. If the songs themselves can change, copy them as well."),
      text("Unchangeable classes should offer no copy at all. For arrays, and only there, `numbers.clone()` is the best way. An array of arrays still shares its rows."),
      text("If you design a class for extension, do not implement `Cloneable`. You can even block it: a `protected final` method `clone` that throws `CloneNotSupportedException`. The other choice is to do as `Object` does: a working `protected` method `clone` without the interface, so that each subclass decides for itself."),
    ],
    check: {
      question: "A `TreeSet` drops a value that a `HashSet` keeps. What is the most likely reason?",
      options: ["`hashCode` is missing", "`compareTo` returns 0 for two values that are not equal", "The set is full", "The values are not serializable"],
      answer: 1,
      why: "A sorted set asks only `compareTo`. Zero means \"already there\".",
    },
  },
  {
    slug: "extend-or-wrap",
    title: "Extend a class, or wrap it?",
    summary: "See how a subclass depends on secrets of its parent, wrap the object to escape, and design a class that may be extended.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Inheritance is the first thing people learn about objects, and the first thing that hurts them. This lesson is about extending a normal class, especially one that somebody else maintains. Implementing an interface does not have this problem."),
      heading("A subclass that counts wrong"),
      text("We want a queue that knows how many elements were ever added."),
      code("Looks right, counts double", `
class CountingQueue<E> extends ArrayDeque<E> {
    private int added;
    @Override public void addLast(E e) { added++; super.addLast(e); }
    @Override public boolean addAll(Collection<? extends E> c) {
        added += c.size();
        return super.addAll(c);
    }
    int added() { return added; }
}`),
      text("After `addAll(List.of(\"a\", \"b\", \"c\"))`, `added()` returned 6 and not 3. The parent's `addAll` calls `addLast` for each element, and that is our version. So each element counts twice."),
      text("You could delete your `addAll`. Then the count is right, but only because of an inner detail that no documentation promises. The next version of Java may do it differently."),
      text("Three more dangers wait:"),
      list(
        "The parent gets a new method in a later version. Suppose your subclass lets only checked values in. The new method lets anything in, because you did not override it. This has happened in the Java library.",
        "The parent gets a new method with the same name as yours. With another return type, your class no longer compiles. With the same one, you suddenly override a method whose promise you never read.",
        "Every mistake in the parent's public face becomes yours.",
      ),
      heading("Wrap it"),
      text("Keep the queue in a private field and pass the calls on. This is called composition. The class that passes calls on is a forwarding class."),
      code("The wrapper has no such secrets", `
class CountedQueue<E> extends ForwardingQueue<E> {
    private int added;
    CountedQueue(Queue<E> inner) { super(inner); }
    @Override public boolean add(E e) { added++; return super.add(e); }
    @Override public boolean addAll(Collection<? extends E> c) {
        added += c.size();
        return super.addAll(c);
    }
    int added() { return added; }
}
class ForwardingQueue<E> implements Queue<E> {
    private final Queue<E> inner;
    ForwardingQueue(Queue<E> inner) { this.inner = inner; }
    public boolean add(E e) { return inner.add(e); }
    public boolean addAll(Collection<? extends E> c) { return inner.addAll(c); }
    public int size() { return inner.size(); }
    // and so on: one line for each method of Queue
}`),
      text("Now `addAll` of the inner queue calls its own `addLast`, not ours. The count is 3. The wrapper also works with every kind of queue, even one that exists already. The forwarding class is boring to write, but you write it once, and an editor does it for you."),
      text("One weakness: if the inner object gives itself to others with `this`, for example to be called back later, they get the inner object and miss the wrapper. The extra call costs hardly any time."),
      text("Before you write `extends`, ask: is every B really an A? If you hesitate, keep an A inside. The old class `Properties` extends `Hashtable`. It should hold only text, but the inherited `put` accepts everything, and then `store` fails. It is far too late to repair that."),
      heading("A class that invites extension"),
      text("If others may extend your class, you must do much more than leave out `final`."),
      text("Write down which of your own methods your methods call. The documentation of `AbstractCollection.remove` says, for example, that it uses the iterator. Java's own documentation puts this into a section \"Implementation Requirements\", made with the tag `@implSpec`. The `javadoc` tool does not know this tag by itself and reports an error. You add it with this option:"),
      code("Switching the tag on", `
javadoc -tag "implSpec:a:Implementation Requirements:" ...`),
      text("Offer hooks, which are protected methods that make a subclass easy or quick. `AbstractList.removeRange` is one: nobody calls it from outside, but a subclass can make `clear()` much faster with it. How do you find the right hooks? Only by writing subclasses. Write about three before the release, and let another person write one of them. Unused hooks become private again."),
      text("Never call a method that can be overridden from a constructor."),
      code("The child is not ready yet", `
class Base {
    Base() { System.out.println("label=" + label()); }
    String label() { return "base"; }
}
class Child extends Base {
    private final String name;
    Child(String name) { this.name = name; }
    @Override String label() { return name; }
}
// new Child("mia") prints label=null`),
      text("Even the `final` field shows `null` here. The parent's constructor runs before the child fills its field. Since Java 25, a constructor may contain statements before `super(...)`, so a child can write `this.name = name; super();` and the field is ready in time. In older versions, this does not compile. You should still avoid such calls. The same rule applies to `clone` and `readObject`, because both work like constructors."),
      text("If the class is serializable, `readResolve` and `writeReplace` must be protected. If they are private, subclasses silently ignore them."),
      heading("If it was not made for extension, close it"),
      text("Most classes are neither final nor prepared. Each change in them can break a subclass somewhere. So choose:"),
      list(
        "Make the class `final`, or give it only private constructors and a factory method. It is easy to open it later.",
        "Since Java 17, `sealed` is a middle way: you name the subclasses that you know and look after.",
        "If people must be able to extend it, make sure that it never calls its own overridable methods. Move the body of each such method into a private helper, and call the helper. Then overriding one method has no effect on the others.",
      ),
      text("A class that implements an interface such as `Queue` loses nothing by being final. Whoever wants more can wrap it."),
    ],
    check: {
      question: "Why did the counting queue report 6 after three elements?",
      options: ["The queue stored each element twice", "`size()` was called twice", "The parent's `addAll` calls the overridden `addLast`", "Threads disturbed each other"],
      answer: 2,
      why: "A class that uses its own methods passes its calls to the subclass. This is an inner detail that nobody promised.",
    },
  },
  {
    slug: "interfaces-that-last",
    title: "Interfaces that last, and types inside types",
    summary: "Design interfaces with care, help people to implement them, replace type tags with sealed types, and nest classes well.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("An interface says what something can do. Hundreds of classes may depend on it one day. So the work before the first release pays off most here."),
      heading("Why an interface first"),
      list(
        "An existing class can join later: it adds the methods and the word `implements`. A new abstract parent class would force itself on all children.",
        "A class can have several. `Comparable` is a side ability beside the main job. Such a type is called a mixin. With classes, you have only one parent.",
        "Types need not form a tree. A device can print, scan, or do both. With abstract classes, you would need one class for each mix, and the number doubles with each new ability.",
        "Wrappers, as in the last lesson, need an interface.",
      ),
      text("An interface has limits. It has no fields for objects, it has no constructor, and a default method cannot replace `equals`, `hashCode` or `toString`."),
      heading("A half-finished class as a helper"),
      text("For a large interface, add an abstract class that does most of the work. The user fills in a few basic methods. Such a class is called a skeleton, and its name often begins with `Abstract`. Here a list is made from two methods:"),
      code("A list of days that stores no days", `
static List<LocalDate> days(LocalDate from, LocalDate to) {
    int count = Math.toIntExact(ChronoUnit.DAYS.between(from, to) + 1);
    return new AbstractList<>() {
        @Override public LocalDate get(int i) {
            return from.plusDays(Objects.checkIndex(i, count));
        }
        @Override public int size() { return count; }
    };
}`),
      text("It can be searched, printed, compared and streamed. Sometimes a small finished class helps in the same way. `AbstractMap.SimpleEntry` is a ready pair of key and value that you can use or extend. To write a skeleton yourself:"),
      steps(
        "Find the few basic methods from which the rest can be built. They stay abstract.",
        "Give the interface default methods for what follows directly from them.",
        "Put the rest into the abstract class, together with `equals`, `hashCode`, `toString` and fields, if needed.",
        "Document it like every class that others extend.",
      ),
      text("If a class already has another parent, it can still use the skeleton: it implements the interface and passes the calls to a private inner object that extends the skeleton."),
      heading("Default methods are no free gift"),
      text("A default method lets you add a method to an interface that people already use. All old classes get it, without being asked. Usually this works, but not always. Imagine a wrapper that locks before each call:"),
      code("The new method walks past the lock", `
interface Meter {
    int read();
    void reset();
    default int readAndReset() { int v = read(); reset(); return v; }   // new in version 2
}
class LockedMeter implements Meter {                                    // from version 1
    private final Meter inner;
    LockedMeter(Meter inner) { this.inner = inner; }
    public synchronized int read() { return inner.read(); }
    public synchronized void reset() { inner.reset(); }
}`),
      text("Between `read` and `reset`, the lock is open. Another thread can count one more, and it is lost. The old class compiles and is broken. When Java 8 added `removeIf` to all collections, wrappers with locks in other libraries had this very problem."),
      text("So use default methods in an interface that is already in use only if you must. In a new interface, they are a fine help. Before the release, write at least three different implementations and some code that uses them. You cannot take a method back, nor change its form. Default methods were not made for that."),
      text("And an interface should say something about a type. One that only carries constants does not."),
      heading("Tags are types in disguise"),
      text("Sometimes a class has a field that says what kind it is, and other fields that count only for one kind. In every method stands a `switch`. That wastes memory, a forgotten case appears only at run time, and no field can be `final` without setting the unneeded ones. The constructor can fill the wrong fields without any warning, and nobody can add a kind without changing your source."),
      code("Each kind has only what it needs", `
sealed interface Ticket permits DayTicket, GroupTicket {}
record DayTicket(LocalDate day) implements Ticket {}
record GroupTicket(int people, String leader) implements Ticket {}

static int price(Ticket t) {
    return switch (t) {
        case DayTicket d -> 900;
        case GroupTicket(int people, String leader) -> 600 * people;
    };
}`),
      text("`sealed` lists the allowed kinds, so the compiler knows whether the `switch` is complete. There are two places for the behaviour. If new kinds come often, put an abstract method into the interface, so that each kind must answer. If new questions come often and the kinds are fixed, a `switch` outside is easier."),
      heading("Types inside types"),
      text("A class inside another should serve only the outer one. If others need it, put it in its own file."),
      list(
        "Static nested class: simply lives inside. It is the normal choice, for example a node of a map or a builder. It can still reach the private members of the outer class.",
        "Inner class without `static`: each object belongs to one outer object. It fits views and iterators.",
        "Anonymous class: without a name, used at one place, short. You cannot test it with `instanceof` or let it implement two types.",
        "Local class: declared in a method, with a name, for use at several places in this method. It is rare.",
      ),
      text("If the class does not need the outer object, write `static`. Otherwise each object carries a hidden arrow to the outer one. That costs memory, and worse, it can keep a large outer object alive. I looked into the compiled classes with reflection: the inner class that used an outer field had an extra field `this$0`. Since Java 18, the compiler leaves this field out if the inner class does not use the outer object, but do not rely on it. Older compilers add it, and one new line of code brings it back."),
      text("For a public nested class, the choice counts even more: adding or removing `static` later breaks the code of your users."),
    ],
    check: {
      question: "You want to add a method to an interface that hundreds of unknown classes implement. What is true of a default method?",
      options: ["It is impossible", "It is always safe", "Old classes still compile, but the method may break rules that they keep", "It is only allowed in abstract classes"],
      answer: 2,
      why: "The default body knows nothing of locks or limits in those classes. Test with real implementations, and avoid it if you can.",
    },
  },
  {
    slug: "methods-hard-to-misuse",
    title: "Methods that are hard to misuse",
    summary: "Design parameter lists, avoid the overloading trap, handle variable numbers of arguments, and answer honestly when nothing is there.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A method is used far more often than it is written. Think of the person who reads only the call and never the inside."),
      heading("The outline"),
      list(
        "Choose a name that fits the others in the same package. Look at large libraries for the usual word.",
        "Do not offer too many methods. Each one must be learned, tested and documented. Add a shortcut only if it is used often.",
        "Keep to four parameters or fewer. Several in a row of the same type are the worst.",
      ),
      text("Three ways lead to shorter lists. Split the method into smaller ones that can be combined. `List`, for example, has no \"find in this part\". You write `list.subList(from, to).indexOf(x)`. Or make a small record for values that belong together. Or use a builder, if many values are optional."),
      list(
        "Take interfaces as parameter types: `Map`, not `HashMap`. Otherwise a caller with another map must copy everything first.",
        "Take an enum with two constants in place of a `boolean`, unless the name makes the meaning clear. `new Scale(true)` says nothing, `new Scale(Unit.KILOGRAM)` does. A third unit can be added later.",
      ),
      heading("Overloading is decided early"),
      text("Overloaded methods share a name and differ in their parameters. The compiler chooses one of them by the declared type of the variable. An overridden method is different: the running program chooses by the real object."),
      code("What does this print?", `
static String kind(Collection<?> c) { return "some collection"; }
static String kind(List<?> l)       { return "list"; }
static String kind(Set<?> s)        { return "set"; }

for (Collection<?> c : List.of(List.of(1), Set.of(2)))
    System.out.println(kind(c));          // "some collection", twice`),
      text("In the loop, the declared type is `Collection<?>`, so the first method runs each time. To repair it, write one method that asks with `instanceof` or `switch`."),
      text("The Java library has a famous case. `List` has `remove(int position)` and `remove(Object element)`. I put the numbers -3 to 2 into a sorted set and into a list, and then called `remove(i)` for 0, 1 and 2 on both. The set kept `[-3, -2, -1]`. The list kept `[-2, 0, 2]`, because it removed by position. To remove the value from a list, write `list.remove(Integer.valueOf(i))`."),
      text("Rules for a quiet life:"),
      list(
        "Do not offer two overloads with the same number of parameters. Different names cost nothing: `writeInt`, `writeLong`. Constructors all have the same name, but there you can use factory methods.",
        "If you must, let the types be completely different, so that no value fits both, such as a number and a collection. Remember that `int` fits an `Object` parameter through boxing. Do not overload a method that takes any number of arguments, except for the short forms shown below.",
        "Never let two overloads differ only in the functional interface at the same position. `new Thread(System.out::println)` compiles. `executor.submit(System.out::println)` does not, because `submit` takes a `Runnable` or a `Callable` and `println` has overloads itself. The option `-Xlint:overloads` warns about such pairs.",
        "If old overloads accept the same object, they must do the same thing. Let one call the other. `String.valueOf` breaks this rule: with a `char[]` it gives the letters, with the same array declared as `Object` it gives a code like `[C@1b2c`.",
      ),
      heading("Any number of arguments"),
      text("`int... rest` collects any number of values into an array, even none. If you need at least one, say so in the signature. Then a wrong call does not compile."),
      code("At least one, checked by the compiler", `
static int smallest(int first, int... rest) {
    int min = first;
    for (int n : rest) min = Math.min(min, n);
    return min;
}`),
      text("Each call creates an array. For a method that is called constantly, offer overloads for zero to three values, and the `...` form for more. `List.of` and `EnumSet.of` do that. Measure before you take this trouble."),
      heading("Nothing found: a group"),
      text("A method that returns a list, a set or an array returns an empty one, never `null`. With `null`, each caller needs a special check, and the one who forgets it finds out years later."),
      code("Empty is a normal answer", `
List<Guest> guestsOn(LocalDate day) {
    return bookings.stream().filter(b -> b.covers(day)).map(Booking::guest).toList();
}`),
      text("If you fear the cost of empty lists, return `List.of()` or `Collections.emptyList()`. They always return the same object. For an array, write `list.toArray(new Guest[0])`. Do not give the array the size in advance: this is not quicker, and studies found it slower."),
      heading("Nothing found: a single value"),
      text("There are three ways to say \"there is no answer\". An exception is meant for exceptional cases and is costly. `null` is easily overlooked. `Optional<T>` is a box that holds one value or none. It forces the caller to think, much like a checked exception, but with less code."),
      code("Return an Optional, and use one", `
static Optional<Train> next(List<Train> trains, int now) {
    return trains.stream().filter(t -> t.minute() > now).min(Comparator.naturalOrder());
}
String text = next(trains, 540).map(Train::number).orElse("no train");
Train train = next(trains, 540).orElseThrow(() -> new NoTrainException(540));`),
      list(
        "Make one with `Optional.of(value)` or `Optional.empty()`. `ofNullable` accepts `null` and turns it into an empty one. `of(null)` throws. A method with this return type must never return `null` itself.",
        "`orElseGet(() -> load())` calculates the replacement only if it is needed.",
        "`isPresent` and `get` are the last choice. `map`, `filter`, `or`, `ifPresentOrElse` and `orElseThrow` are usually shorter. `optional.stream()` gives zero or one element, so `flatMap(Optional::stream)` keeps only the filled ones.",
      ),
      text("Where it does not belong:"),
      list(
        "Around a list, a map, an array or a stream. Return an empty one.",
        "Around boxed numbers. `Optional<Integer>` is a box in a box. Use `OptionalInt`, `OptionalLong` or `OptionalDouble`.",
        "As a value or key in a map, or as an element. Then there would be two ways to say \"missing\".",
        "As a field, in most cases. A few classes with many optional number fields are an exception, because `int` cannot be empty.",
        "Where every nanosecond counts, because the box is one more object.",
      ),
    ],
    check: {
      question: "`Object x = List.of(1);` There are `show(Object o)` and `show(List<?> l)`. Which one does `show(x)` call?",
      options: ["`show(List<?> l)`, because the object is a list", "`show(Object o)`, because the variable is declared as `Object`", "Both, one after the other", "It does not compile"],
      answer: 1,
      why: "The compiler chooses between overloads, and it sees only the declared type.",
    },
  },
  {
    slug: "generic-types-of-your-own",
    title: "Generic types of your own",
    summary: "Keep raw types out, treat unchecked warnings seriously, prefer lists to arrays, and write generic classes and methods.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("A generic type has a type parameter: `List<E>` is a list of some E. The gain is that the compiler refuses wrong elements and adds the casts for you. This lesson assumes that you have used such lists, and shows how to keep the gain when you write your own."),
      heading("Raw types switch the checks off"),
      text("`List` without angle brackets is a raw type. It exists only because code from before 2004 must still run."),
      code("The error appears far from the mistake", `
static void add(List list, Object o) { list.add(o); }       // raw: only a warning

List<String> names = new ArrayList<>();
add(names, 7);                                              // works
String first = names.get(0);                                // ClassCastException here`),
      text("The mistake is in `add`, but the program stops in another line, perhaps an hour later. Three types look alike and are not:"),
      list(
        "`List<Object>` accepts any object, and says so. You cannot pass a `List<String>` to it.",
        "`List<?>` is a list of one unknown type. You can read objects and ask for the size, but add nothing except `null`. It is safe.",
        "`List` is no promise at all.",
      ),
      text("There are two exceptions. A class literal takes no angle brackets: `List.class`. And `instanceof` often cannot check the type argument: write `if (o instanceof Set<?> s)`. Since Java 16, `instanceof Set<String>` is allowed where the compiler can prove it, for example when `o` is declared as `Collection<String>`."),
      heading("Every unchecked warning is a question"),
      text("An unchecked warning says: \"I can no longer promise that no cast fails.\" Remove each one that you can. Often it is enough to write `new ArrayList<>()` with the two brackets."),
      text("If you cannot remove it, but can prove that the code is right, use `@SuppressWarnings(\"unchecked\")`. Put it on the smallest possible piece, best on one variable, never on a whole class. You may have to create a local variable for this. Write a comment with the proof. If a warning stays although you know that it is harmless, you will overlook the next one, which is not."),
      heading("Lists and arrays do not mix well"),
      text("There are two differences between them. An `Integer[]` counts as an `Object[]`, but a `List<Integer>` does not count as a `List<Object>`. And an array knows its element type at run time and checks each write, while a list has forgotten it. The usual words: arrays are covariant, generic types are invariant, and the forgetting is called erasure."),
      code("The same mistake, found late or early", `
Object[] a = new Integer[1];
a[0] = "tea";                              // compiles, then ArrayStoreException
List<Object> l = new ArrayList<Integer>(); // does not compile`),
      text("So `new List<String>[3]`, `new T[3]` and `new E[3]` are forbidden. If Java allowed them, the array could no longer check, and a `ClassCastException` could come out of code without a single cast. Only an array of `List<?>` is possible."),
      text("If arrays and generics get into a fight, replace the array with a list. You may lose a little speed and gain safety."),
      heading("A generic class"),
      text("Suppose we need a ring that keeps the last few values. Inside, an array is natural."),
      code("The array inside a generic class", `
public final class LastValues<E> {
    private final E[] slots;
    private int count;

    // Safe: slots stays private, is never handed out, and add accepts only E.
    @SuppressWarnings("unchecked")
    public LastValues(int size) { slots = (E[]) new Object[size]; }

    public void add(E e) { slots[count++ % slots.length] = Objects.requireNonNull(e); }

    public E last() {
        if (count == 0) throw new NoSuchElementException("nothing added yet");
        return slots[(count - 1) % slots.length];
    }
}`),
      text("The second way: declare the field as `Object[]` and cast each element as it leaves, `(E) slots[i]`, with the warning silenced there. The first way needs one cast and reads better. But its field claims to be an `E[]` and is really an `Object[]`. This is called heap pollution: a variable holds something other than its type says. Here it does no harm, because nobody outside sees the array."),
      text("Users pay nothing for a generic class. If you find a class in your project that stores `Object` and makes its users cast, give it a type parameter. Old users with raw types still compile."),
      text("Type parameters cannot be `int` or `long`. Use the boxes. A limit such as `<E extends Delayed>` lets the class call methods of `Delayed` on its elements."),
      heading("A generic method"),
      text("The type parameter stands before the return type. The caller does not name it, because the compiler finds it from the arguments."),
      code("Two generic methods", `
static <E> List<E> joined(List<E> first, List<E> second) {
    List<E> all = new ArrayList<>(first);
    all.addAll(second);
    return all;
}

static <E extends Comparable<E>> Optional<E> smallest(Collection<E> items) {
    E best = null;
    for (E item : items)
        if (best == null || item.compareTo(best) < 0) best = item;
    return Optional.ofNullable(best);
}`),
      text("Read `<E extends Comparable<E>>` as \"every type E whose objects can be compared with each other\". Without it, `compareTo` would not compile. For an empty collection, an empty `Optional` is an honest answer."),
      text("One object can serve all types if it does not care about them. `Comparator.reverseOrder()` and `List.of()` always return the same object, cast to the type you need. You can do this too:"),
      code("One object for every type", `
private static final UnaryOperator<Object> SAME = t -> t;

@SuppressWarnings("unchecked")       // returns its argument unchanged, so it is right for each T
static <T> UnaryOperator<T> same() { return (UnaryOperator<T>) SAME; }`),
    ],
    check: {
      question: "What is the difference between `List<?>` and `List`?",
      options: ["None, `?` is only a longer way to write it", "`List<?>` accepts any element, `List` none", "`List<?>` keeps the checks and lets you add nothing, while `List` switches the checks off", "`List` is faster"],
      answer: 2,
      why: "With the unknown type, the compiler protects the list from wrong elements. With the raw type, it protects nothing.",
    },
  },
  {
    slug: "wildcards-and-typed-keys",
    title: "Flexible signatures and typed keys",
    summary: "Make generic methods accept everything that is safe, understand variable arguments of generic type, and store many types in one map.",
    level: "advanced",
    minutes: 12,
    body: [
      text("`List<Integer>` is not a `List<Number>`. This is right, because otherwise someone could add a `Double`. But it makes simple methods needlessly strict. Wildcards, written `?`, give the freedom back."),
      heading("Giver or taker?"),
      text("Look at a class that collects things and at two methods for many elements at once."),
      code("A strict and a flexible form", `
class Basket<E> {
    private final Deque<E> items = new ArrayDeque<>();
    void add(E e) { items.add(e); }

    void fillStrict(Iterable<E> from) { for (E e : from) add(e); }
    void fill(Iterable<? extends E> from) { for (E e : from) add(e); }

    void emptyInto(Collection<? super E> target) {
        while (!items.isEmpty()) target.add(items.remove());
    }
}`),
      text("With a `Basket<Number>`, `fillStrict(listOfIntegers)` does not compile, although nothing could go wrong. `fill` accepts it: \"something with elements of E or a subtype of E\". In the other direction, the target may be a list of a parent type, such as `Collection<Object>`: \"something that can take an E\"."),
      text("The rule: ask what the parameter does for the method."),
      list(
        "It only gives values of type T: `? extends T`.",
        "It only takes values of type T: `? super T`.",
        "It does both: plain `T`, no wildcard.",
        "It is a `Comparable` or a `Comparator`: it always takes values, so write `Comparable<? super T>`.",
      ),
      text("The last point looks odd but helps in real life. `ChronoLocalDate` declares its order, and `LocalDate` inherits it. `LocalDate` is a `Comparable<ChronoLocalDate>` and not a `Comparable<LocalDate>`. So the method `smallest` of the last lesson, with `<E extends Comparable<E>>`, refuses a list of dates."),
      code("The widest useful signature", `
static <T extends Comparable<? super T>> T largest(Collection<? extends T> items) {
    Iterator<? extends T> it = items.iterator();
    T best = it.next();
    while (it.hasNext()) { T next = it.next(); if (next.compareTo(best) > 0) best = next; }
    return best;
}`),
      text("Many people remember the rule as PECS: producer `extends`, consumer `super`. A producer is a giver, and a consumer is a taker."),
      text("Never use a wildcard in a return type. It would force callers to use one as well. If users of your class must think about wildcards, the signature is probably wrong. In a few cases the compiler needs help to find a type: `List.<Number>of(1, 2.5)`."),
      heading("Wildcard or type parameter?"),
      text("If the signature names a type parameter only one time, a wildcard says the same more simply: `static void firstToEnd(List<?> list)`. But you cannot put anything into a `List<?>`, not even what you have just taken out. A private helper solves it by giving the unknown type a name:"),
      code("The helper names the unknown type", `
static void firstToEnd(List<?> list) { moveFirst(list); }
private static <E> void moveFirst(List<E> list) {
    if (!list.isEmpty()) list.add(list.remove(0));
}`),
      heading("Generic types and a variable number of arguments"),
      text("A parameter `List<String>... lists` creates an array of a generic type. You may not write such an array yourself, but here Java allows it with a warning, because it is useful: `Arrays.asList(T... a)` works like this. Two things can go wrong."),
      text("The first: somebody writes into the array. The second is easier to miss: the array gets out."),
      code("A harmless-looking method that is broken", `
static <T> T[] both(T... pair) { return pair; }             // hands out its array
static <T> T[] pick(T a, T b) { return both(a, b); }

String[] two = pick("tea", "milk");                         // ClassCastException`),
      text("Inside `pick`, nobody knows what T is, so the compiler creates an `Object[]`. In the last line, it adds a hidden cast to `String[]`, and that fails. There is no cast in your code at all."),
      text("A method with such a parameter is safe if it does two things: it stores nothing in the array, and it does not let the array out to code that is not safe itself. Then mark it with `@SafeVarargs`, and all callers are free of the warning. The annotation is allowed only where nobody can override: on static, final and private methods and on constructors. Do not put it on a method because the warning annoys you."),
      text("Or avoid the question. Take a `List<List<T>>`, and let callers write `List.of(a, b)`. The compiler then checks everything. In the example, `List.of(a, b)` in place of `both(a, b)` is correct at once."),
      heading("A map for values of many types"),
      text("A `Map<String, Object>` for settings needs a cast at each reading. If the key carries the type, no cast is left. For simple types, the class object can be the key: `String.class` is a `Class<String>`. Such a key is called a type token."),
      code("Each key knows the type of its value", `
final class Preferences {
    record Key<T>(String name, Class<T> type) {}
    private final Map<Key<?>, Object> values = new HashMap<>();
    <T> void put(Key<T> key, T value) { values.put(key, key.type().cast(value)); }
    <T> Optional<T> get(Key<T> key) {
        return Optional.ofNullable(key.type().cast(values.get(key)));
    }
}`),
      text("`cast` checks at run time and returns the right type, so there is no unchecked cast. Because `put` uses it as well, even a caller with raw types cannot store something wrong. The wrappers from `Collections.checkedList` do the same for normal lists. They are useful to find out who puts a wrong element into an old list."),
      text("Two limits remain. There is no `Class` object for `List<String>`, because all lists share one. The `Key<T>` objects of the earlier lesson, compared by identity, get around this at the price of one unchecked cast. And if you have a `Class<?>` but a method wants a class with a limit, such as `Class<? extends Annotation>`, use `type.asSubclass(Annotation.class)`. It checks and throws if the class does not fit."),
    ],
    check: {
      question: "A method reads prices from a list and adds them up. Which parameter accepts `List<Integer>` and `List<Double>`?",
      options: ["`List<Number>`", "`List<? super Number>`", "`List<? extends Number>`", "`List<Object>`"],
      answer: 2,
      why: "The list only gives values, so any subtype of `Number` is fine.",
    },
  },
  {
    slug: "enums-that-do-the-work",
    title: "Enums that do the work",
    summary: "Replace numbers and texts by constants with data and behaviour, use the special sets and maps, and let others add constants.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("An enum is a class with a fixed list of objects. Many people use it only as a list of names. It can do much more."),
      heading("Why not numbers?"),
      text("Older code writes `static final int SIZE_SMALL = 0; static final int COLOUR_RED = 0;`. Then a colour can be passed as a size, and `SIZE_SMALL == COLOUR_RED` is true. A log shows only 0. Such numbers are also copied into the classes that use them. If you change one, all users must be compiled again, or they go on with the old value. Texts as constants are worse, because every typing mistake is found late."),
      text("With an enum, a wrong type does not compile, two enums may both have a constant `RED`, and you can add or reorder constants without compiling the users again. If you remove one, code that still names it fails with a clear message."),
      heading("Data and behaviour"),
      code("Data in the constructor, a rule per constant", `
enum Parcel {
    LETTER(0.5) { long price(double kg) { return 180; } },
    SMALL(5)    { long price(double kg) { return 450; } },
    LARGE(30)   { long price(double kg) { return 700 + Math.round(kg * 35); } };

    private final double maxKg;
    Parcel(double maxKg) { this.maxKg = maxKg; }
    abstract long price(double kg);
    boolean takes(double kg) { return kg <= maxKg; }
}`),
      text("Make the fields of an enum `final`, because each constant is shared by everyone. The abstract method makes the compiler your helper: nobody can add a constant without a price rule. A `switch (this)` with a `default` would forget the new one silently. If the rule is a single expression, a lambda in the constructor is shorter. But such a lambda cannot reach the fields of its constant. In that case, write the method. What only the enum itself needs stays `private`, as in any class. Nest the enum in the class that uses it, or give it its own file if many use it."),
      text("A `switch` over the constants is good in two cases: the enum belongs to somebody else, or the question matters only at one place. As an expression without `default`, it must cover all constants, and the compiler checks this."),
      text("What if several constants share a rule? In a price list, SATURDAY and SUNDAY cost more. Copying the code is bad, and a common method with exceptions is forgotten for the next holiday. Let each constant choose a rule from a second, small enum. To keep it short, only three days are shown:"),
      code("The constant must choose a rule", `
enum Day {
    MON(Rate.NORMAL), FRI(Rate.NORMAL), SAT(Rate.WEEKEND);
    private final Rate rate;
    Day(Rate rate) { this.rate = rate; }
    long price(long base) { return rate.apply(base); }

    private enum Rate {
        NORMAL { long apply(long base) { return base; } },
        WEEKEND { long apply(long base) { return base * 3 / 2; } };
        abstract long apply(long base);
    }
}`),
      heading("Finding a constant by its code"),
      text("`valueOf(\"SMALL\")` finds a constant by name and throws if there is none. For your own code, such as \"S\", build a map once:"),
      code("A map from code to constant", `
enum Shirt {
    SMALL("S"), LARGE("L");
    private final String code;
    Shirt(String code) { this.code = code; }

    private static final Map<String, Shirt> BY_CODE =
            Arrays.stream(values()).collect(Collectors.toMap(s -> s.code, s -> s));
    static Optional<Shirt> fromCode(String code) { return Optional.ofNullable(BY_CODE.get(code)); }
}`),
      text("The constants are created before the static fields. So the constructor cannot fill the map, because the map does not exist yet, and the compiler refuses it. If you change `toString`, always offer such a way back."),
      heading("Forget the position"),
      text("Every constant has a number, `ordinal()`, counted from 0. Do not calculate with it and do not store it. A new constant in the middle shifts all the others, and two constants can never have the same number. Give the constant a field: `DUO(2), TRIO(3)`. The position was made for the two classes that follow."),
      text("`EnumSet` is a set of constants. Up to 64 of them fit into one `long`, so it is about as quick as the old style with bits, `BOLD | ITALIC`, but safe and readable."),
      code("Sets in place of bits", `
void style(Set<Style> styles) { ... }              // take the interface
text.style(EnumSet.of(Style.BOLD, Style.ITALIC));`),
      text("There is no unchangeable `EnumSet` in the library. Wrap it with `Collections.unmodifiableSet` if you hand it out."),
      text("`EnumMap` is a map with constants as keys. It uses an array inside and keeps the order of the constants. It replaces code such as `plants[plant.type().ordinal()]`, where the compiler cannot help you and a wrong number gives a wrong answer."),
      code("Grouping by a constant", `
Map<Parcel, List<Item>> bySize = items.stream()
        .collect(Collectors.groupingBy(
                Item::size, () -> new EnumMap<>(Parcel.class), Collectors.toList()));`),
      text("Such a grouping contains only sizes that occur. A size without items is missing in the map."),
      text("For a table with two keys, put one map inside another. Here a repair order moves from one state to the next:"),
      code("From one state to another", `
enum State { OPEN, IN_WORK, DONE }
enum Step {
    START(State.OPEN, State.IN_WORK),
    FINISH(State.IN_WORK, State.DONE),
    REOPEN(State.DONE, State.OPEN);
    private final State from, to;
    Step(State from, State to) { this.from = from; this.to = to; }

    private static final Map<State, Map<State, Step>> TABLE = new EnumMap<>(State.class);
    static {
        for (Step s : values())
            TABLE.computeIfAbsent(s.from, k -> new EnumMap<>(State.class)).put(s.to, s);
    }
    static Optional<Step> between(State from, State to) {
        return Optional.ofNullable(TABLE.getOrDefault(from, Map.of()).get(to));
    }
}`),
      text("With a two-dimensional array and positions, a new state means changing the table by hand in the right row and column. Here you add one constant."),
      heading("When others want to add constants"),
      text("Nobody can extend an enum, and that is usually good: you know all values. For operations, such as conversions or commands, others may want more. Let the enum implement an interface and use the interface everywhere."),
      code("An interface as the open end", `
interface Conversion { double apply(double x); }
enum Basic implements Conversion {
    KM_TO_MILES { public double apply(double x) { return x / 1.609344; } },
    C_TO_F      { public double apply(double x) { return x * 9 / 5 + 32; } }
}
static <T extends Enum<T> & Conversion> void showAll(Class<T> type, double x) {
    for (T c : type.getEnumConstants()) System.out.println(c + ": " + c.apply(x));
}`),
      text("Another team writes its own enum with `implements Conversion` and calls `showAll(TheirEnum.class, 10)`. The limit means \"an enum that is also a conversion\". A parameter `Collection<? extends Conversion>` is simpler and can mix constants of several enums. The price of this idea: two enums cannot inherit code from each other. Shared code goes into a default method of the interface or into a helper class."),
    ],
    check: {
      question: "Why should each new constant get its rule through an abstract method or a constructor parameter?",
      options: ["It makes the enum smaller", "The compiler then refuses a constant without a rule", "`switch` does not work with enums", "Only abstract methods can use fields"],
      answer: 1,
      why: "A forgotten case is then an error while compiling and not a wrong price later.",
    },
  },
  {
    slug: "labels-and-doc-comments",
    title: "Annotations and documentation comments",
    summary: "Let the compiler check overrides, write a small tool that reads your own annotation, and document what a caller needs.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Two kinds of extra information stand beside your code. Annotations speak to tools and to the compiler. Documentation comments speak to people."),
      heading("Override, always"),
      text("Write `@Override` on each method that is meant to replace one from a parent class or an interface. It catches a typical mistake: `equals(Box other)`, which is a second method and not an override. Without the annotation, nothing warns you, and collections behave strangely."),
      text("You may leave it out in one case: a normal class that fills in an abstract method. The compiler complains there anyway if the method is missing. Writing it does no harm. In an interface that extends another, it shows that you add no new method by accident."),
      heading("Names are not a good signal"),
      text("Before annotations, tools looked at names. All methods beginning with `check` were run, for example. This fails in three ways. A method called `chekPrice` is skipped, and nobody notices. A class with such a name is ignored. And you cannot pass any detail, such as which exception is expected."),
      heading("A label and its reader"),
      text("An annotation is a label with a type. It does nothing alone."),
      code("Two labels", `
@Retention(RetentionPolicy.RUNTIME)          // keep it, so that a program can read it
@Target(ElementType.METHOD)                  // allowed on methods only
@interface Check { }

@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
@interface CheckFails { Class<? extends Throwable>[] value(); }   // with a parameter`),
      text("Annotations such as `@Retention`, which describe other annotations, are called meta-annotations. If you forget `@Retention`, your label is not there when the program runs, and the reader finds nothing."),
      text("A parameter with the name `value` may be given without its name. An array with one element needs no braces: `@CheckFails(ArithmeticException.class)` and `@CheckFails({IOException.class, IllegalStateException.class})` are both fine."),
      code("A tiny test runner", `
static String run(Class<?> type) throws ReflectiveOperationException {
    int good = 0, all = 0;
    for (Method m : type.getDeclaredMethods()) {
        CheckFails wanted = m.getAnnotation(CheckFails.class);
        if (!m.isAnnotationPresent(Check.class) && wanted == null) continue;
        all++;
        try {
            m.invoke(null);                       // for static methods without parameters
            if (wanted == null) good++;
        } catch (InvocationTargetException e) {          // the method itself threw something
            Throwable real = e.getCause();
            if (wanted != null && Arrays.stream(wanted.value()).anyMatch(c -> c.isInstance(real)))
                good++;
        }
    }
    return good + " of " + all;
}`),
      text("If the labelled method throws, reflection wraps the exception in an `InvocationTargetException`. The real one is its cause. If the method is not static or has parameters, `invoke` fails in another way. A good tool reports that as a wrong use of the label."),
      text("If a label may stand several times on one method, mark it with `@Repeatable` and give it a container annotation. The container has a method `value` that returns an array of the labels, and it needs the same `@Retention` and `@Target`. Then take care: with two labels on a method, only the container is present, so `isAnnotationPresent(Check.class)` is false. With a single label, it is the other way round, and the container is missing. Read such labels with `getAnnotationsByType`, which looks into the container, too."),
      text("Most people never write such a tool. But everybody should use the ready-made labels, and nobody should invent new rules with names."),
      heading("An empty interface or a label?"),
      text("An interface without methods is a marker. `Serializable` says \"objects of this class may be saved\". A marker interface is a real type. A method can demand it as a parameter, so a mistake is found by the compiler. Oddly, `ObjectOutputStream.writeObject` takes any `Object` and wastes this chance: the failure comes at run time. An interface can also say exactly for which types it is meant, by extending another one."),
      text("Use an annotation if the mark can stand on methods, fields or packages, or if you work with a framework that uses annotations. Use an interface if you will ever write a method that accepts only marked objects."),
      heading("Documentation that serves the caller"),
      text("Write a comment for every public or protected class, method, constructor and field. It states a contract: what the method does, not how."),
      list(
        "What must be true before the call, and what is true afterwards. Side effects, such as \"starts a thread\".",
        "`@param` and `@return` as short phrases with a noun: \"the number of seats\". `@throws` with \"if\": \"if `row` is negative\".",
        "The first sentence appears in all overviews. It must stand alone. For methods, begin with a verb: \"Returns the number of free seats.\" For classes and fields, use a noun. No two overloads should have the same first sentence.",
        "How safe the class is with threads, and its saved form if it is serializable.",
        "For generic types, each type parameter. For enums, each constant. For annotations, each member. Packages have a file `package-info.java` for this, and modules their `module-info.java`.",
        "If a class is meant to be extended, the section `@implSpec` says which own methods it calls.",
      ),
      code("A complete comment", `
/**
 * Returns the seat at the given position of this row.
 *
 * <p>Takes the same time for each position.
 *
 * @param position position of the seat, counted from 0
 * @return the seat at that position
 * @throws IndexOutOfBoundsException if {@code position < 0 || position >= size()}
 */
Seat seatAt(int position)`),
      text("The text is HTML. So wrap code in `{@code ...}`, and words with `<` or `&` in `{@literal ...}`. The first sentence ends at the first full stop followed by a space. \"Holds the results of Prof. Rao\" would end after \"Prof.\". Since Java 10, you can mark it yourself with `{@summary ...}`."),
      text("Newer versions save work. `{@return the number of seats}` (Java 16) writes both the first sentence and the return part. `{@snippet ...}` (Java 18) shows longer code without tricks. Since Java 23, comments that begin with `///` in each line may use Markdown, so simple backticks replace `{@code ...}`."),
      text("If a method overrides another and has no comment, it takes over the one from there. `{@inheritDoc}` takes over a part. For a word that people should find in the search box of the pages, there is `{@index word}`. If several classes work together, one page about the whole design helps more than many comments. Link to it. The `javadoc` tool checks your comments for mistakes. The compiler does so only with the option `-Xdoclint`. Read the finished pages once, too. A class without a written constructor gets one without a comment, so write it yourself in public classes."),
    ],
    check: {
      question: "Your tool finds no annotated methods, although the label is on several. What is the most likely reason?",
      options: ["Labels work only on classes", "`@Retention(RetentionPolicy.RUNTIME)` is missing", "The methods are too short", "`@Override` is missing"],
      answer: 1,
      why: "Without it, the label is stored in the class file but not visible to the running program.",
    },
  },
  {
    slug: "lambdas-with-taste",
    title: "Lambdas with taste",
    summary: "Write short lambdas, know when a method reference or a class is better, and pick a ready-made interface for your parameters.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("A lambda is a small function without a name. You hand it over like a value. Before, people wrote an anonymous class for the same purpose, with five lines for one idea."),
      heading("Short and self-explaining"),
      code("The same order, three times", `
words.sort(new Comparator<String>() {                      // the old way
    @Override public int compare(String a, String b) {
        return Integer.compare(a.length(), b.length());
    }
});
words.sort((a, b) -> Integer.compare(a.length(), b.length()));
words.sort(Comparator.comparingInt(String::length));`),
      text("Leave out the types of the parameters. The compiler finds them from the generic types around the lambda. This is one more reason against raw types: with a raw `List`, it knows only `Object`, and nothing works. Write a type only if the compiler asks for it or if it makes the line clearer."),
      text("A lambda has no name and no comment. So one line is ideal, and three are the limit. If it is longer or not obvious, move the code into a method with a good name."),
      heading("When a class is still needed"),
      list(
        "The type is an abstract class or an interface with several open methods. A lambda fits only an interface with exactly one.",
        "The function must refer to itself. In a lambda, `this` is the surrounding object. In an anonymous class, it is the object of that class.",
        "The object needs fields of its own.",
      ),
      text("Do not save lambdas with Java serialization. Their inner form differs between Java versions and compilers. If you need a comparator that can be saved, write a private static nested class."),
      heading("Method references"),
      text("If a lambda only passes its parameters on, name the method in its place."),
      code("Count words", `
for (String word : words) count.merge(word, 1, (a, b) -> a + b);
for (String word : words) count.merge(word, 1, Integer::sum);`),
      text("`merge` puts 1 into the map if the key is new. Otherwise it joins the old value and 1 with the function. The second form has less noise, and the reader sees a sum at once."),
      text("There are five kinds:"),
      list(
        "Static method: `Duration::ofMinutes` means `m -> Duration.ofMinutes(m)`.",
        "Method of a fixed object: `start::isBefore` means `t -> start.isBefore(t)`.",
        "Method of the first parameter: `String::length` means `s -> s.length()`.",
        "Constructor: `ArrayList::new` means `() -> new ArrayList<>()`.",
        "Array: `Guest[]::new` means `n -> new Guest[n]`.",
      ),
      text("Take the shorter and clearer form. In a class called `MonthlyInvoiceCalculator`, the lambda `() -> run()` is better than `MonthlyInvoiceCalculator::run`. And `x -> x` is easier than `Function.identity()`. Names of lambda parameters can also explain something that a reference hides."),
      heading("Accept a function"),
      text("Lambdas change how you design. Older code let users extend a class and fill in a step. Today a constructor or method takes a function. The class stays closed, and there is no parent to depend on."),
      text("The package `java.util.function` has 43 interfaces. Six are enough, because the rest follow from them:"),
      list(
        "`UnaryOperator<T>`: one T in, one T out. `String::strip`",
        "`BinaryOperator<T>`: two T in, one T out. `Math::max`",
        "`Predicate<T>`: a T in, yes or no out. `String::isBlank`",
        "`Function<T, R>`: a T in, an R out. `String::length`",
        "`Supplier<T>`: nothing in, a T out. `UUID::randomUUID`",
        "`Consumer<T>`: a T in, nothing out. `report::add`",
      ),
      text("Each has versions for `int`, `long` and `double`, such as `IntPredicate` or `ToLongFunction<T>`. Others take two parameters, such as `BiFunction<T, U, R>`. Use the versions for plain numbers. A `Function<Integer, Integer>` works, but boxes each number, and with many numbers this is very slow."),
      text("A ready-made interface has two gains. Users know it already. And it brings useful methods with it: two predicates can be joined with `and`, and two functions with `andThen`."),
      heading("When to write your own"),
      text("`Comparator<T>` looks just like `ToIntBiFunction<T, T>`. Still it deserves to exist, for three reasons. Think about your own interface if one of them applies:"),
      list(
        "It will be used a lot, and its name explains something.",
        "It has a strong contract: an implementation must keep certain promises.",
        "It gains from its own default methods, as `reversed()` does for comparators.",
      ),
      text("A fourth reason is practical: none of the ready ones can throw a checked exception or take three parameters."),
      code("An own interface with a reason", `
@FunctionalInterface
interface RetryRule {
    /** Returns the pause before the given try, counted from 1, or empty to give up. */
    Optional<Duration> pauseBefore(int attempt);
}`),
      text("`@FunctionalInterface` says what you mean. The compiler reports an error if there is not exactly one open method, and it stops a colleague who adds a second one later."),
      note("Do not offer two methods with the same name that take different functional interfaces at the same position. Callers may then need a cast to say which one they mean."),
    ],
    check: {
      question: "Which method reference fits `t -> opening.isAfter(t)`, where `opening` is a `LocalTime` variable?",
      options: ["`LocalTime::isAfter`", "`isAfter::opening`", "`opening::isAfter`", "`LocalTime::new`"],
      answer: 2,
      why: "The object is fixed when the reference is created. `LocalTime::isAfter` would need two parameters: the object and the other time.",
    },
  },
  {
    slug: "streams-with-taste",
    title: "Streams with taste",
    summary: "Decide between stream and loop, use collectors in place of side effects, choose a good return type, and test before going parallel.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A stream is a sequence of elements that flows through steps. The site has other lessons on how to write one. This lesson is about judgement: when, how much, and what goes wrong."),
      heading("Not everything should be a stream"),
      code("Too much of a good thing, and a good middle", `
// hard to read
files.stream().collect(groupingBy(f -> f.lastIndexOf('.') < 0 ? "none"
        : f.substring(f.lastIndexOf('.') + 1).toLowerCase(), TreeMap::new, counting()));

// the same with a named helper
files.stream().collect(groupingBy(file -> ending(file), TreeMap::new, counting()));`),
      text("Both count file names by their ending. Helper methods are even more important in streams than in loops, because a stream shows neither types nor names for its steps. Choose good names for the lambda parameters. Give a method that returns a stream a plural name, such as `orders()`. Then the first word of the chain says what flows."),
      text("A loop can do things that a lambda cannot: change local variables, leave a method early, skip a round, throw a checked exception. A lambda may only read local variables, and only those that never change. A stream is good at changing all elements in the same way, choosing some, joining them, grouping them or finding one. If both fit, try both, and take the one that you and your colleagues read faster."),
      text("Two traps:"),
      list(
        "`\"Hi\".chars()` is a stream of numbers. `\"Hi\".chars().forEach(System.out::print)` printed `72105` in my test. For text, a normal loop is clearer.",
        "A step does not know the earlier values. If you turned an order into its price, the order is gone. Keep both in a small record, or calculate back.",
      ),
      text("A stream without a last step, such as `toList` or `count`, does nothing at all. And even then steps may be skipped: `list.stream().peek(...).count()` never called my `peek`, because the size of the list was already known."),
      heading("Pure steps"),
      text("The functions in a stream should depend only on their input and change nothing outside. The typical mistake is a loop in disguise:"),
      code("A loop in disguise, and a real stream", `
Map<String, Long> count = new HashMap<>();
words.forEach(w -> count.merge(w.toLowerCase(), 1L, Long::sum));      // changes the outside

Map<String, Long> better = words.stream()
        .collect(groupingBy(String::toLowerCase, counting()));        // says what it is`),
      text("Use `forEach` at the end to show results, not to calculate them. The calculation belongs into a collector, an object that knows how to gather elements. Import the methods of `Collectors` statically, so that the line reads well."),
      list(
        "Lists and sets: `stream.toList()` since Java 16 gives a list that nobody can change. It may contain `null`. The older `Collectors.toList()` promises nothing about whether the list can be changed. If you want a certain kind, say it: `toCollection(ArrayList::new)`.",
        "`toMap(key, value)` throws an `IllegalStateException` if a key comes twice. With a third function, you decide: `maxBy(comparing(Offer::price))` keeps the best offer for each key, `(old, last) -> last` keeps the last. A fourth argument chooses the map.",
        "`groupingBy(f)` makes a map to lists. A second collector works on each group. If you add your own map, it stands in the middle: `groupingBy(f, TreeMap::new, toSet())`.",
        "`partitioningBy` makes two groups, for true and false. Both are always there.",
        "`joining(\", \", \"[\", \"]\")` makes text. If an element contains a comma, nobody can take the text apart again.",
        "`counting`, `summingInt` and `mapping` are meant for the inside of `groupingBy`. For a whole stream, write `stream.count()`.",
      ),
      text("A collector often prepares the next question. With the finished map, the most frequent word is `Collections.max(count.entrySet(), Map.Entry.comparingByValue()).getKey()`. For the ten most frequent, begin a new stream with the keys: `better.keySet().stream().sorted(comparing(better::get).reversed()).limit(10).toList()`."),
      heading("What should a method return?"),
      text("Some callers want to loop, others want a stream. A `Collection` serves both, because it has an iterator and a method `stream()`. So return a collection if the elements are in memory or few."),
      text("A `Stream` cannot stand in a for-each loop, although it has a method `iterator()`. There is a trick, `for (T t : (Iterable<T>) stream::iterator)`, but it is ugly and slow. For the other direction, `StreamSupport.stream(iterable.spliterator(), false)` works."),
      text("If the group is huge but follows a rule, write a small list of your own with `AbstractList`, as in the lesson about interfaces. It calculates each element when asked. Note that `size()` is an `int`, so a collection can report at most about two billion."),
      text("If you cannot know size and content before you have gone through everything, return a stream. A stream that holds an open file must be closed by the caller, so say it in the comment. For lines of a file, `Files.lines` is better than a `Scanner`. It reports a read error, while the `Scanner` just stops as if the file had ended."),
      heading("Parallel, but only with proof"),
      text("`.parallel()` is one word and can make a program slower, wrong or endless. I measured two cases on a machine with four processors."),
      list(
        "Counting the prime numbers up to 3,000,000: 0.9 seconds alone, 0.44 seconds in parallel. Twice as fast, not four times.",
        "Adding 100 numbers, 100,000 times: 4 to 22 milliseconds alone, and 0.7 to 2.6 seconds in parallel. More than a hundred times slower.",
      ),
      text("It pays only if everything fits:"),
      list(
        "The source can be cut into equal parts cheaply: arrays, `ArrayList`, `HashMap`, ranges such as `LongStream.rangeClosed`. Bad: `Stream.iterate`, `LinkedList`, files read by line. `limit` makes it worse, because later elements are calculated for nothing. A collection of your own needs a good `spliterator()`, the method that does the cutting.",
        "The elements lie close together in memory. Arrays of plain numbers are best.",
        "The last step is a cheap summary: `sum`, `min`, `count`, `anyMatch`. Collecting into maps is bad, because joining maps is work.",
        "There is much to do. A rough guide: elements times lines of code per element should be at least 100,000.",
      ),
      text("The functions must also keep strict rules. They must not touch the source or remember anything. For `reduce`, grouping must not matter: (a + b) + c equals a + (b + c). If they break a rule, the sequential result may be right and the parallel one wrong. `forEach` loses the order in parallel, and `forEachOrdered` keeps it."),
      text("All parallel streams share one pool of threads in the program. One bad stream slows down the others. For random numbers in parallel, use a generator that can split, `SplittableRandom`. So measure before and after, with real data, and check that the result is still right."),
    ],
    check: {
      question: "`items.stream().map(Item::price).forEach(p -> total[0] += p)` works. What is the best advice?",
      options: ["Make it parallel", "Use `peek` in place of `forEach`", "Use `mapToLong(Item::price).sum()`", "Nothing, it is good style"],
      answer: 2,
      why: "The step changes something outside. A sum is a ready-made last step, shorter and also right in parallel.",
    },
  },
  {
    slug: "exceptions-as-a-contract",
    title: "Exceptions are part of the contract",
    summary: "Choose the right kind of exception, carry the facts to the reader, keep objects whole after a failure, and never swallow one.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("An exception tells a caller that something did not work. Like the return value, it belongs to the promise of a method."),
      heading("Not for normal work"),
      text("Somebody once thought it was clever to leave a loop like this:"),
      code("Do not do this", `
try {
    int i = 0;
    while (true) total += marks[i++];
} catch (ArrayIndexOutOfBoundsException e) { }`),
      text("The idea was to save the comparison at the end. In fact, it was several times slower in my test. Worse, if a method called inside the loop has a real mistake with an array, the same `catch` hides it, and the total is silently wrong."),
      text("The rule has a second side. Do not force your callers into this style. If a method works only in a certain state, offer a question beside it, as `Iterator` has `hasNext()` next to `next()`. The other way is a special answer: an empty `Optional`. Use the special answer if another thread could change the state between question and call, or if the question would do the whole work twice. Otherwise the question is easier to read, and a forgotten one is noticed at once."),
      heading("Three kinds"),
      list(
        "Checked exception: the caller can do something about it. The compiler makes the caller think. Example: a file is missing.",
        "Runtime exception: somebody broke a rule in the program. Example: a negative index. Nobody should catch it to go on as if nothing had happened.",
        "`Error`: Java itself is in trouble. Do not create subclasses of it. The only one that you throw yourself is `AssertionError`.",
      ),
      text("Never extend `Throwable` directly. It would only confuse. If you are not sure whether callers can recover, choose the runtime kind."),
      text("A checked exception should help with the recovery. If a payment fails because 3.20 is missing, offer a method `missingCents()`. Otherwise people cut the number out of the text, and that breaks with the next version."),
      heading("Do not demand too much"),
      text("A checked exception costs every caller a `try` block, and it does not fit into streams. Two questions decide: could the caller prevent it by using the method well? And is there something useful to do? If the best answer is `throw new AssertionError(e)` or \"print and stop\", take a runtime exception. The burden is largest when it is the only checked exception of the method."),
      text("Two ways to avoid it: return an `Optional`, at the price that you cannot say why it is empty. Or split the method in two, `canPark(car)` and `park(car)`, if no other thread can come between."),
      heading("Use the known ones"),
      text("Readers know the exceptions of Java. They need no new class to load and learn."),
      list(
        "`NullPointerException`: `null` where it is forbidden.",
        "`IndexOutOfBoundsException`: a position outside the range.",
        "`IllegalArgumentException`: any other value that is not acceptable.",
        "`IllegalStateException`: the object is not ready for this call.",
        "`UnsupportedOperationException`: this object does not offer the method.",
        "`ConcurrentModificationException`: a change while someone walks through.",
      ),
      text("Argument or state? If no value at all would have worked, it is the state. If another value would have worked, it is the argument. Do not throw `Exception`, `RuntimeException` or `Error` themselves, because nobody can catch them precisely. Extending a standard one with more details is fine. Choose by what the documentation of the exception says, not only by its name."),
      heading("Speak the language of your level"),
      text("A method that loads a guest list should not throw an `SQLException`. The caller then depends on your database. Catch it and throw one that fits your level, with the old one as the cause."),
      code("Translate and keep the cause", `
Guest guest(int id) {
    try {
        return store.load(id);
    } catch (IOException e) {
        throw new GuestStoreException("cannot load guest " + id, e);
    }
}`),
      text("The report then shows both, with \"Caused by\". Do not translate everything without thinking. It is better to prevent the failure, for example by checking the values first. Sometimes the upper level can solve the problem itself and write a line to the log."),
      heading("Tell what you throw"),
      text("Document each exception with `@throws` and the exact condition, also the runtime ones. Together they describe what must be true before the call. In the method head, `throws` lists only the checked ones, so readers see the difference. Never write `throws Exception`. It says nothing and hides the rest. The `main` method is the one exception. For interfaces, this is most important, because all classes behind it should fail in the same way. If all methods of a class reject `null`, one sentence at the class is enough. The list of runtime exceptions will never be perfect, because methods that you call may throw new ones in a later version. It is still worth the work."),
      text("The message is for the person who searches for the fault, perhaps with only the log. Give the values that led to it."),
      code("Facts in the message", `
final class OverbookedException extends RuntimeException {
    private final int wanted, free;
    OverbookedException(int wanted, int free) {
        super("wanted " + wanted + " seats, free " + free);
        this.wanted = wanted;
        this.free = free;
    }
    int free() { return free; }
}`),
      text("\"Index out of range\" is useless. The two limits and the index tell the story at once. A constructor that takes the facts writes the same good text each time. Do not put passwords or keys into it, because many people see logs. Do not confuse it with a message for users, which must be friendly and in their language."),
      heading("Leave the object whole"),
      text("After a failed call, the object should be as it was before. This is called failure atomicity. There are four ways to reach it:"),
      steps(
        "Make the object unchangeable. Then nothing can be half done.",
        "Check everything before the first change.",
        "If a check is possible only during the work, do first the part that can fail.",
        "Work on a copy and swap at the end, or write steps that undo the change. The last one is mostly for data on disk.",
      ),
      code("The check stands first", `
Ticket takeLast() {
    if (size == 0) throw new IllegalStateException("no tickets left");
    Ticket t = tickets[--size];      // without the check, size would now be -1 for ever
    tickets[size] = null;
    return t;
}`),
      text("It is not always possible or worth the cost. After two threads changed an object without a lock, nobody can promise anything. If a method cannot keep the promise, its comment should say in which state the object is left."),
      heading("Never an empty catch"),
      text("An empty `catch` block is like a fire alarm that you switched off because it was loud. If ignoring is really right, for example when closing a file that you have only read, say why, and show it in the name: `ignored`. Since Java 22, you can write `catch (IOException _)`, and the underscore says \"not used\". Even then, a line in the log is useful, because a failure that happens each night is worth knowing."),
    ],
    check: {
      question: "A method `reserve(int seats)` is called with 5, but the hall is not open yet. Which exception fits?",
      options: ["`IllegalArgumentException`", "`IllegalStateException`", "`UnsupportedOperationException`", "`IndexOutOfBoundsException`"],
      answer: 1,
      why: "No other number would have worked. The state is the problem and not the argument.",
    },
  },
  {
    slug: "giving-resources-back",
    title: "Giving memory and resources back",
    summary: "Find references that keep dead objects alive, close files the safe way, and see why finalizers must go and what a Cleaner can do.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Java collects objects that nobody can reach. Two things are still your job: letting go of objects, and closing what lies outside of memory, such as files, sockets and locks."),
      heading("A stack that forgets nothing"),
      code("Where is the leak?", `
class History {
    private Page[] pages = new Page[16];
    private int size;
    void push(Page p) {
        if (size == pages.length) pages = Arrays.copyOf(pages, 2 * size);
        pages[size++] = p;
    }
    Page pop() {
        if (size == 0) throw new NoSuchElementException();
        return pages[--size];                // the array still points at the page
    }
}`),
      text("All tests pass. But if the history grows to 1,000 pages and shrinks again, the array still holds all 1,000. The collector cannot know that the part above `size` is dead. Each page can hold many other objects. The repair:"),
      code("Clear the place", `
Page p = pages[--size];
pages[size] = null;
return p;`),
      text("A second gain: if somebody uses the place by mistake, there is a clear `NullPointerException`."),
      text("Do not set every variable to `null` now. That only makes the code noisy. The normal way is a small scope: the variable ends, and so does the reference. Be alert in three cases:"),
      list(
        "A class that manages its own memory, like this one, with an array of which only a part is in use.",
        "Caches. People put things in and forget them. If an entry is useful only while its key is used elsewhere, take `WeakHashMap`. More often, entries lose value with time or number. Then limit the size, for example with `LinkedHashMap` and `removeEldestEntry`, let a background task clean up, or use a cache library.",
        "Listeners. Somebody registers and never leaves. Demand a way to unregister, or keep only weak references, which do not hold an object alive.",
      ),
      text("Such leaks show no error for years. A picture of the memory, a heap dump, helps to find them."),
      heading("Closing, the safe way"),
      text("Before Java 7, people closed in a `finally` block. This has a hidden fault."),
      code("Which error do you see?", `
try {
    use(file);           // fails: "use C"
} finally {
    file.close();        // fails too: "close C"
}`),
      text("You see only \"close C\". The first error, the one that matters, is gone. With two resources, the nested blocks also get so ugly that even experts wrote them wrongly."),
      code("Short and complete", `
try (var in = Files.newInputStream(source);
     var out = Files.newOutputStream(target)) {
    in.transferTo(out);
}`),
      text("All that stands in the brackets is closed at the end, the last one first. If the body and `close` both fail, you get the error of the body. In my test, the message was \"use A\", and the errors \"close B\" and \"close A\" were kept as suppressed ones. They appear in the report, and `getSuppressed()` returns them. You may add a `catch` block to the same `try`."),
      text("If you write a class that holds something to be closed, implement `AutoCloseable`. Remember that it is closed, and let each method throw an `IllegalStateException` afterwards. A second `close()` should do nothing."),
      heading("Finalizers: do not use them"),
      text("Older classes have a method `finalize()`, which the collector may call before it frees an object. The idea was a safety net. It failed:"),
      list(
        "Nobody knows when it runs. If you leave closing files to it, the program can run out of open files first.",
        "Perhaps it never runs. So never leave important work to it, such as freeing a lock in a database.",
        "An exception inside is ignored without a word, and the object is left half finished.",
        "It makes creating and freeing objects many times slower.",
        "It opens a security hole. If a constructor throws, the object should not exist. But the finalizer of a hostile subclass gets the half-built object and can keep it. A final class is safe from this. In other old classes, an empty `protected final void finalize()` closed the hole.",
      ),
      text("Finalization has been deprecated for removal since Java 18. Start your program with `--finalization=disabled` to test whether it still depends on it. The library itself has been removing its last ones; Java 27, for example, dropped the one in `ThreadPoolExecutor`. In a class of your own, replace it with `AutoCloseable`."),
      heading("The Cleaner, a net under the rope"),
      text("`java.lang.ref.Cleaner` exists since Java 9. It runs an action when an object can no longer be reached. It has its own thread and no security hole. But it promises neither when nor whether it runs. It has two honest uses: a net for users who forget `close()`, and freeing memory outside Java that is not critical."),
      code("Close by hand, cleaner as a net", `
public final class ScratchFile implements AutoCloseable {
    private static final Cleaner CLEANER = Cleaner.create();

    private record Remover(Path path) implements Runnable {      // must not know the ScratchFile
        public void run() {
            try { Files.deleteIfExists(path); } catch (IOException e) { log(path, e); }
        }
    }

    private final Path path;
    private final Cleaner.Cleanable cleanable;

    public ScratchFile() throws IOException {
        path = Files.createTempFile("scratch", ".tmp");
        cleanable = CLEANER.register(this, new Remover(path));
    }
    public Path path() { return path; }
    @Override public void close() { cleanable.clean(); }         // runs the action at most once
}`),
      text("The action must not refer to the object that it watches. Otherwise the object stays reachable for ever, and the action never runs. So use a static nested class or a record. An inner class without `static` holds a hidden arrow, and a lambda easily catches one, too."),
      text("A user who writes `try (var f = new ScratchFile()) { ... }` never needs the cleaner. If a user forgets it, the file may be deleted some day, or not. At the end of the program, cleaners often do not run at all. `System.gc()` does not change this. It is a request that Java may ignore."),
    ],
    check: {
      question: "An object is no longer used, but its registered cleaning action never runs, even in a long test. What is a likely reason?",
      options: ["Cleaners run only at the end", "The action holds a reference to the object", "The object has no `finalize` method", "`close()` was not declared"],
      answer: 1,
      why: "As long as the action points to the object, the object is reachable and will not be collected.",
    },
  },
  {
    slug: "sharing-data-between-threads",
    title: "Sharing data between threads",
    summary: "See threads miss a change, count wrong and block each other, and learn rules that prevent all three, including late creation.",
    level: "advanced",
    minutes: 14,
    body: [
      text("If two threads use the same data and at least one of them changes it, you need a plan. The best plan is not to share, or to share only what cannot change. This lesson is for the rest."),
      heading("A thread that never stops"),
      code("Runs for ever on my machine", `
static boolean stop;                        // plain field

Thread worker = new Thread(() -> { long i = 0; while (!stop) i++; });
worker.start();
Thread.sleep(1000);
stop = true;`),
      text("You expect the worker to end after one second. In my test, it was still running three seconds later. The compiler inside the JVM, the program that runs your classes, may assume that no other thread changes a plain field. So it reads `stop` once and turns the loop into an endless one."),
      text("A lock therefore has two jobs. It keeps others out, and it makes changes visible. The second job is needed even if each single read or write is whole. So lock both the writing and the reading. A lock on one side only does not help."),
      text("For a single value where only visibility matters, `volatile` is enough. With `static volatile boolean stop`, the worker ended at once."),
      code("volatile does not count", `
static volatile int sold;
sold++;                          // read, add, write: three steps

static final AtomicInteger soldSafely = new AtomicInteger();
soldSafely.incrementAndGet();    // one step`),
      text("Four threads each added 250,000. The `volatile` counter showed 782,948. The atomic one showed 1,000,000. A program that calculates wrong results is worse than one that stops."),
      text("Reading and writing a plain field is always whole, except for `long` and `double`. There, you could in theory see half of each of two values, unless the field is `volatile`. This is no reason to leave out locks for other types."),
      text("To stop a thread, let it look at a `volatile` flag or react to `interrupt()`. The old method `Thread.stop` could leave data half changed. It has thrown an exception since Java 20, and Java 26 removed it."),
      text("If one thread builds an object, hands it over once and never changes it again, only the handing over needs care. Safe ways are a static field with a start value, a `final` field, a `volatile` field, a lock, or a concurrent collection."),
      text("If only one thread is meant to use some data, write that down as well, so that the next person keeps to it. Remember that libraries and frameworks may start threads that you do not see."),
      heading("Too much locking"),
      text("Never give control to unknown code while you hold a lock. Unknown code is a method that others can override, or a function that a caller passed to you."),
      code("The listener is called inside the lock", `
synchronized void sell(int cents) {
    sum += cents;
    for (Listener l : listeners) l.sold(this, cents);
}`),
      text("I tried two listeners. The first removes itself after the third sale. It got a `ConcurrentModificationException`, because the list changed during the loop. The lock did not prevent it. Locks in Java let the same thread in again, so the call back into the object was allowed in the middle of the work. The second listener let a helper thread remove it and waited for the result. The helper could not get the lock, and the listener held it and waited: a deadlock."),
      code("Copy inside, call outside", `
void sell(int cents) {
    List<Listener> copy;
    synchronized (this) {
        sum += cents;
        copy = List.copyOf(listeners);
    }
    for (Listener l : copy) l.sold(this, cents);
}`),
      text("A call outside the lock is an open call. It also lets other threads go on while a listener takes its time. For lists that are read often and changed rarely, `CopyOnWriteArrayList` makes such copies for you. Do as little as possible inside a lock: take it, look, change, release."),
      text("Locks also cost speed, less by the locking itself than by the waiting. When you write a class that can change, you have two choices. Leave out all locks and let the user lock from outside, as `ArrayList` does. Or lock inside, but only if this is clearly better for many threads, as in `ConcurrentHashMap`, which uses many small locks for its parts. If in doubt, take the first and say so in the comment. One case is not free: a static field that methods change must be locked inside, because the users do not know each other."),
      heading("Say how safe your class is"),
      text("The word `synchronized` in a method head is an inner detail and no promise. Say in the class comment which level you offer:"),
      list(
        "Unchangeable: `String`, `LocalDate`.",
        "Safe without help: `ConcurrentHashMap`, `AtomicLong`.",
        "Safe with conditions: single calls are safe, some sequences need a lock. Say which sequences and which lock. With `Collections.synchronizedMap`, you must lock the map yourself while you walk through it.",
        "Not safe: `ArrayList`. The user must lock.",
        "Never safe, not even with a lock from outside. This is a mistake to be repaired, usually a static field without a lock.",
      ),
      text("If a method returns an object whose class the reader cannot see, its comment should say how safe that object is."),
      text("If you lock on `this`, any stranger can lock your object too and stop everybody. This can even be done on purpose. A private lock prevents it:"),
      code("A lock that nobody else can reach", `
private final Object lock = new Object();       // final, so it can never be exchanged
void add(int n) { synchronized (lock) { sum += n; } }`),
      text("This fits classes that are safe without help. It does not fit classes with conditions, because their users must know the lock. For classes that others extend, it is especially good: parent and child cannot disturb each other's locks by accident."),
      heading("Creating something late"),
      text("Normally, create a field at once. Creating it at first use makes the start cheaper and each access a little dearer. It is worth it only if the value is costly and often not needed, or if two classes need each other at the start. Measure both. With several threads, take one of these forms and no invention of your own:"),
      code("Three correct ways", `
// 1. simplest: a lock at each access
synchronized Index index() { if (index == null) index = build(); return index; }

// 2. static field: the inner class is loaded at the first call, and Java does the locking
private static class Holder { static final Index VALUE = build(); }
static Index shared() { return Holder.VALUE; }

// 3. field of an object, called constantly: look, lock, look again
private volatile Index quick;
Index quick() {
    Index i = quick;                 // one read of the volatile field in the usual case
    if (i == null) {
        synchronized (this) {
            i = quick;
            if (i == null) quick = i = build();
        }
    }
    return i;
}`),
      text("In form 3, `volatile` is essential, because the first look happens without the lock. If building it twice does no harm, you may leave out the lock and the second look, but keep `volatile`. `String` goes further and stores its hash in a plain `int` field. That works only since writing an `int` is whole and each thread would calculate the same number. Leave this last form to the library."),
      text("Java is getting a ready-made type for this, called lazy constants. In Java 27, it is still a preview, so do not build on it yet."),
    ],
    check: {
      question: "A field is written under a lock and read without one. What can happen?",
      options: ["Nothing, because writing is the dangerous part", "The program does not compile", "The reader may never see the new value", "The lock is never released"],
      answer: 2,
      why: "Visibility needs the same lock on both sides, or a `volatile` field.",
    },
  },
  {
    slug: "handing-work-to-threads",
    title: "Handing work to threads",
    summary: "Separate tasks from threads, choose between pools and virtual threads, coordinate with ready-made tools, and trust no scheduler.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A thread is a worker. A task is the work. Old programs mixed the two: they wrote `new Thread(...)` for each job. Today you describe the task and let an executor find the worker."),
      heading("Tasks and executors"),
      text("A task is a `Runnable`, or a `Callable` if it returns a value or may throw. An `ExecutorService` runs it."),
      code("Tasks in, results out", `
try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    List<Callable<Integer>> tasks = List.of(() -> count("a.txt"), () -> count("b.txt"));
    int sum = 0;
    for (Future<Integer> f : pool.invokeAll(tasks)) sum += f.get();
}                                            // since Java 19, close() waits for the tasks`),
      text("`invokeAll` waits for all, `invokeAny` for the first success. An `ExecutorCompletionService` gives you results in the order in which they are ready. `newScheduledThreadPool` starts things later or again and again. It replaces the old `Timer`, which has a single thread and dies at the first exception that nobody catches."),
      text("Without `try`, call `shutdown()`. A forgotten pool keeps the program alive. Two failures are silent:"),
      list(
        "If a task that you gave to `submit` throws, you see nothing until you call `get()` on the `Future`.",
        "If a repeated task throws, it is never started again. In my test, a job stopped after its third round without a word. Catch exceptions inside the task and log them.",
      ),
      heading("Which workers?"),
      list(
        "The task mostly waits, for a network or a database: virtual threads. They are final since Java 21. A virtual thread is an object of the JVM that gives its real thread back while it waits.",
        "The task calculates: a fixed pool with about as many threads as processors.",
        "A large calculation that can be cut again and again: a fork-join pool, whose threads take work from each other. Parallel streams use one.",
        "`newCachedThreadPool` creates a new thread whenever none is free. It is handy for small tools. On a busy server, it is dangerous: when all processors are at work, it adds even more threads.",
      ),
      text("Ten thousand tasks that each slept for 100 milliseconds took 0.18 seconds with `Executors.newVirtualThreadPerTaskExecutor()`. With a pool of 200 normal threads, they took 5.1 seconds."),
      text("Virtual threads need new habits:"),
      list(
        "Never keep them in a pool. Make one for each task.",
        "If only ten may use a service at once, do not take a pool of ten. Take a `Semaphore` with ten permits, a counter that lets only so many in.",
        "Do not store costly objects in a `ThreadLocal`, because no thread is used twice.",
        "In Java 21 to 23, a virtual thread that waits inside `synchronized` keeps its real thread busy. This is called pinning. Java 24 removed this. A few cases are left, mainly calls through native code, which is written in another language.",
      ),
      heading("Ready-made meeting points"),
      text("`wait` and `notify` are the building blocks from the first days. Today they are like assembler: you should be able to read them, and rarely write them. Three groups of tools replace them."),
      text("Concurrent collections. Never put your own lock around a `ConcurrentHashMap`. It does not keep others out, it only slows you down. Use its combined methods: `putIfAbsent`, `computeIfAbsent`, `merge`. If the key is usually there, a `get` before is quicker."),
      code("One shared copy of each text", `
private final ConcurrentMap<String, String> known = new ConcurrentHashMap<>();
String shared(String s) {
    String old = known.get(s);
    if (old == null) old = known.putIfAbsent(s, s);
    return old == null ? s : old;
}`),
      text("Queues that wait. A `BlockingQueue` connects producers with consumers. `take()` waits until something is there. The pools use such queues inside."),
      text("Synchronizers, which let threads wait for each other. A `CountDownLatch` opens once after n signals. A `Semaphore` limits the number inside. A `CyclicBarrier` and a `Phaser` let a group meet again and again."),
      code("Start all at once, and measure", `
static long nanosFor(Executor pool, int workers, Runnable work) throws InterruptedException {
    var ready = new CountDownLatch(workers);
    var start = new CountDownLatch(1);
    var done = new CountDownLatch(workers);
    for (int i = 0; i < workers; i++)
        pool.execute(() -> {
            ready.countDown();
            try {
                start.await();
                work.run();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();     // keep the signal for others
            } finally {
                done.countDown();                       // also after a failure
            }
        });
    ready.await();
    long begin = System.nanoTime();
    start.countDown();
    done.await();
    return System.nanoTime() - begin;
}`),
      text("The pool must have at least `workers` threads. With fewer, the first ones wait for others that never get a place. In my test, a pool of 2 with 3 workers waited in vain. For measuring time spans, use `System.nanoTime()`. The clock of `currentTimeMillis()` can be set back."),
      heading("If you must read wait and notify"),
      text("`wait` stands inside `synchronized` and always inside a loop: `while (!condition) lock.wait();`. The test before keeps you from waiting for a signal that has already been given. The test after is needed because a thread can wake up although the condition is false. Another thread was quicker, someone woke all by mistake, or there was no reason at all."),
      text("`notifyAll` is the safe choice. All wake, look, and most go back to sleep. `notify` wakes a single one, and if that is the wrong one, the right one may sleep for ever."),
      heading("Do not lean on the scheduler"),
      text("The operating system decides which thread runs when. Each system does it differently. A program that is right or quick only with a certain order will fail somewhere else."),
      list(
        "Keep the number of threads that want to run close to the number of processors. Waiting threads do not count. Give tasks a sensible size: if they are too small, handing them out costs more than the work.",
        "Do not ask in a circle, \"is it ready now?\" This is busy waiting. It burns a processor that others need. Use a latch or a queue.",
        "`Thread.yield()` and priorities are only wishes. They may help on one machine and harm on another. Do not repair a program with them. Change its structure, so that fewer threads compete.",
      ),
    ],
    check: {
      question: "5,000 requests each call a slow web service, which accepts at most 20 calls at once. What fits best?",
      options: ["A pool of 20 virtual threads", "5,000 normal threads", "One virtual thread per request and a `Semaphore` with 20 permits", "`parallelStream()`"],
      answer: 2,
      why: "Virtual threads are never pooled. The semaphore expresses the real limit.",
    },
  },
  {
    slug: "use-what-exists-and-measure",
    title: "Use what exists, then measure",
    summary: "Prefer the library to your own code, name variables by interface, and treat reflection, native code and tuning as last steps.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Two temptations are strong for good programmers: to write something oneself that already exists, and to make it fast before anyone has noticed that it is slow."),
      heading("The library knows more than you"),
      text("How do you get a random number below n? Many write `Math.abs(random.nextInt()) % n`. It has three faults. If n is a small power of two, such as 8 or 16, the numbers of a simple generator repeat after a while. If n is large, some numbers come more often. And `Math.abs(Integer.MIN_VALUE)` is still negative, because the positive number does not fit, so now and then you get a wrong result."),
      code("Test of the second fault", `
int n = 2 * (Integer.MAX_VALUE / 3), low = 0;
for (int i = 0; i < 1_000_000; i++)
    if (Math.abs(random.nextInt()) % n < n / 2) low++;`),
      text("Half of the numbers should be in the lower half. I got 667,068 of a million. With `random.nextInt(n)`, I got 500,229. You could repair your version with a lot of mathematics. Somebody already has."),
      text("What you gain with a library: the knowledge of experts, the experience of thousands of users, time for your real task, speed that grows with new versions, and code that others recognise."),
      list(
        "Everyone should know `java.lang`, `java.util`, `java.io` with `java.nio.file`, the collections, the streams, and `java.util.concurrent`.",
        "Read what is new in each version. There is `in.transferTo(out)` for copying, `RandomGenerator` as a common face of random generators since Java 17, and `ThreadLocalRandom.current().nextInt(n)` for several threads. For passwords and keys, use `SecureRandom`.",
        "If Java has nothing, look for a good library from others. Only then write your own.",
      ),
      heading("Name the interface"),
      text("If a fitting interface exists, use it as the type of variables, fields, parameters and results: `Set<String> cities = new LinkedHashSet<>();`. The real class appears once, in the constructor call. Later you can change that one word, for example to get another order or more speed."),
      text("Take care when you change it: does the code around depend on a special ability of the old class? A `LinkedHashSet` keeps the order of arrival, and a `HashSet` does not."),
      text("Use the class itself if there is no interface, as with `String`, `BigDecimal` or `Random` in old code. If a family is built from classes, take the most general one that does the job, such as `OutputStream`. And if you need methods that the interface does not have, such as those of `PriorityQueue`, you must name the class. That should be rare."),
      heading("Reflection, in small doses"),
      text("Reflection finds classes, methods and fields by name while the program runs. Frameworks and tools for code need it. The price:"),
      list(
        "The compiler checks nothing. A wrong name fails while customers wait.",
        "The code is long and hard to read.",
        "It is slower. Fifty million calls of `length()` took at most 26 milliseconds directly and about 300 through reflection.",
      ),
      text("If you need a class whose name is known only at run time, create the object with reflection and use it through an interface. All dangers are then in one place."),
      code("Reflection for one moment only", `
static Exporter load(String className) {
    try {
        return Class.forName(className).asSubclass(Exporter.class)
                .getDeclaredConstructor().newInstance();
    } catch (ReflectiveOperationException e) {
        throw new IllegalArgumentException("cannot create exporter " + className, e);
    }
}`),
      text("`ReflectiveOperationException` is the common parent of all the checked exceptions here. `ServiceLoader`, from the lesson on creating objects, often makes even this unnecessary. Another honest use: your code should work with old and new versions of a library, and looks whether a method exists."),
      heading("Native code, almost never"),
      text("Native methods are written in C or a similar language. Once, people used them for speed. Today Java is fast enough for nearly everything. Two reasons are left: something in the operating system that Java does not offer, and a proven library that exists only in C."),
      text("The price is high. One mistake with memory can destroy data or end the whole program. The code runs only on the systems for which you built it. Each crossing of the border costs time. The garbage collector does not see the memory that native code takes. Since Java 22, there is a better bridge than the old JNI: the Foreign Function and Memory API, where you describe the C function in Java. Since Java 24, Java prints a warning when code loads native libraries without permission. The option `--enable-native-access` gives it. Test such code extremely well."),
      heading("Speed comes last, but not everywhere"),
      text("More programs were spoilt by early tuning than by slow code. Write a good program, not a fast one. If it is well divided, you can replace a slow part later without touching the rest."),
      text("Some decisions can hardly be changed later. Think about speed there from the beginning: the interface between modules, the format on the network, and the format on disk."),
      list(
        "A public type that can change forces needless copies. If a method `size()` hands out a changeable object, it must build a new one for every call.",
        "If you extend a class without need, you are tied to its speed for ever.",
        "If your interface names a class and not an interface, you cannot use a faster one later.",
      ),
      text("But do not bend a public design for speed. The slow part below may become quick in the next version, and the bad design stays."),
      text("If it is too slow in the end, go step by step:"),
      steps(
        "Measure first. A profiler shows where the time goes. Nearly always it is in a small part of the code, and nearly always elsewhere than you guess.",
        "Look at the algorithm. If the work grows with the square of the data, no small trick helps.",
        "Change one thing, measure again, and take it back if it did not help.",
        "Measure on each system and Java version that matters to you. For short pieces of code, use JMH, a tool that knows the tricks of the JVM.",
      ),
    ],
    check: {
      question: "You need a random whole number from 0 to 99 in code that several threads run. What do you write?",
      options: ["`Math.abs(new Random().nextInt()) % 100`", "`(int) (System.nanoTime() % 100)`", "`ThreadLocalRandom.current().nextInt(100)`", "`new Object().hashCode() % 100`"],
      answer: 2,
      why: "It is even, never negative, and each thread has its own generator.",
    },
  },
  {
    slug: "objects-as-bytes",
    title: "Objects as bytes: serialization with open eyes",
    summary: "Know what Serializable really promises, control the form of the bytes, and treat reading as a constructor that strangers can call.",
    level: "advanced",
    minutes: 14,
    body: [
      text("Serialization turns a net of objects into bytes, and deserialization turns bytes back into objects. The site has a lesson on why this is dangerous. Here you learn how to live with old code that uses it."),
      heading("First choice: another format"),
      text("Reading such bytes calls `readObject`, and that can create objects of nearly any class on the path. Harmless classes can be combined so that they do harm, and even a tiny stream can keep a processor busy without end. No care in your own classes helps against this. For new systems, use JSON, which people can read, or Protocol Buffers, a small binary form with a fixed plan. Both carry simple data and not arbitrary objects."),
      text("If you must read old streams, never read untrusted ones. In addition, set a filter."),
      code("A list of allowed classes, and limits", `
var filter = ObjectInputFilter.Config.createFilter(
        "maxdepth=20;maxrefs=5000;com.example.tours.*;java.util.ArrayList;java.lang.Object;!*");
in.setObjectInputFilter(filter);`),
      text("The last part, `!*`, refuses everything else. A list of what is allowed is better than a list of what is forbidden, because you do not know tomorrow's attacks. The limits matter as well: a stream of sets inside sets can do its harm with classes that you have allowed. My harmless test with 12 levels was refused by `maxdepth=8`. A filter for the whole program is possible with `-Djdk.serialFilter=...`, and since Java 17, a filter factory can choose one for each stream."),
      heading("What two words promise"),
      text("`implements Serializable` is quickly written, but it binds you."),
      list(
        "The form of the bytes becomes part of your promise. With the standard form, that means all private fields, and hiding them was in vain. You can later map old fields to new ones with `readFields` and `putFields`, but the code becomes ugly.",
        "If you do not declare a `serialVersionUID`, Java calculates one from names, interfaces and members. A new method that is not private is enough to change it, and old data fails with an `InvalidClassException`. So always write `private static final long serialVersionUID = 1L;`. For an existing class without one, ask the tool `serialver` for the old number. Change the number only if you want to break with old data.",
        "Reading is a hidden constructor. It can break your rules and give access to the inside.",
        "With each release, you must test whether new reads old and old reads new.",
      ),
      text("Value classes and collections may be serializable. Active things such as thread pools should not. Interfaces and classes made for extension should rarely be, because they put this load on all children. If the parent is not serializable, it needs a constructor without parameters that the child can reach, or reading fails with \"no valid constructor\". Inner classes should not be serializable, because their hidden fields are not specified. Static nested classes may be."),
      text("If a class that can be extended is serializable, has fields with rules and must not start with empty values, add a private method `readObjectNoData` that throws an `InvalidObjectException`. It covers old streams that do not know your class as a parent."),
      heading("The standard form or your own?"),
      text("The standard form is good if what is stored is also what is meant: a name with two texts. It is bad if it stores the building plan. A list made from linked nodes, with 1,000 short notes, took 16,000 bytes in my test. In its own form, with a number and the texts, it took 9,927. With about 100,000 nodes, the standard form ended in a `StackOverflowError`, because it walks from node to node by recursion. It also binds you to nodes for ever. For a hash table, the standard form is simply wrong, because hashes may differ in the next run."),
      code("The meaning, not the plan", `
private static final long serialVersionUID = 1L;
private transient Deque<String> notes = new ArrayDeque<>();      // transient: not stored

/** @serialData the number of notes (int), then each note, newest first */
private void writeObject(ObjectOutputStream out) throws IOException {
    out.defaultWriteObject();
    out.writeInt(notes.size());
    for (String n : notes) out.writeObject(n);
}
private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
    in.defaultReadObject();
    int count = in.readInt();
    notes = new ArrayDeque<>();
    for (int i = 0; i < count; i++) notes.addLast((String) in.readObject());
}`),
      list(
        "Call the two default methods even if all fields are `transient`. Then a later version can add normal fields without breaking old programs.",
        "Mark every field `transient` that can be calculated, belongs only to this run, or is a pointer into native memory. After reading, such a field is 0, `false` or `null`. Fill it in `readObject` or at first use.",
        "If the other methods of the class lock, `writeObject` must lock in the same way.",
        "Document the form, even for private fields: `@serial` for a field, `@serialData` for the method.",
      ),
      heading("Reading is a public constructor"),
      text("Think of `readObject` as a constructor that takes any bytes. I took a class with opening hours that demands \"from is not after to\", saved 9 to 17, and exchanged the two numbers in the bytes. Reading gave an object from 17 to 9 without any complaint."),
      code("A careful readObject", `
private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
    in.defaultReadObject();
    days = days.clone();                         // first copy what can change
    if (from > to || days.length == 0)           // then check
        throw new InvalidObjectException("bad hours: " + from + " to " + to);
}`),
      text("The copy is needed because a forged stream can contain a second reference to your private array. After reading, a stranger could then change it. The field `days` can no longer be `final`, which is a pity. Call no method here that can be overridden. For rules that concern a whole net of objects, there is `ObjectInputValidation`."),
      text("A quick test: would you offer a public constructor that takes a value for each stored field and checks nothing? If not, you need a careful `readObject` or the next idea."),
      heading("A stand-in, or a record"),
      text("The strongest form writes another object in place of yours: a small private class with only the logical data. Three methods do the work. `writeReplace` returns the stand-in. Its `readResolve` builds the real object with the normal public constructor. And your own `readObject` always throws, so that nobody can slip in a forged original. The site's lesson on the dangers shows the code."),
      text("All rules are then checked in one place, the fields may be `final`, and no tricks with references work. The object that comes back may even have another class. An `EnumSet` saved with 60 constants returns as the larger kind if the enum has grown to 65. There are limits: it does not suit classes that users extend, nor nets in which objects point at each other in a circle. It is also a little slower."),
      text("A record behaves well by itself. Java always reads it through its main constructor. In the same test with exchanged numbers, a record threw an `InvalidObjectException` with my own message. So a record is usually the simplest stand-in, and often it can replace the class."),
      heading("Exactly one object, again"),
      text("If a class promises a single object, reading makes a second. A method `readResolve` that returns the only one repairs this. But then every field with a reference must be `transient`. Otherwise a forged stream can catch the second object before it is replaced. An enum with one constant needs none of this. Use `readResolve` only if the objects are not known when you compile. In a final class, make it private. In a class with children, a protected `readResolve` that the children do not override returns an object of the parent, and the caller gets a `ClassCastException`."),
    ],
    check: {
      question: "A final class with `readObject` checks its fields but does not copy an inner array. What can go wrong?",
      options: ["Nothing, because the check is enough", "The array is empty after reading", "A forged stream can keep a second reference to the array and change it later", "The class no longer compiles"],
      answer: 2,
      why: "Copy first, then check the copy, exactly as in a constructor.",
    },
  },
];
