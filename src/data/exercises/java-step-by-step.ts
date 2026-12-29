import type { ExerciseSet } from "../types";

export const javaStepByStep: ExerciseSet = {
  "java-first-program-by-hand": [
    {
      task: "Write a program `Sum.java` that adds two whole numbers from the command line, so that `java Sum.java 4 38` prints 42. If the user gives another number of words, it prints a hint and ends with the number 2.",
      answer: "The words are texts, so they must be converted with `Integer.parseInt`.",
      code: `
public class Sum {
    public static void main(String[] args) {
        if (args.length != 2) {
            System.err.println("Please give two numbers, for example: 4 38");
            System.exit(2);
        }
        System.out.println(Integer.parseInt(args[0]) + Integer.parseInt(args[1]));
    }
}`,
    },
    {
      task: "In `Bell.java`, write `system` in place of `System` and compile. Then remove a closing bracket. Compare the two messages with the mistakes.",
      answer: "The first message is `package system does not exist`, because Java thinks that a small name before a dot could be a package. The arrow shows the right place. The second is `reached end of file while parsing`: the compiler only notices at the end that something was never closed. So the line in a message is where the compiler noticed the problem, not always where you made it.",
    },
    {
      task: "Why does `java --version` work while `javac --version` is not found?",
      answer: "Then only a runtime is on the search path, or an old one stands first in the list. Install a JDK, and put its `bin` folder at the front of `PATH`.",
    },
  ],
  "java-numbers-to-the-last-bit": [
    {
      task: "Without running it, find the values: `(byte) 130`, `'a' + 'b'`, `(char) ('a' + 2)`, `1 / 2 + 1 / 2.0`.",
      answer: "-126, because 130 - 256 is -126. Then 195, because 97 + 98 are added as numbers. Then `c`. Then 0.5: the first division gives 0, the second 0.5.",
    },
    {
      task: "Write a method `boxes(int items, int perBox)` that says how many boxes are needed, once with `Math.ceilDiv` and once without it.",
      answer: "`return Math.ceilDiv(items, perBox);` or, for positive numbers, `return (items + perBox - 1) / perBox;`. The second form can overflow if `items` is close to the largest `int`.",
    },
    {
      task: "A sensor sends one byte per value, 0 to 255. Your program shows -56 for one of them. What did the sensor send, and what do you write?",
      answer: "200. Java reads a `byte` as -128 to 127. `Byte.toUnsignedInt(b)` or `b & 0xFF` gives 200.",
    },
  ],
  "java-text-under-the-microscope": [
    {
      task: "Write a method that shortens a text to at most n signs and adds `...` if something was cut. It must never cut a sign with two halves.",
      answer: "Count code points and ask for the right position.",
      code: `
static String shorten(String s, int n) {
    if (s.codePointCount(0, s.length()) <= n) return s;
    return s.substring(0, s.offsetByCodePoints(0, n)) + "...";
}`,
    },
    {
      task: "What is wrong with `if (answer == \"yes\")`, and why did the test with `String answer = \"yes\";` pass?",
      answer: "`==` asks for the same object. In the test, both literals come from the pool, so it is the same object. A typed answer is a new object. Write `\"yes\".equals(answer)`, which also works if `answer` is `null`.",
    },
    {
      task: "How many pieces does `\";a;;\".split(\";\")` give, and which?",
      answer: "Two: an empty text and `a`. Empty pieces at the front stay, those at the end are dropped.",
    },
  ],
  "java-input-and-format-patterns": [
    {
      task: "Print a receipt line: the item in 15 places to the left, the count in 4 places to the right, and the price in 10 places with thousands groups and two digits.",
      answer: "`System.out.printf(Locale.ROOT, \"%-15s%4d%,10.2f%n\", item, count, price);`",
    },
    {
      task: "Write a program that adds all numbers of its standard input and ignores other words. Test it with a file and `<`.",
      answer: "Ask with `hasNextDouble` before each reading.",
      code: `
import java.util.*;

public class AddAll {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in).useLocale(Locale.ROOT);
        double sum = 0;
        while (in.hasNext())
            if (in.hasNextDouble()) sum += in.nextDouble();
            else in.next();
        System.out.println(sum);
    }
}`,
    },
    {
      task: "Your program finds `data.txt` in the terminal but not when you start it in the editor. How do you find the reason in one line?",
      answer: "Print `Path.of(\"data.txt\").toAbsolutePath()`. It shows where Java looks. The editor started the program in another folder.",
    },
  ],
  "java-flow-and-array-puzzles": [
    {
      task: "Rewrite the deceptive example so that 0 prints \"sold out\", more than 100 prints \"plenty\", and all others print nothing.",
      answer: "Use braces, or ask in the right order: `if (stock == 0) { print(\"sold out\"); } else if (stock > 100) { print(\"plenty\"); }`, where `print` stands for your output line.",
    },
    {
      task: "In the drawing task, somebody writes `drum[place] = 0;` and leaves out the line with `n--`. What goes wrong?",
      answer: "The hole stays in the drum and can be hit again. Then a 0 appears among the drawn numbers.",
    },
    {
      task: "Extend the calendar so that it takes year and month from the command line.",
      answer: "Read them with `Integer.parseInt(args[0])` and `Integer.parseInt(args[1])`, and start with `LocalDate day = LocalDate.of(year, month, 1)`. Keep the number of the month in a variable, and loop while `day.getMonthValue() == month`. Mark `LocalDate.now()` if it is in this month.",
    },
  ],
  "java-how-classes-are-found": [
    {
      task: "Your folder has `out` with your classes and `lib` with twelve JAR files. Write the command that starts `app.Start`, for Linux and for Windows.",
      answer: "Linux: `java -cp \"out:lib/*\" app.Start`. Windows: `java -cp \"out;lib\\*\" app.Start`.",
    },
    {
      task: "After `new Lamp(\"hall\", 80)`, a colleague's lamp has the level 10. Where do you look first?",
      answer: "In the constructor, for a type name in front of an assignment, such as `int level = l;`. It creates a local variable, and the field keeps its start value.",
    },
    {
      task: "Yesterday, a program worked. Today it stops with a `NoSuchMethodError`, although nobody changed the source. What may have happened?",
      answer: "An older version of a library is found first on the class path, or a JAR was exchanged. `java -verbose:class -cp ... app.Start` prints from which file each class was loaded.",
    },
  ],
  "java-jar-files-in-depth": [
    {
      task: "A program reads `Path.of(\"res/logo.png\")`. It works in the editor and fails for the user, who has only the JAR. Repair it.",
      answer: "Put the picture into the JAR, for example as `quote/logo.png`, and read it with `Quote.class.getResource(\"logo.png\")` or `getResourceAsStream`. A path looks at the disk of the user, where no such file exists.",
    },
    {
      task: "Somebody reports \"class file version 66.0 ... up to 61.0\". Which Java built the JAR, which one runs it, and what are the two ways out?",
      answer: "66 - 44 = 22 built it, 61 - 44 = 17 runs it. Install Java 22 or newer there, or build again with `--release 17`.",
    },
    {
      task: "Build a JAR that starts a class `Hello` in no package, and check the manifest without unpacking the archive to disk.",
      answer: "The class path rules are the same, only without a folder.",
      code: `
javac -d out Hello.java
jar --create --file hello.jar --main-class Hello -C out .
unzip -p hello.jar META-INF/MANIFEST.MF`,
    },
  ],
  "java-which-method-runs": [
    {
      task: "`static void n(String s)` and `static void n(Object o)` exist. What does `n(null)` call? What changes if you add `n(Integer i)`?",
      answer: "`n(String)`, because it is more exact than `Object`. With `n(Integer)` in addition, neither `String` nor `Integer` is more exact, and the call is ambiguous. Write `n((String) null)`.",
    },
    {
      task: "A subclass declares `private int size` although the parent has a protected field `size` that its methods use. What do the users see?",
      answer: "The methods of the parent change the parent's field, and the new methods read the other one, which stays at 0. Two fields exist. Remove the second one.",
    },
    {
      task: "What is printed? `class A { void go(double d) { print(\"A\"); } }`, `class B extends A { void go(int i) { print(\"B\"); } }`, then `A x = new B(); x.go(1);` and `new B().go(1);`",
      answer: "\"A\", then \"B\". The variable `x` has the type `A`, so the compiler knows only `go(double)`, and `B` does not replace it. In the second call, both are candidates, and `int` fits exactly.",
    },
  ],
  "java-records-sealed-types-step-by-step": [
    {
      task: "Write a record `Percent(int value)` that accepts only 0 to 100 and can also be created from a text such as \"35%\".",
      answer: "The check goes into the compact constructor, and the second way calls it.",
      code: `
record Percent(int value) {
    Percent {
        if (value < 0 || value > 100)
            throw new IllegalArgumentException("0 to 100 expected: " + value);
    }
    Percent(String text) { this(Integer.parseInt(text.replace("%", "").strip())); }
}`,
    },
    {
      task: "Add a node `Neg` for a minus sign to the formulas. Which rules belong into `simple`?",
      answer: "`record Neg(Expr inner) implements Expr { }`. In `eval`: `case Neg(Expr i) -> -eval(i, values);`. In `simple`: `case Neg(Neg(Expr i)) -> simple(i);`, because two minus signs cancel out, and after it `case Neg(Expr i) -> new Neg(simple(i));`. The special case must stand first.",
    },
    {
      task: "Why is `record Photo(byte[] data) { }` a poor key for a `HashMap`?",
      answer: "Its `equals` compares the arrays by identity. A photo with the same bytes in another array is not found. The caller can also change the bytes later. Store a `List` or a text such as a checksum, or write `equals`, `hashCode` and copies by hand.",
    },
  ],
  "java-lambdas-and-inner-classes-inside": [
    {
      task: "Write a method `timed` that takes a name and a `Runnable`, runs it, and prints how many milliseconds it took, also if it fails.",
      answer: "The time belongs into `finally`.",
      code: `
static void timed(String name, Runnable work) {
    long start = System.nanoTime();
    try {
        work.run();
    } finally {
        System.out.println(name + ": " + (System.nanoTime() - start) / 1_000_000 + " ms");
    }
}`,
    },
    {
      task: "`log.fine(\"state: \" + dump())` is slow even when fine messages are switched off. Why, and how does a lambda help?",
      answer: "The text is built before `fine` is called. `log.fine(() -> \"state: \" + dump())` hands over the code. The logger runs it only if the message is wanted.",
    },
    {
      task: "A stack trace contains `Report$3.compare` and `Report.lambda$print$0`. What are they?",
      answer: "The first is the method `compare` in the third anonymous class of `Report`. The second is the first lambda, made from code in the method `print`. The line numbers in the trace lead you to the place.",
    },
  ],
  "java-reflection-workshop": [
    {
      task: "Write a method that prints the name and the value of each part, for any record.",
      answer: "Records describe their parts themselves.",
      code: `
static void parts(Record r) throws ReflectiveOperationException {
    for (RecordComponent c : r.getClass().getRecordComponents()) {
        Method reader = c.getAccessor();
        reader.setAccessible(true);
        System.out.println(c.getName() + " = " + reader.invoke(r));
    }
}`,
    },
    {
      task: "Your test runner prints only \"java.lang.reflect.InvocationTargetException\" for each failing test. What is missing?",
      answer: "It must look at `getCause()`, print that exception with its stack trace, and leave out the wrapper.",
    },
    {
      task: "Write a tool that compares two objects of the same class and lists the names of all fields that differ.",
      answer: "Take `a.getClass()`, walk over `getDeclaredFields()` of the class and its parents as in tool 2, skip static fields, call `setAccessible(true)`, and compare `f.get(a)` and `f.get(b)` with `Objects.deepEquals`, which also handles arrays.",
    },
  ],
  "java-plug-ins-and-proxies": [
    {
      task: "Write a method `retrying(T target, Class<T> type, int times)` whose proxy repeats a failed call up to `times` times.",
      answer: "The loop stands in the handler, and the last failure is thrown.",
      code: `
@SuppressWarnings("unchecked")
static <T> T retrying(T target, Class<T> type, int times) {
    InvocationHandler h = (proxy, method, args) -> {
        Throwable last = null;
        for (int i = 0; i < times; i++) {
            try {
                return method.invoke(target, args);
            } catch (InvocationTargetException e) {
                last = e.getCause();
            }
        }
        throw last;
    };
    return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] { type }, h);
}`,
    },
    {
      task: "What must be true for this to be safe in real use?",
      answer: "Repeating must do no harm. Reading twice is fine. Paying twice is not. Such a method should be repeated only for calls that are marked as safe, for example by an annotation that the handler reads with `method.isAnnotationPresent(...)`. A short pause between the tries is also needed.",
    },
    {
      task: "You want to choose an encoder by its class without creating the others. How?",
      answer: "Use the descriptions: `ServiceLoader.load(Encoder.class).stream().filter(p -> p.type().getSimpleName().equals(\"Morse\")).findFirst().map(ServiceLoader.Provider::get)`. Only the chosen one is created.",
    },
  ],
  "java-exceptions-by-the-rules": [
    {
      task: "`list.forEach(p -> Files.delete(p));` does not compile. Why, and what are two ways out?",
      answer: "`forEach` takes a `Consumer`, whose method names no checked exception, and `Files.delete` throws an `IOException`. Write a normal `for` loop, or catch inside the lambda and throw an `UncheckedIOException` with the cause.",
    },
    {
      task: "Write a method `retry(Callable<T> task, int times)` that repeats a task after a failure and throws the last exception, with the earlier ones attached.",
      answer: "`addSuppressed` can be used for this, too.",
      code: `
static <T> T retry(Callable<T> task, int times) throws Exception {
    List<Exception> failures = new ArrayList<>();
    for (int i = 0; i < times; i++) {
        try {
            return task.call();
        } catch (Exception e) {
            failures.add(e);
        }
    }
    Exception last = failures.removeLast();
    failures.forEach(last::addSuppressed);
    throw last;
}`,
    },
    {
      task: "A colleague switches on `-ea` in production, and the program now deletes records that it kept before. What do you suspect?",
      answer: "An assertion that does work, such as `assert store.delete(id);`. Without `-ea`, the line was skipped, so the delete was missing all the time. Move the call out: `boolean done = store.delete(id); assert done;`.",
    },
  ],
  "java-logging-without-a-library": [
    {
      task: "Write the settings so that everything in `shop` is logged from FINE on, but the chatty part `shop.sync` only from WARNING on.",
      answer: "`shop.level = FINE`, `shop.sync.level = WARNING`, and `java.util.logging.ConsoleHandler.level = FINE`. The more exact name wins for its part of the tree.",
    },
    {
      task: "Each INFO message appears twice since you added a console handler. Why, and what are two ways to repair it?",
      answer: "The logger writes to its own handler and passes the message on to the root logger, which has one as well. Call `setUseParentHandlers(false)`, or do not add a handler and configure the existing one.",
    },
    {
      task: "Replace the lines `System.out.println(\"DEBUG \" + basket);` in an old program. Which level, and which form?",
      answer: "`LOG.fine(() -> \"basket \" + basket);`. It is silent by default, costs nearly nothing, and can be switched on later without a new version.",
    },
  ],
  "java-generics-behind-the-curtain": [
    {
      task: "Write a method `filled` that returns a `Slot<T>` with a fresh object inside, without reflection. How do you call it for `StringBuilder`?",
      answer: "Take a maker as the parameter.",
      code: `
static <T> Slot<T> filled(Supplier<? extends T> maker) {
    Slot<T> slot = new Slot<>();
    slot.put(maker.get());
    return slot;
}
Slot<StringBuilder> s = filled(StringBuilder::new);`,
    },
    {
      task: "`javap -p` shows two methods `compareTo` in your class `Version`, although you wrote one. Explain.",
      answer: "You wrote `compareTo(Version)`. `Comparable` demands `compareTo(Object)` after erasure. The second one is the bridge. It casts its argument and calls yours.",
    },
    {
      task: "A method has the head `static <T> List<T> read(String json, Class<T> type)`. Why can nobody use it for a list of `Map<String, Integer>`, and what helps?",
      answer: "There is only one `Map.class`, without the arguments. Offer a second method that takes a `Type`, or a token as shown above: `new Token<Map<String, Integer>>() { }`.",
    },
  ],
  "java-lists-sets-and-queues-inside": [
    {
      task: "Two lists of numbers, a and b. Insert the numbers of b into a, one after each element of a, and the rest at the end. Use iterators.",
      answer: "The cursor of a `ListIterator` does the work.",
      code: `
ListIterator<Integer> into = a.listIterator();
for (Integer x : b) {
    if (into.hasNext()) into.next();
    into.add(x);
}
// a = 1 2 3, b = 10 20 30 40 gives 1 10 2 20 3 30 40`,
    },
    {
      task: "How do you keep the ten largest of a stream of a million numbers without storing them all?",
      answer: "Use a `PriorityQueue` whose head is the smallest. Add each number, and if the size is above ten, call `poll()`. The smallest leaves each time, and ten large ones stay.",
    },
    {
      task: "Somebody loops with `for (int i = 0; i < list.size(); i++) if (bad(list.get(i))) list.remove(i);`. No exception appears, but some bad ones stay. Why?",
      answer: "After a removal, the next element moves to place i, and the loop goes on with i + 1. So the neighbour is skipped. Use `removeIf`, or walk backwards.",
    },
  ],
  "java-maps-and-views-inside": [
    {
      task: "Count how often each word occurs in a list, and print the words alphabetically with their counts.",
      answer: "One line for counting, and a sorted map for the order: `Map<String, Integer> count = new TreeMap<>(); for (String w : words) count.merge(w, 1, Integer::sum); count.forEach((w, n) -> System.out.println(w + \" \" + n));`",
    },
    {
      task: "A method returns `Collections.unmodifiableList(members)`. A caller keeps the result and wonders that it changes after some minutes. Explain and repair.",
      answer: "It is a window. New members appear in it. If the caller should get a fixed picture, return `List.copyOf(members)`. If a live view is wanted, say so in the comment.",
    },
    {
      task: "Delete all entries of a map whose key stands in a list of blocked names, and tell how many were deleted.",
      answer: "`int before = map.size(); map.keySet().removeAll(new HashSet<>(blocked)); int deleted = before - map.size();`. The `HashSet` makes the many lookups quick.",
    },
  ],
  "java-threads-that-wait-and-hang": [
    {
      task: "A colleague writes `catch (InterruptedException e) { }` inside a loop that runs for ever. Why can this thread not be stopped any more?",
      answer: "The exception clears the flag. The empty block forgets the request, and the loop goes on as if nothing had happened. Leave the loop in the `catch` block, or set the flag again and check it in the head of the loop.",
    },
    {
      task: "In the store, 10 shelves have 100 boxes each. You add 5 more shelves with 40 boxes each, with a thread for each. What is the largest number per move that can never lead to a standstill?",
      answer: "There are 1,200 boxes on 15 shelves, which is 80 on average. At least one shelf always has 80 or more. So up to 80 per move, at least one thread can go on. With 81, all shelves could have exactly 80, and everybody waits.",
    },
    {
      task: "Write the head of a method that takes the locks of two shelves without danger of a circle.",
      answer: "Take the one with the smaller number first, whatever the direction of the move.",
      code: `
void lockBoth(int from, int to) {          // from and to must be different
    locks[Math.min(from, to)].lock();
    locks[Math.max(from, to)].lock();
}`,
    },
  ],
  "java-workers-queues-and-futures": [
    {
      task: "A shop counts visitors with `if (!map.containsKey(day)) map.put(day, 0); map.put(day, map.get(day) + 1);` in a `ConcurrentHashMap`. What goes wrong, and what is the short form?",
      answer: "Between the calls, other threads can write, so visitors get lost. The short form does it in one step: `map.merge(day, 1, Integer::sum)`.",
    },
    {
      task: "The four packers stop, but one last piece stays on the belt. Why, and is this a problem?",
      answer: "The last packer puts it back as well. This does no harm if the belt is thrown away afterwards. If you want to use it again, remove the piece first. Another way is to put in one last piece for each packer, and nobody puts it back.",
    },
    {
      task: "Your `PrimeCount` uses the limit 1 instead of 10,000. The result is right. What changes?",
      answer: "The program makes millions of small task objects. Managing them costs more than the calculation itself. The pieces should be large enough that this cost does not matter, but there should be clearly more pieces than cores.",
    },
  ],
  "java-start-other-programs": [
    {
      task: "You start `new ProcessBuilder(\"convert-photo \" + name)`, and Java says that it cannot run the program. Repair it.",
      answer: "Give the name and the argument separately: `new ProcessBuilder(\"convert-photo\", name)`. This also works for names with spaces.",
    },
    {
      task: "Your program starts `sort`, writes three lines to it, and then hangs while reading. What is missing?",
      answer: "The writer was not closed. `sort` still waits for more lines. Put the writer in a `try` with resources that ends before you start reading.",
    },
    {
      task: "A tool runs for a minute and should appear in the console as if the user had started it. Which single call do you need, and what do you do at the end?",
      answer: "Call `inheritIO()` on the builder. After `start()`, call `waitFor()` and look at the exit code.",
    },
  ],
  "java-write-an-annotation-processor": [
    {
      task: "Your mark has no `@Retention`, and at run time `getAnnotation` always gives `null`. Explain why, and repair it.",
      answer: "Without `@Retention`, the mark lives in the class file but is hidden from the running program. Write `@Retention(RetentionPolicy.RUNTIME)` before the definition.",
    },
    {
      task: "Extend the check: `@Limits(min = 50, max = 10)` makes no sense and should be a compiler error.",
      answer: "In the loop, read the mark of the element. If the smaller number is too large, report it and take the next element.",
      code: `
var l = e.getAnnotation(Limits.class);
if (l.min() > l.max()) {
    processingEnv.getMessager().printMessage(
            Diagnostic.Kind.ERROR, "min is larger than max", e);
    continue;
}`,
    },
    {
      task: "After an update from Java 21 to Java 25, a project cannot find a class that no person ever wrote. Give two ways to repair the call of `javac`.",
      answer: "Name the processor with `-processor`, or give its place with `--processor-path`. A third way is `-proc:full`, which switches the old search on again.",
    },
  ],
  "java-modules-built-by-hand": [
    {
      task: "A library exports `shop.api`. A class in `shop.api.detail` is public, but you cannot import it. Is this a mistake in your module?",
      answer: "No. Only `shop.api` is exported, and names below it do not count. The makers want to keep the detail for themselves. Look for another way in the exported package.",
    },
    {
      task: "Your program worked on the class path. On the module path, it stops with a message about one package in two modules. What is the cause?",
      answer: "Two JARs contain the same package. On the class path, the first one won. As modules, they are not allowed together. Update the libraries, since newer versions often solve this. Until then, stay on the class path.",
    },
    {
      task: "Write the description of a module `shop.report`. It needs `java.sql`, shows `shop.report`, and lets only the module `shop.test` use `shop.report.parts`.",
      answer: "Each line speaks about one thing.",
      code: `
module shop.report {
    requires java.sql;
    exports shop.report;
    exports shop.report.parts to shop.test;
}`,
    },
  ],
  "java-draw-and-drag-with-the-mouse": [
    {
      task: "Your friend paints each new table directly in `mousePressed` with `getGraphics()`. It appears, but it is gone after the window was made larger. Explain.",
      answer: "Swing paints the whole component again when the size changes, and it only calls `paintComponent`. This method knows nothing about the table. Store the table in a list and call `repaint()`.",
    },
    {
      task: "Keep the tables inside the floor while they are dragged. Which line do you change?",
      answer: "Limit the new middle before it is used, in `mouseDragged`.",
      code: `
double x = Math.clamp(e.getX() + dx, R, getWidth() - R);
double y = Math.clamp(e.getY() + dy, R, getHeight() - R);`,
    },
    {
      task: "Two tables lie partly on top of each other. The user presses in the common part, and the lower one moves. What is wrong?",
      answer: "The search starts at the beginning of the list, where the lowest one stands. Search from the end, or bring the pressed table to the end of the list. The second way also paints it on top.",
    },
  ],
  "java-forms-dialogs-and-keys-in-swing": [
    {
      task: "After a click on Cancel, a program saves the changed address all the same. In which line would you look first?",
      answer: "Where the answer is made. It must depend on a flag that only the OK button sets. Perhaps the program reads the fields without looking at the flag, or the flag is not set back to `false` before the next question.",
    },
    {
      task: "What does your `PairLayout` do with a fifth, single part, and how could you show it across the full width?",
      answer: "The loop needs pairs, so the last part gets no bounds and stays invisible. After the loop, check whether the number of parts is odd. If so, give the last one `in.left` as its start and the full inner width. The preferred height must then grow as well, and `leftWidth` should leave this part out.",
    },
    {
      task: "The item \"Delete\" is switched off in `menuSelected` when nothing is chosen in the list. Its accelerator still works. Repair it.",
      answer: "Do not wait for the menu. Add a listener to the list, and call `deleteAction.setEnabled(...)` at each change of the choice. Menu, button and key all use the same action, so all of them follow.",
    },
  ],
};
