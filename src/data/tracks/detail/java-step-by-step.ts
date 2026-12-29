import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const javaStepByStepLessons: Lesson[] = [
  {
    slug: "java-first-program-by-hand",
    title: "Compile and run Java yourself",
    summary: "Install Java, compile and start a program in a terminal, try the short form of Java 25, and read the typical first error messages.",
    level: "beginner",
    minutes: 11,
    body: [
      text("This course begins at zero and ends with things that many professionals have never seen. The other Java courses of this site explain how to write good programs. This one shows how the language and its library work in detail, step by step. Type each example yourself."),
      text("You could begin with an editor that does everything for you. Do it once by hand first. When such an editor fails one day, you will know what it tried to do."),
      heading("Three words on the download page"),
      list(
        "JDK, the Java Development Kit: everything that you need to write programs. This is what you install.",
        "JRE, the Java Runtime Environment: only the part that runs programs. Most vendors no longer offer it alone.",
        "LTS, long-term support: a version that gets repairs for years. Java 21 and Java 25 are such versions. A new version appears every six months, and most companies stay on LTS versions.",
      ),
      text("Several companies build the same free source code, called OpenJDK, into a JDK. Eclipse Temurin is a common choice. For learning, the vendor does not matter."),
      text("After the installation, open a new terminal window and ask both programs:"),
      code("Is it installed?", `
javac --version
java --version`),
      text("If the answer is \"command not found\", the folder `bin` of the JDK is not on the search path of your system. That is the list of folders in which the terminal looks for programs. Add the folder to the variable `PATH`, and open a new window, because old windows keep the old list."),
      heading("Compile and run"),
      text("Make a file `Bell.java` with this content:"),
      code("Bell.java", `
public class Bell {
    public static void main(String[] args) {
        System.out.println("Ding! You typed " + args.length + " words.");
    }
}`),
      code("In the terminal, in the same folder", `
javac Bell.java
java Bell one two "red wine"`),
      text("The result is `Ding! You typed 3 words.` The words after the class name arrive in `args`. Quotes keep `red wine` together."),
      text("`javac` is the compiler. It checks your text and writes `Bell.class`, which contains bytecode, instructions for the Java machine. `java` starts that machine. Note the difference: the compiler wants a file name with its ending. The machine wants the name of a class, without any ending."),
      heading("Skip the compiler for small things"),
      text("Since Java 11, one command is enough for a small program:"),
      code("Compile in memory and run", `
java Bell.java one two`),
      text("No class file is written. Since Java 22, this also works if your program uses other classes from files in the same folder. On Linux and Mac, you can even turn such a file into a command. Give it a name without `.java`, write the line `#!/usr/bin/env -S java --source 21` at the top, and make it executable with `chmod +x`."),
      heading("The short form since Java 25"),
      text("Beginners used to copy the words `public static void main` for weeks without understanding them. Since Java 25, a file may contain just methods:"),
      code("hello.java, for Java 25 or newer", `
void main() {
    String name = IO.readln("Your name? ");
    IO.println("Hello " + name);
    IO.println(List.of(3, 1, 2).stream().sorted().toList());
}`),
      text("Start it with `java hello.java`. This is called a compact source file. Java wraps an invisible class around your methods. The class `IO` reads and prints lines. Common parts of the library, such as `List`, need no import here."),
      text("Use this form for exercises and small tools. In older versions it does not work. Java 21 answers with an error that mentions \"unnamed classes\", because the idea was then still a trial. Larger programs, and all code that others will use, stay with named classes. The examples in this course use the full form, or show only the interesting lines."),
      heading("The errors that everybody meets"),
      list(
        "`class Clock is public, should be declared in a file named Clock.java`: the file name and the name of the public class must be the same, with the same capital letters.",
        "`Could not find or load main class bell`: capitals matter. The class is called `Bell`.",
        "`Could not find or load main class Bell.class`: you wrote the ending. Leave it out.",
        "`cannot find symbol`: you used a name that the compiler does not know. Look at the small arrow under the line. It points at the place. Most often it is a typing mistake or a missing import.",
        "`';' expected`: the real mistake is usually at the end of the line before the arrow.",
        "The compiler does not find your file at all: some simple editors on Windows save `Bell.java.txt` and hide the last part. Switch on the display of file endings in the Explorer.",
        "Everything looks right, and still no class is found: see whether an environment variable `CLASSPATH` is set. It changes where Java searches. Delete it. No good program needs it.",
      ),
      note("Repair the first error message only, then compile again. One forgotten bracket can cause twenty messages, and nineteen of them vanish with the first."),
      heading("A number for the outside world"),
      text("A program that ends normally gives the number 0 back to the system. Any other number means failure. Scripts depend on it. `System.exit(3);` ends the program at once with the number 3. If an exception ends your program, the number is 1. In a Linux or Mac terminal, `echo $?` shows the number of the last program. In the Windows command window, it is `echo %ERRORLEVEL%`."),
      heading("Play in jshell"),
      text("`jshell` answers each line at once, without a class and without a file."),
      code("A short conversation", `
jshell> int kg = 12
kg ==> 12
jshell> kg * 3
$2 ==> 36
jshell> $2 + 1
$3 ==> 37`),
      list(
        "A result without a name gets one, such as `$2`, and you can go on using it.",
        "Type `Math.` and press the Tab key. You see all methods of `Math`. Type more letters and press it again, and the list gets shorter.",
        "The arrow up key brings back earlier lines. `/vars` lists your variables, `/save try.txt` keeps your work in a file, `/exit` leaves.",
      ),
      text("Two helpers are already on your disk. In the JDK, the file `lib/src.zip` contains the source of the library, so you can read how `String` is made. And `javap Bell` lists the members of a compiled class."),
    ],
    check: {
      question: "You compiled `Bell.java`. Which command starts the program?",
      options: ["`java Bell.class`", "`javac Bell`", "`java Bell`", "`java bell`"],
      answer: 2,
      why: "The Java machine wants the name of the class, with the right capitals and without an ending.",
    },
  },
  {
    slug: "java-numbers-to-the-last-bit",
    title: "Numbers down to the last bit",
    summary: "Write numbers in every form Java accepts, predict each hidden conversion, and handle overflow, rounding and huge values on purpose.",
    level: "beginner",
    minutes: 12,
    body: [
      text("You know that `7 / 2` is 3 and that a `double` is not exact. This lesson goes one level deeper: how Java reads the numbers in your source, and what it silently does when types meet."),
      heading("Ways to write a number"),
      text("A number that stands directly in the source is called a literal."),
      code("Five spellings", `
int a = 1_000_000;        // lines between digits are only for people
int b = 0xCAFE;           // 51966, base 16, after 0x
int c = 0b1010_0001;      // 161, base 2, after 0b
int d = 010;              // 8, not 10: a leading zero means base 8
long e = 3_000_000_000L;  // L makes it a long`),
      text("The fourth line is a trap that is older than Java. Somebody writes `010` to make a column of numbers look neat, and gets 8. And `09` does not compile at all, because base 8 has no digit 9. Never begin a whole number with a zero."),
      text("Without the letter, `3_000_000_000` gives the error \"integer number too large\", because a plain literal is an `int`. Write a capital `L`. A small `l` looks like the digit 1."),
      text("A literal with a point is a `double`. `float f = 1.5;` fails with \"possible lossy conversion from double to float\". Write `1.5f`."),
      heading("What happens when types meet"),
      text("Before Java calculates `x + y`, it brings both sides to the same type. It asks four questions in this order:"),
      steps(
        "Is one side a `double`? Then the other becomes a `double`.",
        "Otherwise, is one side a `float`? Then the other becomes a `float`.",
        "Otherwise, is one side a `long`? Then the other becomes a `long`.",
        "Otherwise, both become `int`, even if both are `byte`, `short` or `char`.",
      ),
      text("The last rule surprises people:"),
      code("Small types grow before they add up", `
byte x = 10, y = 20;
// byte z = x + y;            // error: possible lossy conversion from int to byte
byte z = (byte) (x + y);      // 30
int code = 'A' + 1;           // 66, a char counts as its number
char next = (char) ('A' + 1); // B
double wrong = 5 / 9 * 68.0;  // 0.0, because 5 / 9 is done first, with int
double right = 5.0 / 9 * 68;  // 37.77777777777778`),
      text("Rule 4 also explains a frequent bug: `long total = 100_000 * 100_000;` stores 1410065408. Both sides are `int`, so the product overflows first and becomes a `long` afterwards. One `L` on the first number repairs it."),
      heading("Conversions that lose something"),
      text("Java converts by itself where the new type has a wider range: from `int` to `long`, from `int` to `double`. But a wider range does not always mean more exact digits."),
      code("Three silent losses", `
float f = 123_456_789;              // stores 123456792
double g = 9_007_199_254_740_993L;  // stores ...992, the last digit is wrong
System.out.println(0.1f + 0.2f);    // 0.3, looks right by luck`),
      text("A `float` holds 6 to 7 exact decimal digits, a `double` about 15. A `long` can have 19 digits. So do not put long ids into a `double`."),
      text("In the other direction you must write a cast, and you accept what it does:"),
      list(
        "From a decimal to a whole number, it cuts. `(int) 3.99` is 3. A number that is too large becomes the largest `int`, and \"not a number\" becomes 0.",
        "From a large to a small whole type, it keeps only the last bits. `(byte) 300` is 44, and `(byte) 200` is -56.",
        "`Math.round(2.5)` is 3 and `Math.round(-2.5)` is -2: a half goes up. `Math.rint` rounds a half to the even neighbour, so 2.5 gives 2.0 and 3.5 gives 4.0.",
      ),
      text("The short forms such as `+=` contain a hidden cast. With `int n = 10;`, the line `n += 3.7;` compiles and gives 13. `n = n + 3.7;` does not compile. `javac -Xlint:all` warns you about the first form."),
      heading("Overflow you can hear"),
      text("Whole numbers are like the wheels of an old counter: after the largest value comes the smallest. Nothing warns you. If a wrong number would hurt, use the exact methods."),
      code("Loud and quiet", `
Math.addExact(a, b);               // also subtractExact, multiplyExact, incrementExact
Math.toIntExact(someLong);         // ArithmeticException: integer overflow
Math.abs(Integer.MIN_VALUE);       // -2147483648, still negative
Math.absExact(Integer.MIN_VALUE);  // throws
Math.clamp(150L, 0, 100);          // 100, holds a value between two limits, since Java 21`),
      text("Dividing by zero is different for the two kinds of numbers. `1 / 0` throws an exception with the text \"/ by zero\". `1.0 / 0` is `Infinity`, `0.0 / 0` is `NaN`, \"not a number\", and `Math.sqrt(-1)` is `NaN` too. No comparison finds it, because `NaN == NaN` is false. Ask with `Double.isNaN(x)`."),
      heading("Clocks and remainders"),
      text("It is 3 o'clock. Which hour was it 6 hours ago? `(3 - 6) % 12` is -3, and no clock shows that. `Math.floorMod(3 - 6, 12)` is 9. The result has the sign of the second number, so with 12 it is never negative. Its partner `floorDiv(-7, 2)` is -4, while `-7 / 2` is -3. And `Math.ceilDiv(23, 5)` answers \"how many boxes of 5 for 23 eggs?\": 5."),
      heading("Order of operations"),
      text("Multiplication goes before addition, comparison before `&&`, and `&&` before `||`. So `a || b && c` means `a || (b && c)`. Assignment works from right to left: `x += y += 2` changes `y` first. The form `++n` changes first and then gives the value, `n++` gives the old value. With m = 7, `2 * ++m` is 16. With n = 7, `2 * n++` is 14."),
      note("Nobody wants to look up such rules while reading. Put brackets where a reader could doubt, and let `++` stand alone in its line."),
      heading("Numbers of any length"),
      text("How many ways are there to choose 6 of 45 numbers in a lottery? The value of 45 · 44 · 43 · 42 · 41 · 40 / (1 · 2 · 3 · 4 · 5 · 6) fits into a `long`. For 50 out of 400 it does not."),
      code("The odds as a BigInteger", `
static BigInteger ways(int from, int pick) {
    BigInteger result = BigInteger.ONE;
    for (int i = 1; i <= pick; i++)
        result = result.multiply(BigInteger.valueOf(from - i + 1)).divide(BigInteger.valueOf(i));
    return result;
}`),
      text("`ways(45, 6)` is 8145060. `ways(400, 50)` has 65 digits, and all of them are right. Multiply before you divide. In this order, each division comes out even."),
      heading("Rare forms you may meet"),
      list(
        "`0x1.0p-3` is a decimal number in base 16: 1.0 times 2 to the power of -3, so 0.125. `Double.toHexString(0.1)` shows the exact content of a `double`.",
        "`Byte.toUnsignedInt(b)` reads a `byte` as 0 to 255. `Integer.toUnsignedString(-1)` is 4294967295.",
        "`Integer.toString(255, 36)` writes a number in another base, here `73`, and `Integer.parseInt(\"zz\", 36)` reads it back. `HexFormat.of().formatHex(bytes)` prints bytes.",
        "`Math.sin` may use a faster way of the processor. `StrictMath.sin` gives the same last digit on every machine. The word `strictfp` in old code has had no effect since Java 17.",
      ),
    ],
    check: {
      question: "What does `long ms = 30 * 24 * 60 * 60 * 1000;` store (30 days in milliseconds)?",
      options: ["The right value, 2592000000", "It does not compile", "0", "A wrong value, because the product is calculated with `int`"],
      answer: 3,
      why: "All five numbers are `int`, so the product overflows before it is stored. Write `30L * 24 * ...`.",
    },
  },
  {
    slug: "java-text-under-the-microscope",
    title: "Text under the microscope",
    summary: "Cut, search and compare strings without surprises, handle emoji and accents correctly, and control every space in a text block.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Nearly every program works with text. Most text bugs come from two places: positions that are off by one, and signs that are larger than one `char`."),
      heading("Positions and pieces"),
      text("The first sign has position 0. `substring(from, to)` begins at `from` and stops just before `to`. So `to - from` is the length of the piece."),
      code("Cutting and searching", `
String s = "Good morning";
s.substring(0, 4)       // "Good"
s.substring(5)          // "morning", to the end
s.indexOf("o")          // 1, the first place
s.lastIndexOf("o")      // 6
s.indexOf("z")          // -1, not found
s.contains("morn")      // true
s.replace("o", "0")     // "G00d m0rning", every place`),
      text("Two neighbouring pieces share a number: `s.substring(0, 4)` and `s.substring(4)` together are the whole text again. A wrong position throws a `StringIndexOutOfBoundsException`. Its text tells you the numbers, for example \"Range [2, 1) out of bounds for length 3\"."),
      text("More tools: `String.join(\" / \", \"S\", \"M\", \"L\")` puts texts together, `\"-\".repeat(20)` draws a line, and `isBlank()` is true for a text of spaces only, while `isEmpty()` wants length 0."),
      text("`split` has two hidden rules. It drops empty pieces at the end: `\"a,b,,c,,\".split(\",\")` gives 4 pieces, and with `split(\",\", -1)` you get all 6. And its argument is a regular expression, a pattern in which some signs have a special meaning. A dot means \"any sign\", so `\"1.2.3\".split(\".\")` gives nothing at all. Write `split(\"\\\\.\")`."),
      heading("Why == sometimes seems to work"),
      text("Texts that stand in the source are stored once in a common pool. So two variables with the same literal point at the same object."),
      code("Same letters, not the same object", `
String a = "morning";
String b = "morning";
String part = "mor";
a == b                   // true, both from the pool
a == part + "ning"       // false, made while running
a.equals(part + "ning")  // true`),
      text("This is a nasty kind of bug. Your small test uses literals and passes. In real life, the text comes from a file or a user, and `==` fails. Always use `equals`, or `equalsIgnoreCase`."),
      text("`a.compareTo(b)` gives a negative number if `a` comes first. It compares the numbers of the letters, and all capitals come before all small letters. So \"Zoo\" stands before \"ant\". `compareToIgnoreCase` corrects this. For real names in a real language, use a `Collator`."),
      heading("A char is not always a sign"),
      text("Every sign in the world has a number, called its code point. The common notation is U+0041 for the letter A. The system behind it is Unicode. When Java was born, all signs fitted into 16 bits, so `char` has 16 bits. Soon there were more. The newer signs, among them most emoji, take two `char` values. Such a half is called a surrogate. The halves have their own ranges of numbers, D800 to DBFF for the first and DC00 to DFFF for the second, so nobody can mix them up with a real letter."),
      code("A cup of tea takes two places", `
String s = "Tea 🍵 now";
s.length()                        // 10
s.codePointCount(0, s.length())   // 9
Integer.toHexString(s.charAt(4))       // d83c, only the first half
Integer.toHexString(s.codePointAt(4))  // 1f375, the whole sign
s.substring(0, 5)                 // cuts the cup in two`),
      text("If a text shows a question mark or a small box at its end, somebody probably cut it through the middle of a sign. Three tools prevent this:"),
      list(
        "`s.offsetByCodePoints(0, 5)` answers: at which position does sign number 5 begin, if you count from 0? Here it is 6.",
        "`int[] signs = s.codePoints().toArray();` gives you one number per sign. Work with this array, and go back with `new String(signs, 0, signs.length)`. `Character.toString(signs[4])` makes a text from one.",
        "`new StringBuilder(s).reverse()` keeps the halves in order. A loop of your own over `char` values does not.",
      ),
      text("There is one more level. What a reader sees as one sign can consist of several code points. The woman astronaut 👩‍🚀 is a woman, an invisible joiner and a rocket: 3 code points and 5 `char` values. An é can be one code point, or an e followed by an accent. Both look the same, and `equals` says false."),
      code("Count what people see, and make equal what looks equal", `
int seen = text.split("\\\\b{g}").length;       // splits at the borders of visible signs
String clean = Normalizer.normalize(text, Normalizer.Form.NFC);   // java.text.Normalizer`),
      text("Normalize names before you store or compare them. If a form allows \"20 signs\", decide which of the three counts you mean, and tell the database people."),
      note("Inside, a `String` uses one byte per `char` if all its signs are simple, and two otherwise. You notice nothing of it except the saved memory."),
      heading("Changing many places: StringBuilder"),
      text("A `StringBuilder` can insert, delete and replace on the spot: `append`, `insert(3, \"-\")`, `setCharAt(0, 'X')`, `deleteCharAt(1)`, `delete(from, to)`. In very old code you see `StringBuffer`, which does the same with locks. For lists with separators, there is `StringJoiner`: `new StringJoiner(\", \", \"{\", \"}\")` builds `{a, b}`."),
      text("Take care with `+`. Java works from left to right, and as soon as one side is text, the other becomes text as well. `1 + 2 + \"a\"` is `3a`, and `\"a\" + 1 + 2` is `a12`. `null` becomes the four letters `null`."),
      heading("Every space in a text block"),
      text("A text block begins with three quotes and a new line. Java removes the spaces that all lines have in common on the left. The line with the closing quotes counts too, so you control the margin with it."),
      code("Where the closing quotes stand matters", `
String one = """
    Dear guest,
      your room is "ready". \\
    Please come.
    """;`),
      text("The result has two lines, and dots stand for spaces here: `Dear.guest,` and `..your.room.is.\"ready\"..Please.come.`"),
      list(
        "The closing quotes in a line of their own add a line break at the end. Directly after the last word, they do not.",
        "Closing quotes further to the left leave a margin: all lines are moved in by that much.",
        "A backslash at the end of a line joins it with the next one.",
        "Spaces at the end of lines are cut. `\\s` stands for one space that stays, and it protects the spaces before it.",
        "Quotes need no backslash. Line ends are always `\\n`, on Windows as well.",
        "Do not mix tabs and spaces in the margin. Java counts each as one sign and does not know how wide your editor draws a tab.",
      ),
      heading("A rule from the engine room"),
      text("`\\u0041` in the source is the letter A. Java replaces this form before it reads anything else, even inside comments. So the comment `// see c:\\users` does not compile: \"illegal unicode escape\". And in `// \\u000A`, a real line break appears, and the rest of the comment becomes code. Reviewers should be suspicious of such escapes in comments, because code can hide there."),
      text("Names in your program may contain any letters: `straße` and `größe` are correct names. Teams still prefer plain English letters, because everybody can type them."),
    ],
    check: {
      question: "`\"👋\".length()` returns 2. Why?",
      options: ["The text contains an invisible space", "This sign has a number above 16 bits and needs two `char` values", "`length` counts bytes", "Emoji are always stored twice"],
      answer: 1,
      why: "`length` counts `char` values. `codePointCount` gives 1.",
    },
  },
  {
    slug: "java-input-and-format-patterns",
    title: "Reading input and shaping output",
    summary: "Read words, numbers and passwords safely, line up columns with format patterns, and connect a program to files without file code.",
    level: "beginner",
    minutes: 11,
    body: [
      text("A useful small program reads something, calculates, and prints a tidy result. Java has one class for reading and one small pattern language for printing. Both have traps that cost beginners hours."),
      heading("Scanner: words, numbers, lines"),
      text("A `Scanner` cuts its input into pieces at spaces and line ends."),
      code("Three ways to read", `
Scanner in = new Scanner(System.in);
int age = in.nextInt();         // the next piece as a number
String word = in.next();        // the next piece as text
String line = in.nextLine();    // the rest of the current line`),
      text("Look at the last comment again. Suppose the program asks for the age, then for the name, and the user types `41`, Enter, `Mia Lee`, Enter."),
      code("The name comes out empty", `
int age = in.nextInt();
String name = in.nextLine();    // "" and not "Mia Lee"`),
      text("`nextInt` takes the two digits and leaves the line end behind. `nextLine` then finds the rest of line one, which is empty. This is the most asked question about `Scanner`. The simplest cure: read whole lines only, and convert them yourself with `Integer.parseInt(in.nextLine().strip())`."),
      text("Words that are no numbers make `nextInt` fail with an `InputMismatchException`. The wrong word stays in the input. If you simply try again in a loop, you read the same word for ever. So ask first, and throw away what does not fit:"),
      code("Ask until the answer is a number", `
static int askNumber(Scanner in, String question) {
    while (true) {
        System.out.print(question);
        if (in.hasNextInt()) return in.nextInt();
        if (!in.hasNext()) throw new NoSuchElementException("no more input");
        System.out.println("'" + in.next() + "' is not a whole number.");
    }
}`),
      text("`Scanner` also follows the rules of your country. With German settings, `nextDouble` expects `3,5`. For files with a fixed format, call `useLocale(Locale.ROOT)`, which means a point."),
      heading("Passwords"),
      text("`System.console()` gives you a `Console`, and its method `readPassword` does not show what is typed. You get a `char[]`, so that you can overwrite the password after use. If the program has no real terminal, for example inside an editor or a script, `System.console()` can be `null`. The versions 22 to 24 gave you an object even then. There, ask it with `isTerminal()`."),
      heading("Reading and writing a file the simple way"),
      code("From one file into another", `
double sum = 0;
try (Scanner in = new Scanner(Path.of("prices.txt")).useLocale(Locale.ROOT);
     PrintWriter out = new PrintWriter("sum.txt")) {
    while (in.hasNext()) {
        String item = in.next();
        if (in.hasNextDouble()) sum += in.nextDouble();
        else System.err.println("skipped: " + item + " " + in.next());
    }
    out.printf(Locale.ROOT, "%.2f%n", sum);
}`),
      text("Three warnings belong to this:"),
      list(
        "`new Scanner(\"prices.txt\")` does not open a file. It reads the ten letters of that text. You need `Path.of`.",
        "A file name without a folder is looked for in the working folder, the one in which the program was started. An editor may choose another folder than your terminal. `System.getProperty(\"user.dir\")` tells you which one it is.",
        "Since Java 18, text files are read and written in UTF-8 on every system. Older versions used the setting of the computer. If your code must run there, name it: `new Scanner(path, StandardCharsets.UTF_8)`.",
      ),
      text("Often you need no file code at all. The terminal can connect files to a program:"),
      code("Let the terminal open the files", `
java Prices < prices.txt > report.txt 2> problems.txt`),
      text("Now `System.in` is the first file, everything printed to `System.out` goes to the second, and `System.err` goes to the third. That is why messages for people belong in `System.err`: they do not mix with the result."),
      heading("The pattern language"),
      text("`printf` and `formatted` replace each part that begins with `%`. The complete form is: `%`, then a number of the argument, flags, width, point and precision, and at the end one letter that says what it is. All but the first and last are optional."),
      code("The number 3141.5926 in several dresses", `
%8.2f      |  3141.59|     8 places wide, 2 digits after the point
%-8.2f     |3141.59 |     minus sign: to the left
%08.2f     |03141.59|     filled with zeros
%,.2f      |3,141.59|     groups of thousands
%+.1f      |+3141.6|      always with a sign
%.0f       |3142|         rounded
%e         |3.141593e+03| with a power of ten`),
      text("More letters:"),
      list(
        "`%d` is a whole number, `%x` base 16, `%o` base 8. With `#`, the prefix is shown: `%#x` turns 255 into `0xff`.",
        "`%s` is any object as text, `%c` one sign, `%b` true or false.",
        "`%.3s` cuts a text after three signs. `%10s` moves it to the right.",
        "`%%` is a percent sign, and `%n` is the line end of the system.",
        "A capital letter gives capitals: `%S`, `%X`.",
        "`%(,.2f` puts negative amounts into brackets, as in bookkeeping: `(12,345.68)`.",
      ),
      text("An argument can be used twice. `%2$s before %1$s` names it by its number, starting with 1. `%<s` takes the one before again."),
      code("One date, three times", `
System.out.printf("%tF, a %<tA in %<tB%n", LocalDate.of(2026, 3, 9));
// 2026-03-09, a Monday in March`),
      text("The letters after `%t` stand for parts of a date: `F` for the date, `T` for the time, `Y`, `B`, `e`, `A` for year, month, day and weekday. In larger programs, `DateTimeFormatter` is better."),
      heading("When the pattern is wrong"),
      text("The compiler normally does not check patterns. The mistakes appear while running:"),
      list(
        "`%d` with 1.5: `IllegalFormatConversionException: d != java.lang.Double`. Use `%f`.",
        "Two patterns, one argument: `MissingFormatArgumentException`.",
        "One pattern, three arguments: no error. The others are ignored.",
      ),
      text("`printf` follows the country, too: the German form of 1234.5 is `1.234,50`. That is right for people and wrong for files that other programs read. There, pass `Locale.ROOT` as the first argument."),
      heading("A table that lines up"),
      code("Columns", `
String[] items = {"tea", "oat milk", "bread"};
double[] prices = {2.5, 11.25, 3};
for (int i = 0; i < items.length; i++)
    System.out.printf(Locale.ROOT, "%-12s%8.2f%n", items[i], prices[i]);`),
      code("What it prints", `
tea             2.50
oat milk       11.25
bread           3.00`),
      text("Texts go to the left with a minus sign, numbers to the right without one. If a value is longer than its width, Java prints it completely, and the table breaks at that place. Nothing is cut unless you write a precision."),
    ],
    check: {
      question: "A program calls `nextInt()` and then `nextLine()`. The second call returns an empty text. Why?",
      options: ["The user typed too fast", "`nextLine` needs another `Scanner`", "`nextInt` left the line end in the input, and `nextLine` returned the empty rest of that line", "The number was too large"],
      answer: 2,
      why: "Read complete lines and convert them, or throw the rest away with one extra `nextLine()`.",
    },
  },
  {
    slug: "java-flow-and-array-puzzles",
    title: "Decisions, loops and arrays: the fine print",
    summary: "See which else belongs to which if, use all forms of switch, leave nested loops cleanly, and solve three classic array tasks.",
    level: "beginner",
    minutes: 13,
    body: [
      text("The words `if`, `while` and `switch` are quickly learned. This lesson collects the places where the program does something else than the page suggests."),
      heading("The else that belongs to somebody else"),
      code("Deceptive lines", `
if (stock > 0)
    if (stock > 100)
        System.out.println("plenty");
else
    System.out.println("sold out");     // printed for 1 to 100, never for 0`),
      text("An `else` belongs to the nearest `if` above that has none yet. The spaces at the front mean nothing to Java. With 0 pieces, this code prints nothing. With 50 pieces, it says \"sold out\". Always write braces, even around a single line, and the problem is gone."),
      text("A semicolon is dangerous in the same way: `while (n < 10);` is a complete loop with an empty body, and it never ends."),
      heading("Do not count with decimals"),
      code("How often does this run?", `
for (double x = 0; x != 1; x += 0.1) System.out.println(x);`),
      text("It never stops. Ten steps of 0.1 give 0.9999999999999999, and the next step jumps over 1. With `x < 1`, it stops, but after 11 rounds and not 10. Count with whole numbers, and calculate the decimal inside: `for (int i = 0; i < 10; i++) { double x = i / 10.0; }`."),
      heading("Four forms of switch"),
      text("A `switch` can be a statement, which does something, or an expression, which gives a value. Each exists with arrows and with colons."),
      code("Two of the four forms", `
String part = switch (hour / 6) {           // an expression with arrows
    case 0 -> "night";
    case 1 -> "morning";
    case 2 -> {
        log("after lunch");
        yield "afternoon";                  // yield gives the value of a block
    }
    default -> "evening";
};

switch (grade) {                            // a statement with colons
    case 'A':
        System.out.print("very ");          // no break: it runs on into the next case
    case 'B':
        System.out.println("good");
        break;
    default:
        System.out.println("passed");
}`),
      list(
        "With arrows, only the chosen case runs. With colons, Java runs on into the next case until it meets a `break`. This is called fall-through. It is sometimes intended and often forgotten. `javac -Xlint:fallthrough` shows all such places.",
        "An expression must have an answer for every value. For an `enum`, naming all constants is enough. For numbers and texts, you need a `default`.",
        "You cannot leave a `switch` expression with `return`, `break` or `continue`. The compiler says \"attempt to return out of a switch expression\".",
        "If the value is `null`, a `switch` throws a `NullPointerException`, even if there is a `default`. Since Java 21, you may write `case null ->` to handle it.",
      ),
      text("Take the form with arrows for new code. Take the expression whenever each case only chooses a value. Then no case can forget to set the variable."),
      heading("Leaving more than one level"),
      text("`break` leaves only the innermost loop. In front of an outer loop you can write a name with a colon, a label, and then leave exactly that one. What few people know: a label can stand before any block, not only before a loop."),
      code("Leave a whole block when the work is done", `
search: {
    for (int i = 1; i < 100; i++)
        if (i * i == target) {
            System.out.println("root " + i);
            break search;
        }
    System.out.println("no whole root");      // skipped after a success
}`),
      text("Use this rarely. A small method with `return` usually says the same thing more clearly."),
      heading("Where names are known"),
      text("A name lives until the end of its block, and an inner block may not declare the same name again: \"variable i is already defined in method\". Neighbours may. That is why each `for` loop can have its own `i`. If you need the counter after the loop, declare it before."),
      text("A local variable has no start value. If one way through the code leaves it empty, the compiler refuses to read it: \"variable result might not have been initialized\"."),
      heading("Arrays: small print"),
      list(
        "`int[] a = {3, 1, 2,};` A comma at the end is allowed. It is handy when you sort or copy lines.",
        "`a = new int[] {5, 6};` The short form with braces alone works only in the declaration.",
        "`new int[0]` is a real array with length 0, and quite different from `null`. Return it when there is nothing to return.",
        "In `for (int x : a) x = 0;`, only the copy in `x` changes. The array stays as it is. Use an index to write.",
        "`m.equals(n)` asks whether two arrays are the same object. `Arrays.equals(m, n)` compares the content, and `Arrays.mismatch(m, n)` gives the first position that differs, or -1.",
        "`Arrays.fill(a, 0)` sets all, and `Arrays.copyOfRange(a, 2, 5)` gives a part. `System.arraycopy(a, 0, a, 1, 3)` moves three values one place to the right in the same array, and gets the overlap right.",
      ),
      heading("Task 1: draw without repeating"),
      text("Draw 6 different numbers from 1 to 45. The slow way draws again whenever a number comes twice. The elegant way uses a second array as the drum."),
      code("The hole is filled with the last ball", `
int n = 45, k = 6;
int[] drum = new int[n];
for (int i = 0; i < n; i++) drum[i] = i + 1;
int[] drawn = new int[k];
Random random = new Random();
for (int i = 0; i < k; i++) {
    int place = random.nextInt(n);    // a place in the drum, not a number of a ball
    drawn[i] = drum[place];
    drum[place] = drum[n - 1];        // the last ball moves into the hole
    n--;                              // the drum is now one shorter
}
Arrays.sort(drawn);`),
      text("Each ball can be drawn only once, and no step is ever repeated."),
      heading("Task 2: rows of different length"),
      text("An array with two pairs of brackets is really an array of arrays. So each row can have its own length. In this triangle, each number is the sum of the two above it."),
      code("A triangle of numbers", `
int[][] t = new int[5][];             // five rows, not yet created
for (int r = 0; r < t.length; r++) {
    t[r] = new int[r + 1];
    for (int c = 0; c <= r; c++)
        t[r][c] = (c == 0 || c == r) ? 1 : t[r - 1][c - 1] + t[r - 1][c];
}
// [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]]`),
      text("Because rows are objects of their own, you can swap two of them in three short lines: `int[] row = t[0]; t[0] = t[4]; t[4] = row;`. And `t.clone()` copies only the outer array. Both copies still share the rows. For a full copy, clone each row."),
      heading("Task 3: a printed month"),
      text("Print the days of a month under the names of the weekdays, and mark today with a star. The only hard part is the empty space before day 1."),
      code("A calendar page", `
LocalDate today = LocalDate.of(2026, 12, 25);
LocalDate day = today.withDayOfMonth(1);
System.out.println(" Mo  Tu  We  Th  Fr  Sa  Su");
System.out.print("    ".repeat(day.getDayOfWeek().getValue() - 1));   // Monday is 1
while (day.getMonth() == today.getMonth()) {
    System.out.printf("%3d%s", day.getDayOfMonth(), day.equals(today) ? "*" : " ");
    day = day.plusDays(1);
    if (day.getDayOfWeek() == DayOfWeek.MONDAY) System.out.println();
}
System.out.println();`),
      text("Note `day = day.plusDays(1);`. A `LocalDate` never changes. `plusDays` makes a new one. If you forget to store it, the loop never ends. Methods that change their object are called mutators, and methods that only read are called accessors. Good names and documentation tell you which one you have."),
    ],
    check: {
      question: "A `switch` expression over an `int` has the cases 1, 2 and 3, and no `default`. What happens?",
      options: ["It gives 0 for other numbers", "It throws an exception for other numbers", "It does not compile, because it does not cover all values", "It gives `null`"],
      answer: 2,
      why: "An expression always needs a value, so the compiler demands an answer for every possible number.",
    },
  },
  {
    slug: "java-how-classes-are-found",
    title: "How Java finds a class",
    summary: "Group classes in packages, import them without clashes, set the class path, and spot three silent mistakes inside a class.",
    level: "beginner",
    minutes: 12,
    body: [
      text("A program of one file is quickly started. A real one has hundreds of classes from many people. This lesson shows how they are named, found and joined, and which mistakes the compiler does not report."),
      heading("A package is a full name"),
      text("Two teams may both write a class `Receipt`. A package gives each a longer name: `shop.till.Receipt` and `tax.Receipt`. The first line of a file names its package, and the folders must repeat it."),
      code("Two files in two folders", `
// src/shop/till/Receipt.java
package shop.till;
public class Receipt {
    private final int cents;
    public Receipt(int cents) { this.cents = cents; }
    public String text() { return "total " + cents; }
}

// src/shop/Main.java
package shop;
import shop.till.Receipt;
public class Main {
    public static void main(String[] args) {
        System.out.println(new Receipt(250).text());
    }
}`),
      code("Compile into a folder of its own, then run", `
javac -d out --source-path src src/shop/Main.java
java -cp out shop.Main`),
      list(
        "`-d out` puts the class files into the folder `out`, sorted by package. Source and result stay apart.",
        "You named only one file. The compiler saw `Receipt`, found its source through `--source-path`, and compiled it too. It also notices when a source is newer than its class file.",
        "The compiler takes a file name with slashes. The machine takes a class name with dots.",
      ),
      text("Now change into `out/shop` and type `java Main`. You get \"NoClassDefFoundError: Main (wrong name: shop/Main)\". The class is there, but its name is `shop.Main`, and Java must start to search in the folder above the package. Remember this message. It nearly always means that you stand in the wrong folder."),
      text("Large projects follow a habit: the package begins with the internet address of the owner in reverse order, such as `com.example.shop`. Files without a package line belong to the unnamed package. That is fine for a test, but no other package can import such classes."),
      text("For Java, `shop` and `shop.till` have nothing to do with each other. They only look related. `import shop.*;` covers the classes of `shop`, and none of `shop.till`."),
      heading("Importing without clashes"),
      text("`import` copies nothing and loads nothing. It only allows a short name. So a star costs no speed. But it can lead to a clash:"),
      code("Two classes called Date", `
import java.util.*;
import java.sql.*;
Date d;              // error: reference to Date is ambiguous`),
      text("Add `import java.util.Date;`. A single import beats the stars. If you need both, write one of them in full: `java.sql.Date`."),
      text("`import static java.lang.Math.*;` allows `sqrt(pow(x, 2) + pow(y, 2))` without the name of the class. This is good for formulas and tests. With unknown names, it hides where a method comes from."),
      heading("Who sees a member without a keyword?"),
      text("If you forget the word `private`, the field is open to every class of the same package. There is no warning. From outside you get \"copies is not public in Receipt; cannot be accessed from outside package\". Even in the oldest parts of the Java library, some fields are open like this, because somebody forgot a word."),
      text("And a package is not a locked room. Anybody can write a class with `package shop.till;` and put it on the class path. Java protects only packages that begin with `java.`. Real walls need modules, which come later in this course."),
      heading("The class path"),
      text("The class path is the list of places where Java looks for classes: folders and JAR files. A JAR is a packed file full of classes."),
      code("Several places", `
java -cp out:lib/pdf.jar:lib/mail.jar shop.Main      # Linux and Mac: colon
java -cp out;lib\\pdf.jar;lib\\mail.jar shop.Main      # Windows: semicolon
java -cp "out:lib/*" shop.Main                       # every JAR in lib`),
      list(
        "A folder on the path is the start of the package tree, not the folder with the class files themselves.",
        "The star takes only JAR files, not class files. The quotes stop the terminal from replacing the star itself.",
        "Java takes the first match. If two JAR files contain the same class in different versions, the order decides, and strange errors such as `NoSuchMethodError` follow. Build tools like Maven help to avoid this.",
        "Without `-cp`, the path is the current folder. With `-cp`, the current folder counts only if you add it as a dot.",
        "`CLASSPATH`, a variable of the system, sets a default for all programs. Never set it permanently. One day another program will fail because of it, and nobody will remember why.",
        "The class path and your source are checked at different times. A JAR that was there while compiling and is missing while running gives a `NoClassDefFoundError`.",
      ),
      heading("Silent mistake 1: a local variable covers the field"),
      code("This constructor stores nothing", `
public class Lamp {
    private String place;
    private int level = 10;
    public Lamp(String p, int l) {
        String place = p;       // declares a new local variable
        int level = l;          // and another one
    }
}`),
      text("The two type names in front turn the lines into new variables. They live until the end of the constructor and vanish. The fields keep `null` and 10. No error, no warning from the compiler. Write `this.place = p;`. If you always write `this.` in constructors, this cannot happen."),
      heading("Silent mistake 2: calling a static thing through an object"),
      text("`lamp.made` compiles, even if `made` is `static` and belongs to the whole class. It even works when `lamp` is `null`, because Java looks only at the type. A reader will believe that each lamp has its own number. Write `Lamp.made`. `javac -Xlint:all` warns about it."),
      heading("Silent mistake 3: private is meant per class"),
      code("One lamp reads another one", `
boolean brighterThan(Lamp other) { return level > other.level; }`),
      text("`other.level` is private, and this still compiles. Private means \"only code of this class\", not \"only this object\". That is useful for comparing and copying. Just do not think that one object is protected from another of its kind."),
      heading("Start values in the right order"),
      text("Fields get their values from top to bottom. So `int a = b + 1; int b = 2;` is refused as an \"illegal forward reference\". Longer preparations may stand in an initializer block, a pair of braces directly in the class. It runs before the body of the constructor. For static fields, there is the form `static { }`. Use blocks rarely. Readers look for start values in the constructor."),
      heading("Which part was null?"),
      text("Since Java 14, the message of a `NullPointerException` names the culprit:"),
      code("A helpful message", `
prices.get("tea").get(0).length();
// Cannot invoke "java.util.List.get(int)"
//   because the return value of "java.util.Map.get(Object)" is null`),
      text("So the map had no entry for \"tea\". If you see something like `<local4>` in place of a name, the class was compiled without the names of its local variables. The option `-g` adds them. To stop a `null` earlier, use `this.place = Objects.requireNonNull(place, \"place\")`. For a stand-in, use `Objects.requireNonNullElse(place, \"unknown\")`."),
    ],
    check: {
      question: "You run `java -cp out/shop Main` and get \"NoClassDefFoundError: Main (wrong name: shop/Main)\". What is right?",
      options: ["`java -cp out/shop shop/Main`", "Remove the package line from the source", "`java Main.class`", "`java -cp out shop.Main`"],
      answer: 3,
      why: "The path must name the folder above the package, and the class needs its full name.",
    },
  },
  {
    slug: "java-jar-files-in-depth",
    title: "One file to give away: JARs and their pages",
    summary: "Pack a program into a JAR that starts by itself, read files from inside it, serve several Java versions, and build its documentation.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("A folder with 200 class files is no gift. A JAR, short for Java archive, is one file that holds them all. It is an ordinary ZIP file with a few extra rules, so every ZIP tool can open it."),
      heading("Build one and start it"),
      text("We take a small program in the package `quote`. It prints a proverb that stands in a text file, `res/quote/lines.txt`."),
      code("Compile, pack, look inside, run", `
javac --release 17 -d out src/quote/*.java
jar --create --file quote.jar --main-class quote.Quote -C out . -C res .
jar --list --file quote.jar
java -jar quote.jar`),
      list(
        "`--main-class` writes down which class starts. That is what `java -jar` needs.",
        "`-C out .` means: go to the folder `out` and take everything from there. So the packages begin at the top of the archive, where they must be. The second `-C` adds the texts and pictures.",
        "`--release 17` tells the compiler to accept only what Java 17 knows, in the language and in the library. The JAR then runs on 17 and everything newer.",
      ),
      text("In older instructions you find the same with single letters: `jar cfe quote.jar quote.Quote -C out .`. `c` creates, `t` lists, `x` unpacks, `u` updates, `v` talks more, and `f` says that a file name follows."),
      note("With `java -jar`, the option `-cp` is ignored. Other JAR files must be named inside, on the line `Class-Path` of the manifest."),
      heading("Wrong version"),
      text("If you compile with Java 25 and somebody starts the program with 21, it stops: \"has been compiled by a more recent version of the Java Runtime (class file version 69.0)\", and it \"only recognizes class file versions up to 65.0\". Subtract 44 from such a number to get the Java version: 69 is Java 25, 65 is Java 21. The remedy is `--release`, or a newer Java for the user."),
      heading("The manifest"),
      text("Each JAR contains `META-INF/MANIFEST.MF`, a text with facts about the archive."),
      code("What the jar tool wrote", `
Manifest-Version: 1.0
Created-By: 21.0.13.1 (Ubuntu)
Main-Class: quote.Quote`),
      text("You can add lines of your own from a small text file with `--manifest add.mf`, for example `Implementation-Version: 1.4`. The program reads it with `Quote.class.getPackage().getImplementationVersion()`. That is a neat way to print the version at the start. The first group of lines is about the whole archive. After an empty line, a group that begins with `Name:` describes one package or file."),
      text("A trap that has cost many hours: the last line of your text file must end with a line break. I forgot it, and the jar tool dropped the line without a word. Then `java -jar` says \"no main manifest attribute\". So look at the result: `unzip -p quote.jar META-INF/MANIFEST.MF`."),
      heading("Files that travel with the classes"),
      text("Inside a JAR, there are no files in the usual sense, so `Path.of(\"lines.txt\")` cannot find them. Ask the class:"),
      code("Read a text next to the class", `
try (InputStream in = Quote.class.getResourceAsStream("lines.txt")) {
    if (in == null) throw new FileNotFoundException("lines.txt is not in the JAR");
    System.out.println(new String(in.readAllBytes(), StandardCharsets.UTF_8));
}`),
      list(
        "A name without a slash at the front is looked for in the package of the class, here `quote/lines.txt`.",
        "With a slash at the front, `\"/quote/lines.txt\"`, the search starts at the top.",
        "If nothing is there, you get `null` and no exception. Check it at once.",
        "Capital letters count in a JAR, even if your Windows folder does not care. Many programs run in the editor and fail once they are packed, for just this reason.",
        "`getResource` gives an address in the form `jar:file:/.../quote.jar!/quote/lines.txt`. Do not turn it into a `File`. It is not one.",
      ),
      heading("One JAR for several Java versions"),
      text("A library may want to use a new feature of Java 21 and still work on 17. A multi-release JAR holds two forms of the same class."),
      code("The newer form goes into its own corner", `
javac --release 21 -d out21 src21/quote/Greeting.java
jar --create --file quote2.jar --main-class quote.Quote \\
    -C out . -C res . --release 21 -C out21 .`),
      text("The second `Greeting.class` lands in `META-INF/versions/21/`, and the manifest gets the line `Multi-Release: true`. I started the same file with two versions. Java 17 printed the text of the old class, and Java 21 the text of the new one."),
      text("Both forms must offer the same public methods. This tool is for differences inside only, never for new features. `jar --validate --file quote2.jar` checks that. And test on each version, because your usual test sees only one of the forms."),
      heading("Useful looks into a JAR"),
      list(
        "`jdeps -s quote.jar` lists the modules of Java that it uses.",
        "`jdeprscan --release 25 quote.jar` finds calls of old methods that will disappear.",
        "`javap -cp quote.jar quote.Greeting` shows the public face of a class.",
        "`jar --create --date 2026-01-01T00:00:00Z ...` stores a fixed time for each entry. Then the same classes give the same bytes, and others can check that your JAR comes from your source.",
      ),
      heading("Pages for the reader"),
      text("`javadoc` turns the comments that begin with a slash and two stars into web pages. The other course explains what to write. Here is how to build them:"),
      code("Build the pages", `
javadoc -d doc --source-path src -Xdoclint:all quote`),
      text("`-d` names the folder for the result, and `quote` is the package. Several packages can follow, or `-subpackages quote`."),
      list(
        "`-Xdoclint:all` complains about missing comments and broken links.",
        "`-link` with an address joins your pages with those of another library, so that `String` leads to Java's own page.",
        "`package-info.java` holds a comment about the package, followed by the line `package quote;`. It should say where a reader begins.",
        "`@see Greeting#text()` leads to another method. The sign `#` separates class and member. `{@link Greeting#text()}` does the same in the middle of a sentence.",
        "`@since 1.4` says from which version on something exists. Users with an older version will thank you.",
        "Pictures for the pages belong in a folder `doc-files` beside the source. The tool copies it.",
      ),
      heading("From JAR to installer"),
      text("A JAR needs a Java on the other computer. If you cannot count on that, `jpackage` builds an installer that brings its own small Java. On Windows, a double click on a JAR uses `javaw`, a form of `java` without a black terminal window. This also means that nobody sees your error messages, so write them to a file or show them in a window."),
    ],
    check: {
      question: "`java -jar tool.jar` says \"no main manifest attribute\". What is missing?",
      options: ["A Java installation", "The class path", "The line `Main-Class` in the manifest", "The file `Main.java` in the archive"],
      answer: 2,
      why: "Build it with `--main-class`, or check whether the last line of your own manifest text had a line break.",
    },
  },
  {
    slug: "java-which-method-runs",
    title: "Which method runs? The search, step by step",
    summary: "Follow Java from a call to the chosen method, and explain surprises with overloads, super, fields, protected and patterns.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A subclass may replace a method, and a class may have several methods with one name. So Java must decide twice: which signature is meant, and whose version runs. The first decision falls while compiling, the second while running. Once you know both searches, many surprises explain themselves."),
      heading("The class family of this lesson"),
      code("Two classes that share names", `
class Ship {
    String name = "ship";
    static String kind() { return "Ship"; }
    String info() { return "info " + name; }
    private String key() { return "k1"; }
    String show() { return key() + " " + info(); }
}
class Ferry extends Ship {
    String name = "ferry";
    static String kind() { return "Ferry"; }
    @Override String info() { return "ferry of " + super.info(); }
    private String key() { return "k2"; }
}
Ship s = new Ferry();`),
      text("Before you read on, guess the results of `s.info()`, `s.name`, `s.kind()` and `s.show()`."),
      list(
        "`s.info()` gives \"ferry of info ship\". The object is a `Ferry`, so its own version runs.",
        "`s.name` gives \"ship\". Fields are never replaced. The object has two fields called `name`, and the type of the variable decides which one you see. This is a good reason never to repeat a field name in a subclass.",
        "`s.kind()` gives \"Ship\". Static methods belong to a class, so the type of the variable decides.",
        "`s.show()` gives \"k1 ferry of info ship\". `show` stands in `Ship`. There, `key()` is private and cannot be replaced, so the one of `Ship` runs. But `info()` can be replaced, and the object's version runs.",
      ),
      heading("Decision 1: the compiler picks a signature"),
      text("Only the types known in the source count here: that of the variable, and those of the arguments. The compiler collects all methods with this name, also inherited ones, and tries three rounds:"),
      steps(
        "Which methods fit without packing numbers into objects? A small type may grow: `int` fits a `long`.",
        "Only if none was found: which fit with boxing, so that `int` becomes `Integer`, or with unpacking?",
        "Only if again none was found: which fit with a variable number of arguments, `int...`?",
      ),
      text("If a round finds several, the most exact one wins. If none is more exact than the others, you get \"reference to ... is ambiguous\"."),
      code("The rounds at work", `
static void f(Integer i) { System.out.println("Integer"); }
static void f(long l)    { System.out.println("long"); }
static void f(Object o)  { System.out.println("Object"); }

f(5);        // long, because round 1 already finds it
f(5.0);      // Object, round 2: no number type fits, but a boxed Double is an Object
f(null);     // Integer, the more exact one of the two that accept null`),
      text("The first line surprises nearly everybody. `Integer` looks closer, but growing to `long` belongs to round 1, and boxing comes only in round 2."),
      text("The result type does not count in this search. So two methods that differ only in their result are not allowed."),
      heading("Decision 2: the object picks the version"),
      text("For `private`, `static` and `final` methods and for constructors, there is only one candidate, and the choice is done. For all others, the search happens at run time and begins at the real class of the object: does `Ferry` have a method with this signature? Otherwise, its parent, and so on."),
      text("To be quick, the machine prepares a table for each class. It lists every method and where its code is. A call is then one look into the table. That is why a new subclass can be added without compiling the old code again."),
      text("`super.info()` is different. It means: start the search at the parent of the class in which this line stands. With a third class `Fast extends Ferry` that also calls `super.info()`, the calls climb one step at a time, and the result is \"fast ferry of info ship\". `super` is an instruction for the compiler and no object. You cannot store it in a variable."),
      note("Calls that never change their target cost nothing extra. While the program runs, the just-in-time compiler sees that only one version exists and copies short methods into the caller. If a new subclass is loaded later, it takes that back. So do not write `final` for speed. Write it to say that nobody should replace the method."),
      heading("Rules for replacing a method"),
      list(
        "Same name and same parameters. If a parameter differs, you have added a second method. `@Override` makes the compiler check this.",
        "The result may be a more exact type: if `Ship` has `Ship self()`, then `Ferry` may declare `Ferry self()`. A caller with a `Ferry` in hand needs no cast.",
        "It may not be less visible. If the parent's method is `public`, yours must be `public` too. Otherwise: \"attempting to assign weaker access privileges; was public\".",
        "It may throw fewer checked exceptions, but no new ones.",
      ),
      heading("What protected really allows"),
      text("`protected` means: the same package, and subclasses in other packages. For the second group, there is a limit that few people know. Suppose `Tool` stands in one package with `protected int used`, and `Saw extends Tool` in another."),
      code("Inside Saw, in another package", `
void count(Saw other, Tool any) {
    used++;           // fine, my own
    other.used++;     // fine, the other object is a Saw
    any.used++;       // error: used has protected access in Tool
}`),
      text("A subclass may reach the protected members only in objects of its own type. Otherwise anybody could write a small subclass to get at the inside of all other tools. Also note that Java's `protected` includes the whole package. That is more open than many expect."),
      heading("Asking for the type"),
      text("A cast from parent to child is checked while running: \"class Ship cannot be cast to class Ferry\". Test first, and let the test create the variable:"),
      code("Where the variable lives", `
if (o instanceof String t && t.length() > 3) print(t);      // t is known after &&

if (!(o instanceof String t)) return;
print(t.toUpperCase());                                     // and here, after the early exit`),
      text("With `||` in place of `&&`, the first line does not compile. If the left side is false, there is no `t`. The compiler accepts the variable exactly where the test must have been true."),
      text("One trap remains. If the class has a field with the same name `t`, then the variable covers it only where it exists. In the `else` branch, `t` quietly means the field. Choose another name."),
      heading("Two small surprises with numbers and arrays"),
      text("The operator `? :` first brings both sides to one type. `true ? 1 : 2.0` gives 1.0, because the other side is a `double`. If one side is an `Integer` that is `null` and the other an `int`, you get a `NullPointerException` in an innocent line."),
      text("If a log shows something like `[I@1b6d3586`, somebody printed an array. `[I` is the inner name of `int[]`, and `[Ljava.lang.String;` that of `String[]`. The part after the sign @ is the hash code in base 16. It is not an address in memory. HotSpot, the usual Java machine, makes up a random number for each object that is asked."),
    ],
    check: {
      question: "`Object o = \"tea\"; s.load(o);` There are `load(String)` and `load(Object)`. Which one is called?",
      options: ["`load(String)`, because the object is a text", "`load(Object)`, because the compiler sees only the declared type", "Both", "None, it is ambiguous"],
      answer: 1,
      why: "Decision 1 falls while compiling, and there the argument is only known as an `Object`.",
    },
  },
  {
    slug: "java-records-sealed-types-step-by-step",
    title: "Records and sealed types to the last rule",
    summary: "Write all three kinds of record constructor, close a family of types correctly, and take nested data apart in one switch.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("Another lesson of this site shows what records and sealed types are good for. This one goes through their rules, one after another, and ends with a small calculator that simplifies formulas."),
      heading("Three kinds of constructor"),
      text("A record lists its parts in its head. Java makes a constructor with exactly these parts, the canonical constructor. You can influence it in three ways."),
      code("The short form, and an additional one", `
record Span(int from, int to) {
    Span {                                  // 1. compact: no brackets, no assignments
        if (from > to) { int t = from; from = to; to = t; }
    }                                       // here Java stores from and to
    Span(int to) { this(0, to); }           // 2. additional: must call another one first
    int length() { return to - from; }
    static Span parse(String s) {
        String[] p = s.split("-");
        return new Span(Integer.parseInt(p[0]), Integer.parseInt(p[1]));
    }
    Span withTo(int newTo) { return new Span(from, newTo); }
}`),
      list(
        "In the compact form, `from` and `to` are the parameters, not the fields. You may change them. After the last line, Java stores them. `this.from = from` is forbidden here.",
        "`new Span(9, 3)` gives `Span[from=3, to=9]`. The rule \"from is never after to\" now holds for every object.",
        "An additional constructor must begin with `this(...)`. So all ways lead through the canonical one, and nobody gets around the check.",
        "The third kind is the full form: `Span(int from, int to) { this.from = ...; this.to = ...; }`. You need it only rarely, because the compact form can do the same.",
      ),
      heading("What a record may and may not have"),
      list(
        "No further fields for objects. \"field declaration must be static\" says the compiler. Everything that belongs to the object stands in the head. Static fields and constants are fine.",
        "It is `final` and has the invisible parent `java.lang.Record`. So it cannot extend a class, and nobody can extend it. It can implement interfaces.",
        "You may replace a reading method, such as `from()`. But keep the promise: `new Span(s.from(), s.to())` must be equal to `s`. A reading method that changes the text or rounds a number breaks this.",
        "A record inside a class is static by itself. You can even declare one inside a method: `record Hit(String word, int count) { }`. It is ideal for one step of a calculation.",
        "An array as a part is a bad idea. Two records with equal arrays are not equal, because arrays compare by identity. Use a `List`.",
        "There is no built-in \"copy with one change\". Methods such as `withTo` are written by hand.",
      ),
      heading("Sealed: who may join the family"),
      text("`sealed` closes a type. Only named types may extend it. Each of them must then say how it continues:"),
      code("Three ways to go on", `
sealed abstract class Vehicle permits Bike, Car, Special { }
final class Bike extends Vehicle { }                    // ends here
sealed class Car extends Vehicle permits Taxi { }       // goes on, again with a list
final class Taxi extends Car { }
non-sealed class Special extends Vehicle { }            // open again for everybody
class Tank extends Special { }`),
      text("If you forget the word, the compiler says \"sealed, non-sealed or final modifiers expected\". Records and enums need no word, because they are final anyway."),
      list(
        "All members of the family must be in the same package, or in the same module if you use modules. A module is a closed group of packages, and a later lesson builds one.",
        "If all stand in one file, you may leave out `permits`. The compiler collects them.",
        "`sealed`, `permits`, `record` and `yield` have a special meaning only at certain places. Old code with a variable called `record` still compiles.",
      ),
      heading("Taking data apart"),
      text("A pattern can look into a record, and into the records inside it."),
      code("Two levels in one test", `
record Seat(int row, char letter) { }
record Booking(Seat seat, String guest) { }

if (o instanceof Booking(Seat(int row, char letter), String guest) && row > 10)
    System.out.println(guest + " sits far back, seat " + letter);`),
      list(
        "`var` works in place of the types: `Booking(var seat, var guest)`.",
        "Since Java 22, an underscore stands for a part that you do not need: `Booking(Seat(int row, _), _)`.",
        "Watch out for `null`. `Booking(var seat, var guest)` fits even if both parts are `null`. But `Booking(Seat(int row, char letter), var guest)` does not fit if the seat is `null`, because it must look inside.",
      ),
      heading("Order and conditions in a switch"),
      text("The cases are tried from top to bottom. `when` adds a condition."),
      list(
        "A general case above a special one is an error: with `case CharSequence c` first, `case String s` gives \"this case label is dominated by a preceding case label\".",
        "A case with `when` does not count as complete. Behind it must be one that takes the rest.",
        "Without `default`, the compiler demands every member of the sealed family. With `default`, a new member slips through silently. So leave it out where you want to be told.",
        "Patterns for plain numbers, such as `case int i when i > 3`, are still a preview in Java 27. Do not build on them yet.",
      ),
      heading("Now all together: a formula as data"),
      text("A formula such as 1 · x + 0 is a tree. The plus sign has two children, and one of them is a product with two children of its own."),
      code("Four kinds of node", `
sealed interface Expr { }
record Num(double value) implements Expr { }
record Var(String name) implements Expr { }
record Add(Expr left, Expr right) implements Expr { }
record Mul(Expr left, Expr right) implements Expr { }`),
      code("Calculate it", `
static double eval(Expr e, Map<String, Double> values) {
    return switch (e) {
        case Num(double v) -> v;
        case Var(String n) when !values.containsKey(n) ->
            throw new IllegalArgumentException("no value for " + n);
        case Var(String n) -> values.get(n);
        case Add(Expr l, Expr r) -> eval(l, values) + eval(r, values);
        case Mul(Expr l, Expr r) -> eval(l, values) * eval(r, values);
    };
}`),
      text("The method calls itself for the children until it reaches a number or a name. The next one turns a tree into a simpler tree. Look how closely the lines follow the rules of school: \"one times r is r\"."),
      code("Simplify it", `
static Expr simple(Expr e) {
    return switch (e) {
        case Mul(Num(double v), Expr r) when v == 1 -> simple(r);
        case Mul(Expr l, Num(double v)) when v == 1 -> simple(l);
        case Add(Expr l, Num(double v)) when v == 0 -> simple(l);
        case Add(Expr l, Expr r) -> new Add(simple(l), simple(r));
        case Mul(Expr l, Expr r) -> new Mul(simple(l), simple(r));
        case Num n -> n;
        case Var x -> x;
    };
}`),
      text("For 1 · x + 0, `eval` with x = 7 gives 7.0, and `simple` gives `Var[name=x]`. Compilers, databases and rule engines work with such trees all day."),
      text("Which design is better, a method in each class or a `switch` outside? If new questions come often, such as \"print it\" or \"derive it\", the `switch` wins: one new method, and no class is touched. If new kinds of nodes come often, a method in each class wins."),
    ],
    check: {
      question: "A `switch` over the sealed type `Expr` has no `default`. A colleague adds `record Neg(Expr inner) implements Expr`. What happens?",
      options: ["The switch returns `null` for `Neg`", "The switch throws an exception at the first `Neg`", "The switch no longer compiles until it handles `Neg`", "Nothing, `Neg` counts as `Num`"],
      answer: 2,
      why: "That is the gain of a closed family without `default`: the compiler lists all places that need a decision.",
    },
  },
  {
    slug: "java-lambdas-and-inner-classes-inside",
    title: "Lambdas and inner classes from the inside",
    summary: "Pass code to your own methods, know when a method reference is evaluated, and see what the compiler builds for inner classes.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("The site already shows how to write lambdas and which nested class to choose. This lesson is about the questions that come afterwards. When does the code run? What does it remember? And why does a tiny program suddenly have ten class files?"),
      heading("A lambda is code for later"),
      text("The point of a lambda is the delay. You describe work now, and somebody else decides when and how often it runs. You can write such a somebody yourself."),
      code("Your own small control structure", `
static void repeat(int times, IntConsumer body) {
    for (int i = 0; i < times; i++) body.accept(i);
}
repeat(3, round -> System.out.println("Round " + (round + 1)));`),
      text("Reasons for running code later: in another thread, several times, when something happens (a click), only if needed (a costly log text), or in the middle of an algorithm (the comparison while sorting)."),
      text("A lambda has no type of its own. Its type comes from the place where it stands. So `Object o = () -> 1;` fails with \"Object is not a functional interface\", and `var f = x -> x;` fails too. And one text can mean different things: `System.out::println` becomes a call without an argument where a `Runnable` is wanted, and a call with one argument for a `Consumer<String>`."),
      text("If a lambda gives back a value, it must do so on every way. `x -> { if (x > 0) return 1; }` does not compile."),
      heading("The moment of evaluation"),
      text("A method reference and its lambda look like twins. With a fixed object in front, they differ in one point."),
      code("Same meaning, different moment", `
String wanted = null;
Predicate<String> a = s -> wanted.equals(s);   // no problem here
a.test("tea");                                 // NullPointerException now
Predicate<String> b = wanted::equals;          // NullPointerException already here`),
      text("In a method reference, the part before `::` is evaluated once, when Java reaches that line. In a lambda, everything is evaluated at each call. So `newConnection()::send` opens one connection in total, and `m -> newConnection().send(m)` opens one for each message."),
      heading("What a lambda remembers"),
      text("A lambda may use local variables around it. Java copies their values into the lambda. The copy would be misleading if the variable changed later, so the compiler forbids it: \"local variables referenced from a lambda expression must be final or effectively final\". Effectively final means that it is set once and never again."),
      code("Where it hurts, and what helps", `
for (int i = 0; i < 3; i++)
    tasks.add(() -> System.out.println(i));       // error, i changes

for (String name : names)
    tasks.add(() -> System.out.println(name));    // fine, each round has a new variable

for (int i = 0; i < 3; i++) {
    int number = i;                               // a fresh copy for each round
    tasks.add(() -> System.out.println(number));
}`),
      text("Fields are different. A lambda does not copy a field. It keeps `this` and reads the field at each call, so it sees later changes. This also means that a lambda that uses a field keeps the whole object in memory."),
      text("Counting inside a lambda, as in `n++`, is refused. Many people then use an array with one element, `int[] n = {0}`. This compiles, but it is wrong as soon as several threads run the lambda. Return a value instead, or use an `AtomicInteger`."),
      text("A lambda opens no new space for names. Its parameters may not be called like a local variable around it, and `this` is the surrounding object."),
      heading("Interfaces that disagree"),
      text("If two interfaces bring a default method with the same signature, the class must decide. The compiler says \"inherits unrelated defaults\"."),
      code("The class decides", `
interface Flies { default String move() { return "fly"; } }
interface Swims { default String move() { return "swim"; } }
class Duck implements Flies, Swims {
    public String move() { return Flies.super.move() + " and " + Swims.super.move(); }
}`),
      text("If a parent class has the method, it always wins, and no question arises. For this reason an interface cannot have a default `toString` or `equals`: every class already has them from `Object`, so the default would never be used. The compiler refuses it."),
      text("Why are there default methods at all? I tried the case without them. A class `My` implemented an interface `Door` with the method `open`. Then I added `close` to the interface and compiled only that. The old class file still loaded, and `open` worked. The call of `close` ended with an `AbstractMethodError`. With a default `close`, the old class worked without a change."),
      heading("An inner class and its owner"),
      text("An object of an inner class without `static` belongs to an object of the outer class. Inside, `Hall.this` names the owner. From outside, the unusual form `hall.new Seat(3)` creates one."),
      code("Two names for this", `
class Hall {
    private int free = 7;
    class Seat {
        private int free = 1;
        String both() { return this.free + " of " + Hall.this.free; }
    }
}
Hall hall = new Hall();
Hall.Seat seat = hall.new Seat();
seat.both();          // "1 of 7"`),
      text("Older books say that inner classes cannot have static methods. Since Java 16, they can."),
      heading("What the compiler builds"),
      text("The Java machine knows nothing of inner classes. The compiler turns each into a normal class with a dollar sign in its name: `Hall$Seat.class`. A class inside a method gets a number too, `Hall$1Ticket`, and an anonymous one has only a number, `Hall$1`. So stack traces with `Hall$2` mean the second anonymous class in `Hall`."),
      text("You can see the hidden parts with `javap -p 'Hall$Seat'`:"),
      list(
        "`this$0` is a field with the owner. Since Java 18, the compiler leaves it out if the class does not use its owner.",
        "`val$limit` is a copy of the local variable `limit` that a local class uses. This is the same copying as in lambdas.",
        "A lambda becomes a private method, for example `lambda$main$3`, and the class for it is made while the program runs. So lambdas add no files. You meet such names in stack traces.",
      ),
      heading("Classes without names: three idioms to recognise"),
      code("Seen in real code", `
var counter = new Object() { int hits = 0; void hit() { hits++; } };
counter.hit();                               // works only because of var

List<String> two = new ArrayList<>() {{ add("a"); add("b"); }};   // better: List.of("a", "b")

Class<?> here = new Object() { }.getClass().getEnclosingClass();  // the class around this line`),
      list(
        "The first uses `var`, because the type has no name that you could write. With the type `Object`, the field `hits` would be out of reach.",
        "The second is called double brace. The inner braces are an initializer block of an anonymous subclass. It creates an extra class, keeps the outer object alive, and `two.getClass()` is not `ArrayList`. Read it, but do not write it.",
        "The third is useful in static methods, where `getClass()` does not exist.",
      ),
      note("Small functions can be joined: `twice.andThen(plusOne)` runs `twice` first, `twice.compose(plusOne)` runs `plusOne` first. For 5, the results are 11 and 12."),
    ],
    check: {
      question: "`Predicate<String> p = finder()::matches;` and later `p` is tested 100 times. How often does `finder()` run?",
      options: ["100 times", "Never", "Once, when the line with `::` is reached", "101 times"],
      answer: 2,
      why: "The part before the two colons is evaluated once. In the lambda `s -> finder().matches(s)`, it would run at each test.",
    },
  },
  {
    slug: "java-reflection-workshop",
    title: "Reflection workshop: four small tools",
    summary: "Print the skeleton of any class, look into unknown objects, grow arrays of any type, and use the faster method handles.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Reflection means that a program looks at classes and objects while it runs. The site explains when to use it: rarely, and in tools. Here you build four such tools. After that, a test runner or a JSON library is no longer magic."),
      heading("The Class object"),
      text("For each loaded type, there is one object of the class `Class`. You get it in three ways: `cup.getClass()` from an object, `Cup.class` from a name in the source, and `Class.forName(\"shop.Cup\")` from a text. The last one throws a `ClassNotFoundException` if the name is wrong."),
      text("There is exactly one such object per type, so `==` is right here. `a.getClass() == Cup.class` is false for a subclass, while `a instanceof Cup` is true. Even `int.class` and `void.class` exist."),
      text("Class names have a strange form for arrays: `int[].class.getName()` is `[I`. For people, use `getSimpleName()` or `getTypeName()`, which gives `int[]`."),
      heading("Tool 1: the skeleton of a class"),
      code("Print fields, constructors and methods", `
static void skeleton(Class<?> c) {
    String kind = c.isRecord() ? "record" : c.isEnum() ? "enum"
            : c.isInterface() ? "interface" : "class";
    System.out.println(Modifier.toString(c.getModifiers()) + " " + kind + " " + c.getName());
    for (Field f : c.getDeclaredFields()) System.out.println("  " + f.toGenericString());
    for (Constructor<?> k : c.getDeclaredConstructors()) System.out.println("  " + k);
    for (Method m : c.getDeclaredMethods())
        System.out.println("  " + (m.isSynthetic() ? "[made by javac] " : "") + m);
}`),
      text("Try it with a record, and you see what Java writes for you: the private final fields, the reading methods, `equals`, `hashCode` and `toString`."),
      list(
        "`getDeclaredMethods` lists all methods that this class itself declares, private ones too, but no inherited ones. `getMethods` lists only public methods, but with the inherited ones. The same holds for fields and constructors.",
        "`getModifiers` returns a number in which each bit means one word. `Modifier.isStatic(...)` and `Modifier.toString(...)` read it.",
        "More questions: `isSealed()`, `getPermittedSubclasses()`, `getInterfaces()`, `getSuperclass()`, `getRecordComponents()`.",
        "Names of parameters are lost, and you see `arg0`. Compile with `javac -parameters` to keep them.",
      ),
      heading("Tool 2: show any object"),
      text("Many classes have no `toString`. This method looks inside."),
      code("A toString for everything", `
static String show(Object o, int depth) throws IllegalAccessException {
    if (o == null) return "null";
    Class<?> c = o.getClass();
    if (c.getName().startsWith("java.")) return o.toString();
    if (depth == 0) return "...";
    var parts = new StringJoiner(", ", c.getSimpleName() + "{", "}");
    if (c.isArray()) {
        for (int i = 0; i < Array.getLength(o); i++) parts.add(show(Array.get(o, i), depth - 1));
        return parts.toString();
    }
    for (Class<?> k = c; k != Object.class; k = k.getSuperclass())
        for (Field f : k.getDeclaredFields())
            if (!Modifier.isStatic(f.getModifiers())) {
                f.setAccessible(true);
                parts.add(f.getName() + "=" + show(f.get(o), depth - 1));
            }
    return parts.toString();
}`),
      list(
        "The outer loop climbs to the parents, because `getDeclaredFields` knows only one class.",
        "`setAccessible(true)` opens a private field for this one `Field` object.",
        "`depth` is necessary. A node that points at itself would otherwise lead into an endless descent and a `StackOverflowError`.",
        "`Array.get` works for every kind of array, also for `int[]`, and packs the number into an object.",
      ),
      text("Why does the method stop at classes of Java itself? Since Java 17, the modules of the JDK are really closed. `setAccessible` on a field of `String` throws an `InaccessibleObjectException`, and the text says that the module does not \"opens java.lang\". A user could open it with `--add-opens java.base/java.lang=ALL-UNNAMED`. If a tool asks you for this, look for a newer version of the tool first."),
      heading("Final fields are almost final"),
      text("In my test, reflection could overwrite a `private final` field of a normal class. Two details are worth knowing. For a field that is set in the constructor, the new value was visible. For `private final int max = 10;`, reflection read 99, but the code of the class still said 10. The compiler had copied the constant into the code. In a record, the attempt fails with an `IllegalAccessException`."),
      text("Java is closing this door. Java 26 and 27 print a warning: \"Mutating final fields will be blocked in a future release\". So never build on it."),
      heading("Tool 3: grow an array of any type"),
      code("Right and wrong", `
@SuppressWarnings("unchecked")
static <T> T[] grow(T[] old, int newLength) {
    Class<?> part = old.getClass().getComponentType();
    T[] bigger = (T[]) Array.newInstance(part, newLength);
    System.arraycopy(old, 0, bigger, 0, Math.min(old.length, newLength));
    return bigger;
}`),
      text("Why not simply `new Object[newLength]`? An array remembers the type with which it was created. An `Object[]` never becomes a `Cup[]`, even if it holds only cups, and the cast fails with a `ClassCastException`. `Arrays.copyOf` works like the method above."),
      heading("Tool 4: call by name"),
      code("Find once, call often", `
Method m = Cup.class.getDeclaredMethod("fill", int.class);   // name and parameter types
m.setAccessible(true);
Object result = m.invoke(cup, 5);                            // for static methods: null first`),
      text("A number comes back packed, so `int` arrives as an `Integer`. If the called method throws, you receive an `InvocationTargetException`. Its own message is `null`, and the real problem is in `getCause()`. For creating objects, use `c.getDeclaredConstructor().newInstance()`. The older `c.newInstance()` is deprecated, because it passes on checked exceptions without any announcement."),
      heading("Method handles: typed and quick"),
      text("The package `java.lang.invoke` offers a second way. The right to access is checked once when you search, and not at each call. The machine can optimise such calls well."),
      code("A handle for String.repeat", `
MethodHandles.Lookup lookup = MethodHandles.lookup();
MethodType type = MethodType.methodType(String.class, int.class);   // result, then parameters
MethodHandle repeat = lookup.findVirtual(String.class, "repeat", type);
String s = (String) repeat.invokeExact("ab", 3);                    // ababab`),
      text("`invokeExact` is strict. Without the cast to `String`, it throws a `WrongMethodTypeException`, because the types of the call must match exactly. `invoke` converts where needed."),
      text("A `VarHandle` does the same for fields and adds safe steps for several threads:"),
      code("Private access with permission", `
VarHandle fill = MethodHandles.privateLookupIn(Cup.class, lookup)
        .findVarHandle(Cup.class, "fill", int.class);
fill.set(cup, 8);
int before = (int) fill.getAndAdd(cup, 2);     // 8, and the field is now 10, in one step`),
      text("Collections for many threads use this inside. In normal programs, `AtomicInteger` is easier."),
    ],
    check: {
      question: "`Cup.class.getMethod(\"wash\")` throws a `NoSuchMethodException`, although the class has a method `wash()`. What is the likely reason?",
      options: ["The class is final", "Reflection is switched off", "The method returns nothing", "The method is not public, and `getMethod` finds only public ones"],
      answer: 3,
      why: "Use `getDeclaredMethod`. But this one does not find inherited methods. Another reason can be missing parameter types in the call.",
    },
  },
  {
    slug: "java-plug-ins-and-proxies",
    title: "Plug-ins and proxies, built by hand",
    summary: "Let a program find new abilities in JAR files, and create objects at run time that watch every call to an interface.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Frameworks do two things that look like magic. They find classes that nobody mentioned in the program, and they put invisible helpers in front of your objects. Both come with Java. After this lesson you can build small versions of them."),
      heading("Part one: a program that accepts plug-ins"),
      text("We want a program that turns a text into a code. Which codes exist should be decided later, by dropping a JAR into a folder. Three parties take part: the contract, the program and the provider."),
      code("The contract: an interface with a finder", `
package greet;

public interface Encoder {
    String name();
    String encode(String text);

    static Optional<Encoder> find(String name) {
        return ServiceLoader.load(Encoder.class).stream()
                .map(ServiceLoader.Provider::get)
                .filter(e -> e.name().equals(name))
                .findFirst();
    }
}`),
      code("The program knows only the contract", `
for (Encoder e : ServiceLoader.load(Encoder.class))
    System.out.println("found " + e.name());
System.out.println(Encoder.find("morse").map(e -> e.encode("sos")).orElse("no such encoder"));`),
      code("A provider, written later by somebody else", `
package morse;

public class Morse implements greet.Encoder {
    public String name() { return "morse"; }
    public String encode(String t) {
        return t.replace("s", "... ").replace("o", "--- ").strip();
    }
}`),
      text("How does Java learn about `Morse`? Through a small text file in the provider's JAR. Its name is the full name of the interface, and it contains the full names of the classes, one per line:"),
      code("The announcement", `
# file META-INF/services/greet.Encoder
morse.Morse      # comments are allowed`),
      text("Without the JAR on the class path, my program printed \"no such encoder\". With `java -cp api:app:morse.jar App`, it printed \"found morse\" and `... --- ...`. The program was not compiled again."),
      list(
        "The provider needs a public class and a public constructor without parameters. Otherwise: \"Unable to get public no-arg constructor\". Settings must come afterwards, by a method.",
        "A typing mistake in the file gives \"Provider morse.Nope not found\". These are errors of the type `ServiceConfigurationError`. They appear when the loop reaches the bad entry, not at the start.",
        "The loader is lazy. It creates a provider only when you get there. `stream()` gives you descriptions first: `type()` returns the class without creating an object, and `get()` creates it.",
        "A `ServiceLoader` is not made for several threads. It also remembers what it has found. Keep the result, not the loader.",
        "With modules, no text file is needed. The provider writes `provides greet.Encoder with morse.Morse;` in its `module-info.java`, and the user writes `uses greet.Encoder;`.",
      ),
      note("Build tools that pack many JARs into one can overwrite one announcement file with another. If a plug-in works alone and vanishes in the big JAR, look there first."),
      heading("Part two: a proxy"),
      text("A proxy is an object that stands in front of another one and looks just like it. Java can create the class for it while the program runs. You supply a list of interfaces and one single method that receives all calls."),
      code("Trace every call of any interface", `
@SuppressWarnings("unchecked")
static <T> T traced(T target, Class<T> type) {
    InvocationHandler handler = (proxy, method, args) -> {
        try {
            Object result = method.invoke(target, args);
            System.out.println(method.getName() + Arrays.toString(args) + " -> " + result);
            return result;
        } catch (InvocationTargetException e) {
            System.out.println(method.getName() + " failed: " + e.getCause());
            throw e.getCause();
        }
    };
    return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] { type }, handler);
}`),
      code("Use it", `
Store store = traced(new DiskStore(), Store.class);
store.load(4);        // prints: load[4] -> item4`),
      text("The three parameters of the handler are the proxy itself, the called method, and the arguments. For a method without parameters, `args` is `null`."),
      heading("Look into a sorting or searching method"),
      text("A proxy can show what a library does with your object. I put one in front of a `Comparator` and let Java search for 30 in the numbers 0 to 99. The proxy printed the first argument of each call: `49 24 36 30`. You can see how the search halves the range each time. No line of the library was changed."),
      heading("Traps with proxies"),
      list(
        "Unwrap exceptions. `method.invoke` packs every exception into an `InvocationTargetException`. If your handler lets this one through, the caller receives an `UndeclaredThrowableException` that no `catch` expects. So throw `e.getCause()`, as above.",
        "Do not print the proxy. `System.out.println(proxy)` inside the handler calls `toString` on the proxy, and that comes back to the handler. The result was a `StackOverflowError`.",
        "`toString`, `equals` and `hashCode` go to the handler as well. `getClass` does not. So two proxies for equal objects may be unequal, depending on what you do with `equals`.",
        "Return the right type. If the interface promises a `String` and the handler returns 42, a `ClassCastException` appears at the place of the call.",
        "Only interfaces work: \"java.util.ArrayList is not an interface\". Frameworks that need the same for classes create subclasses with other tools.",
        "Default methods arrive in the handler, too. Since Java 16, `InvocationHandler.invokeDefault(proxy, method, args)` runs the original default body.",
        "The object does not go through its own proxy. If `load` calls `check` on `this`, no proxy sees `check`. This is the reason for a famous riddle in Spring: a transaction annotation on a method that is called from the same class does nothing.",
      ),
      text("The class of such an object is called something like `$Proxy0`. If you find that name in a stack trace, you know that a framework stands between two of your classes. For the same interfaces in the same order, and the same class loader, Java creates the class only once."),
      heading("Which tool when?"),
      text("If you know the interface when you write the program, a hand-written wrapper class is clearer and checked by the compiler. A proxy pays off if the same treatment, such as tracing, measuring or repeating, should work for many interfaces that you do not know yet."),
    ],
    check: {
      question: "A service has a `META-INF/services` file with the right class name, but Java reports \"Unable to get public no-arg constructor\". What is wrong?",
      options: ["The file has the wrong name", "The JAR is not on the class path", "The class or its constructor is not public, or the constructor has parameters", "The interface has default methods"],
      answer: 2,
      why: "The loader creates the object itself, so it needs a public class with a public constructor that takes nothing.",
    },
  },
  {
    slug: "java-exceptions-by-the-rules",
    title: "Exceptions: the exact rules",
    summary: "Know what may stand in throws, what finally can destroy, how to read the call stack in code, and what to do with uncaught errors.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("You know the three families of exceptions and try-with-resources from the other lessons. Here are the exact rules behind them. They explain compiler messages that sound strange, and two ways in which an exception can disappear without a trace."),
      heading("What the compiler demands"),
      list(
        "A checked exception must be caught or named in `throws`. This also covers code inside a lambda: a `Runnable` cannot throw an `InterruptedException`, because its method `run` does not name one.",
        "A method that replaces another may not add checked exceptions: \"overridden method does not throw IOException\". It may name fewer, or more special ones. The reason: callers know only the parent's promise.",
        "A `catch` for a checked exception that cannot occur in the block is an error. For `Exception` itself, it is allowed.",
        "The more special `catch` must come first. In one line for several, `catch (NoSuchFileException | TimeoutException e)`, no type may be the parent of another: \"Alternatives in a multi-catch statement cannot be related by subclassing\". Such an `e` is final.",
        "After a `throw`, no further line may stand in the same block. The compiler calls it an unreachable statement. A method that ends with `throw` needs no `return`.",
      ),
      heading("Catch wide, rethrow exactly"),
      text("Sometimes you want to note every failure and then pass it on. Must the method then say `throws Exception`? No. The compiler looks at what can really occur in the `try` block."),
      code("The compiler sees through the wide catch", `
static void send(Path p) throws NoSuchFileException, TimeoutException {
    try {
        readAndSend(p);          // can throw exactly these two
    } catch (Exception e) {
        failed.increment();
        throw e;                 // still only these two, if e was never changed
    }
}`),
      text("This works only if you do not assign anything to `e`. So \"log and rethrow\" costs nothing in the signature. But do not do both on every level. One failure then appears five times in the log."),
      heading("Two ways to lose an exception"),
      code("finally with return", `
static int size() {
    try {
        throw new IllegalStateException("disk full");
    } finally {
        return 7;                // the exception is gone, the caller gets 7
    }
}`),
      text("A `return`, `break` or `continue` in `finally` throws away whatever was on its way. The compiler accepts it, and only `-Xlint:finally` complains. Use `finally` for cleaning up, never for leaving."),
      text("A related question from interviews: what does `int r = 1; try { return r; } finally { r = 2; }` give back? It is 1. The value was fixed before `finally` ran."),
      text("The second way is a new exception in `finally`, for example from `close()`. It replaces the first one. Try-with-resources repairs this: it keeps the first and attaches the others. You find them with `e.getSuppressed()`. You can also use an existing variable, as long as it is effectively final: `try (connection) { ... }`."),
      heading("A chain of causes"),
      text("Pass the old exception as the second argument of the new one. Some old classes have no such constructor. For them, there is `initCause(e)`, which may be called once. For a checked `IOException` inside a lambda, Java has a ready wrapper: `throw new UncheckedIOException(\"cannot read the price list\", e)`. The code around the stream can catch it and take out the original with `getCause()`."),
      text("An exception class of your own is short. Offer at least a constructor with a text and one with a text and a cause."),
      code("Your own exception", `
public class PriceListException extends Exception {
    private static final long serialVersionUID = 1L;
    private final int line;
    public PriceListException(String message, int line, Throwable cause) {
        super(message + " in line " + line, cause);
        this.line = line;
    }
    public int line() { return line; }
}`),
      text("Why the number? Exceptions can be turned into bytes, and `-Xlint` reminds you of this rule. A nice use of the hierarchy: extend `IOException` if your method reads files. Then callers who already handle `IOException` need no new code."),
      heading("Reading the call stack in code"),
      text("A stack trace is a list of the methods that were active, the newest first. An exception takes this picture when it is created, not when it is thrown."),
      code("Three uses", `
StackTraceElement top = e.getStackTrace()[0];
System.err.println(top.getClassName() + "." + top.getMethodName() + ":" + top.getLineNumber());

StackWalker.getInstance().forEach(System.out::println);        // who called me?

Class<?> caller = StackWalker.getInstance(StackWalker.Option.RETAIN_CLASS_REFERENCE)
        .getCallerClass();`),
      list(
        "`StackWalker` is lazy. If you need only the first few levels, it looks at no more than those: `walker.walk(s -> s.skip(1).findFirst())`.",
        "`Thread.dumpStack()` prints the present stack, and you need only this one line of code. This is a quick help while you search a fault: \"how on earth did we get here?\"",
        "To get a trace as text, for example for a web page of the support team, print it into a `StringWriter`: `e.printStackTrace(new PrintWriter(writer))`.",
      ),
      text("In a stack trace, `<init>` is a constructor, and `<clinit>` is the static part of a class."),
      heading("What an exception costs"),
      text("I let a method call itself 20 levels deep, 300,000 times. Ending with a normal result took about 4 milliseconds in total. Ending with an exception took about 400. Taking the picture of the stack is the largest part: with a special constructor that switches it off, `super(message, null, false, false)`, about 140 to 280 were left. This is no reason for tricks. It is the reason not to use exceptions for results that are normal, such as \"not found\"."),
      heading("The last station"),
      text("If nobody catches an exception, its thread ends and the stack trace goes to `System.err`. In `main`, the program ends with the number 1 if no other thread is alive. Users should not have to see such texts, and you want to keep them."),
      code("Catch what nobody else has caught", `
Thread.setDefaultUncaughtExceptionHandler((thread, e) ->
        log.log(Level.SEVERE, "Thread " + thread.getName() + " died", e));`),
      text("Set this in the first line of `main`. It covers all threads without a handler of their own. It does not cover tasks that you give to a pool with `submit`. Their exceptions wait in the `Future`."),
      text("`Runtime.getRuntime().addShutdownHook(new Thread(this::saveState))` registers work for the end of the program, also after Ctrl+C. It must be short. It does not run if the process is killed hard or the machine loses its power."),
      heading("Assertions for beliefs"),
      text("`assert i >= 0 : \"negative: \" + i;` checks something of which you are sure. By default, Java skips such lines. You switch them on with `java -ea`. More exactly: `-ea:shop.till...` for a package with all below it (the three dots belong to the option), `-ea:shop.Main` for one class, and `-da:` with the same endings to switch off. It needs no new compilation."),
      text("Never let an assertion do work. `assert list.remove(x);` removes nothing in normal operation, because the whole line is skipped. And a failed assertion throws an `AssertionError`, which you should not catch. It says: the program is wrong, not the data."),
      heading("Three habits"),
      list(
        "Put one `try` around a whole task and not one around each line. If step two of five fails, the rest makes no sense anyway.",
        "Test before, if a cheap question exists. `if (!stack.isEmpty())` is clearer and much faster than catching an exception.",
        "If an argument is wrong, throw at once. A method that returns `null` or -1 \"to be friendly\" moves the crash to a place where nobody understands it.",
      ),
    ],
    check: {
      question: "What does the method return? `try { return Integer.parseInt(\"x\"); } catch (NumberFormatException e) { throw new IllegalStateException(e); } finally { return 0; }`",
      options: ["It throws an `IllegalStateException`", "It throws a `NumberFormatException`", "It returns 0, and both exceptions are lost", "It does not compile"],
      answer: 2,
      why: "The `return` in `finally` discards the exception that was on its way.",
    },
  },
  {
    slug: "java-logging-without-a-library",
    title: "Logging with what Java brings",
    summary: "Use the logger inside the JDK, understand why fine messages stay invisible, set levels in a file, and write your own formats.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Most server programs log through SLF4J, and another lesson shows how. But Java has a logging system of its own, in the package `java.util.logging`. You meet it in small tools, in old programs, in libraries that want no dependency, and in exams. Its ideas are also the ideas of all others: logger, level, handler, format."),
      heading("The first message"),
      code("A logger for the class", `
import java.util.logging.*;

public class Till {
    private static final Logger LOG = Logger.getLogger("shop.till");

    void sell(String item, int left) {
        LOG.info("sold " + item);
        LOG.log(Level.WARNING, "low stock: {0} has {1}", new Object[] { item, left });
    }
}`),
      code("What appears on the error stream", `
Dec 25, 2026 8:34:07 AM Till sell
INFO: sold tea
Dec 25, 2026 8:34:07 AM Till sell
WARNING: low stock: tea has 2`),
      text("Class and method are found by looking at the call stack. Keep the logger in a static field. If nobody holds on to it, it can be collected as garbage, and its settings with it."),
      text("There are seven levels, from loud to quiet: SEVERE, WARNING, INFO, CONFIG, FINE, FINER, FINEST. Without settings, only the first three are shown. Use INFO and above for people who run the program, and FINE and below for those who repair it."),
      text("An exception goes last: `LOG.log(Level.SEVERE, \"cannot save\", e)`. Then its stack trace is printed, too."),
      heading("The way of a message"),
      text("Many beginners write `LOG.setLevel(Level.FINE);` and still see nothing. The reason is that a message passes two gates."),
      steps(
        "The logger asks: is the level high enough for me? If not, everything ends here, quickly.",
        "The logger gives the message to its own handlers, and then to the handlers of its parents. A handler writes it somewhere: to the screen, into a file.",
        "Each handler asks again: is the level high enough for me? The console handler of Java is set to INFO.",
      ),
      text("So both must be opened. In code, it looks like this:"),
      code("Open both gates for one logger", `
LOG.setLevel(Level.FINE);
LOG.setUseParentHandlers(false);        // otherwise INFO messages appear twice
var console = new ConsoleHandler();
console.setLevel(Level.FINE);
LOG.addHandler(console);`),
      text("Loggers form a tree by their names. `shop.till` is a child of `shop`, and above all stands the root logger with the empty name. A logger without a level of its own takes that of its parent. So one setting for `shop` is enough for the whole program."),
      heading("Better: a settings file"),
      text("Levels should be changed without touching the code. Write a file and name it at the start."),
      code("log.properties", `
handlers = java.util.logging.ConsoleHandler, java.util.logging.FileHandler
.level = INFO
shop.till.level = FINE
java.util.logging.ConsoleHandler.level = FINE
java.util.logging.ConsoleHandler.formatter = java.util.logging.SimpleFormatter
java.util.logging.SimpleFormatter.format = %1$tF %1$tT %4$s %3$s - %5$s%6$s%n
java.util.logging.FileHandler.pattern = shop.%g.log
java.util.logging.FileHandler.limit = 1000000
java.util.logging.FileHandler.count = 5
java.util.logging.FileHandler.append = true
java.util.logging.FileHandler.formatter = java.util.logging.SimpleFormatter`),
      code("Start with it", `
java -Djava.util.logging.config.file=log.properties -cp out shop.Main`),
      list(
        "`.level`, with nothing before the dot, belongs to the root logger.",
        "The format uses the pattern language of `printf`. Value 1 is the time, 2 the class and method, 3 the logger, 4 the level, 5 the text, and 6 the stack trace of an exception. The line above gives `2026-12-25 08:34:01 WARNING shop.till - low`.",
        "The file handler rotates. When a file reaches the limit in bytes, it is renamed, and a new one begins. `%g` is the number of the file, and `shop.0.log` is always the newest. `%h` is the home folder of the user, and `%u` keeps two running programs apart.",
        "Without settings, the file handler writes XML into the home folder, into one file of at most 50,000 bytes. So always set pattern, limit, count and format.",
        "These entries are no system properties. `-Dshop.till.level=FINE` on the command line has no effect.",
      ),
      heading("Do not pay for silence"),
      text("A message below the level costs almost nothing, but the text for it may cost a lot. It is built before the logger can say no."),
      code("Text now, or text only if needed", `
LOG.fine("state " + dump());             // dump() always runs
LOG.fine(() -> "state " + dump());       // dump() runs only if FINE is on`),
      text("I switched FINE off and logged a million times with a text of about 500 signs. The first form took 1.4 seconds, the second less than 10 milliseconds."),
      heading("Three oddities of the placeholders"),
      text("The form with `{0}` comes from the class `MessageFormat`. That has effects which look like faults:"),
      list(
        "Numbers get the separators of the country: `{0}` with 12345 becomes `12,345`. For an order number, write `String.valueOf(number)`.",
        "A single quote is a special sign. `\"it's {0}\"` prints `its {0}`. Write two: `\"it''s {0}\"`.",
        "Without values, nothing is replaced, and the text stays as it is.",
      ),
      heading("A format and a filter of your own"),
      code("One short line for each message", `
class Line extends java.util.logging.Formatter {
    @Override public String format(LogRecord r) {
        return "%tT %-7s %s: %s%n".formatted(
                r.getMillis(), r.getLevel(), r.getLoggerName(), formatMessage(r));
    }
}
console.setFormatter(new Line());        // 08:34:07 INFO    shop.till: ok
LOG.setFilter(r -> !r.getMessage().contains("password"));`),
      text("`formatMessage` puts the values into the text. The full class name is needed if you also import `java.util.*`, because a second class `Formatter` lives there. A filter decides for each single message. Each logger and each handler can have one filter. A filter on a logger does not see the messages of its children, so a filter for everything belongs on the handler. And filtering words is only a net. The right way is not to log secrets at all."),
      text("For another target, such as a window or a chat room, extend `Handler` with three methods: `publish` for a message, `flush` and `close`. Call `isLoggable(record)` at the start of `publish`, or the level and the filter of your handler have no effect."),
      heading("What a library should do"),
      text("If you write a library, you do not know which logging system the user has. Many choose SLF4J. If you want no dependency at all, there is `System.Logger` since Java 9:"),
      code("Neutral logging", `
private static final System.Logger LOG = System.getLogger("com.example.pdf");
LOG.log(System.Logger.Level.INFO, "read {0} pages", 12);`),
      text("By default, the messages go to `java.util.logging`. Other systems can plug in and take them over. A library should never set levels or add handlers. That is the right of the program that uses it."),
      heading("Follow one method"),
      text("`LOG.entering(\"Till\", \"sell\", item)` and `LOG.exiting(\"Till\", \"sell\", total)` write lines with ENTRY and RETURN at the level FINER. You can switch them on for one class for one hour, and then see its inner life. Today, a debugger or Flight Recorder often does this better."),
    ],
    check: {
      question: "`LOG.setLevel(Level.FINE)` is set, and `LOG.fine(\"x\")` shows nothing. What is the usual reason?",
      options: ["FINE is not a level", "The logger is not static", "The console handler is still set to INFO", "`fine` needs a lambda"],
      answer: 2,
      why: "A message must pass the level of the logger and the level of the handler.",
    },
  },
  {
    slug: "java-generics-behind-the-curtain",
    title: "Generics behind the curtain",
    summary: "See what the compiler really writes for generic code, derive every restriction from it, and get lost type information back.",
    level: "advanced",
    minutes: 12,
    body: [
      text("The other lessons show how to use generics and how to choose wildcards. This one looks at the class files. You need only one idea: the compiler checks the types, then it deletes them and repairs the gaps with casts. All strange rules follow from this."),
      heading("What is left after compiling"),
      code("A small generic class", `
class Slot<T> {
    private T content;
    T take() { return content; }
    void put(T thing) { content = thing; }
}`),
      text("In the class file, each `T` is an `Object`. This is called erasure. If you write `<T extends Number>`, it becomes a `Number`. With several limits, `<T extends Number & Comparable<T>>`, the first one is taken. A class must stand first in such a list."),
      text("For `String s = slot.take();`, the compiler writes the call and then a cast to `String`. That is why a `ClassCastException` can stand in a line in which you see no cast."),
      text("There is one class for all types: `new Slot<String>().getClass() == new Slot<Integer>().getClass()` is true."),
      heading("Bridge methods"),
      text("Now a subclass that fixes the type and adds a rule: an age is never negative."),
      code("A slot only for ages", `
class AgeSlot extends Slot<Integer> {
    @Override void put(Integer age) {
        if (age < 0) throw new IllegalArgumentException("negative age: " + age);
        super.put(age);
    }
}`),
      text("Here is a problem. The parent has `put(Object)`, and you wrote `put(Integer)`. For the Java machine, these are two different methods, so nothing would be replaced. A call through a `Slot<Integer>` variable would miss your rule."),
      text("The compiler closes the gap with an extra method in `AgeSlot`, a bridge: `void put(Object o) { put((Integer) o); }`. You can see it with `javap -p AgeSlot`, and reflection answers `isBridge()` with true. The same trick makes a more exact return type possible: the class file then holds two methods that differ only in their result. You may not write such a thing yourself, but the machine accepts it."),
      text("With a raw variable, you can feel the bridge. `raw.put(\"text\")` compiles with a warning and ends with \"String cannot be cast to class java.lang.Integer\", thrown in the bridge."),
      heading("Every restriction has a reason"),
      list(
        "`Slot<int>` is not possible. After erasure, the field is an `Object`, and an `int` is none.",
        "`new T()` and `new T[2]` are not possible. The class file does not know what `T` is. Hand in the maker instead: a `Supplier<T>` such as `ArrayList::new`, or an `IntFunction<T[]>` such as `String[]::new`.",
        "`static T last;` is not possible. There is one static field for all, so which `T` should it be?",
        "`m(List<String>)` and `m(List<Integer>)` in one class: \"have the same erasure\".",
        "`boolean equals(T other)` in a generic class: \"name clash\". After erasure, it would be `equals(Object)`, which every class already has.",
        "`class Failure<T> extends Exception` is forbidden, because a `catch` must compare types at run time. `throws T` in a method head is allowed.",
        "A class cannot be `Comparable<A>` through its parent and `Comparable<B>` itself. Two bridges `compareTo(Object)` would collide.",
        "`o instanceof List<String>` is refused for an `Object`: \"cannot be safely cast\". For a variable of type `List<String>`, the test `list instanceof ArrayList<String>` is fine since Java 16, because the element type is already certain.",
      ),
      heading("Which type did the compiler find?"),
      text("Normally you do not notice how `T` is found. Two situations need a closer look."),
      code("Mixed arguments and an empty list", `
static <T> T middle(T... values) { return values[values.length / 2]; }

var m = middle(1, 2.5, 3);         // what is T? a common parent of Integer and Double
var list = new ArrayList<>();      // an ArrayList<Object>: the right side alone says nothing`),
      text("If you want to know the type that the compiler found, assign the result to something wrong, such as `Thread t = middle(1, 2.5, 3);`. The message names the type: a mix of `Number` and `Comparable`. You can also give the type yourself: `Tools.<Number>middle(1, 2.5, 3)`. The name of the class or `this` must then stand before the dot."),
      heading("Lost types that are not lost"),
      text("Objects forget their type arguments. But class files keep them for declarations: for fields, parameters, results and parent classes. Reflection can read them."),
      code("Read the type of a field", `
class Order { List<String> items; }

Type t = Order.class.getDeclaredField("items").getGenericType();
if (t instanceof ParameterizedType p)
    System.out.println(p.getRawType() + " of " + p.getActualTypeArguments()[0]);
// interface java.util.List of class java.lang.String`),
      text("`Type` is the common parent of five kinds: a plain `Class`, a `ParameterizedType` such as `List<String>`, a `WildcardType` with a question mark, a `TypeVariable` such as `T`, and a `GenericArrayType` such as `T[]`."),
      text("Because parent classes are remembered, there is a famous trick. An empty anonymous subclass carries a complete type with it:"),
      code("A type token", `
abstract class Token<T> {
    final Type type;
    Token() {
        var parent = (ParameterizedType) getClass().getGenericSuperclass();
        type = parent.getActualTypeArguments()[0];
    }
}
Type t = new Token<Map<String, List<Integer>>>() { }.type;
// java.util.Map<java.lang.String, java.util.List<java.lang.Integer>>`),
      text("Mind the two braces at the end. They make the subclass. Libraries for JSON use exactly this, so that you can ask for \"a list of orders\". Now you know why they want that odd `{ }` from you."),
      heading("Checked exceptions without a check"),
      text("The rules about `throws` exist only in the compiler. Generics can fool it:"),
      code("A hole in the fence", `
@SuppressWarnings("unchecked")
static <X extends Throwable> void slip(Throwable problem) throws X { throw (X) problem; }

Runnable r = () -> {
    try { Thread.sleep(100); }
    catch (InterruptedException e) { Main.<RuntimeException>slip(e); }
};`),
      text("The cast to `X` disappears in the class file. So an `InterruptedException` leaves a `Runnable` that does not announce it. Some libraries do this. Callers get an exception that nobody told them about, and they cannot even name it in a `catch`, because the compiler says that it cannot occur. Know the trick, and prefer a wrapper with a cause."),
      heading("Finding who polluted a list"),
      text("Old code with raw types can put a number into a `List<String>`. The crash comes later, somewhere else. Wrap the list while you search: `Collections.checkedList(list, String.class)`. Now the wrong `add` itself throws: \"Attempt to insert class java.lang.Integer element into collection with element type class java.lang.String\"."),
    ],
    check: {
      question: "Why can a generic class not have the method `boolean equals(T other)`?",
      options: ["`equals` is final", "`T` could be `null`", "After erasure, it has the same form as `equals(Object)` without replacing it", "Generic classes have no `equals`"],
      answer: 2,
      why: "The compiler reports a name clash. Write `equals(Object other)` and test the type inside.",
    },
  },
  {
    slug: "java-lists-sets-and-queues-inside",
    title: "Lists, sets and queues from the inside",
    summary: "Understand iterators as places between elements, see why hash and tree sets lose things, and measure which structure fits a task.",
    level: "intermediate",
    minutes: 13,
    body: [
      text("The site already has two lessons that help you to choose a collection and to use it. Here we open the boxes. With a clear picture of the inside, you need to remember fewer rules."),
      heading("An iterator stands between two elements"),
      text("Many people imagine that an iterator points at an element. A better picture is the text cursor in an editor: it stands between two letters. `next()` jumps over one element and returns it. `remove()` deletes the element that was just jumped over."),
      code("Two rules follow", `
var it = words.iterator();
it.remove();             // IllegalStateException: nothing was jumped over yet
it.next();
it.remove();             // fine
it.remove();             // IllegalStateException: the one behind us is already gone`),
      text("To delete two neighbours, call `next`, `remove`, `next`, `remove`."),
      text("A list also offers a `ListIterator`, which can go both ways, replace and insert. In a list with n elements, there are n + 1 places for the cursor."),
      code("Every third move is a surprise", `
List<String> names = new LinkedList<>(List.of("a", "b", "c"));
var li = names.listIterator();
li.next();               // cursor: a | b c
li.add("X");             // a X | b c, inserted before the cursor
li.next();               // a X b | c, returns b
li.previous();           // a X | b c, returns b again
li.set("Y");             // replaces the element that was returned last: a X Y c`),
      text("After `previous()`, `remove` and `set` work on the element to the right, because that one was returned last. After `add`, neither is allowed until you move again."),
      heading("The alarm: ConcurrentModificationException"),
      text("Each collection counts how often its structure was changed. An iterator remembers this number and compares it at each step. If somebody else added or removed something, it throws the exception. So two iterators may read one list, but only one may change it."),
      list(
        "`set` does not count, because the structure stays the same. A `for` loop may replace values.",
        "The alarm is not complete. In a list of 1, 2, 3, 4, I removed the 3 inside a for-each loop. There was no exception at all, and the 4 was never visited. The loop had simply ended early, because the size had shrunk to the present position.",
        "Threads are not needed for this. The name misleads. One thread in one loop is enough.",
      ),
      heading("ArrayList: length and room are not the same"),
      text("Inside is an array that is larger than needed. `size()` is the number of elements. The capacity is the room, and you cannot ask for it. `new ArrayList<>(100)` has room for 100, but its size is 0. So `list.set(0, x)` fails with \"Index 0 out of bounds for length 0\"."),
      text("When the room is full, the list moves into an array that is half as large again. If you know the size, give it to the constructor and save the moves."),
      heading("LinkedList: fast only at the cursor"),
      text("A linked list is a chain of small objects, and each knows its two neighbours. Inserting at the cursor changes only a few links. But `get(i)` must walk from the nearer end to the place. A loop with `get(i)` does this for each element."),
      text("I measured a chain of 60,000 numbers. Adding them all up with `get(i)` took 1,250 milliseconds. With an iterator, it took 6. Library methods face the same question: is the access by position quick? For this, there is the marker `RandomAccess`. `ArrayList` has it, `LinkedList` does not."),
      text("And what about inserting at the front, the usual argument for a chain? 200,000 insertions took 1,480 milliseconds with an `ArrayList` and 27 with an `ArrayDeque`. So for work at the ends, take the `ArrayDeque`. For a chain, hardly any use is left."),
      heading("HashSet: drawers and their numbers"),
      text("A hash set has a row of drawers, 16 at the start. The number of drawers is always a power of two. An element says its hash code, a whole number. Java mixes its bits and uses the last ones as the number of the drawer. With 16 drawers, the hashes 1 and 17 land in the same one."),
      list(
        "In a drawer, the elements form a chain. If one gets more than 8 and the table has at least 64 drawers, the chain becomes a sorted tree. So even many equal hashes do not ruin everything, at least if the elements can be compared.",
        "When the set is filled to three quarters, the number of drawers doubles, and all elements are divided anew. This is why the order of a `HashSet` can suddenly change when you add one element.",
        "The hash of an element is taken when you put it in. If the element changes later, its drawer is wrong. I put a list with the number 1 into a set and then added a 2 to that list. `contains` with the changed list said no, and `contains(List.of(1))` said no as well. But the size was still 1. The element was lost inside the set.",
      ),
      text("`LinkedHashSet` adds a chain through all elements in the order of arrival. It costs a little memory and makes the order predictable, which is good for tests."),
      heading("TreeSet: zero means already there"),
      text("A tree set asks only the comparison. If it gives 0, the elements count as equal."),
      code("Where did the oil go?", `
var set = new TreeSet<String>(Comparator.comparing(String::length));
set.add("tea");       // true
set.add("oil");       // false: also length 3, so "already there"`),
      text("A comparison for a set or a map must look at everything that makes two elements different. Add `.thenComparing(Comparator.naturalOrder())`. Without a comparator, the elements must implement `Comparable`. Otherwise the first `add` throws a `ClassCastException`."),
      text("With the numbers 10, 20, 30, 40, you can ask: `floor(25)` is 20, `ceiling(25)` is 30, `lower(20)` is 10, and `higher(40)` is `null`. `headSet(30)` gives 10 and 20, `headSet(30, true)` includes the 30. These parts are live windows. Add 35 to the set, and `tailSet(30)` shows it. Put a 5 into that window, and you get \"key out of range\"."),
      heading("PriorityQueue: only the head is in order"),
      text("Printing one shows `[1, 2, 4, 5, 3]`. It is a heap, a loose tree in an array, in which each parent is smaller than its children. Taking out one after another gives 1 2 3 4 5. If you walk through it with a loop, you see the loose order. Use it for tasks with an urgency, for the next event of a simulation, or for the ten largest of a million values."),
      text("Each queue method exists twice. `remove()` and `element()` throw a `NoSuchElementException` if the queue is empty. `poll()` and `peek()` give `null`. That is also why `ArrayDeque` accepts no `null` as an element: nobody could tell the two cases apart."),
      heading("BitSet: yes and no in one bit"),
      text("For a set of small whole numbers, a `BitSet` needs one bit per possible number. The classic example finds all prime numbers up to a limit by striking out multiples."),
      code("Primes up to 100", `
var prime = new BitSet(101);
prime.set(2, 101);                              // 2 to 100, the end does not belong to it
for (int i = 2; i * i <= 100; i++)
    if (prime.get(i))
        for (int k = i * i; k <= 100; k += i) prime.clear(k);
prime.cardinality();                            // 25 numbers are left
prime.nextSetBit(90);                           // 97, the first one from 90 on`),
      text("`length()` is the highest set number plus one, here 98. `and`, `or`, `andNot` join two sets very quickly."),
      heading("Equal across classes"),
      text("All lists follow one rule: same elements in the same order. So an `ArrayList` can equal a `LinkedList`. All sets follow another: same elements, any order. So a `HashSet` can equal a `TreeSet`. A list never equals a set."),
    ],
    check: {
      question: "A `TreeSet` with `Comparator.comparing(Person::age)` holds 40 people. Later you count only 22. Why?",
      options: ["A `TreeSet` has a limit", "The hash codes were equal", "People of the same age count as the same element, and only the first stays", "The set was changed during a loop"],
      answer: 2,
      why: "The comparison returns 0 for them. Add a second and third criterion, down to something unique.",
    },
  },
  {
    slug: "java-maps-and-views-inside",
    title: "Maps, windows and ready-made algorithms",
    summary: "Update maps in one step, build a cache that forgets, tell copies from windows, and use the small algorithms of the library.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Maps are the workhorse of Java programs. This lesson covers the details that decide between right and nearly right: `null`, the return values, windows on other collections, and the shuffle, sort and search helpers."),
      heading("What put and its relatives return"),
      code("Follow the return values", `
Map<String, Integer> stock = new HashMap<>();
stock.put("tea", 1);                          // null: nothing was there before
stock.put("tea", 2);                          // 1: the old value
stock.merge("tea", 5, Integer::sum);          // 7: old value plus 5
stock.putIfAbsent("egg", 3);                  // null: it was absent, 3 is stored
stock.putIfAbsent("egg", 9);                  // 3: nothing changed
stock.computeIfPresent("egg", (k, v) -> v - 1);          // 2
stock.compute("jam", (k, v) -> v == null ? 1 : v + 1);   // 1`),
      list(
        "`put` and `putIfAbsent` return what was there before. The `compute` methods and `merge` return what is there now.",
        "If the function in `merge` or `compute` returns `null`, the entry is removed. This is useful for an item that is there: `merge(item, -1, (a, b) -> a + b == 0 ? null : a + b)` takes away sold-out goods.",
        "`replaceAll` is different. In a `HashMap`, a `null` from its function is stored, and the key stays.",
        "The function of `computeIfAbsent` must not change the same map. `HashMap` throws a `ConcurrentModificationException`.",
      ),
      text("`get` returns `null` in two cases: the key is missing, or the value is `null`. `containsKey` tells them apart. `getOrDefault` helps only if the key is missing. If it is there with the value `null`, you get `null`. The easiest rule: do not store `null` in maps."),
      heading("Three windows on every map"),
      text("`keySet()`, `values()` and `entrySet()` are not copies. They show the map itself."),
      list(
        "Removing works through them: `stock.keySet().removeAll(oldItems)` deletes many entries, and `stock.values().removeIf(n -> n == 0)` deletes by value.",
        "Adding does not work: `UnsupportedOperationException`. Which value should a new key get?",
        "`entry.setValue(5)` during a loop changes the map and is allowed. An entry is only safe inside the loop. To keep one, use `Map.Entry.copyOf(entry)`.",
        "A loop over `entrySet()` is better than one over `keySet()` with a `get` in each round.",
      ),
      heading("A cache that forgets the oldest"),
      text("A `LinkedHashMap` keeps its entries in a chain. With `true` as the third argument, each access moves an entry to the end. The first one is then the one that nobody has used for the longest time."),
      code("At most max entries", `
class Recent<K, V> extends LinkedHashMap<K, V> {
    private final int max;
    Recent(int max) { super(16, 0.75f, true); this.max = max; }
    @Override protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > max;
    }
}`),
      text("With room for two: put a, put b, read a, put c. Now b is gone, because a was used later. It is not safe for several threads, since even reading changes the chain."),
      heading("The new common ground: sequenced collections"),
      text("Until Java 20, each class had its own way to the last element. Since Java 21, all collections with an order share the same methods: `getFirst`, `getLast`, `addFirst`, `addLast`, `removeFirst`, `removeLast` and `reversed()`. Maps with an order have `firstEntry`, `lastEntry`, `pollLastEntry`, `putFirst` and `putLast`."),
      text("`reversed()` is a window, too. `list.reversed().add(0)` puts the 0 at the front of the original. In a `LinkedHashSet`, `addFirst(\"b\")` moves an existing b to the front."),
      heading("Copy, window or fixed?"),
      list(
        "`List.of`, `Set.of`, `Map.of`: fixed. No change at all, no `null`, and not even the question `contains(null)`. `Set.of(1, 1)` throws \"duplicate element: 1\". The order of `Set.of` and `Map.of` differs from one start of the program to the next, on purpose, so that nobody relies on it.",
        "`List.copyOf(x)`: a fixed copy. If `x` is already fixed, you get the same object back, at no cost.",
        "`Collections.unmodifiableList(x)`: a window without write access. If somebody changes `x`, you see it.",
        "`Arrays.asList(array)`: a window on the array. `set` writes through into the array, and `Collections.sort` on it sorts the array. `add` fails. A trap: `Arrays.asList(new int[] {1, 2})` is a list with one element, the array itself.",
        "`list.subList(2, 5)`: a window on a part. `list.subList(2, 5).clear()` cuts these three out. If you change the list itself afterwards, the old window is broken and throws at the next use.",
        "`new ArrayList<>(x)`: a normal, independent copy.",
      ),
      text("Many methods of `Collection` are marked as optional in the documentation. A window may refuse them. So a method that receives a list should not change it, unless this is its declared purpose."),
      heading("Small algorithms"),
      code("A walk through Collections", `
List<Integer> n = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6, 7, 8));
Collections.rotate(n, 3);              // 6 7 8 1 2 3 4 5
Collections.shuffle(n);                // random order, each equally likely
n.sort(null);                          // natural order
Collections.binarySearch(n, 9);        // -9: not there, it belongs at place 8
Collections.swap(n, 0, 1);
Collections.frequency(n, 3);           // how often is 3 in it?
Collections.disjoint(n, List.of(9));   // true: nothing in common
Collections.nCopies(3, "ab");          // three times the same, stored only once`),
      list(
        "`sort` is stable: equal elements keep their order. So you can sort by name first and by city afterwards, and within each city the names are sorted.",
        "A negative result r of `binarySearch` tells you where to insert: at place `-r - 1`. The list must be sorted in the same way in which you search. Otherwise the result is nonsense, without any warning. On a `LinkedList`, the search loses its speed.",
        "`retainAll` gives the common elements: `var both = new HashSet<>(a); both.retainAll(b);`. Copy first, because it changes its object.",
        "`list.toArray(String[]::new)` makes a `String[]`. Without the argument, you get an `Object[]`, and no cast turns it into a `String[]`.",
      ),
      heading("IdentityHashMap and WeakHashMap"),
      text("`IdentityHashMap` compares with `==`. It is used by programs that walk through nets of objects and must remember which object they have already visited, even if two are equal."),
      text("`WeakHashMap` drops an entry when nobody else holds the key. It suits extra information about foreign objects. It fails if the value itself points at the key, because then the key is always held."),
      heading("Properties: text settings"),
      text("`Properties` is a map from text to text with a file format from the first days of Java. You still meet it everywhere."),
      code("Defaults, and the file format", `
var defaults = new Properties();
defaults.setProperty("lang", "en");
var p = new Properties(defaults);
try (var in = Files.newBufferedReader(Path.of("app.properties"))) { p.load(in); }
p.getProperty("lang");            // "en", if the file says nothing
p.get("lang");                    // null! this method does not know the defaults`),
      list(
        "In the file, `=`, `:` or a space separates key and value. `#` begins a comment. A backslash at the end of the line continues it.",
        "A single backslash is a special sign. `path=c:\\temp` becomes `c:`, a tab and `emp`. Write `c:\\\\temp` or `c:/temp`.",
        "Load it through a `Reader`, as above, so that the letters are read as UTF-8. The old way through an `InputStream` expects another set of letters, ISO 8859-1.",
        "It extends the old `Hashtable`, so it also accepts numbers with `put`. Only use `setProperty`.",
      ),
      text("In old code, you also find `Vector`, `Hashtable`, `Stack` and `Enumeration`. `enumeration.asIterator()` turns the last one into a normal iterator."),
    ],
    check: {
      question: "`Map<String, Integer> m` contains \"tea\" with the value `null`. What does `m.getOrDefault(\"tea\", 0)` return?",
      options: ["0", "`null`", "It throws an exception", "It removes the entry"],
      answer: 1,
      why: "The default is used only if the key is missing. Here the key is there.",
    },
  },
  {
    slug: "java-threads-that-wait-and-hang",
    title: "Threads that wait, and threads that hang",
    summary: "Watch the six states of a thread, build a store with a lock and a condition, and find out from a dump why a program stands still.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("The site already teaches how to protect shared data and how to use pools. Here we look at single threads from outside. What is a thread doing right now? Why does it not go on? These questions come up on the day when a program hangs."),
      heading("Six states, seen in one program"),
      text("Each thread can tell its state with `getState()`. I started four threads and looked at them after a fifth of a second. The first line is from before the start, the last one from after the end."),
      code("What each thread does, and its state", `
new Thread(...) without start               NEW
counts in a loop                            RUNNABLE
Thread.sleep(60_000)                        TIMED_WAITING
wants a synchronized block that is taken    BLOCKED
wants a ReentrantLock that is taken         WAITING
has finished                                TERMINATED`),
      list(
        "\"Runnable\" means: it may run. It does not say that a processor is working on it at this moment.",
        "\"Blocked\" is only used for `synchronized`. A thread before a `ReentrantLock` counts as waiting, although for you it is the same trouble.",
        "There is no way back. If you call `start()` on a finished thread, you get an `IllegalThreadStateException`. A thread runs once.",
      ),
      text("Be careful with `run()`. If you call it instead of `start()`, the work is done in your own thread, one thing after another. No second thread ever exists, and no message warns you."),
      heading("A request to stop"),
      text("From outside, you cannot simply kill a thread. The old method `stop()` did this, and it left half-changed data behind. Since Java 20 it only threw an exception, and in Java 26 it was removed. What remains is a polite request: `interrupt()`. It sets a flag in the thread, and the thread decides what to do."),
      list(
        "A working thread must look by itself: `while (!Thread.currentThread().isInterrupted())`.",
        "A sleeping or waiting thread is woken with an `InterruptedException`. This clears the flag. In my test, `isInterrupted()` inside the `catch` block said `false`.",
        "If the flag is already set when the thread goes to sleep, it does not sleep at all. A `sleep(5000)` ended after 0 milliseconds with the exception.",
      ),
      text("So never leave that `catch` block empty. Either end the work there, or set the flag again with `Thread.currentThread().interrupt()`. Then the code that called you can still see the request."),
      heading("A store with ten shelves"),
      text("Our example is a store room. Ten shelves hold 100 boxes each. Ten threads carry boxes from their shelf to another one. The sum must always be 1,000."),
      text("Without protection, it would not stay so. `boxes[to] += n` looks like one step, but it is three: read, add, write. Another thread can come between them. In a small test, four threads added 1 to the same field a million times each. The result was 1,040,136 instead of 4,000,000."),
      code("The protected move", `
private final Lock lock = new ReentrantLock();
private final Condition moreBoxes = lock.newCondition();

void move(int from, int to, int n) throws InterruptedException {
    lock.lock();
    try {
        while (boxes[from] < n) moreBoxes.await();
        boxes[from] -= n;
        boxes[to] += n;
        moreBoxes.signalAll();
    } finally {
        lock.unlock();
    }
}`),
      text("A condition is a waiting room that belongs to a lock. `await()` does two things at once: it gives the lock back and puts the thread to sleep. Without this, nobody else could bring boxes. After a signal, the thread first needs the lock again, and then it checks the `while` line again. Perhaps another thread was quicker."),
      text("Three details:"),
      steps(
        "`unlock` stands in `finally`. Otherwise one exception keeps the door closed for ever.",
        "The sum needs the lock as well. A reader without it could count between the two changes and miss some boxes.",
        "The lock is \"reentrant\". A thread that has it may take it again, and it must give it back as often. After two times `lock()` and one `unlock()`, it is still closed.",
      ),
      text("If you call `signalAll` without owning the lock, an `IllegalMonitorStateException` follows. The same happens with `notifyAll`, there with the clear message \"current thread is not owner\"."),
      heading("One signal can wake the wrong one"),
      text("Besides `signalAll`, there is `signal`, which wakes only one thread. I let two threads wait: the first needed 50 boxes, the second needed 5. Then 5 boxes arrived."),
      list(
        "With `signal`, the first was woken. It saw that 5 is not enough, and slept again. The second was never asked. The 5 boxes stayed there for ever.",
        "With `signalAll`, both looked, and the second one took its 5.",
      ),
      text("Use `signal` only if all waiting threads wait for the same thing and one of them is enough."),
      heading("When everybody waits"),
      text("Now the interesting part. Each move carries a random number of boxes. With at most 100 per move, my program ran and ran, close to a million moves in four seconds. The sum was always 1,000. With at most 200 per move, it stopped after 410 moves, and all ten threads were waiting. There was no wrong line in the code!"),
      text("Why? Ten shelves share 1,000 boxes, so at least one shelf always has 100 or more. If nobody wants more than 100, at least one thread can go on. If somebody may want 200, all ten can want too much at the same moment. Then nobody moves, and nobody sends a signal."),
      text("Such a standstill is a kind of deadlock. The lesson is worth remembering: correct locks are not enough. You also need a reason why at least one thread can always go on. If there is no such reason, wait with a limit: `moreBoxes.await(1, TimeUnit.SECONDS)` returns `false` when the time is over. Then you can give up, report it, or try something else."),
      heading("The classic circle, and how to see it"),
      text("The better known kind needs two locks. The thread \"left\" has lock 1 and wants lock 2. The thread \"right\" has lock 2 and wants lock 1. Neither gives anything back. Look at such a program from outside:"),
      code("Ask a running program (shortened)", `
jps                      # lists Java programs with their numbers
jstack 4711              # prints what each thread is doing

Found one Java-level deadlock:
"left":
  waiting to lock monitor ... (a java.lang.Object),
  which is held by "right"
"right":
  waiting to lock monitor ... (a java.lang.Object),
  which is held by "left"`),
      text("The tool finds this circle by itself. It does not find the standstill in our store, because there nobody holds what the others want. In that case, read the list of threads and look for many that wait in the same line of your code. On Linux and macOS, Ctrl and the backslash key print the same list into the terminal."),
      text("Two things prevent the circle. Always take several locks in the same order, for example the smaller number first. Or ask with a limit: `lock.tryLock(300, TimeUnit.MILLISECONDS)` says `false` if it did not work. A `synchronized` block cannot do that. While it waits for the door, no interrupt can reach it. A lock has `lockInterruptibly()` for this."),
      heading("Names and last words"),
      text("Give your threads names, because the dump shows them. \"mover-3\" helps, \"Thread-17\" does not."),
      code("A name, and a last message", `
var maker = Thread.ofPlatform().name("mover-", 0);     // mover-0, mover-1, ...
Thread t = maker.start(task);
t.setUncaughtExceptionHandler((who, e) -> log(who.getName() + " died: " + e));`),
      text("An exception that nobody catches ends only its own thread. The rest of the program runs on, perhaps without the part that did the work. A handler makes this visible. `log` is a method of your own here. In a real program, give the handler to the maker, so that it is there before the start."),
    ],
    check: {
      question: "Ten threads all wait in `await()`, and `jstack` reports no deadlock. What is likely?",
      options: ["The tool is broken", "The threads have finished", "Two threads hold each other's lock", "Nobody is left who could make the condition true and send a signal"],
      answer: 3,
      why: "The tool finds circles of locks. Here no lock is held, everybody just waits for news.",
    },
  },
  {
    slug: "java-workers-queues-and-futures",
    title: "Workers, queues and answers that come later",
    summary: "End a line of workers cleanly, ask a shared map big questions, cut a large task into halves, and handle failures of later answers.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Good programs with threads contain few locks of their own. They pass things on, or they use ready-made parts. The site already names most of these parts. Here you see what happens inside them, and at which places they surprise you."),
      heading("A belt between makers and packers"),
      text("A blocking queue is a belt between two groups of workers. If the belt is full, `put` waits. If it is empty, `take` waits. So a quick group automatically slows down to the speed of the slower one. For this, the belt needs a limit. An `ArrayBlockingQueue` always has one. A `LinkedBlockingQueue` without a number takes everything until the memory is full."),
      text("Each action exists in three forms. What should happen if it is not possible at this moment?"),
      list(
        "Exception: `add(x)`, `remove()`, `element()`.",
        "An answer: `offer(x)` gives `false`, `poll()` and `peek()` give `null`.",
        "Waiting: `put(x)`, `take()`. In between there are `offer` and `poll` with a time limit.",
      ),
      text("Because `null` means \"nothing there\", you cannot put `null` on the belt."),
      text("How do four packers learn that nothing more will come? Put a special last piece on the belt. The one who finds it puts it back for the others and goes home."),
      code("Four packers and one last piece", `
static final String LAST = new String("end");      // an object of its own
static final BlockingQueue<String> belt = new ArrayBlockingQueue<>(10);
static final Map<String, Integer> count = new ConcurrentHashMap<>();

static void pack() {
    try {
        while (true) {
            String item = belt.take();
            if (item == LAST) { belt.put(LAST); return; }
            count.merge(item, 1, Integer::sum);
        }
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}`),
      text("I sent 30,000 things of three kinds over this belt. The result was 10,000 of each. Here `==` is right, exactly once: we ask for this one object, not for the same letters. With `new String`, a normal parcel with the text \"end\" cannot be confused with it."),
      text("Two special belts are good to know. A `PriorityBlockingQueue` gives the most urgent piece first. A `DelayQueue` keeps a piece until its time has come, for example for a second try in ten seconds."),
      heading("Safe steps, unsafe pairs"),
      text("In a `ConcurrentHashMap`, each single call is safe. Two calls together are not. Four threads increased a number 100,000 times each with `map.put(k, map.get(k) + 1)`. The result was 192,909 instead of 400,000. With `merge(k, 1, Integer::sum)`, reading and writing are one step."),
      list(
        "The function you give to `merge` or `compute` should be short and must not touch the same map again. In my test, a `computeIfAbsent` inside another one for the same key ended with \"Recursive update\".",
        "`null` is forbidden as a key and as a value.",
        "A loop over the map never throws a `ConcurrentModificationException`. It may or may not see changes that come during the loop. So `size()` is only a snapshot while others write.",
        "You need a set for many threads? There is no class with that name, but there is `ConcurrentHashMap.newKeySet()`.",
      ),
      text("The older way is a wrapper such as `Collections.synchronizedList(list)`. It locks each call, but a loop consists of many calls. While you walk through it, you must hold the lock yourself: `synchronized (list) { for (...) ... }`."),
      heading("Big questions to one map"),
      text("A concurrent map can also answer questions about all entries, and can use several threads for it. The first number says from which size on the work is divided. `Long.MAX_VALUE` means one thread, 1 means as many as possible."),
      code("Three questions about the stock: tea 40, rice 250, oil 7, salt 90", `
stock.reduceValues(1, Integer::sum);                        // 387
stock.search(1, (item, n) -> n > 200 ? item : null);        // rice
stock.reduceValues(1, n -> n < 50 ? 1 : null, Integer::sum);  // 2 kinds are low`),
      text("In the last line, the middle function changes a value before it is added. If it gives `null`, the value is left out. This makes it a filter too. If nothing is left, the whole result is `null`, not 0. There are such methods for keys, values, entries and pairs."),
      text("For arrays, `Arrays` has relatives: `parallelSort`, `parallelSetAll(a, i -> ...)`, and `parallelPrefix(a, Integer::sum)`. The last one turns daily sales of 5, 3, 8, 2 into running totals of 5, 8, 16, 18."),
      heading("Cut in half until it is small"),
      text("Some tasks are pure calculation, and the processor has several cores. Then cut the task in half, again and again, until the pieces are small. The frame for this is called fork and join."),
      code("How many primes are in this range?", `
class PrimeCount extends RecursiveTask<Integer> {
    private final int from, to;
    PrimeCount(int from, int to) { this.from = from; this.to = to; }

    @Override protected Integer compute() {
        if (to - from <= 10_000) return countDirectly(from, to);
        int mid = (from + to) >>> 1;
        var left = new PrimeCount(from, mid);
        var right = new PrimeCount(mid, to);
        invokeAll(left, right);
        return left.join() + right.join();
    }
}
int n = ForkJoinPool.commonPool().invoke(new PrimeCount(0, 5_000_000));`),
      text("On my machine with four cores, a plain loop needed about 1,100 milliseconds, and this version between 380 and 570. When I set the limit so high that nothing was cut, it took 1,100 again."),
      text("Each worker has its own list of pieces. If a list is empty, its worker takes a piece from the other end of somebody else's list. This is called work stealing. It works well as long as nobody sleeps or waits for the network. For waiting tasks, use virtual threads."),
      text("A parallel stream does the same thing with one line and was about as quick here. Write a `RecursiveTask` yourself only when the cutting is special, for example along the branches of a tree."),
      heading("An answer that comes later"),
      text("`submit` gives you a `Future`. Think of it as a ticket for an answer."),
      list(
        "`get()` waits. If the task failed, it throws an `ExecutionException`, and the real reason is in `getCause()`.",
        "`state()` says `RUNNING`, `SUCCESS`, `FAILED` or `CANCELLED`, without waiting. It came with Java 19.",
        "`cancel(true)` sends an interrupt to the working thread. After that, `get()` throws a `CancellationException`.",
      ),
      text("If nobody ever looks at the ticket, nobody hears about the failure. This is the most common way to lose an error in a pool."),
      text("A `CompletableFuture` is a ticket to which you can hang further steps. Three methods deal with failure, and they are easy to mix up:"),
      list(
        "`exceptionally(e -> -1)` replaces only a failure. A good value passes unchanged.",
        "`handle((value, e) -> ...)` is called in both cases and makes a new result. One of the two is `null`.",
        "`whenComplete((value, e) -> ...)` only looks, for example for the log. The failure travels on.",
      ),
      text("In such steps, the exception is often wrapped in a `CompletionException`. Look at its cause. `join()` throws this wrapper too, while `get()` throws the `ExecutionException` that you already know."),
      note("Cancelling a `CompletableFuture` does not stop the work. In my test, the ticket said \"cancelled\", and the task finished its work anyway, without any interrupt. Only the answer was thrown away."),
      text("For slow answers, there are two limits. `orTimeout(2, TimeUnit.SECONDS)` turns lateness into a failure. `completeOnTimeout(\"unknown\", 2, TimeUnit.SECONDS)` gives a replacement value."),
    ],
    check: {
      question: "What does `whenComplete` do if the step before it failed?",
      options: ["It is skipped", "It replaces the failure with `null`", "It is called, and the failure then goes on to the next step", "It starts the failed step again"],
      answer: 2,
      why: "It only looks. To turn a failure into a value, use `exceptionally` or `handle`.",
    },
  },
  {
    slug: "java-start-other-programs",
    title: "Start other programs and stay in control",
    summary: "Run another program from Java, connect its three streams, set time limits, build a chain of programs, and ask the system about processes.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Sometimes the best tool for a job is not a Java library, but a program that is already on the computer. A process is a running program with its own memory. Java can start one, talk to it, wait for it and end it. The site shows the shortest form in a few lines. This lesson shows what can go wrong, and all programs here ran on Linux."),
      heading("A process is not a terminal"),
      text("Beginners often take a line that works in the terminal and give it to Java. Then they get strange errors."),
      code("Two starts that fail", `
new ProcessBuilder("ls -l").start();        // Cannot run program "ls -l"
new ProcessBuilder("cd", "/tmp").start();   // Cannot run program "cd"`),
      list(
        "The first text is the name of the program, and each argument is a text of its own: `new ProcessBuilder(\"ls\", \"-l\")`. Java does not split at spaces.",
        "`cd` is not a program. The terminal itself understands this word. In Java, choose the folder with `directory(new File(\"/tmp\"))`.",
        "The star in `*.java` is also replaced by the terminal, not by `ls`. From Java, `ls` really looked for a file with the name `*.java` and ended with the number 2.",
      ),
      text("If you do need the terminal's language, start a shell and give it the line: `new ProcessBuilder(\"sh\", \"-c\", \"ls *.java\")`. On Windows, it is `\"cmd.exe\", \"/c\", \"dir\"`. Never build such a line from text that a user typed. A name such as `x; rm -rf .` would become a second command. With separate arguments and no shell, the same text is only a strange file name."),
      heading("Three streams, seen from your side"),
      text("Each process has an input, an output and a second output for errors. The names in Java are confusing at first, because they are seen from your side. What you write goes to its input. So the method is called `getOutputStream`. Since Java 17, there are clearer ways for text."),
      code("Let another program sort three words", `
Process p = new ProcessBuilder("sort").start();
try (var toIt = p.outputWriter(StandardCharsets.UTF_8)) {
    toIt.write("rice\\noil\\ntea\\n");
}
try (var fromIt = p.inputReader(StandardCharsets.UTF_8)) {
    System.out.println(fromIt.lines().toList());    // [oil, rice, tea]
}
int code = p.waitFor();                             // 0`),
      text("Closing the writer is important here. `sort` can only begin when it knows that nothing more will come. Without closing, both programs wait for each other."),
      text("The number at the end is called the exit code. 0 means that all went well. Other numbers mean trouble, but each program has its own list."),
      heading("The full pipe"),
      text("Between two programs there is a pipe with room for a certain amount of text. When it is full, the writer must stop. I started a program that prints the numbers from 1 to 100,000 and waited two seconds without reading. It was not finished. After I had read its 588,895 bytes, it ended at once."),
      text("So read first, then wait. But there are two outputs. If you read only the normal one, the pipe for errors can fill up. There are three simple ways out:"),
      list(
        "`redirectErrorStream(true)` puts both into one stream, in the order in which they are written.",
        "`redirectError(ProcessBuilder.Redirect.DISCARD)` throws the errors away. Better is a file: `Redirect.appendTo(new File(\"errors.txt\"))`.",
        "`inheritIO()` connects all three streams with your own console. The user sees everything, and you have nothing to read.",
      ),
      text("If you send much and receive much, write in one thread and read in another. Otherwise, both pipes can be full at the same time."),
      heading("Its surroundings"),
      text("The new process gets a copy of your environment variables. You can change this copy before the start. Your own program does not notice it."),
      code("A folder, a variable and a log file", `
var b = new ProcessBuilder("sh", "-c", "echo $GREETING from $PWD; echo oops >&2; exit 3")
        .directory(new File("/tmp"))
        .redirectErrorStream(true)
        .redirectOutput(ProcessBuilder.Redirect.appendTo(new File("log.txt")));
b.environment().put("GREETING", "hello");
Process p = b.start();`),
      text("Afterwards, the file held the two lines \"hello from /tmp\" and \"oops\". The file `log.txt` was made in the folder of the Java program, not in `/tmp`. Relative paths of the redirection belong to you. The folder belongs only to the new process."),
      heading("Do not wait for ever"),
      text("A program from outside can hang. So give it a limit."),
      code("Ask politely, then insist", `
if (!p.waitFor(20, TimeUnit.SECONDS)) {
    p.destroy();                                  // please stop
    if (!p.waitFor(5, TimeUnit.SECONDS)) {
        p.destroyForcibly();                      // stop now
    }
}`),
      text("On Linux, `destroy()` sends a request that the program can use to clean up. In my test, the exit code was then 143. `destroyForcibly()` gives it no chance, and the code was 137. Some systems know only the hard way. `supportsNormalTermination()` tells you."),
      text("`exitValue()` does not wait. If the process is still running, it throws an `IllegalThreadStateException`. You can also ask for news instead of waiting: `p.onExit()` gives a `CompletableFuture`. For example, `p.onExit().thenAccept(q -> report(q.exitValue()))` calls your method `report` at the end."),
      heading("A chain of programs"),
      text("In a terminal, the sign `|` sends the output of one program into the next one. Java has `startPipeline` for this."),
      code("Count equal lines", `
List<Process> chain = ProcessBuilder.startPipeline(List.of(
        new ProcessBuilder("printf", "b\\\\na\\\\nb\\\\n"),
        new ProcessBuilder("sort"),
        new ProcessBuilder("uniq", "-c")));
Process last = chain.getLast();                   // Java 21
String text = new String(last.getInputStream().readAllBytes(), StandardCharsets.UTF_8);`),
      text("The result says that `a` came once and `b` came twice. The data flows directly between the programs. Your Java program reads only the end. But ask yourself first whether a few lines of Java would do the same. They run on every system, and nobody has to install anything."),
      heading("Who is running?"),
      text("A `ProcessHandle` is a view of any process, not only of your own children. `ProcessHandle.current()` is your program itself. `ProcessHandle.of(number)` gives an `Optional`, because there may be no such process. `allProcesses()` gives a stream, a photo of this moment."),
      code("What does the system tell about me?", `
ProcessHandle me = ProcessHandle.current();
ProcessHandle.Info info = me.info();
me.pid();                       // the number of the process
info.command();                 // Optional[/usr/lib/jvm/.../bin/java]
info.startInstant();            // Optional[2026-12-25T08:44:45.930Z]
info.totalCpuDuration();        // Optional[PT0.17S], so 0.17 seconds of work`),
      text("Each answer is an `Optional`. Some systems do not tell everything, and you may not be allowed to see the details of other users."),
      text("A program can start children, and these can have children too. `destroy()` ends only the one process. If you started a shell, the real worker may be one level below. Then end `p.descendants()` first, which is a stream of handles, and `p` last. Your own handle refuses: \"destroy of current process not allowed\"."),
    ],
    check: {
      question: "A program prints much text. You call `waitFor()` and read the output afterwards. What can happen?",
      options: ["Both wait for ever, because the pipe is full", "The text is sorted by length", "Java throws the text away without a message", "`waitFor()` returns before the end"],
      answer: 0,
      why: "The program cannot write on until somebody reads. You read only after it has ended. So neither can go on.",
    },
  },
  {
    slug: "java-write-an-annotation-processor",
    title: "A small helper inside the compiler",
    summary: "Write an annotation processor that reads your marks while the compiler runs, reports mistakes and writes a new class for you.",
    level: "advanced",
    minutes: 10,
    body: [
      text("An annotation such as `@Override` is only a mark. It does nothing alone. Somebody must read it. In the workshop on reflection, a running program looks at classes. This lesson shows the other way. The marks are read during compilation, and at run time nothing of them is left."),
      heading("Three lifetimes of a mark"),
      text("When you define an annotation, `@Retention` says how long it lives."),
      list(
        "`SOURCE`: only until the compiler is done. `@Override` is of this kind.",
        "`CLASS`: it stands in the class file, but the running program cannot ask for it. This is the default if you write nothing.",
        "`RUNTIME`: the running program can find it by reflection.",
      ),
      text("For a helper in the compiler, `SOURCE` is enough. Our example is the control of an oven. Some numbers must stay inside limits."),
      code("The mark, and a class that uses it", `
@Retention(RetentionPolicy.SOURCE)
@Target(ElementType.FIELD)
public @interface Limits { int min() default 0; int max(); }

class Oven {
    @Limits(min = 30, max = 280) int degrees = 200;
    @Limits(max = 90) int minutes = 20;
}`),
      text("Our goal: the compiler itself should produce a class `OvenLimits` with a method `check`. Nobody has to write the comparisons by hand, and nobody can forget one."),
      heading("Rounds"),
      text("An annotation processor is a class that the compiler loads and calls. The work goes in rounds:"),
      steps(
        "The compiler reads your source files. It looks for annotations and calls the processors that want them.",
        "A processor may write new source files. If it did, the compiler reads these files and starts another round.",
        "When nothing new appears, there is one last round, with nothing to do. Here a processor can finish its work.",
      ),
      text("So a file that was made by one processor can again contain marks for another one. In my test there were three rounds: one with `Oven`, one with the new `OvenLimits`, and the last one, which was empty."),
      text("There is one firm rule: processors can add files, but they cannot change yours. A few well-known tools do change classes in this way, but they use inner parts of the compiler that are not meant for it."),
      heading("The processor"),
      code("The frame", `
package limits;

@SupportedAnnotationTypes("limits.Limits")
public class LimitsProcessor extends AbstractProcessor {
    @Override public SourceVersion getSupportedSourceVersion() {
        return SourceVersion.latestSupported();
    }
    @Override public boolean process(Set<? extends TypeElement> marks, RoundEnvironment round) {
        var byClass = new LinkedHashMap<TypeElement, List<VariableElement>>();
        for (Element e : round.getElementsAnnotatedWith(Limits.class)) {
            if (e.asType().getKind() != TypeKind.INT) {
                processingEnv.getMessager().printMessage(
                        Diagnostic.Kind.ERROR, "@Limits works only for int", e);
                continue;
            }
            byClass.computeIfAbsent((TypeElement) e.getEnclosingElement(),
                    k -> new ArrayList<>()).add((VariableElement) e);
        }
        byClass.forEach(this::write);
        return true;                      // these marks are ours, no other processor gets them
    }
}`),
      text("You do not see any `Class` or `Field` objects here. The classes are not compiled yet, so they cannot be loaded. Instead, the compiler shows you its own view, made of elements. A `TypeElement` is a class, a `VariableElement` is a field or a parameter, and an `ExecutableElement` is a method. The types come from the packages `javax.annotation.processing` and `javax.lang.model`."),
      text("The third argument of `printMessage` is the element. With it, the compiler can show the exact place. For a field of the wrong type, my test printed this:"),
      code("An error of our own, like one from the compiler", `
Oven.java:4: error: @Limits works only for int
    @Limits(min = 30, max = 280) String degrees = "x";
                                        ^`),
      text("This is a great strength. A rule of your team becomes a compiler error, with file and line."),
      heading("Writing the new class"),
      text("A processor does not use a normal `FileWriter`. It asks the compiler for a place, through the filer. Then the compiler knows about the file and compiles it too."),
      code("The method write in the same class", `
private void write(TypeElement type, List<VariableElement> fields) {
    String pack = processingEnv.getElementUtils().getPackageOf(type).getQualifiedName().toString();
    String name = type.getSimpleName() + "Limits";
    try (var out = new PrintWriter(processingEnv.getFiler()
            .createSourceFile(pack + "." + name, type).openWriter())) {
        out.println("package " + pack + ";");
        out.println("final class " + name + " {");
        out.println("    static void check(" + type.getSimpleName() + " x) {");
        for (var f : fields) {
            var l = f.getAnnotation(Limits.class);
            out.printf("        if (x.%1$s < %2$d || x.%1$s > %3$d)%n",
                    f.getSimpleName(), l.min(), l.max());
            out.printf("            throw new IllegalArgumentException(\\"%1$s = \\" + x.%1$s);%n",
                    f.getSimpleName());
        }
        out.println("    }\\n}");
    } catch (IOException e) {
        processingEnv.getMessager().printMessage(Diagnostic.Kind.ERROR, e.toString(), type);
    }
}`),
      text("The result is ordinary Java. You can open it, read it and set breakpoints in it. In our case, `OvenLimits.check(oven)` was silent at first. After `oven.minutes = 95`, it threw an exception with the message \"minutes = 95\". `Oven` can call `OvenLimits`, although this class did not exist when the compiler started. That is fine, because names are checked only after the rounds."),
      text("Some limits of this small version: a class without a package would need special care, and a private field cannot be read by the new class."),
      heading("Compile in two steps"),
      text("The processor must exist as a class file before it can help with other files. So there are two runs."),
      code("First the helper, then the program", `
javac -proc:none -d tool limits/*.java
javac -cp tool -processor limits.LimitsProcessor -s made -d out farm/*.java`),
      list(
        "`-proc:none` says: no processors in this run.",
        "`-processor` names the helper, and `-s made` is the folder for the new source files. The folder must exist. Add `-XprintRounds` to watch the rounds.",
        "Usually a processor is delivered as a JAR. A small text file inside, `META-INF/services/javax.annotation.processing.Processor`, contains the full name of the class. Then `--processor-path tool` is enough, without the name.",
      ),
      note("A change you should know: up to Java 22, the compiler also ran every processor that it found on the normal class path. Since Java 23, it does not do so any more, because a library could bring one without your knowledge. I tried the same line with both: Java 21 printed a warning and worked. Java 25 only said that it cannot find the symbol `OvenLimits`. If a project suddenly misses its generated classes after an update, look here first."),
      text("In a build with Maven or Gradle, you enter the processor in its own place in the build file. The idea is the same."),
      heading("Is it worth it?"),
      text("Processors are common. Tools for tests, for database access and for connecting objects generate code in this way. The gain is clear: mistakes appear early, and at run time there is no searching by reflection. The price is a second program that you must maintain. For one class with two fields, write the `if` lines by hand. For fifty classes, the helper pays off."),
    ],
    check: {
      question: "Why does the processor work with a `TypeElement` and not with a `Class` object?",
      options: ["`Class` objects cannot have annotations", "A `TypeElement` is quicker to compare", "`Class` was removed from newer versions", "The class is still being compiled, so it cannot be loaded yet"],
      answer: 3,
      why: "The processor runs inside the compiler. At this time, there is only the compiler's own picture of the source.",
    },
  },
  {
    slug: "java-modules-built-by-hand",
    title: "Two modules, built by hand",
    summary: "Compile and start two modules without a build tool, read the usual error messages, and pack a small Java of your own.",
    level: "advanced",
    minutes: 11,
    body: [
      text("The site explains what a module is: a group of packages with a file `module-info.java` that says what it needs and what it shows. With a build tool, you see little of this. So we now build two modules with nothing but the JDK. After that, the error messages lose their horror. All outputs here come from Java 25."),
      heading("The folders"),
      text("Our program gives advice for a garden. One module knows the plants, the other one is the program."),
      code("Each module has a folder with its own name", `
src/garden.app/module-info.java
src/garden.app/garden/app/Main.java
src/garden.plants/module-info.java
src/garden.plants/garden/plants/Bed.java
src/garden.plants/garden/plants/hidden/Water.java`),
      text("The folder `garden.app` has a dot in its name and is one folder. Below it, the packages follow as usual. A module name is only a name. It does not have to fit the packages, but it is common to use the same beginning."),
      code("The two descriptions", `
module garden.plants { exports garden.plants; }
module garden.app    { requires garden.plants; }`),
      text("`exports` speaks about a package, `requires` about a module. This difference is a frequent source of confusion. An exported package does not include the packages \"below\" it. `garden.plants.hidden` stays hidden, because Java sees no relation between the two names."),
      text("Words such as `module`, `exports` and `requires` are special only in this one file. In your other code, a variable may be called `module`."),
      heading("Compile and start"),
      code("Two commands", `
javac -d mods --module-source-path src -m garden.app
java -p mods -m garden.app/garden.app.Main`),
      list(
        "`--module-source-path` names the folder in which the module folders lie. The compiler finds `garden.plants` by itself, because `garden.app` requires it.",
        "`-p` is short for `--module-path`. It names folders with modules or JARs.",
        "`-m` is short for `--module`. Before the slash stands the module, after it the full name of the class.",
      ),
      text("Before the first line of your program runs, Java checks the whole picture. If a module is missing, it does not even start: \"Module garden.plants not found, required by garden.app\". On the old class path, you would notice this only when the missing class is first used, perhaps on the third day."),
      heading("The usual messages, and what they mean"),
      text("I broke the example on purpose, once for each message."),
      code("Not visible, for two reasons", `
error: package garden.plants.hidden is not visible
  (package garden.plants.hidden is declared in module garden.plants, which does not export it)
error: package garden.plants is not visible
  (package garden.plants is declared in module garden.plants,
   but module garden.app does not read it)`),
      text("Read the text in brackets. In the first case, the other module does not want to show the package. In the second case, your own module forgot the line `requires`."),
      list(
        "\"cyclic dependence involving garden.app\": two modules require each other. This is forbidden. Move the common part into a third module.",
        "\"Package garden.plants in both module garden.plants and module other\": one package may live in only one module. On the class path this was allowed, and it led to strange mixtures.",
        "\"module garden.plants does not \"opens garden.plants\" to module garden.app\": here reflection wanted to look at a private field. An exported package allows normal use of public things, but not such a look inside.",
      ),
      text("For the last case, the clean repair is `opens garden.plants;` in the description. If the module is not yours, there is a way out at the start of the program:"),
      code("Open a package from outside", `
java --add-opens garden.plants/garden.plants=garden.app -p mods -m garden.app/garden.app.Main`),
      text("Use it as a bandage for old libraries, not as a normal tool. It says: this package may be opened for that module."),
      heading("Only for friends"),
      text("Sometimes a second module needs a hidden package, but the world should not. For example, your tests need it. Then name the reader: `exports garden.plants.hidden to garden.test;`. All others still get an error, and the text says so: \"which does not export it to module garden.app\". If the friend does not exist during compilation, there is only a warning."),
      text("The JDK itself uses this a lot. It consists of about 70 modules, and many of its packages are open only for its own parts. `java --list-modules` shows the list, and `java --describe-module java.logging` shows one of them."),
      heading("The old world beside the new one"),
      text("What happens to JARs without a description? It depends on where you put them."),
      list(
        "On the class path, everything lands in one large unnamed module. No walls exist inside. I started our two modules with `-cp`, and the look at the private field worked without any complaint. So a module protects its inside only if it is on the module path.",
        "On the module path, a plain JAR becomes an automatic module. It exports everything. From the file `old-lib-1.4.jar`, Java made the name `old.lib` and the version 1.4.",
      ),
      text("A name that is guessed from a file is fragile, since anybody can rename a file. Therefore, a library can fix its name with a line in the manifest: `Automatic-Module-Name: old.lib`. If you write `requires` for an automatic module, `javac -Xlint:all` warns you."),
      text("A named module cannot see the unnamed one. So a module that needs an old JAR must have it on the module path. This is why a change to modules is easiest from below: first the libraries, then the program. And you do not have to change. A program on the class path works as before."),
      heading("Pack it, and add a small Java"),
      text("First make a JAR of each module. Then look at what is inside."),
      code("Two JARs", `
jar --create --file jars/plants-2.1.jar -C mods/garden.plants .
jar --create --file jars/app.jar --main-class garden.app.Main -C mods/garden.app .
java -p jars -m garden.app
jar --describe-module --file jars/plants-2.1.jar`),
      text("As the JAR now knows its main class, the module name alone is enough for the start. The last command also lists hidden packages, with the word \"contains\". So hidden does not mean secret."),
      text("The best reward comes at the end. The tool `jlink` takes your modules and only those parts of Java that they need, and writes a folder that runs by itself."),
      code("A Java for one program", `
jlink -p jars --add-modules garden.app --launcher water=garden.app --output small
small/bin/water`),
      text("The full JDK in my test had 253 megabytes, this folder had 61. With the options `--strip-debug --no-man-pages --no-header-files --compress zip-9`, it was 43. The user needs no Java on the computer. But the folder runs only on the system for which it was built. And when a security update of Java appears, you must build and deliver it again."),
      text("Automatic modules are not possible here: \"automatic module cannot be used with jlink\". One old JAR is enough to block this way. In that case, `jpackage` can still deliver your program together with a normal Java."),
    ],
    check: {
      question: "Your module gets the error \"module garden.app does not read it\". What do you change?",
      options: ["Add `exports` in the other module", "Add `requires` in your own module", "Add `opens` in your own module", "Move the package into your module"],
      answer: 1,
      why: "\"Read\" is about `requires`. If the other side did not show the package, the text would say \"does not export it\".",
    },
  },
  {
    slug: "java-draw-and-drag-with-the-mouse",
    title: "Shapes you can grab with the mouse",
    summary: "Build a small floor plan: draw round tables, put a number exactly in the middle, and move the tables with the mouse.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("The site shows how a component paints itself and which mouse methods exist. Here we put both together in one piece. The result is a floor plan for a party. A click puts a table on the floor, dragging moves it, and a double click removes it."),
      heading("Remember objects, not pixels"),
      text("Swing may ask you at any time to paint again, for example when the window was covered. So never paint inside a mouse method. The mouse changes a list of objects. Then `repaint()` asks for a new picture, and `paintComponent` draws the list."),
      code("The memory of the plan", `
class FloorPlan extends JComponent {
    private static final int R = 30;                    // half the width of a table
    private final List<Ellipse2D> tables = new ArrayList<>();
    private Ellipse2D held;                             // the one under the mouse
    private double dx, dy;

    FloorPlan() {
        var hand = new Hand();
        addMouseListener(hand);
        addMouseMotionListener(hand);
    }
}`),
      text("For shapes, Java has classes with decimal numbers, such as `Rectangle2D`, `Ellipse2D` and `Line2D`. You create them through an inner class: `new Ellipse2D.Double(...)`. There is also a `Float` form, which needs less memory. Take `Double`, unless you have very many shapes."),
      text("An ellipse is described by the rectangle around it. You give the left upper corner, the width and the height. But for a table you know the middle. For this case, there is a helper: `setFrameFromCenter(x, y, cornerX, cornerY)`. The first two numbers are the middle, the other two are any corner of the rectangle around it."),
      heading("Draw and fill"),
      code("Paint all tables", `
@Override protected void paintComponent(Graphics g) {
    var g2 = (Graphics2D) g.create();
    try {
        g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        for (int i = 0; i < tables.size(); i++) {
            var table = tables.get(i);
            g2.setPaint(new Color(255, 230, 180));
            g2.fill(table);
            g2.setPaint(Color.DARK_GRAY);
            g2.draw(table);
            drawCentred(g2, "T" + (i + 1), table.getBounds2D());
        }
    } finally {
        g2.dispose();
    }
}`),
      text("`fill` paints the inside, `draw` the line around it. Fill first, or the inside covers half of the line. The two also differ by one pixel. I filled a rectangle with a width of 10, and exactly 10 columns were coloured. When I drew the same one, the line went from column 5 to column 15, which is 11 columns. If a border seems to be cut off at the right edge, this is often the reason."),
      text("The hint makes round edges smooth. Because we changed settings, we work on a copy of `g` and dispose of this copy at the end."),
      heading("Text exactly in the middle"),
      text("Text does not start at its upper corner. You give the place of the baseline, the line on which the letters stand. A letter such as \"g\" goes below it. So we first ask how large the text will be."),
      code("Put a text into the middle of a box", `
static void drawCentred(Graphics2D g2, String text, Rectangle2D box) {
    Rectangle2D size = g2.getFont().getStringBounds(text, g2.getFontRenderContext());
    double x = box.getCenterX() - size.getWidth() / 2;
    double top = box.getCenterY() - size.getHeight() / 2;
    g2.drawString(text, (float) x, (float) (top - size.getY()));
}`),
      text("The rectangle `size` starts at the baseline, so its `y` is negative. For the word \"Egg\" in a font of size 40, I got a `y` of about -37 and a height of about 47. That means 37 above the line and 9 to 10 below it. To get from the upper edge to the baseline, we go down by 37. This is the same as minus `y`."),
      list(
        "The height is the same for every text in this font, even for three dots. It is the height of a line, not of these letters. That is good, because words side by side then stand on one line.",
        "The second argument, the `FontRenderContext`, knows how the device draws letters. The same text can be wider on another screen or on a printer.",
      ),
      text("There is a small trap when you want a font in another size. `deriveFont(14f)` with an `f` changes the size. `deriveFont(14)` without it is another method, which changes the style. I tried this with a bold font of size 12. The size stayed 12, and the bold was gone. The compiler cannot warn you."),
      text("Names such as `SansSerif`, `Serif` and `Monospaced` always work. Java maps them to a font that exists on the computer. A name such as \"Helvetica\" may be missing. Then you get a replacement without an error."),
      heading("The hand"),
      code("What the mouse does", `
private class Hand extends MouseAdapter {
    @Override public void mousePressed(MouseEvent e) {
        held = tableAt(e.getPoint());
        if (held == null) {
            held = new Ellipse2D.Double();
            held.setFrameFromCenter(e.getX(), e.getY(), e.getX() + R, e.getY() + R);
            tables.add(held);
        }
        dx = held.getCenterX() - e.getX();
        dy = held.getCenterY() - e.getY();
        repaint();
    }
    @Override public void mouseDragged(MouseEvent e) {
        double x = e.getX() + dx, y = e.getY() + dy;
        held.setFrameFromCenter(x, y, x + R, y + R);
        repaint();
    }
    @Override public void mouseClicked(MouseEvent e) {
        if (e.getClickCount() == 2) {
            tables.remove(tableAt(e.getPoint()));
            repaint();
        }
    }
}`),
      text("Look at `dx` and `dy`. People rarely grab a table exactly in the middle. Without these two numbers, its middle would jump under the mouse at the first movement. We remember the distance when the button goes down, and keep it."),
      text("Four facts about mouse events help you here:"),
      steps(
        "One click gives three calls: `mousePressed`, `mouseReleased`, `mouseClicked`. If the mouse moved between the first two, there is normally no click.",
        "A double click gives two clicks. First comes one with the count 1, then one with the count 2. So the action for a single click runs before you know that a second one follows. Choose actions for which this does no harm. Here, a double click on the empty floor puts a table there and removes it again.",
        "Once the button is down, dragging goes on even when the mouse leaves the component. The numbers can then be negative or too large. If a table must not get lost, limit `x` and `y`.",
        "Moving comes in two kinds. With a button held down, `mouseDragged` is called, otherwise `mouseMoved`.",
      ),
      heading("Which table is meant?"),
      code("From the top to the bottom", `
private Ellipse2D tableAt(Point p) {
    for (var t : tables.reversed())           // Java 21
        if (t.contains(p)) return t;
    return null;
}`),
      text("Every shape has `contains`. For an ellipse, it really checks the round form and not only the box. We walk backwards, because the last one painted lies on top. What the user sees on top should also be grabbed first."),
      text("To show that something can be grabbed, change the pointer in `mouseMoved`: `setCursor(Cursor.getPredefinedCursor(Cursor.HAND_CURSOR))`, and back to `DEFAULT_CURSOR` over the empty floor."),
      heading("Test it without a window"),
      text("You can test such a component without a screen. Give it a size, send it events that you made yourself, and look at the list."),
      code("A mouse made of code", `
static void send(JComponent c, int kind, int x, int y, int clicks) {
    c.dispatchEvent(new MouseEvent(c, kind, System.currentTimeMillis(), 0,
            x, y, clicks, false, MouseEvent.BUTTON1));
}
send(plan, MouseEvent.MOUSE_PRESSED, 110, 105, 1);
send(plan, MouseEvent.MOUSE_DRAGGED, 160, 205, 1);`),
      text("A table stood at 100, 100. The hand grabbed it at 110, 105 and moved by 50 and 100. Afterwards, its middle was at 150, 200, exactly as it should be. In the same way, `plan.paint(...)` can paint into a `BufferedImage`, and you can save this picture as a file."),
    ],
    check: {
      question: "You call `font.deriveFont(20)` and the text does not get larger. Why?",
      options: ["The font has no size 20", "You must call `repaint()` twice", "A whole number means the style, `20f` would be the size", "Fonts can only get smaller"],
      answer: 2,
      why: "There are two methods with one name. The type of the number decides which one is called.",
    },
  },
  {
    slug: "java-forms-dialogs-and-keys-in-swing",
    title: "Forms, dialogs and keys in detail",
    summary: "Write your own layout manager for forms, get an answer out of a dialog, find out which key wins, and move settings to another computer.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("This is the last lesson about windows. It takes four subjects that the site only touches. Together they make a form that behaves as people expect."),
      heading("A layout manager is five methods"),
      text("Forms nearly always look the same: a name on the left, a field on the right. The left column is as wide as its longest name, and the fields get the rest. You can reach this with `GridBagLayout` and many settings. Or you write the rule once, as a class of your own."),
      code("Two columns, always in pairs", `
class PairLayout implements LayoutManager {
    private static final int GAP = 8;
    @Override public void addLayoutComponent(String name, Component c) { }
    @Override public void removeLayoutComponent(Component c) { }
    @Override public Dimension minimumLayoutSize(Container box) { return preferredLayoutSize(box); }

    @Override public Dimension preferredLayoutSize(Container box) {
        int right = 0, height = 0;
        for (int i = 0; i + 1 < box.getComponentCount(); i += 2) {
            right = Math.max(right, box.getComponent(i + 1).getPreferredSize().width);
            height += rowHeight(box, i) + GAP;
        }
        Insets in = box.getInsets();
        return new Dimension(in.left + leftWidth(box) + GAP + right + in.right,
                in.top + height + in.bottom);
    }
    @Override public void layoutContainer(Container box) {
        Insets in = box.getInsets();
        int left = leftWidth(box), x2 = in.left + left + GAP, y = in.top;
        for (int i = 0; i + 1 < box.getComponentCount(); i += 2) {
            int h = rowHeight(box, i);
            box.getComponent(i).setBounds(in.left, y, left, h);
            box.getComponent(i + 1).setBounds(x2, y, box.getWidth() - in.right - x2, h);
            y += h + GAP;
        }
    }
}`),
      text("Two small methods are missing here. `leftWidth` finds the largest preferred width among the parts 0, 2, 4 and so on. `rowHeight` gives the larger preferred height of a pair."),
      text("The five methods have clear roles. The first two hear about new and removed parts. We keep no list of our own, so they stay empty. The next two answer the question \"how much room would you like?\". `pack()` asks this. The last one does the work: it calls `setBounds` for each part."),
      list(
        "Always subtract the insets. They are the room for the border of the container.",
        "Never call `setSize` on the container itself. Its size comes from outside, and you only divide it.",
      ),
      text("I tried it with the names \"Name\" and \"Delivery address\". In a box 352 pixels wide, both fields were 224 wide. When I made the box 600 wide, the fields grew to 472, and the names stayed at 100. This is exactly what a form should do."),
      heading("A question and an answer"),
      text("A dialog that blocks the other windows is called modal. For it, `setVisible(true)` has a special effect: the call returns only when the dialog is closed. So a dialog can be used like a method that asks a question and gives an answer."),
      code("A form that knows how to ask", `
class AddressForm extends JPanel {
    record Address(String name, String street) { }
    private final JTextField name = new JTextField(20), street = new JTextField(20);
    private final JButton ok = new JButton("OK"), cancel = new JButton("Cancel");
    private boolean accepted;

    AddressForm() {
        super(new PairLayout());
        add(new JLabel("Name"));   add(name);
        add(new JLabel("Street")); add(street);
        add(cancel);               add(ok);
    }
    Optional<Address> ask(Component parent, Address start) {
        name.setText(start.name());
        street.setText(start.street());
        accepted = false;
        var dialog = new JDialog(SwingUtilities.getWindowAncestor(parent), "Address",
                Dialog.ModalityType.APPLICATION_MODAL);
        ok.addActionListener(e -> { accepted = true; dialog.dispose(); });
        cancel.addActionListener(e -> dialog.dispose());
        dialog.add(this);
        dialog.getRootPane().setDefaultButton(ok);
        dialog.pack();
        dialog.setLocationRelativeTo(parent);
        dialog.setVisible(true);                        // waits here
        return accepted ? Optional.of(new Address(name.getText(), street.getText()))
                        : Optional.empty();
    }
}`),
      steps(
        "The form is a panel, not a dialog. So you can also use it inside a normal window.",
        "The window behind it is found when the question is asked, through any part of it.",
        "Only the OK button sets `accepted`. Cancel and the small cross in the corner do the same thing: nothing was accepted.",
        "The default button is pressed by the Enter key. It belongs to the frame of the dialog, so you can set it only when the dialog exists.",
      ),
      text("Make a new form for each question, `new AddressForm().ask(...)`. Otherwise the listeners of the last question are still there. In my test, I typed an \"x\" behind the name \"Mia\" and pressed Enter. The answer was \"Miax\". Closing the window gave an empty `Optional`."),
      text("While the dialog is open, the rest of the program still paints itself. Swing keeps handling events during the wait. But work that takes long does not belong in the listeners of the dialog. It would stop everything, as in any other listener."),
      heading("Which key wins?"),
      text("Each Swing component has three tables for keys. The site uses one of them. The order in which Swing asks is this:"),
      steps(
        "`WHEN_FOCUSED`: the table of the part in which the user is typing.",
        "`WHEN_ANCESTOR_OF_FOCUSED_COMPONENT`: the tables of the panels around it, from the inside to the outside.",
        "`WHEN_IN_FOCUSED_WINDOW`: the tables of all other parts of the same window, also the menus.",
      ),
      text("The first one with an active action wins, and the search ends. I put Ctrl B into the table of the panel and also into the window table of a button. Only the panel's action ran. Ctrl C in a text field copied the text, and the panel never heard about it."),
      text("If you want to switch off a key of a text field, map it to a word for which no action exists: `field.getInputMap().put(KeyStroke.getKeyStroke(\"ctrl C\"), \"none\")`. But this does not swallow the key. The search simply goes on. In my test, the panel around the field got it now."),
      note("`KeyStroke.getKeyStroke(\"Ctrl B\")` and also `\"ctrl b\"` give `null`, without an error. The modifier is written small, and the letter large: `\"ctrl B\"`."),
      text("An accelerator of a menu item stands in the third table. This leads to a well-known mistake. Some programs decide only when the menu opens whether \"Save\" is active. But the user presses Ctrl S, and the menu never opens. So the check never happens. I tried it: the item was meant to be off, and the action ran all the same. So switch an action on or off at the moment when the situation changes."),
      heading("Settings that move with the user"),
      text("`Preferences` keeps small values in a tree, a bit like folders. Each user has a tree, and the whole computer has another one. You always give a default, because the value may be missing."),
      code("Save, read, carry away", `
Preferences node = Preferences.userRoot().node("/shop/window");
node.putInt("width", 640);
node.getInt("width", 300);        // 640
node.getInt("height", 200);       // 200, there is no such value yet

try (var out = Files.newOutputStream(Path.of("settings.xml"))) {
    node.exportSubtree(out);
}
// on the new computer
try (var in = Files.newInputStream(Path.of("settings.xml"))) {
    Preferences.importPreferences(in);
}`),
      list(
        "The default also comes when the value has the wrong form. I stored the text \"Orders\" and asked with `getInt`. The answer was the default 300, not an error.",
        "A key can have at most 80 characters and a text value at most 8,192. A longer one leads to an `IllegalArgumentException`. So this is a place for settings, not for documents.",
        "Passwords do not belong there. The values are stored as readable text.",
        "Nobody cleans up. Offer a way to remove everything, with `removeNode()`.",
      ),
    ],
    check: {
      question: "A text field has the focus. Ctrl B is known in the table of the panel around it (`WHEN_ANCESTOR...`) and in the window table of a button. Who gets it?",
      options: ["The button", "The panel", "Both, one after the other", "Nobody, because the field has the focus"],
      answer: 1,
      why: "The field itself does not know the key. Then the panels around it are asked, and only at the end the rest of the window.",
    },
  },
];
