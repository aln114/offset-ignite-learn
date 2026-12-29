For Java 21 and 25. Each block in Java can be copied into the method `main` of the first example, unless it says something else. All of them were compiled and run.

## One file to run

```java Main.java
public class Main {
    private static final int PASS_MARK = 40;

    public static void main(String[] args) {
        int mark = 72;
        String name = args.length == 0 ? "Guest" : args[0];
        System.out.println(name + ": " + (mark >= PASS_MARK ? "Pass" : "Retry"));
    }
}
```
```bash Compile and run it
javac Main.java
java Main "Asha Rao"
# Asha Rao: Pass

java Main.java "Asha Rao"   # both steps at once
```

```java Put these above the class, and all examples below will compile
import java.io.*;
import java.math.*;
import java.nio.file.*;
import java.time.*;
import java.time.format.*;
import java.time.temporal.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.regex.*;
import java.util.stream.*;
```

::: flow | The same class file runs on Windows, Linux and Mac, because each has its own JVM.
a 0,0 box Main.java
b 1,0 box Main.class
c 2,0 strong JVM
d 3,0 box Your program runs
a > b : javac
b > c : java
c > d
:::

~ `public` :: Everybody may use it. The file must have the name of the public class
~ `static` :: Belongs to the class, so no object is needed
~ `void` :: Gives nothing back
~ `String[] args` :: The words behind the class name on the command line
~ `// text` and `/* text */` :: Comments, for one line and for several
~ `/** text */` :: Javadoc: explains a class or method to those who use it

~ JDK :: All tools to write Java, with the compiler `javac`
~ JVM :: The program that runs the compiled bytecode
~ JRE :: The JVM and the library, but no compiler. Today you normally install only the JDK
~ Garbage collector :: Frees the memory of objects that nobody can reach any more

> In Java 25, a small program can be only `void main() { IO.println("Ready"); }`.

## Types

| Type | Size | Values | Example |
| `byte` | 8 bits | -128 to 127 | `byte level = 3;` |
| `short` | 16 bits | -32,768 to 32,767 | `short count = 500;` |
| `int` | 32 bits | about -2.1 to 2.1 billion | `int rank = 42;` |
| `long` | 64 bits | about 9 with 18 zeros behind it | `long n = 3_000_000_000L;` |
| `float` | 32 bits | about 7 exact digits | `float rate = 1.5f;` |
| `double` | 64 bits | about 15 exact digits | `double mean = 83.25;` |
| `char` | 16 bits | one character | `char grade = 'A';` |
| `boolean` | | `true` or `false` | `boolean paid = false;` |

~ Everything else :: Is an object, such as `String`, an array or your own class. A variable then holds a reference, or `null`
final int limit = 10; :: Cannot be given another value
var list = new ArrayList<String>(); :: The compiler finds the type. Only for variables inside a method
~ Local, instance, static :: A variable in a method, a field of each object, and one field for the whole class
~ Start values :: Fields start with `0`, `false` or `null`. A variable in a method has no value until you give it one
~ Names :: Letters, digits, `_` and `$`, but no digit first. `myVar` and `MyVar` are different. Words of the language, such as `class`, are not allowed

### From one type to another

::: flow | Along the arrows, Java converts by itself. char also becomes an int by itself. Against the arrows, you must write a cast.
a 0,0 box byte
b 1,0 box short
c 2,0 box int
d 2,1 box long
e 1,1 box float
f 0,1 box double
a > b
b > c
c > d
d > e
e > f
:::

```java Casts
double wide = 45;                       // 45.0, by itself
int cut = (int) -45.9;                  // -45, the fraction is cut off
System.out.println(7 / 2);              // 3, because both are int
System.out.println((double) 7 / 2);     // 3.5
long area = 50_000L * 50_000;           // the L avoids an overflow
```
```java Text and numbers
int number = Integer.parseInt("42");
double price = Double.parseDouble("3.14");
String text = String.valueOf(42);
int code = 'A';                         // 65
Integer boxed = 7;                      // the object for an int
```

## Operators

From top to bottom: what is higher is calculated first.

| Operators | For |
| `x++` `x--` | Use the value, then change it |
| `++x` `--x` `-x` `!x` `~x` `(int) x` | Change first, minus, not, turn all bits round, cast |
| `*` `/` `%` | Times, divided by, rest |
| `+` `-` | Plus and minus. `+` also joins text |
| `<<` `>>` `>>>` | Move bits |
| `<` `<=` `>` `>=` `instanceof` | Compare |
| `==` `!=` | Equal, not equal |
| `&`, then `^`, then `|` | And, either-or, or, for bits |
| `&&`, then `||` | And, or. The right side is skipped if the left side decides |
| `a ? b : c` | If `a`, then `b`, else `c` |
| `=` `+=` `-=` `*=` `/=` `%=` | Give a value |

```java Watch out
System.out.println(-7 / 2);             // -3, towards zero
System.out.println(-7 % 2);             // -1
System.out.println("Sum: " + 2 + 3);    // Sum: 23
System.out.println("Sum: " + (2 + 3));  // Sum: 5
int i = 5;
System.out.println(i++ + " " + ++i);    // 5 7
```
```java Bits
System.out.println(5 & 3);    // 1:  101 and 011
System.out.println(5 | 3);    // 7
System.out.println(5 ^ 3);    // 6
System.out.println(~5);       // -6
System.out.println(5 << 1);   // 10, times 2
System.out.println(5 >> 1);   // 2, divided by 2
```

> Java has no `!==`. That is JavaScript.

## Numbers

Math.max(5, 10), Math.min(5, 10) :: 10, 5
Math.pow(2, 3), Math.sqrt(16) :: 8.0, 4.0. Both give a `double`
Math.abs(-10) :: 10
Math.ceil(4.1), Math.floor(4.9) :: 5.0, 4.0
Math.round(2.5), Math.round(-2.5) :: 3, -2
Math.addExact(a, b) :: Throws an exception if the result does not fit. Normal `+` then silently gives a wrong number
Math.floorMod(-7, 3) :: 2. It is never negative here, while `-7 % 3` is -1
new Random().nextInt(6) + 1 :: A die: 1 to 6
new BigDecimal("0.10") :: Exact, so right for money. Give it text, not a `double`

## Input and output

System.out.print("a"); :: Write, and stay on the line
System.out.println("a"); :: Write, and go to the next line
System.out.printf("%s: %d, %.2f%n", name, 40, 3.14159); :: With places to fill: `%s` text, `%d` whole number, `%.2f` two digits after the point, `%n` new line, `%%` a percent sign
~ `\n` `\t` `\"` `\\` :: In text: new line, tab, quote, backslash

```java Read from the keyboard
Scanner in = new Scanner(System.in);
System.out.print("Name: ");
String name = in.nextLine().strip();
System.out.print("Mark: ");
try {
    int mark = Integer.parseInt(in.nextLine().strip());
    System.out.println(name + " has " + mark);
} catch (NumberFormatException e) {
    System.out.println("That is not a whole number");
}
```
```java Read many lines quickly
BufferedReader reader =
    new BufferedReader(new InputStreamReader(System.in));
String line;
while ((line = reader.readLine()) != null) {
    System.out.println("> " + line);
}
```

> `nextInt()` leaves the end of the line behind. The next `nextLine()` then gives empty text. So read whole lines, and turn them into numbers yourself.

## Decide

```java if
int x = 0;
if (x > 0) {
    System.out.println("positive");
} else if (x < 0) {
    System.out.println("negative");
} else {
    System.out.println("zero");
}
String kind = x % 2 == 0 ? "even" : "odd";
```
```java switch that gives a value
String day = "Sat";
String plan = switch (day) {
    case "Sat", "Sun" -> "rest";
    case "Fri" -> {
        System.out.println("Nearly there");
        yield "short day";
    }
    default -> "work";
};
```
```java switch, the older form
int month = 2;
switch (month) {
    case 2:
        System.out.println("28 or 29 days");
        break;              // without it, the next case runs too
    default:
        System.out.println("30 or 31 days");
}
```
```java Ask for the type
Object thing = "Hello";
if (thing instanceof String s && s.length() > 3) {
    System.out.println(s.toUpperCase());
}
String info = switch (thing) {
    case Integer n when n > 100 -> "large number";
    case Integer n -> "number " + n;
    case String t -> "text " + t;
    default -> "something else";
};
```

## Repeat

```java Four loops
for (int i = 0; i < 3; i++) {
    System.out.println(i);          // 0 1 2
}
for (String name : List.of("Mina", "Tom")) {
    System.out.println(name);
}
int count = 0;
while (count < 3) {
    count++;
}
do {
    count--;                        // runs at least once
} while (count > 0);
```
```java Leave early
int[] marks = {30, -1, 40, -2, 99};
int total = 0;
for (int mark : marks) {
    if (mark == -2) break;          // stop the loop
    if (mark == -1) continue;       // go to the next one
    total += mark;
}
System.out.println(total);          // 70

outer:
for (int row = 0; row < 3; row++) {
    for (int col = 0; col < 3; col++) {
        if (row * col == 1) break outer;   // leave both loops
    }
}
```

## Arrays

::: cells | An array has a fixed length. The first index is 0, and the last one is length - 1.
marks = 30 72 91* 45 ; 0@0 1@1 2@2 3@3
:::

```java One row
int[] marks = {30, 72, 91, 45};
int[] empty = new int[5];              // five zeros
System.out.println(marks[2]);          // 91
System.out.println(marks.length);      // 4, without brackets
int[] sorted = marks.clone();          // a copy
Arrays.sort(sorted);
System.out.println(Arrays.toString(sorted));      // [30, 45, 72, 91]
System.out.println(Arrays.equals(marks, sorted)); // false
System.out.println(Arrays.stream(marks).sum());   // 238
```
```java Rows and columns
int[][] grid = {{1, 2}, {4, 5, 6}};
System.out.println(grid[1][2]);        // 6: row 1, column 2
for (int[] row : grid) {
    for (int value : row) {
        System.out.print(value + " ");
    }
    System.out.println();
}
System.out.println(Arrays.deepToString(grid));
```

> `int[] b = a;` copies no numbers. Both names then mean the same array.

## Text

With `String s = "Hello";`:

s.length(), s.charAt(1) :: 5, `'e'`
s.substring(1, 3) :: `"el"`. The end does not belong to it
s.indexOf("l"), s.indexOf("x") :: 2, and -1 for "not there"
s.contains("ell"), s.startsWith("He") :: `true`, `true`
s.equals("hello"), s.equalsIgnoreCase("hello") :: `false`, `true`
s.replace("l", "L") :: `"HeLLo"`. `s` itself does not change. Keep the result
s.toUpperCase(), s.toLowerCase() :: `"HELLO"`, `"hello"`
" a ".strip(), " ".isBlank() :: `"a"`, `true`
"a,b".split(",") :: An array with `"a"` and `"b"`
String.join("-", "a", "b") :: `"a-b"`
"ab".repeat(2) :: `"abab"`
"%s is %d".formatted("Mina", 30) :: `"Mina is 30"`
"Mina".compareTo("Tom") :: Less than 0, because Mina comes first

```java Compare text with equals
String a = "Java";
String b = new String("Java");
System.out.println(a == b);              // false: two objects
System.out.println(a.equals(b));         // true: the same text
System.out.println(Objects.equals(a, null)); // false, and no error
```
```java Build text in a loop
StringBuilder builder = new StringBuilder();
for (int i = 1; i <= 3; i++) {
    builder.append(i).append(' ');
}
System.out.println(builder.reverse());   // " 3 2 1"

String json = """
    { "name": "Mina" }
    """;
```

`StringBuffer` is the old form of `StringBuilder` for several threads. You hardly ever need it.

### Patterns (regular expressions)

```java Search with a pattern
Pattern pattern = Pattern.compile("(\\w+)@(\\w+\\.\\w+)");
Matcher matcher = pattern.matcher("To mina@example.com and tom@example.org");
while (matcher.find()) {
    System.out.println(matcher.group(1) + " at " + matcher.start());
}
```
```java Short forms
System.out.println("2026".matches("\\d{4}"));       // true
System.out.println("a1b22".replaceAll("\\d+", "#")); // a#b#
String safe = Pattern.quote("1+1");   // nothing in it is special
```

| Pattern | Fits |
| `.` | Any character |
| `\d` `\w` `\s` | A digit, a letter or digit or `_`, a space |
| `[abc]` `[^abc]` | One of these, none of these |
| `a*` `a+` `a?` `a{3}` | Any number, at least one, none or one, exactly three |
| `^` `$` | Start, end |
| `(ab)` | A group, for later use |

In Java text, write each backslash twice: `"\\d"`.

## Methods

```java In the class, not inside main
static int add(int a, int b) {
    return a + b;
}

static double add(double a, double b) {   // overloading: other types
    return a + b;
}

static int sum(int... numbers) {          // any number of values
    return Arrays.stream(numbers).sum();
}

static long factorial(int n) {            // recursion
    if (n < 0 || n > 20) throw new IllegalArgumentException("Use 0 to 20");
    return n == 0 ? 1 : n * factorial(n - 1);
}
```

~ Overloading :: The same name with other parameters. Another return type alone is not enough
~ Passing values :: Java always copies the value. For an object, that is the reference. So a method can change your list, but it cannot give your variable another list

## Classes

```java A class
class Student {
    private final String name;
    private final List<Integer> marks = new ArrayList<>();

    Student(String name) {               // constructor
        this.name = name;
    }

    void addMark(int mark) {
        marks.add(mark);
    }

    double average() {
        return marks.stream().mapToInt(m -> m).average().orElse(0);
    }

    @Override
    public String toString() {
        return name + " " + marks;
    }
}
```
```java Inheritance and interfaces
interface Animal {
    String sound();
    default String speak() { return "It says " + sound(); }
}

class Dog implements Animal {
    protected final String name;
    Dog(String name) { this.name = name; }
    @Override public String sound() { return "woof"; }
}

class Puppy extends Dog {
    Puppy(String name) { super(name); }
    @Override public String sound() { return "wiff"; }
}
```
```java Short classes for data
record Person(String name, int age) {
    Person {                              // checks every new object
        if (age < 0) throw new IllegalArgumentException("age");
    }
}

enum Level { LOW, MEDIUM, HIGH }

sealed interface Shape permits Circle, Square {}
record Circle(double radius) implements Shape {}
record Square(double side) implements Shape {}
```
```java Use them
Animal pet = new Puppy("Rex");
System.out.println(pet.speak());          // It says wiff
Person mina = new Person("Mina", 30);
System.out.println(mina.name());          // Mina
System.out.println(mina.equals(new Person("Mina", 30)));  // true
System.out.println(Level.valueOf("LOW").ordinal());       // 0
```

| Word | Meaning |
| Encapsulation | Fields are `private`. Others go through methods |
| Inheritance | `extends`: a class takes over from one other class |
| Polymorphism | The object decides which method runs, not the type of the variable |
| Abstraction | `interface` or `abstract class`: what it can do, not how |
| Constructor | Runs with `new`. If you write none, Java adds one without parameters |

### Who may see it

| | Same class | Same package | Subclass elsewhere | Everybody |
| `private` | yes | | | |
| nothing written | yes | yes | | |
| `protected` | yes | yes | yes | |
| `public` | yes | yes | yes | yes |

~ `final` :: A class that nobody may extend, a method that nobody may override, or a variable that keeps its value
~ `finally` :: The block that always runs after `try`
~ `finalize()` :: Old and marked for removal. Do not use it. Use `try` with resources

## Collections

::: flow | The most used ones. Dashed boxes are the classes that you create with new. Each belongs to the interface above it.
i 1,0 box Collection
l 0,1 box List
q 1,1 box Queue, Deque
s 2,1 box Set
m 3,1 box Map
al 0,2 soft ArrayList
ad 1,2 soft ArrayDeque
hs 2,2 soft HashSet
hm 3,2 soft HashMap
pq 1,3 soft PriorityQueue
ts 2,3 soft TreeSet
tm 3,3 soft TreeMap
l > i
q > i
s > i
al ..> l
ad ..> q
hs ..> s
hm ..> m
:::

A `Map` is not a `Collection`, because it holds pairs.

| Class | Take it when |
| `ArrayList` | You want a list in order. Nearly always the right one |
| `LinkedList` | Hardly ever. `ArrayDeque` is faster at both ends |
| `HashSet` | Each value once, order does not matter |
| `LinkedHashSet`, `LinkedHashMap` | The same as `HashSet` and `HashMap`, but they keep the order in which you put things in |
| `TreeSet`, `TreeMap` | Always sorted |
| `HashMap` | Find a value by its key |
| `ArrayDeque` | A queue or a stack. Better than the old class `Stack` |
| `PriorityQueue` | Always take the smallest first |
| `ConcurrentHashMap` | Several threads use the map |

```java List
List<Integer> list = new ArrayList<>(List.of(7, 9, 1));
list.add(4);
System.out.println(list.get(0) + " " + list.size()); // 7 4
list.set(0, 8);
list.remove(1);                      // by index: removes 9
list.remove(Integer.valueOf(1));     // by value: removes 1
list.sort(Comparator.reverseOrder());
System.out.println(list);            // [8, 4]
List<Integer> fixed = List.copyOf(list);  // nobody can change it
```
```java Map
Map<String, Integer> ages = new HashMap<>();
ages.put("Mina", 30);
System.out.println(ages.get("Tom"));              // null
System.out.println(ages.getOrDefault("Tom", 0));  // 0
ages.merge("Mina", 1, Integer::sum);              // 31
ages.computeIfAbsent("Asha", key -> 25);
for (Map.Entry<String, Integer> entry : ages.entrySet()) {
    System.out.println(entry.getKey() + " " + entry.getValue());
}
ages.forEach((name, age) -> System.out.println(name + " " + age));
```
```java Queue, stack, smallest first
Deque<String> queue = new ArrayDeque<>();
queue.offerLast("a");
queue.offerLast("b");
System.out.println(queue.pollFirst());   // a: first in, first out
Deque<String> stack = new ArrayDeque<>();
stack.push("a");
stack.push("b");
System.out.println(stack.pop());         // b: last in, first out
Queue<Integer> smallest = new PriorityQueue<>(List.of(5, 1, 3));
System.out.println(smallest.poll());     // 1
```
```java Remove while you walk
List<Integer> numbers = new ArrayList<>(List.of(1, 2, 3, 4));
numbers.removeIf(n -> n % 2 == 0);       // the short way
Iterator<Integer> it = numbers.iterator();
while (it.hasNext()) {
    if (it.next() > 2) it.remove();
}
System.out.println(numbers);             // [1]
```

> An object that you use as a key, or put into a `HashSet`, needs `equals` and `hashCode`. A `record` has both.

## Streams

::: flow | A stream reads from a source, changes or drops elements, and ends with one result.
a 0,0 box list.stream()
b 1,0 box filter
c 2,0 box map
d 3,0 strong toList
a > b
b > c
c > d
:::

```java The steps in the middle
List<String> names = List.of("Mina", "Tom", "Asha", "Tim", "Tom");
List<String> result = names.stream()
    .filter(name -> name.length() == 3)   // keep some
    .distinct()                           // each once
    .map(String::toUpperCase)             // change each
    .sorted()
    .limit(10)
    .toList();
System.out.println(result);               // [TIM, TOM]
```
```java The last step
List<Integer> numbers = List.of(3, 8, 5);
int total = numbers.stream().mapToInt(n -> n).sum();        // 16
int product = numbers.stream().reduce(1, (a, b) -> a * b);  // 120
Optional<Integer> largest = numbers.stream().max(Integer::compare);
boolean any = numbers.stream().anyMatch(n -> n > 7);        // true
long count = numbers.stream().filter(n -> n > 4).count();   // 2
String text = numbers.stream().map(String::valueOf)
    .collect(Collectors.joining(", "));                     // 3, 8, 5
```
```java Groups
List<String> words = List.of("ant", "bee", "crow", "duck");
Map<Integer, List<String>> byLength = words.stream()
    .collect(Collectors.groupingBy(String::length));
System.out.println(byLength);   // {3=[ant, bee], 4=[crow, duck]}
Map<Character, Long> counts = words.stream()
    .collect(Collectors.groupingBy(w -> w.charAt(0), Collectors.counting()));
```
```java Optional: a value, or nothing
Optional<String> first = Stream.of("Mina", "Tom")
    .filter(n -> n.startsWith("T")).findFirst();
System.out.println(first.orElse("nobody"));       // Tom
first.ifPresent(System.out::println);
String upper = first.map(String::toUpperCase).orElseThrow();
```

## When something goes wrong

::: flow | You must handle or declare checked exceptions. The others are mostly mistakes in the program.
t 1,0 box Throwable
e 1,1 box Exception
o 2,1 box Error
r 2,2 strong Runtime Exception
c 0,2 soft IOException, SQLException
n 2,3 soft NullPointer Exception
i 3,2 soft IllegalArgument Exception
e > t
o > t
r > e
c > e
n > r
i > r
:::

```java Catch
try {
    int result = 10 / 0;
} catch (ArithmeticException e) {
    System.out.println("Error: " + e.getMessage()); // / by zero
} finally {
    System.out.println("always runs");
}
```
```java Close by itself
Path file = Path.of("notes.txt");
try (BufferedWriter writer = Files.newBufferedWriter(file)) {
    writer.write("Revise arrays");
} catch (IOException e) {
    System.err.println("File error: " + e.getMessage());
}
```
```java Your own exception, in the class
static class NotEnoughStock extends RuntimeException {
    NotEnoughStock(String product) {
        super("Not enough of " + product);
    }
}

static void take(int stock, int wanted) {
    if (wanted > stock) throw new NotEnoughStock("pens");
}

static String read(Path file) throws IOException {  // the caller decides
    return Files.readString(file);
}
```

~ `throw` :: Throws one exception now
~ `throws` :: Says in the head of a method which checked exceptions may come out of it

## Files

Files.writeString(Path.of("a.txt"), "Hello"); :: Write a small file. It replaces an old one
Files.writeString(path, "more", StandardOpenOption.APPEND); :: Write at the end
Files.writeString(path, "x", StandardOpenOption.CREATE_NEW); :: Only if the file is not there yet
String text = Files.readString(path); :: Read a small file
List<String> lines = Files.readAllLines(path); :: Read it line by line
Files.exists(path), Files.size(path) :: Is it there, and how large is it?
Files.createDirectories(Path.of("a/b")); :: Create folders
Files.deleteIfExists(path); :: Delete a file
path.toAbsolutePath() :: Where Java really looks for the file

## Generics

```java In the class
static <T> T last(List<T> list) {               // for any type T
    return list.get(list.size() - 1);
}

static <T extends Comparable<T>> T larger(T a, T b) {
    return a.compareTo(b) >= 0 ? a : b;
}

static double sum(List<? extends Number> list) { // List<Integer> too
    return list.stream().mapToDouble(Number::doubleValue).sum();
}

record Pair<A, B>(A first, B second) {}
```
```java Use them
System.out.println(last(List.of("a", "b")));     // b
System.out.println(larger(3, 9));                // 9
System.out.println(sum(List.of(1, 2.5)));        // 3.5
Pair<String, Integer> pair = new Pair<>("Mina", 30);
System.out.println(pair.second());               // 30
```

Generics work only with objects: `List<Integer>`, not `List<int>`.

## Several things at once

```java Start work in other threads
Thread one = new Thread(() -> System.out.println("in another thread"));
one.start();                 // run() would not start a thread
one.join();                  // wait until it is finished

try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    Future<Integer> answer = pool.submit(() -> 6 * 7);
    System.out.println(answer.get());     // 42, waits for it
}
```
```java Many small waiting jobs: virtual threads
try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 1_000; i++) {
        pool.submit(() -> {
            Thread.sleep(100);
            return null;
        });
    }
}                            // waits for all of them
```
```java Count safely
AtomicInteger counter = new AtomicInteger();
Object lock = new Object();
Runnable job = () -> {
    counter.incrementAndGet();
    synchronized (lock) {
        // only one thread at a time is here
    }
};
```
```java One after the other, without waiting
CompletableFuture<String> price = CompletableFuture
    .supplyAsync(() -> 20)
    .thenApply(n -> n * 2)
    .thenApply(n -> n + " euros");
System.out.println(price.join());         // 40 euros
```

> `count++` is not safe when two threads do it: it reads, adds and writes. Some steps get lost.

## Dates and times

LocalDate.now(), LocalDate.of(2026, 1, 31) :: Today, and a certain day
LocalDate.parse("2026-01-31").plusMonths(1) :: 2026-02-28
ChronoUnit.DAYS.between(start, end) :: Days between two dates
LocalDateTime.now() :: Day and time, without a time zone
Instant.now() :: A moment in the world. Right for logs and databases
ZonedDateTime.now(ZoneId.of("Asia/Kolkata")) :: Day and time in a place
date.format(DateTimeFormatter.ofPattern("dd.MM.yyyy")) :: A date as text
Duration.ofMinutes(5) :: A length of time

## The command line

java -version :: Which Java is there
javac -d out src/*.java :: Compile, and put the class files into `out`
java -cp out Main :: Run a class. `-cp` says where the class files are
java -cp "out:lib/tool.jar" Main :: With a library. On Windows, write `;` instead of `:`
java -jar app.jar :: Run a packed program
jar --create --file app.jar --main-class Main -C out . :: Pack a program
java -Dcolour=blue Main :: Give a setting. Read it with `System.getProperty("colour")`
java -Xmx512m Main :: At most 512 MB of memory for objects
jshell :: Try Java line by line. `/exit` leaves
javap -c Main :: Show the bytecode
jps :: The Java programs that run, with their numbers
jcmd <number> Thread.print :: What all threads of a program do at the moment
jconsole :: A window with memory and threads of a running program

## Avoid

- `==` for text and other objects. Use `equals`.
- `double` for money. Use `BigDecimal`, or whole cents.
- `catch (Exception e) {}`. The error disappears, and nobody finds it.
- Changing a list inside a `for` loop over the same list. Use `removeIf`.
- A `null` that a method gives back for "nothing". Give back an empty list or an `Optional`.
- Text joined with `+` in a long loop. Use `StringBuilder`.
