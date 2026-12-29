export interface JavaTask {
  /** Saved in the reader's browser when solved, so keep it. Always begins with "java-". */
  id: string;
  title: string;
  level: "easy" | "medium" | "hard";
  /** Name of the class and of the file. */
  file: string;
  task: string;
  hint: string;
  /** The lesson that explains the idea, as `track/slug`. */
  lesson: string;
  imports?: string[];
  /** The part to complete. It must compile, and it must fail. */
  start: string;
  solution: string;
  /** Lines of Java. An expected exception is given by its name. */
  checks: string[];
}

const INDENT = "    ";
const indent = (code: string) => code.trim().split("\n").map((line) => (line ? INDENT + line : line)).join("\n");

/** A complete file: the learner's part at the top, the checks below. It needs no library, only `java File.java`. */
export function javaFile(task: JavaTask, code = task.start): string {
  const imports = (task.imports ?? []).map((name) => `import ${name};\n`).join("");
  return `${imports ? `${imports}\n` : ""}public class ${task.file} {

${indent(code)}

    // ---- The checks. Read them, but leave them as they are. ----

    public static void main(String[] args) {
${indent(task.checks.join("\n")).replaceAll(/^/gm, INDENT)}

        System.out.println();
        System.out.println(passed + " of " + total + " checks passed.");
        System.out.println(passed == total ? "Solved! Tick the task on the site." : "Not yet. Look at the first line with \\"wrong\\".");
    }

    static int passed, total;

    static void check(String what, Object expected, java.util.concurrent.Callable<?> code) {
        total++;
        Object actual;
        try {
            actual = code.call();
        } catch (Throwable e) {
            actual = e.getClass().getSimpleName();
        }
        if (expected.equals(actual)) {
            passed++;
            System.out.println("ok     " + what);
        } else {
            System.out.println("wrong  " + what + ": expected " + expected + " but was " + actual);
        }
    }
}
`;
}

/** From easy to hard. Every solution was run with Java 25: it passes all checks, and the start fails. */
export const javaTasks: readonly JavaTask[] = [
  {
    id: "java-greeting", title: "A friendly greeting", level: "easy", file: "Greeting", lesson: "java/values-variables-and-flow",
    task: "Complete `greet`. For the name `Ida`, it returns the text `Hello, Ida!`. If the name is empty, it returns `Hello!`.",
    hint: "`+` joins texts. `name.isEmpty()` is true for a text without letters. Use `if` and `return`.",
    start: `static String greet(String name) {
    return ""; // Write your code here.
}`,
    solution: `static String greet(String name) {
    if (name.isEmpty()) {
        return "Hello!";
    }
    return "Hello, " + name + "!";
}`,
    checks: [`check("a name", "Hello, Ida!", () -> greet("Ida"));`, `check("another name", "Hello, Tom!", () -> greet("Tom"));`, `check("no name", "Hello!", () -> greet(""));`],
  },
  {
    id: "java-even", title: "Even or odd", level: "easy", file: "Even", lesson: "java/values-variables-and-flow",
    task: "Complete `isEven`. It returns `true` for even numbers, also for 0 and for negative ones.",
    hint: "The remainder `number % 2` is 0 for even numbers. For -3 it is -1 and not 1.",
    start: `static boolean isEven(int number) {
    return number == 1; // Replace this line.
}`,
    solution: `static boolean isEven(int number) {
    return number % 2 == 0;
}`,
    checks: [`check("4 is even", true, () -> isEven(4));`, `check("7 is odd", false, () -> isEven(7));`, `check("0 is even", true, () -> isEven(0));`, `check("-3 is odd", false, () -> isEven(-3));`, `check("-8 is even", true, () -> isEven(-8));`],
  },
  {
    id: "java-minutes", title: "Seconds as a clock shows them", level: "easy", file: "Minutes", lesson: "java-step-by-step/java-input-and-format-patterns",
    task: "Complete `show`. It turns seconds into minutes and seconds, so 65 becomes `1:05` and 600 becomes `10:00`.",
    hint: "`/` gives the whole minutes and `%` gives the rest. `String.format(\"%d:%02d\", a, b)` fills the second number with a zero.",
    start: `static String show(int seconds) {
    return seconds + ""; // Write your code here.
}`,
    solution: `static String show(int seconds) {
    return String.format("%d:%02d", seconds / 60, seconds % 60);
}`,
    checks: [`check("65 seconds", "1:05", () -> show(65));`, `check("less than a minute", "0:09", () -> show(9));`, `check("full minutes", "10:00", () -> show(600));`, `check("the last second", "0:59", () -> show(59));`, `check("more than an hour", "61:01", () -> show(3661));`],
  },
  {
    id: "java-ticket", title: "The price of a ticket", level: "easy", file: "Ticket", lesson: "java/values-variables-and-flow",
    task: "Complete `price`. Children under 6 pay 0. From 6 to 17 years, a ticket costs 500 cents, and from 65 on 700. All others pay 1200.",
    hint: "Check the ages from young to old with `if` and `return`. Look closely at 5, 6, 17, 18, 64 and 65.",
    start: `static int price(int age) {
    return -1; // Write your code here.
}`,
    solution: `static int price(int age) {
    if (age < 6) return 0;
    if (age < 18) return 500;
    if (age < 65) return 1200;
    return 700;
}`,
    checks: [`check("5 years", 0, () -> price(5));`, `check("6 years", 500, () -> price(6));`, `check("17 years", 500, () -> price(17));`, `check("18 years", 1200, () -> price(18));`, `check("64 years", 1200, () -> price(64));`, `check("65 years", 700, () -> price(65));`],
  },
  {
    id: "java-sum", title: "Add up an array", level: "easy", file: "Sum", lesson: "dsa-basics/arrays",
    task: "Complete `sum`. It adds up all numbers of the array. An empty array gives 0. The result can be larger than an `int`.",
    hint: "Start with `long total = 0` and add each number in a `for` loop.",
    start: `static long sum(int[] numbers) {
    return -1; // Write your code here.
}`,
    solution: `static long sum(int[] numbers) {
    long total = 0;
    for (int number : numbers) {
        total += number;
    }
    return total;
}`,
    checks: [`check("three numbers", 6L, () -> sum(new int[] {1, 2, 3}));`, `check("with a negative one", -1L, () -> sum(new int[] {4, -5}));`, `check("an empty array", 0L, () -> sum(new int[] {}));`, `check("larger than an int", 4_000_000_000L, () -> sum(new int[] {2_000_000_000, 2_000_000_000}));`],
  },
  {
    id: "java-largest", title: "Find the largest", level: "easy", file: "Largest", lesson: "dsa-basics/arrays",
    task: "Complete `largest`. It returns the largest number of the array. An empty array has none, so throw an `IllegalArgumentException`.",
    hint: "Begin with the first element, not with 0. Otherwise an array of negative numbers gives a wrong answer.",
    start: `static int largest(int[] numbers) {
    return 0; // Write your code here.
}`,
    solution: `static int largest(int[] numbers) {
    if (numbers.length == 0) {
        throw new IllegalArgumentException("The array is empty");
    }
    int best = numbers[0];
    for (int number : numbers) {
        if (number > best) best = number;
    }
    return best;
}`,
    checks: [`check("in the middle", 9, () -> largest(new int[] {3, 9, 4}));`, `check("only negative numbers", -2, () -> largest(new int[] {-7, -2, -5}));`, `check("one number", 5, () -> largest(new int[] {5}));`, `check("an empty array is refused", "IllegalArgumentException", () -> largest(new int[] {}));`],
  },
  {
    id: "java-vowels", title: "Count the vowels", level: "easy", file: "Vowels", lesson: "dsa-basics/strings",
    task: "Complete `count`. It returns how many letters of the text are one of a, e, i, o and u, small or large.",
    hint: "`text.toLowerCase().toCharArray()` gives you small letters to walk through. `\"aeiou\".indexOf(c) >= 0` is true for a vowel.",
    start: `static int count(String text) {
    return -1; // Write your code here.
}`,
    solution: `static int count(String text) {
    int found = 0;
    for (char c : text.toLowerCase().toCharArray()) {
        if ("aeiou".indexOf(c) >= 0) found++;
    }
    return found;
}`,
    checks: [`check("banana", 3, () -> count("banana"));`, `check("large letters", 2, () -> count("ANNE"));`, `check("no vowels", 0, () -> count("rhythm"));`, `check("an empty text", 0, () -> count(""));`, `check("a sentence", 7, () -> count("I like green tea"));`],
  },
  {
    id: "java-fizz", title: "Fizz and Buzz", level: "easy", file: "Fizz", lesson: "dsa-basics/number-puzzles",
    task: "Complete `play`. It returns the words from 1 to `last`, with a space between them. Say `Fizz` for multiples of 3, `Buzz` for multiples of 5, and `FizzBuzz` for multiples of both. Say all other numbers as they are.",
    hint: "Test for both first. Collect the words in a list and join them with `String.join(\" \", words)`.",
    imports: ["java.util.ArrayList", "java.util.List"],
    start: `static String play(int last) {
    List<String> words = new ArrayList<>();
    // Write your code here.
    return String.join(" ", words);
}`,
    solution: `static String play(int last) {
    List<String> words = new ArrayList<>();
    for (int i = 1; i <= last; i++) {
        if (i % 15 == 0) words.add("FizzBuzz");
        else if (i % 3 == 0) words.add("Fizz");
        else if (i % 5 == 0) words.add("Buzz");
        else words.add(String.valueOf(i));
    }
    return String.join(" ", words);
}`,
    checks: [`check("up to 5", "1 2 Fizz 4 Buzz", () -> play(5));`, `check("the end of 15", true, () -> play(15).endsWith("13 14 FizzBuzz"));`, `check("only 1", "1", () -> play(1));`],
  },
  {
    id: "java-prime", title: "Is it a prime number?", level: "easy", file: "Prime", lesson: "dsa-basics/number-puzzles",
    task: "Complete `isPrime`. A prime number is larger than 1 and can be divided only by 1 and itself. The method must also be quick for a number of about two billion.",
    hint: "Try divisors as long as `d * d <= number`. Calculate this in `long`, because `d * d` can become too large for an `int`.",
    start: `static boolean isPrime(int number) {
    return number == 1; // Replace this line.
}`,
    solution: `static boolean isPrime(int number) {
    if (number < 2) return false;
    for (long d = 2; d * d <= number; d++) {
        if (number % d == 0) return false;
    }
    return true;
}`,
    checks: [`check("2", true, () -> isPrime(2));`, `check("1 is none", false, () -> isPrime(1));`, `check("9 is none", false, () -> isPrime(9));`, `check("97", true, () -> isPrime(97));`, `check("a negative number", false, () -> isPrime(-7));`, `check("a very large one", true, () -> isPrime(2_147_483_647));`],
  },
  {
    id: "java-palindrome", title: "The same from both ends", level: "easy", file: "Palindrome", lesson: "dsa-basics/strings",
    task: "Complete `isPalindrome`. It is true if the text reads the same from both ends. Only letters and digits count, and small and large letters are equal. So `Never odd or even` is one.",
    hint: "Let one position start at the left and one at the right. Skip signs that do not count, with `Character.isLetterOrDigit`.",
    start: `static boolean isPalindrome(String text) {
    return text.length() > 10; // Replace this line.
}`,
    solution: `static boolean isPalindrome(String text) {
    int left = 0;
    int right = text.length() - 1;
    while (left < right) {
        char a = Character.toLowerCase(text.charAt(left));
        char b = Character.toLowerCase(text.charAt(right));
        if (!Character.isLetterOrDigit(a)) left++;
        else if (!Character.isLetterOrDigit(b)) right--;
        else if (a != b) return false;
        else {
            left++;
            right--;
        }
    }
    return true;
}`,
    checks: [`check("level", true, () -> isPalindrome("level"));`, `check("a sentence", true, () -> isPalindrome("Never odd or even"));`, `check("not one", false, () -> isPalindrome("not a palindrome"));`, `check("only signs", true, () -> isPalindrome("?!"));`, `check("two letters", false, () -> isPalindrome("ab"));`],
  },
  {
    id: "java-account", title: "An account that cannot be overdrawn", level: "medium", file: "Accounts", lesson: "java/classes-and-objects",
    task: "Complete the class `Account`. `deposit` adds money and `withdraw` takes it. An amount of 0 or less gives an `IllegalArgumentException`. Taking more than there is gives an `IllegalStateException`, and the balance stays as it was.",
    hint: "Keep the balance in a `private` field. Check first, change afterwards.",
    start: `static class Account {
    void deposit(int cents) {
        // Write your code here.
    }

    void withdraw(int cents) {
        // Write your code here.
    }

    int balance() {
        return -1;
    }
}`,
    solution: `static class Account {
    private int balance = 0;

    void deposit(int cents) {
        requirePositive(cents);
        balance += cents;
    }

    void withdraw(int cents) {
        requirePositive(cents);
        if (cents > balance) {
            throw new IllegalStateException("Only " + balance + " cents left");
        }
        balance -= cents;
    }

    int balance() {
        return balance;
    }

    private static void requirePositive(int cents) {
        if (cents <= 0) throw new IllegalArgumentException("The amount must be more than 0");
    }
}`,
    checks: [
      `check("a new account is empty", 0, () -> new Account().balance());`,
      `Account a = new Account();`,
      `check("add 500 and take 200", 300, () -> { a.deposit(500); a.withdraw(200); return a.balance(); });`,
      `check("too much is refused", "IllegalStateException", () -> { a.withdraw(301); return "nothing happened"; });`,
      `check("the balance is unchanged", 300, () -> a.balance());`,
      `check("0 is refused", "IllegalArgumentException", () -> { a.deposit(0); return "nothing happened"; });`,
      `check("a negative amount is refused", "IllegalArgumentException", () -> { a.withdraw(-5); return "nothing happened"; });`,
      `check("everything may be taken", 0, () -> { a.withdraw(300); return a.balance(); });`,
    ],
  },
  {
    id: "java-word-count", title: "Count words", level: "medium", file: "WordCount", lesson: "dsa-basics/hashing",
    task: "Complete `count`. It returns a map with each word of the text and how often it occurs. Words are separated by one or more spaces, and small and large letters are equal. An empty text gives an empty map.",
    hint: "`text.trim().toLowerCase().split(\" +\")` cuts the text. Splitting an empty text gives one empty word, so treat that case first. `merge(word, 1, Integer::sum)` counts.",
    imports: ["java.util.HashMap", "java.util.Map"],
    start: `static Map<String, Integer> count(String text) {
    Map<String, Integer> counts = new HashMap<>();
    counts.put("?", 0); // Replace this line.
    return counts;
}`,
    solution: `static Map<String, Integer> count(String text) {
    Map<String, Integer> counts = new HashMap<>();
    if (text.isBlank()) return counts;
    for (String word : text.trim().toLowerCase().split(" +")) {
        counts.merge(word, 1, Integer::sum);
    }
    return counts;
}`,
    checks: [`check("a short text", Map.of("the", 2, "cat", 1, "and", 1, "dog", 1), () -> count("the cat and the dog"));`, `check("large letters", Map.of("no", 3), () -> count("No no NO"));`, `check("many spaces", Map.of("a", 1, "b", 1), () -> count("  a   b "));`, `check("an empty text", Map.of(), () -> count(""));`],
  },
  {
    id: "java-first-single", title: "The first letter that is alone", level: "medium", file: "FirstSingle", lesson: "dsa-basics/hashing",
    task: "Complete `find`. It returns the position of the first letter that occurs only once in the text, or -1 if there is none. For `better`, that is 0, because the `b` is alone.",
    hint: "Walk through the text twice. The first time you count each letter, the second time you look for a count of 1.",
    imports: ["java.util.HashMap", "java.util.Map"],
    start: `static int find(String text) {
    return -2; // Write your code here.
}`,
    solution: `static int find(String text) {
    Map<Character, Integer> counts = new HashMap<>();
    for (char c : text.toCharArray()) counts.merge(c, 1, Integer::sum);
    for (int i = 0; i < text.length(); i++) {
        if (counts.get(text.charAt(i)) == 1) return i;
    }
    return -1;
}`,
    checks: [`check("better", 0, () -> find("better"));`, `check("in the middle", 3, () -> find("aabcb"));`, `check("none", -1, () -> find("abab"));`, `check("an empty text", -1, () -> find(""));`],
  },
  {
    id: "java-pair", title: "Two numbers with a given sum", level: "medium", file: "Pair", lesson: "dsa-basics/hashing",
    task: "Complete `hasPair`. It is true if two different places of the array hold numbers that add up to `target`. It must be quick for 200,000 numbers, so do not compare each with each.",
    hint: "Walk through the array once and remember the numbers that you have seen in a `HashSet`. For each number, ask whether `target - number` is already there.",
    imports: ["java.util.HashSet", "java.util.Set", "java.util.stream.IntStream"],
    start: `static boolean hasPair(int[] numbers, int target) {
    return numbers.length == 1; // Replace this line.
}`,
    solution: `static boolean hasPair(int[] numbers, int target) {
    Set<Integer> seen = new HashSet<>();
    for (int number : numbers) {
        if (seen.contains(target - number)) return true;
        seen.add(number);
    }
    return false;
}`,
    checks: [
      `check("3 + 7", true, () -> hasPair(new int[] {3, 1, 7}, 10));`,
      `check("one number is not a pair", false, () -> hasPair(new int[] {5, 1}, 10));`,
      `check("the same number twice", true, () -> hasPair(new int[] {5, 1, 5}, 10));`,
      `int[] many = IntStream.range(0, 200_000).map(i -> i * 2).toArray();`,
      `long start = System.nanoTime();`,
      `check("200,000 even numbers, odd target", false, () -> hasPair(many, 99_999));`,
      `check("that took less than 2 seconds", true, () -> System.nanoTime() - start < 2_000_000_000L);`,
    ],
  },
  {
    id: "java-sort", title: "Sort by hand", level: "medium", file: "SortByHand", lesson: "dsa-basics/simple-sorting",
    task: "Complete `sorted`. It returns a new array with the numbers from small to large and leaves the given one unchanged. Write the sorting yourself, without `Arrays.sort`.",
    hint: "Copy the array with `numbers.clone()`. Then use insertion sort: take each number and move it to the left until the one before it is not larger.",
    imports: ["java.util.Arrays"],
    start: `static int[] sorted(int[] numbers) {
    return new int[] {0}; // Write your code here.
}`,
    solution: `static int[] sorted(int[] numbers) {
    int[] result = numbers.clone();
    for (int i = 1; i < result.length; i++) {
        int current = result[i];
        int place = i;
        while (place > 0 && result[place - 1] > current) {
            result[place] = result[place - 1];
            place--;
        }
        result[place] = current;
    }
    return result;
}`,
    checks: [`check("mixed", "[1, 2, 3, 5]", () -> Arrays.toString(sorted(new int[] {5, 2, 3, 1})));`, `check("equal numbers", "[1, 4, 4]", () -> Arrays.toString(sorted(new int[] {4, 1, 4})));`, `check("an empty array", "[]", () -> Arrays.toString(sorted(new int[] {})));`, `int[] given = {3, 1, 2};`, `check("the given array is unchanged", "[1, 2, 3] [3, 1, 2]", () -> Arrays.toString(sorted(given)) + " " + Arrays.toString(given));`],
  },
  {
    id: "java-binary-search", title: "Search in a sorted array", level: "medium", file: "Search", lesson: "dsa-patterns/binary-search",
    task: "Complete `find`. It returns the position of `wanted` in a sorted array, or -1. The array counts its own reads, and 25 reads must be enough for a million numbers.",
    hint: "Keep two borders. Look at the middle, and throw away the half in which the number cannot be. Read each middle only once and keep it in a variable.",
    start: `/** A sorted array that counts how often you read it. */
static class Row {
    private final int[] numbers;
    int reads = 0;

    Row(int... numbers) {
        this.numbers = numbers;
    }

    int size() {
        return numbers.length;
    }

    int get(int index) {
        reads++;
        return numbers[index];
    }
}

static int find(Row row, int wanted) {
    return -2; // Write your code here.
}`,
    solution: `/** A sorted array that counts how often you read it. */
static class Row {
    private final int[] numbers;
    int reads = 0;

    Row(int... numbers) {
        this.numbers = numbers;
    }

    int size() {
        return numbers.length;
    }

    int get(int index) {
        reads++;
        return numbers[index];
    }
}

static int find(Row row, int wanted) {
    int low = 0;
    int high = row.size() - 1;
    while (low <= high) {
        int middle = low + (high - low) / 2;
        int value = row.get(middle);
        if (value == wanted) return middle;
        if (value < wanted) low = middle + 1;
        else high = middle - 1;
    }
    return -1;
}`,
    checks: [
      `check("in the middle", 1, () -> find(new Row(2, 5, 9), 5));`,
      `check("the last one", 2, () -> find(new Row(2, 5, 9), 9));`,
      `check("not there", -1, () -> find(new Row(2, 5, 9), 6));`,
      `check("an empty array", -1, () -> find(new Row(), 1));`,
      `int[] many = new int[1_000_000];`,
      `for (int i = 0; i < many.length; i++) many[i] = i * 2;`,
      `Row row = new Row(many);`,
      `check("the first of a million", 0, () -> find(row, 0));`,
      `check("at most 25 reads", true, () -> row.reads > 0 && row.reads <= 25);`,
    ],
  },
  {
    id: "java-binary-text", title: "A number in zeros and ones", level: "medium", file: "BinaryText", lesson: "dsa-basics/recursion",
    task: "Complete `binary` with recursion. It writes a number from 0 upwards in the binary system: 5 becomes `101`, and 0 becomes `0`. A negative number gives an `IllegalArgumentException`.",
    hint: "0 and 1 are their own text. For all others, write `number / 2` first and put the last digit `number % 2` behind it.",
    start: `static String binary(int number) {
    return ""; // Write your code here, without a loop.
}`,
    solution: `static String binary(int number) {
    if (number < 0) throw new IllegalArgumentException("The number must not be negative");
    if (number < 2) return String.valueOf(number);
    return binary(number / 2) + number % 2;
}`,
    checks: [`check("5", "101", () -> binary(5));`, `check("0", "0", () -> binary(0));`, `check("1", "1", () -> binary(1));`, `check("8", "1000", () -> binary(8));`, `check("the largest int", Integer.toBinaryString(Integer.MAX_VALUE), () -> binary(Integer.MAX_VALUE));`, `check("a negative number is refused", "IllegalArgumentException", () -> binary(-1));`],
  },
  {
    id: "java-brackets", title: "Do the brackets fit?", level: "medium", file: "Brackets", lesson: "java/choosing-a-collection",
    task: "Complete `fit`. It is true if every bracket `(`, `[` and `{` is closed by the right one in the right order. All other signs are ignored. So `(a[1])` fits, and `(]` does not.",
    hint: "Put each open bracket on an `ArrayDeque`. A closing one must fit the bracket on top. At the end, nothing may be left.",
    imports: ["java.util.ArrayDeque", "java.util.Deque"],
    start: `static boolean fit(String text) {
    return text.equals("(]"); // Replace this line.
}`,
    solution: `static boolean fit(String text) {
    Deque<Character> open = new ArrayDeque<>();
    for (char c : text.toCharArray()) {
        int kind = ")]}".indexOf(c);
        if ("([{".indexOf(c) >= 0) {
            open.push(c);
        } else if (kind >= 0) {
            if (open.isEmpty() || open.pop() != "([{".charAt(kind)) return false;
        }
    }
    return open.isEmpty();
}`,
    checks: [`check("(a[1])", true, () -> fit("(a[1])"));`, `check("(]", false, () -> fit("(]"));`, `check("crossed: ([)]", false, () -> fit("([)]"));`, `check("never closed", false, () -> fit("{{}"));`, `check("closed but not opened", false, () -> fit(")"));`, `check("no brackets", true, () -> fit("hello"));`],
  },
  {
    id: "java-shapes", title: "The area of any shape", level: "medium", file: "Shapes", lesson: "java/records-sealed-types-and-patterns",
    task: "Complete `area` for circles, rectangles and triangles, with a `switch` over the sealed type. Round the result to whole numbers with `Math.round`.",
    hint: "`case Circle(double r) -> ...` takes the record apart. A triangle has the area width times height divided by 2. The compiler knows all shapes, so you need no `default`.",
    start: `sealed interface Shape permits Circle, Rectangle, Triangle {}
record Circle(double radius) implements Shape {}
record Rectangle(double width, double height) implements Shape {}
record Triangle(double width, double height) implements Shape {}

static long area(Shape shape) {
    return -1; // Write your code here.
}`,
    solution: `sealed interface Shape permits Circle, Rectangle, Triangle {}
record Circle(double radius) implements Shape {}
record Rectangle(double width, double height) implements Shape {}
record Triangle(double width, double height) implements Shape {}

static long area(Shape shape) {
    double exact = switch (shape) {
        case Circle(double r) -> Math.PI * r * r;
        case Rectangle(double w, double h) -> w * h;
        case Triangle(double w, double h) -> w * h / 2;
    };
    return Math.round(exact);
}`,
    checks: [`check("a circle with radius 10", 314L, () -> area(new Circle(10)));`, `check("a rectangle of 3 by 4", 12L, () -> area(new Rectangle(3, 4)));`, `check("a triangle of 3 by 4", 6L, () -> area(new Triangle(3, 4)));`],
  },
  {
    id: "java-streams", title: "A report with streams", level: "medium", file: "Report", lesson: "java/streams-without-surprises",
    task: "Complete `openByCustomer`. It takes a list of orders and returns the sum of the open ones for each customer, sorted by the customer's name. Customers without an open order do not appear.",
    hint: "Filter first. Then use `Collectors.groupingBy` with three arguments: the customer, `TreeMap::new`, and `Collectors.summingInt`.",
    imports: ["java.util.List", "java.util.Map", "java.util.TreeMap", "java.util.stream.Collectors"],
    start: `record Order(String customer, int total, boolean open) {}

static Map<String, Integer> openByCustomer(List<Order> orders) {
    return new TreeMap<>(Map.of("?", 0)); // Replace this line.
}`,
    solution: `record Order(String customer, int total, boolean open) {}

static Map<String, Integer> openByCustomer(List<Order> orders) {
    return orders.stream()
            .filter(Order::open)
            .collect(Collectors.groupingBy(Order::customer, TreeMap::new, Collectors.summingInt(Order::total)));
}`,
    checks: [
      `var orders = List.of(new Order("Tom", 5, true), new Order("Ida", 7, true), new Order("Tom", 3, true), new Order("Lea", 9, false), new Order("Ida", 1, false));`,
      `check("the open sums, sorted by name", "{Ida=7, Tom=8}", () -> openByCustomer(orders).toString());`,
      `check("no orders", "{}", () -> openByCustomer(List.of()).toString());`,
    ],
  },
  {
    id: "java-ranges", title: "Join meetings that overlap", level: "hard", file: "Meetings", lesson: "dsa-patterns/greedy-and-intervals",
    task: "Complete `join`. It takes meetings in any order and joins those that overlap or touch. 9 to 11, 10 to 12 and 14 to 15 become 9 to 12 and 14 to 15. The result is sorted by the start.",
    hint: "Sort by the start first. Then each meeting either makes the last one of the result longer or begins a new one. Take care of a short meeting inside a long one.",
    imports: ["java.util.ArrayList", "java.util.Comparator", "java.util.List"],
    start: `record Meeting(int start, int end) {}

static List<Meeting> join(List<Meeting> meetings) {
    return List.of(new Meeting(0, 0)); // Replace this line.
}`,
    solution: `record Meeting(int start, int end) {}

static List<Meeting> join(List<Meeting> meetings) {
    List<Meeting> sorted = new ArrayList<>(meetings);
    sorted.sort(Comparator.comparingInt(Meeting::start));
    List<Meeting> result = new ArrayList<>();
    for (Meeting next : sorted) {
        if (!result.isEmpty() && next.start() <= result.getLast().end()) {
            Meeting last = result.removeLast();
            result.add(new Meeting(last.start(), Math.max(last.end(), next.end())));
        } else {
            result.add(next);
        }
    }
    return result;
}`,
    checks: [
      `check("the example", List.of(new Meeting(9, 12), new Meeting(14, 15)), () -> join(List.of(new Meeting(14, 15), new Meeting(9, 11), new Meeting(10, 12))));`,
      `check("they touch", List.of(new Meeting(1, 3)), () -> join(List.of(new Meeting(1, 2), new Meeting(2, 3))));`,
      `check("a short one inside a long one", List.of(new Meeting(1, 9)), () -> join(List.of(new Meeting(1, 9), new Meeting(2, 3))));`,
      `check("no meetings", List.of(), () -> join(List.of()));`,
    ],
  },
  {
    id: "java-cache", title: "A small cache", level: "hard", file: "SmallCache", lesson: "java/how-hashmap-finds-your-key",
    task: "Complete the class `Cache`. It keeps at most `size` entries. When it is full, it drops the entry that nobody has used for the longest time. Both `get` and `put` count as use. `get` returns `null` for a missing key.",
    hint: "`LinkedHashMap` remembers the order of insertion. If you remove a key and put it in again at each use, the oldest one always stands first.",
    imports: ["java.util.LinkedHashMap", "java.util.Map"],
    start: `static class Cache {
    Cache(int size) {
        // Write your code here.
    }

    String get(String key) {
        return "?";
    }

    void put(String key, String value) {
        // Write your code here.
    }
}`,
    solution: `static class Cache {
    private final int size;
    private final Map<String, String> entries = new LinkedHashMap<>();

    Cache(int size) {
        this.size = size;
    }

    String get(String key) {
        if (!entries.containsKey(key)) return null;
        String value = entries.remove(key);
        entries.put(key, value);
        return value;
    }

    void put(String key, String value) {
        entries.remove(key);
        entries.put(key, value);
        if (entries.size() > size) {
            entries.remove(entries.keySet().iterator().next());
        }
    }
}`,
    checks: [
      `Cache cache = new Cache(2);`,
      `check("a missing key", true, () -> cache.get("a") == null);`,
      `check("two entries fit", "1 2", () -> { cache.put("a", "1"); cache.put("b", "2"); return cache.get("a") + " " + cache.get("b"); });`,
      `check("the third drops the oldest", "null 2 3", () -> { cache.put("c", "3"); return cache.get("a") + " " + cache.get("b") + " " + cache.get("c"); });`,
      `check("reading counts as use", "2 null 4", () -> { cache.get("b"); cache.put("d", "4"); return cache.get("b") + " " + cache.get("c") + " " + cache.get("d"); });`,
      `check("a new value for an old key drops nothing", "5 4", () -> { cache.put("b", "5"); return cache.get("b") + " " + cache.get("d"); });`,
    ],
  },
];
