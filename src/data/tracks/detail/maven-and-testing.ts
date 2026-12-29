import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const mavenAndTestingLessons: Lesson[] = [
  {
    slug: "what-a-build-tool-does",
    title: "What a build tool does",
    summary: "See which boring work a build tool takes off your hands, install Maven, and check that it finds your Java.",
    level: "beginner",
    minutes: 8,
    body: [
      text("Until now you started programs with `javac` and `java`. That is fine for one file. This course shows how people build programs with many files, and how they know that the programs still work after a change."),
      heading("What gets hard by hand"),
      text("Think of a small program for a bookshop. It has 20 classes, it uses a library that somebody else wrote, and two friends work on it with you. Now each of you has to do this, again and again:"),
      list(
        "Find the right version of the library on the web and download it.",
        "Write a long `javac` command that names all files and the library.",
        "Run the tests, and remember to do so before each release.",
        "Pack the classes into one file that you can give away.",
      ),
      text("If one of you uses another version or forgets a step, the program works on one computer and fails on the next."),
      heading("One file describes the project"),
      text("A build tool does all of this for you. You write down once what your project needs, in a file that lies next to the code. Then one short command does every step in the right order, in the same way on each computer."),
      text("For Java, two build tools are common: Maven and Gradle. We use Maven, because its file is easy to read and because very many Java projects use it. The last lesson shows Gradle beside it."),
      text("Analogy: the project file is a recipe with a shopping list. Maven does the shopping and cooks by the recipe. You only say \"dinner, please\"."),
      heading("Install Maven"),
      text("Maven is a Java program, so you need a JDK first. This course uses Java 25. If `javac --version` prints a number, you are ready."),
      list(
        "Windows with Scoop: `scoop install main/maven`. With Chocolatey: `choco install maven`.",
        "Mac with Homebrew: `brew install maven`.",
        "Ubuntu or Debian: `sudo apt install maven`.",
        "Without such a tool: download the zip file from maven.apache.org, unpack it, and add its folder `bin` to your `PATH`.",
      ),
      text("`PATH` is the list of folders in which your terminal looks for commands. Open a new terminal after the installation, because an open one still has the old list."),
      heading("Check it"),
      code("Ask Maven for its version", `
$ mvn -v
Apache Maven 3.10.3 (4234abdc589185140e07bdddc1df8641e20288df)
Maven home: /root/t/apache-maven-3.10.3
Java version: 25.0.5.1-condaforge, vendor: N/A, runtime: /root/t/jdk/lib/jvm`),
      text("Your numbers and folders will differ. Two lines matter. The first should say 3.9 or newer. An older Maven brings an old test runner, which does not find the tests of this course."),
      text("The line `Java version` should say 25. Maven does not always take the Java that you expect. It looks at the variable `JAVA_HOME` first, which holds the folder of a JDK."),
      heading("When it does not work"),
      list(
        "The terminal does not know `mvn`: the folder `bin` is not in your `PATH`, or the terminal is still the old one.",
        "The Java version is too low: set `JAVA_HOME` to the folder of your JDK 25, then open a new terminal.",
        "Maven complains that `JAVA_HOME` is wrong: it must be the folder of the JDK itself, not the folder `bin` inside it.",
      ),
      note("Your editor may bring its own Maven. Install it in the terminal all the same. Servers have no editor, and an error is easier to understand where nothing is hidden."),
    ],
    check: {
      question: "Your terminal says Java 25, but `mvn -v` says Java 21. Where do you look first?",
      options: ["At the variable `JAVA_HOME`", "At the code of your program", "At the version of Maven", "At your internet connection"],
      answer: 0,
      why: "Maven takes the JDK that `JAVA_HOME` names before it looks for `java` in your `PATH`. An old value there wins.",
    },
  },
  {
    slug: "your-first-maven-project",
    title: "Your first Maven project",
    summary: "Make the folders and the project file by hand, build a JAR with one command, and know what each line is for.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Many tools can create a project for you. Make this first one by hand. It is only one file and a few folders, and afterwards no part of it is a mystery."),
      heading("The folders"),
      text("Maven expects each thing in a fixed place. Then nobody has to tell it where the code is."),
      code("The whole project", `
books/
  pom.xml                      what the project is and needs
  src/main/java/books/         your program
  src/test/java/books/         the tests for it
  target/                      made by Maven, safe to delete`),
      text("Create the folder `books` and inside it `src/main/java/books` and `src/test/java/books`. The last part is the Java package, which is also called `books` here."),
      heading("The project file"),
      text("Its name is always `pom.xml`. POM stands for project object model. The file is written in XML, where each piece of information stands between an opening and a closing tag."),
      code("pom.xml", `
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>

  <groupId>com.example</groupId>
  <artifactId>books</artifactId>
  <version>1.0</version>

  <properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>
</project>`),
      list(
        "`groupId` says who made it. People use their web address backwards, so that no two makers have the same name.",
        "`artifactId` is the name of the project.",
        "`version` is the version of your program.",
        "`maven.compiler.release` is the Java version that you write for.",
        "`sourceEncoding` says how letters are stored, so that ä and é survive on each computer.",
        "`modelVersion` is the version of this file format. For Maven 3, it is always 4.0.0.",
      ),
      heading("A small program"),
      text("The shop wants to know a price after a discount. We count in cents, because whole numbers have no rounding errors."),
      code("src/main/java/books/Price.java", `
package books;

public class Price {
    static int after(int cents, int percent) {
        return cents - cents * percent / 100;
    }

    public static void main(String[] args) {
        System.out.println(after(2000, 10));
    }
}`),
      heading("Build and run it"),
      text("Go to the folder with the `pom.xml` and type `mvn package`. The first run downloads the parts of Maven that it needs, so it takes a while and prints a lot. Later runs take seconds. At the end you want to see this:"),
      code("The line that counts", `
[INFO] BUILD SUCCESS`),
      code("Start the program from the new file", `
$ java -cp target/books-1.0.jar books.Price
1800`),
      text("`books-1.0.jar` is your program in one file. Its name comes from the `artifactId` and the `version`. The option `-cp` tells Java where to look for classes, and `books.Price` is the class to start, with its package."),
      text("20 euros less 10 percent are 18 euros, so 1800 cents is right."),
      heading("Four commands for now"),
      list(
        "`mvn compile` only compiles your program.",
        "`mvn test` also compiles the tests and runs them.",
        "`mvn package` does all that and makes the JAR.",
        "`mvn clean` deletes the folder `target`. Use `mvn clean package` for a build from zero.",
      ),
      text("Put a line with `target/` into your `.gitignore`. Everything in there can be made again, so it does not belong in Git."),
      heading("Errors that everybody meets"),
      list(
        "`there is no POM in this directory`: you are in the wrong folder. Go to the one with the `pom.xml`.",
        "`release version 25 not supported`: Maven runs with an older Java. Look at `mvn -v`.",
        "`COMPILATION ERROR`: a normal Java error. Below it stand the file and, in brackets, the line and the column.",
        "`ClassNotFoundException` at the start: the package is missing in the name, or a folder has another name than the package.",
      ),
      note("Maven prints much text. Read from the bottom up to the first line that starts with `[ERROR]` after the tests or the compiler. That one usually has the cause, and the rest is advice about Maven itself."),
    ],
    check: {
      question: "Where does the class `books.Price` belong in a Maven project?",
      options: ["`target/classes/books/Price.java`", "`src/main/java/books/Price.java`", "`books/pom/Price.java`", "`src/test/java/Price.java`"],
      answer: 1,
      why: "`src/main/java` is the fixed place for your program, and the folders below it repeat the package. `target` only holds what Maven makes.",
    },
  },
  {
    slug: "libraries-and-versions",
    title: "Use code that others wrote",
    summary: "Add a library with five lines, see where it comes from, and read the errors when it is missing.",
    level: "beginner",
    minutes: 11,
    body: [
      text("Nobody writes everything alone. A library is code that somebody packed for others to use. In Maven, a library that your project needs is called a dependency."),
      heading("An address with three parts"),
      text("Most free Java libraries lie on a server called Maven Central. Each has an address made of the same three parts as your own project: `groupId`, `artifactId` and `version`. You can search for them on central.sonatype.com."),
      text("Our shop has long titles and small price tags. The library Commons Lang can shorten a text and add three dots. Put this block into your `pom.xml`, below the `properties`:"),
      code("pom.xml, a new part", `
<dependencies>
  <dependency>
    <groupId>org.apache.commons</groupId>
    <artifactId>commons-lang3</artifactId>
    <version>3.22.0</version>
  </dependency>
</dependencies>`),
      code("src/main/java/books/Shelf.java", `
package books;

import org.apache.commons.lang3.StringUtils;

public class Shelf {
    public static void main(String[] args) {
        String title = "A Short Walk Through a Very Long Library";
        System.out.println(StringUtils.abbreviate(title, 20));
    }
}`),
      text("Run `mvn package`. Maven sees the new entry, downloads the JAR of the library, and shows it to the compiler. You did not visit any website."),
      text("The download goes into the folder `.m2/repository` in your home folder. All your projects share it, so the next project gets the library from there."),
      heading("Compiled, but it does not start"),
      code("The library is missing when the program runs", `
$ java -cp target/books-1.0.jar books.Shelf
Exception in thread "main" java.lang.NoClassDefFoundError: org/apache/commons/lang3/StringUtils`),
      text("Your JAR holds only your own classes. Maven knew the library while it compiled, but now `java` runs alone and knows only this one file. While you are learning, let Maven start the program:"),
      code("Maven starts it with all libraries", `
$ mvn -q compile exec:java "-Dexec.mainClass=books.Shelf"
A Short Walk Thro...`),
      text("The option `-q` means quiet and hides the messages. Keep the quotation marks: the PowerShell on Windows would cut the word at the dot without them."),
      text("To give the program to others, you can copy the libraries next to it with `mvn dependency:copy-dependencies`. They land in `target/dependency`. Spring Boot, which comes later, packs everything into one file for you."),
      heading("Not every library is for the user"),
      text("A dependency can have a `scope`. It says when the library is needed."),
      list(
        "Without a scope, the library is there for compiling, for tests and for running.",
        "`test` means only for the tests. The finished program does not carry it.",
        "`runtime` means that your code does not name it, but it must be there when the program runs. Database drivers are like that.",
        "`provided` means that the place where the program runs brings its own copy.",
      ),
      heading("Libraries bring libraries"),
      text("The library you add may need others. Maven fetches those as well. The command `mvn dependency:tree` draws who brought whom. Here is part of the tree after we add JUnit, the test library of the next lesson:"),
      code("From mvn dependency:tree, shortened", `
com.example:books:jar:1.0
+- org.apache.commons:commons-lang3:jar:3.22.0:compile
\\- org.junit.jupiter:junit-jupiter:jar:6.1.3:test
   +- org.junit.jupiter:junit-jupiter-api:jar:6.1.3:test`),
      text("Sometimes two libraries want different versions of a third one. Maven takes only one: the version that stands nearest to your project in this tree. If that is the wrong one, name the version you want in your own `pom.xml`. Yours is always nearest."),
      heading("Errors with libraries"),
      list(
        "`package ... does not exist`: the dependency is missing in the `pom.xml`, or a letter in the `import` is wrong.",
        "`Could not find artifact ... in central`: this name or this version does not exist. Compare all three parts with the website.",
        "`NoClassDefFoundError`: the program ran without the library, as above.",
        "`NoSuchMethodError`: the class is there, but in another version than your code expects. Look at the tree.",
      ),
      note("Each library is code of strangers that runs with the rights of your program. Take known ones, copy the name exactly, and bring them up to date from time to time."),
    ],
    check: {
      question: "`mvn package` succeeds, but `java -cp target/books-1.0.jar books.Shelf` ends with `NoClassDefFoundError` for a library class. Why?",
      options: ["The library was deleted from Maven Central", "The JAR holds only your own classes, and `java` was not told where the library is", "The library has the wrong scope in Git", "The class `Shelf` was not compiled"],
      answer: 1,
      why: "Maven showed the library to the compiler. A normal JAR does not contain it, so `java` needs it on the class path as well.",
    },
  },
  {
    slug: "your-first-junit-test",
    title: "Your first test with JUnit",
    summary: "Write a small program that checks your program, run it with one command, and read a failure without fear.",
    level: "beginner",
    minutes: 11,
    body: [
      text("So far you checked your programs by looking at the output. After each change you would have to look at everything again. Nobody does that for long. A test is code that looks for you."),
      heading("Add JUnit"),
      text("JUnit is the usual test library for Java. Add it to the `dependencies` in your `pom.xml`. The scope is `test`, because the finished program does not need it."),
      code("pom.xml, inside dependencies", `
<dependency>
  <groupId>org.junit.jupiter</groupId>
  <artifactId>junit-jupiter</artifactId>
  <version>6.1.3</version>
  <scope>test</scope>
</dependency>`),
      heading("Three parts of a test"),
      code("src/test/java/books/PriceTest.java", `
package books;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class PriceTest {
    @Test
    void tenPercentOffTwentyEuros() {
        assertEquals(1800, Price.after(2000, 10));
    }
}`),
      list(
        "`@Test` marks a method that JUnit shall run. You do not write a `main`.",
        "The name says what should be true. When the test fails, this name is the first thing you read.",
        "`assertEquals` compares two values. First comes what you expect, then what the program really gives.",
      ),
      text("The test is in the same package as `Price`, although it lies in another folder. So it can call methods that are not `public`."),
      code("Run it", `
$ mvn test
[INFO] Running books.PriceTest
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 0.057 s -- in books.PriceTest
[INFO] BUILD SUCCESS`),
      heading("Now break it"),
      text("A test that has never failed proves little. Maybe it checks nothing. So make a mistake on purpose: change the minus in `Price.after` into a plus and run `mvn test` again."),
      code("The useful part of the output", `
[ERROR] Failures:
[ERROR]   PriceTest.tenPercentOffTwentyEuros:10 expected: <1800> but was: <2200>
[ERROR] Tests run: 1, Failures: 1, Errors: 0, Skipped: 0
[INFO] BUILD FAILURE`),
      text("Read it like a sentence. In the test `tenPercentOffTwentyEuros`, on line 10, we expected 1800, but the program gave 2200. The number is too high, so something is added that should be taken away. Repair the sign, and the test passes."),
      heading("Failure or error?"),
      list(
        "A failure means that a comparison was wrong. The program ran and gave another value.",
        "An error means that the test stopped with an exception that nobody expected, for example a `NullPointerException`.",
        "Skipped means that somebody switched the test off with `@Disabled`.",
      ),
      text("With a failed test, `mvn package` stops and makes no new JAR. That is on purpose. A broken program should not travel further."),
      heading("The usual shape"),
      text("Longer tests read best in three steps: prepare, do one thing, check. An empty line between them is enough."),
      code("Another method in the class PriceTest", `
@Test
void discountOfZeroChangesNothing() {
    int price = 1299;

    int result = Price.after(price, 0);

    assertEquals(1299, result);
}`),
      heading("Other checks"),
      list(
        "`assertTrue(x)` and `assertFalse(x)` for yes or no.",
        "`assertEquals(0.3, sum, 0.0001)` for numbers with a point. The last value is the difference that you allow.",
        "`assertEquals(List.of(\"Momo\"), titles)` compares whole lists.",
        "`assertThrows` for exceptions, which is part of the next lesson.",
      ),
      note("If Maven says that zero tests ran, look at the name of the class. Maven runs classes whose names end in `Test`, `Tests` or `TestCase`, or start with `Test`. A class called `PriceChecks` is passed over without a word."),
    ],
    check: {
      question: "The output says `expected: <1800> but was: <2200>`. What did the program return?",
      options: ["1800", "2200", "Both, one after the other", "Nothing, it stopped with an exception"],
      answer: 1,
      why: "\"But was\" is what your program really gave. The expected value is the one that you wrote into the test.",
    },
  },
  {
    slug: "tests-that-find-mistakes",
    title: "Tests that find mistakes",
    summary: "Choose the values where programs break, test many of them in one table, and check that wrong input is refused.",
    level: "beginner",
    minutes: 12,
    body: [
      text("One test with a normal value shows that the program works on a sunny day. Mistakes live at the edges. This lesson shows where to look."),
      heading("Walk along the edges"),
      text("Ask these questions about each method with numbers, texts or lists:"),
      list(
        "What is the smallest allowed value, and the largest? Test both.",
        "What is one step outside? Test that too.",
        "What happens with zero, with an empty text, with an empty list?",
        "What happens with one element, and with two equal ones?",
        "Where does the rule change, for example at 18 years? Test 17, 18 and 19.",
      ),
      text("For `Price.after`, the edges are 0 percent, 100 percent, a price of zero, and a price where the discount is not a whole cent."),
      heading("Many values, one test"),
      text("Five tests that differ only in numbers are tiring to read. JUnit can run one method for each line of a table."),
      code("In PriceTest.java", `
@ParameterizedTest
@CsvSource({
    "2000,  10, 1800",
    "2000,   0, 2000",   // no discount
    "2000, 100,    0",   // free
    "   0,  50,    0",
    "  99,  10,   90"    // 9.9 cents off are cut down to 9
})
void takesTheDiscountOff(int cents, int percent, int expected) {
    assertEquals(expected, Price.after(cents, percent));
}`),
      code("Two more imports", `
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;`),
      text("Each line becomes its own test with its own result. The last line is worth a talk: 10 percent of 99 cents is 9.9 cents, and Java cuts whole numbers off. Is 90 what the shop wants, or 89? The test forces you to ask, and later it shows what was decided."),
      heading("Wrong input should be refused"),
      text("What is `Price.after(2000, 150)`? Our method says -1000. The shop would pay the customer. A good method stops at once and says why."),
      code("Price.after, now more careful", `
static int after(int cents, int percent) {
    if (percent < 0 || percent > 100) {
        throw new IllegalArgumentException("percent must be from 0 to 100, but was " + percent);
    }
    return cents - cents * percent / 100;
}`),
      code("Test that it stops", `
@Test
void refusesMoreThanHundredPercent() {
    var error = assertThrows(IllegalArgumentException.class, () -> Price.after(2000, 101));
    assertEquals("percent must be from 0 to 100, but was 101", error.getMessage());
}`),
      text("`assertThrows` runs the code after the arrow and expects exactly this kind of exception, or a subclass of it. If nothing is thrown, the test fails. It is imported like `assertEquals`. With the table and this test, Maven now reports `Tests run: 6`."),
      heading("A mistake that nobody saw"),
      text("Large values are an edge as well. Take a price of 300,000 euros and a discount of 90 percent. The answer should be 3,000,000 cents."),
      code("What the method really gives", `
Price.after(30_000_000, 90)   // 45949672`),
      text("In between, `cents * percent` is 2,700,000,000. The largest `int` is 2,147,483,647, so the number runs over and starts again at the negative end. No exception, no warning, only a wrong price. The cure is to calculate in `long`: `(int) (cents - (long) cents * percent / 100)`."),
      text("Before you repair such a mistake, write a test that shows it. It must fail first. Then repair the code and see it pass. This mistake can never come back unseen."),
      heading("What makes a test good"),
      list(
        "It checks one thing, and its name says which.",
        "It gives the same result each time, in any order, on each computer.",
        "It is fast. Hundreds of them should take seconds.",
        "It checks what the method promises, not how it does it. Then you may rewrite the inside freely.",
        "It writes the expected value down. A test that calculates it with the same formula has the same mistake.",
      ),
      note("Some teams measure which share of the lines the tests run. A low number shows parts without tests. A high number proves nothing, because a test can run a line and check nothing."),
    ],
    check: {
      question: "Readers under 18 pay less. Which ages are the best test values?",
      options: ["5, 30 and 60", "Only 18", "17, 18 and 19", "All ages from 0 to 120"],
      answer: 2,
      why: "The usual mistake is `<=` instead of `<`. Only values right at the border show it. All ages would work too, but nobody wants to read them.",
    },
  },
  {
    slug: "write-the-test-first",
    title: "Write the test first",
    summary: "Build a small rule in tiny rounds of test, code and tidy up, and feel why many people like to work like this.",
    level: "beginner",
    minutes: 10,
    body: [
      text("You can write a test after the code. You can also turn it around. This way of working is called test-driven development, or TDD. It is a habit worth trying, because it keeps your steps small."),
      heading("Three steps in a circle"),
      steps(
        "Red: write a small test for something that the program cannot do yet. See it fail.",
        "Green: write just enough code to make it pass.",
        "Tidy up: make the code better while all tests stay green.",
      ),
      text("Then start again with the next small wish. One round often takes only a few minutes."),
      heading("The wish"),
      text("The bookshop also lends books. Bringing a book back late costs 20 cents per day, but never more than 5 euros."),
      heading("Round 1: on time"),
      code("src/test/java/books/LateFeeTest.java", `
package books;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class LateFeeTest {
    @Test
    void costsNothingOnTime() {
        assertEquals(0, LateFee.cents(0));
    }
}`),
      code("Red: the class does not exist yet", `
[ERROR] COMPILATION ERROR :
[ERROR] .../src/test/java/books/LateFeeTest.java:[10,25] cannot find symbol`),
      text("A test that does not compile counts as red. But you have already decided something useful: what the class is called, and how it is used. You did this from the side of the caller."),
      code("Green: the smallest code that works", `
package books;

class LateFee {
    static int cents(int daysLate) {
        return 0;
    }
}`),
      text("This looks silly, and it is correct for every test that we have. If you want more code, you need another test."),
      heading("Round 2: two more rules"),
      code("Two new methods in the test class", `
@Test
void costsTwentyCentsForEachDay() {
    assertEquals(60, LateFee.cents(3));
}

@Test
void neverCostsMoreThanFiveEuros() {
    assertEquals(500, LateFee.cents(400));
}`),
      code("Red again", `
costsTwentyCentsForEachDay:  expected: <60> but was: <0>
neverCostsMoreThanFiveEuros: expected: <500> but was: <0>`),
      code("Green, and already tidy", `
class LateFee {
    private static final int CENTS_PER_DAY = 20;
    private static final int MOST = 500;

    static int cents(int daysLate) {
        return Math.min(daysLate * CENTS_PER_DAY, MOST);
    }
}`),
      code("The end of round 2", `
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0`),
      text("The two numbers got names, so a reader sees what they mean. Because the tests were there, this change was safe."),
      heading("Round 3 is yours"),
      text("What does `LateFee.cents(-2)` give, for a book that comes back two days early? The present code says -40, so the reader would get money. Write a test that asks for 0, see it fail, and repair the method."),
      heading("When it helps, and when not"),
      list(
        "It helps with rules, calculations and text handling, where you can say the result beforehand.",
        "It helps with a mistake that somebody reported. First the failing test, then the repair.",
        "It helps less when you are still trying things out, or when the result is a picture. Play first, throw the attempt away, then build it with tests.",
      ),
      text("Nobody has to work like this all day. The part that always pays off is to see each test fail once. Then you know that it can."),
      note("Do not take steps that are too large. If you have been red for a quarter of an hour, go back to the last green state in Git and try a smaller test."),
    ],
    check: {
      question: "Why should you see a new test fail before you write the code?",
      options: ["Maven needs a failed run to work", "It shows that the test really checks something", "It makes the program faster", "It saves writing an assertion"],
      answer: 1,
      why: "A test that passes before the code exists checks the wrong thing or nothing at all. The failure proves that it can notice a mistake.",
    },
  },
  {
    slug: "testing-files-time-and-mail",
    title: "Test code that uses files, time or mail",
    summary: "Replace the clock, the disk and the mail server in a test, with nothing more than Java and JUnit.",
    level: "beginner",
    minutes: 13,
    body: [
      text("Calculations are easy to test. But programs also read files, ask for the date and send mail. A test must not wait until next Tuesday, and it must not write to real customers."),
      text("The idea is always the same. Do not let the code fetch these things for itself. Hand them in from outside. Then the test can hand in a stand-in."),
      heading("Time: hand in a clock"),
      code("Hard to test", `
boolean isLate() {
    return LocalDate.now().isAfter(due);
}`),
      text("This method gives another answer next month, so its test would break one day without any change. Java has a class `Clock` for this problem. Our record gets one as a parameter."),
      code("src/main/java/books/Loan.java", `
package books;

import java.time.Clock;
import java.time.LocalDate;

record Loan(String title, LocalDate due) {
    boolean isLate(Clock clock) {
        return LocalDate.now(clock).isAfter(due);
    }
}`),
      code("The test stops the clock (imports left out)", `
class LoanTest {
    private final Loan loan = new Loan("Momo", LocalDate.of(2027, 3, 10));

    private static Clock noonOn(String day) {
        return Clock.fixed(Instant.parse(day + "T12:00:00Z"), ZoneOffset.UTC);
    }

    @Test
    void isNotLateOnTheLastDay() {
        assertFalse(loan.isLate(noonOn("2027-03-10")));
    }

    @Test
    void isLateOneDayAfter() {
        assertTrue(loan.isLate(noonOn("2027-03-11")));
    }
}`),
      text("The real program passes `Clock.systemDefaultZone()`. `Instant`, `ZoneOffset` and `Clock` come from the package `java.time`."),
      heading("Files: hand in the place"),
      text("A class that saves books should not know its path by heart. It gets the path in the constructor."),
      code("src/main/java/books/BookFile.java", `
package books;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

class BookFile {
    private final Path file;

    BookFile(Path file) {
        this.file = file;
    }

    void save(List<String> titles) throws IOException {
        Files.write(file, titles);
    }

    List<String> load() throws IOException {
        return Files.exists(file) ? Files.readAllLines(file) : List.of();
    }
}`),
      text("JUnit can give each test its own empty folder and delete it afterwards. Mark a field with `@TempDir`, from the package `org.junit.jupiter.api.io`."),
      code("The test uses a real, short-lived folder", `
class BookFileTest {
    @TempDir
    Path folder;

    @Test
    void loadsWhatWasSaved() throws IOException {
        var books = new BookFile(folder.resolve("books.txt"));
        books.save(List.of("Momo", "Emma"));
        assertEquals(List.of("Momo", "Emma"), books.load());
    }

    @Test
    void startsEmptyWithoutAFile() throws IOException {
        assertEquals(List.of(), new BookFile(folder.resolve("new.txt")).load());
    }
}`),
      heading("Mail: hand in a stand-in"),
      text("For things in the outside world, write a small interface that says what you need. The real class sends mail. The stand-in in the test only writes down what it was asked to do."),
      code("The interface and the class that uses it", `
interface Mailer {
    void send(String to, String message);
}

class Reminders {
    private final Mailer mailer;
    private final Clock clock;

    Reminders(Mailer mailer, Clock clock) {
        this.mailer = mailer;
        this.clock = clock;
    }

    void remind(String reader, Loan loan) {
        if (loan.isLate(clock)) {
            mailer.send(reader, "Please bring back " + loan.title());
        }
    }
}`),
      code("The test looks into the list", `
class RemindersTest {
    private final List<String> sent = new ArrayList<>();
    private final Mailer fakeMailer = (to, message) -> sent.add(to + ": " + message);
    private final Clock today = Clock.fixed(Instant.parse("2027-03-11T12:00:00Z"), ZoneOffset.UTC);
    private final Reminders reminders = new Reminders(fakeMailer, today);

    @Test
    void writesToALateReader() {
        reminders.remind("ida@books.example", new Loan("Momo", LocalDate.of(2027, 3, 10)));
        assertEquals(List.of("ida@books.example: Please bring back Momo"), sent);
    }

    @Test
    void leavesOthersInPeace() {
        reminders.remind("ida@books.example", new Loan("Momo", LocalDate.of(2027, 3, 12)));
        assertEquals(List.of(), sent);
    }
}`),
      text("The interface has one method, so a short lambda is enough for the stand-in. JUnit makes a new object of the test class for each test. So the list starts empty each time, and no test sees what another one left behind."),
      heading("Names for stand-ins"),
      list(
        "A stub gives fixed answers, like our stopped clock.",
        "A fake is a simple version that works, for example a map in place of a database.",
        "A mock records how it was called and checks it. The library Mockito makes them for you, and you will meet it with Spring.",
      ),
      note("Do not replace everything. If a test only talks to stand-ins, it checks your stand-ins. Use the real class when it is fast and always gives the same answer."),
    ],
    check: {
      question: "Why does `isLate` take a `Clock` instead of calling `LocalDate.now()` directly?",
      options: ["A `Clock` is more exact", "The test can choose the day, so its result is the same each time", "`LocalDate.now()` does not work on servers", "Records may not call methods"],
      answer: 1,
      why: "With a fixed clock, the test decides which day it is. Without it, the result would depend on the day on which the test runs.",
    },
  },
  {
    slug: "builds-in-a-team",
    title: "Builds in a team",
    summary: "Know the order of Maven's phases, pin Maven's version with the wrapper, run a single test, and read a Gradle file.",
    level: "beginner",
    minutes: 10,
    body: [
      text("Your project builds and has tests. This lesson adds what you need when other people and servers build it too."),
      heading("Phases: a fixed order"),
      text("`compile`, `test` and `package` are phases. They stand in a fixed line, and Maven always runs the line from the start up to the phase that you name."),
      code("What mvn clean package runs, step by step", `
clean:3.5.0:clean                    delete target
resources:3.5.0:resources            copy other files of the program
compiler:3.16.0:compile              compile the program
resources:3.5.0:testResources        copy other files of the tests
compiler:3.16.0:testCompile          compile the tests
surefire:3.6.1:test                  run the tests
jar:3.5.1:jar                        make the JAR`),
      text("Each line is a plugin, a part of Maven for one job, with its version and the goal that it runs. If a build fails, the name of the plugin tells you which part it was. `surefire` means the tests, `compiler` means that the code did not compile."),
      list(
        "`mvn verify` goes one step further than `package`. Large projects put slower tests there. It is a good command before a commit.",
        "`mvn install` also puts your JAR into `.m2`, so that other projects on your computer can use it.",
        "`mvn deploy` sends it to a server for the whole team.",
      ),
      heading("Run fewer tests while you work"),
      code("One class, or one method", `
mvn test "-Dtest=LoanTest"
mvn test "-Dtest=LoanTest#isLateOneDayAfter"`),
      text("Before you share your work, run them all again. There is also `-DskipTests`, which makes the JAR without running the tests. Use it seldom. Mistakes that you skip are found by somebody else."),
      heading("The wrapper: the same Maven for all"),
      text("You have Maven 3.10, a friend has 3.9, and the server has none. The wrapper solves this. It is a small script inside your project that downloads exactly the version which the project wants."),
      code("Create it once", `
mvn wrapper:wrapper`),
      list(
        "New files: `mvnw` for Linux and Mac, `mvnw.cmd` for Windows, and the folder `.mvn` with the wanted version.",
        "Commit all of them to Git.",
        "From now on, everybody types `./mvnw test`, or `.\\mvnw.cmd test` on Windows, in place of `mvn test`.",
      ),
      text("A person who joins the project now needs only a JDK. If Linux says `Permission denied`, make the script executable with `chmod +x mvnw`. From Windows, `git add --chmod=+x mvnw` tells Git to do the same."),
      heading("A server builds it too"),
      text("Many teams let a server run `./mvnw verify` after each push. This is called continuous integration. If it fails, everybody sees it before the change reaches the main branch. You will build this later on this site."),
      heading("Gradle in one minute"),
      text("Gradle does the same job. It keeps the folders of Maven and loads libraries from the same place. Its file is a program and not XML. Here is our project in it:"),
      code("build.gradle.kts", `
plugins {
    java
}

group = "com.example"
version = "1.0"

repositories {
    mavenCentral()
}

dependencies {
    implementation("org.apache.commons:commons-lang3:3.22.0")
    testImplementation("org.junit.jupiter:junit-jupiter:6.1.3")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.test {
    useJUnitPlatform()
}`),
      list(
        "The three parts of an address stand in one line, with colons between them.",
        "`testImplementation` is the scope `test` of Maven.",
        "`./gradlew test` runs the tests, and `./gradlew build` does all steps.",
        "The results lie in the folder `build`, not in `target`.",
      ),
      text("Gradle is usual for Android, and it is often faster in very large projects. Maven files look much the same everywhere, so you quickly understand a project of strangers. Both are good. In a job, use the one that the project already has."),
      note("Never copy a JAR into Git to save a download. Write the dependency into the project file. Then everybody can see which version it is and where it comes from."),
    ],
    check: {
      question: "You type `mvn package`. Are the tests run?",
      options: ["No, only with `mvn test`", "Yes, because `test` comes before `package` in the fixed order", "Only on a server", "Only if the JAR exists already"],
      answer: 1,
      why: "Maven runs all phases up to the one that you name. If a test fails, it stops there and makes no JAR.",
    },
  },
];
