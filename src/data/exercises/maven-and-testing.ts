import type { ExerciseSet } from "../types";

export const mavenAndTesting: ExerciseSet = {
  "what-a-build-tool-does": [
    {
      task: "Install Maven and run `mvn -v`. Write down three things that you can read there.",
      answer: "The version of Maven, the folder where Maven lies, and the Java version with its folder. If the Java version is not the one you want, set `JAVA_HOME`.",
    },
    {
      task: "Name three steps that a team forgets sooner or later when it builds by hand.",
      answer: "For example: running the tests before a release, taking the same library version as the others, and deleting old compiled classes. A build tool does them every time.",
    },
  ],
  "your-first-maven-project": [
    {
      task: "Build the project of this lesson. Then change the version to `1.1` and build again. What is new in `target`?",
      answer: "There is a second file `books-1.1.jar`. The old one is still there, because nobody ran `clean`. `mvn clean package` leaves only the new one.",
    },
    {
      task: "Write a class `books.Shipping` with a method that returns 0 for orders from 3000 cents and 399 for smaller ones. Print the result for 2999 and 3000.",
      answer: "It prints 399 and 0. The border belongs to the free side, so the comparison is `>=`.",
      code: `
package books;

public class Shipping {
    static int cents(int order) {
        return order >= 3000 ? 0 : 399;
    }

    public static void main(String[] args) {
        System.out.println(cents(2999));
        System.out.println(cents(3000));
    }
}`,
    },
  ],
  "libraries-and-versions": [
    {
      task: "Change the version of Commons Lang to `3.99.0` and build. Which line of the output tells you the cause?",
      answer: "`Could not find artifact org.apache.commons:commons-lang3:jar:3.99.0 in central`. The library exists, but this version does not. Put the right version back.",
    },
    {
      task: "Your program needs a database driver that no line of your code names. Which scope fits, and why?",
      answer: "`runtime`. The driver must be there when the program runs and during the tests. The compiler does not need it, and nobody can use its inner classes by mistake.",
    },
  ],
  "your-first-junit-test": [
    {
      task: "Write a test for `Shipping.cents` with an order of 5000 cents. Then break the method on purpose and read the message.",
      answer: "The test expects 0. If you change `>=` to `<`, the message says `expected: <0> but was: <399>`. Afterwards put the method right again.",
      code: `
@Test
void largeOrdersShipFree() {
    assertEquals(0, Shipping.cents(5000));
}`,
    },
    {
      task: "You wrote a test class `ShippingCheck`, and `mvn test` does not mention it. Why?",
      answer: "The name does not match the pattern. Maven runs classes that end in `Test`, `Tests` or `TestCase`, or start with `Test`. Call it `ShippingTest`.",
    },
  ],
  "tests-that-find-mistakes": [
    {
      task: "Write a test with a table for `Shipping.cents`. Which values belong in it?",
      answer: "Zero, a small order, both sides of the border at 3000, and a large order.",
      code: `
@ParameterizedTest
@CsvSource({
    "    0, 399",
    " 1500, 399",
    " 2999, 399",
    " 3000,   0",
    "90000,   0"
})
void shipsFreeFromThirtyEuros(int order, int expected) {
    assertEquals(expected, Shipping.cents(order));
}`,
    },
    {
      task: "Write a test that shows the mistake with 30,000,000 cents and 90 percent. Then repair `Price.after`.",
      answer: "The test expects 3,000,000 and first gets 45,949,672. With a calculation in `long` it passes.",
      code: `
@Test
void copesWithVeryHighPrices() {
    assertEquals(3_000_000, Price.after(30_000_000, 90));
}

// in Price.after:
return (int) (cents - (long) cents * percent / 100);`,
    },
  ],
  "write-the-test-first": [
    {
      task: "Do round 3: a book that comes back early costs nothing. Test first.",
      answer: "The test fails with `expected: <0> but was: <-40>`. Then limit the days from below. Java 21 and newer can do both limits at once.",
      code: `
@Test
void costsNothingWhenEarly() {
    assertEquals(0, LateFee.cents(-2));
}

// in LateFee.cents:
return Math.clamp((long) daysLate * CENTS_PER_DAY, 0, MOST);`,
    },
    {
      task: "Build a method `Stars.of(int rating)` that gives `***--` for 3. Use rounds of test, code and tidy up, for ratings from 0 to 5.",
      answer: "Good rounds are: 0, then 5, then 3, and at last a rating of 6 that is refused.",
      code: `
class Stars {
    static String of(int rating) {
        if (rating < 0 || rating > 5) {
            throw new IllegalArgumentException("rating must be from 0 to 5, but was " + rating);
        }
        return "*".repeat(rating) + "-".repeat(5 - rating);
    }
}`,
    },
  ],
  "testing-files-time-and-mail": [
    {
      task: "A method prints \"Good morning\" before 12 o'clock and \"Hello\" later. Change it so that you can test both.",
      answer: "Return the text instead of printing it, and hand in the clock. In the test, stop the clock at 11:59 and at 12:00.",
      code: `
static String greeting(Clock clock) {
    return LocalTime.now(clock).isBefore(LocalTime.NOON) ? "Good morning" : "Hello";
}

@Test
void changesAtNoon() {
    assertEquals("Good morning", greeting(at("11:59")));
    assertEquals("Hello", greeting(at("12:00")));
}

private static Clock at(String time) {
    return Clock.fixed(Instant.parse("2027-03-10T" + time + ":00Z"), ZoneOffset.UTC);
}`,
    },
    {
      task: "A colleague's test writes to `C:\\data\\books.txt`. Name two problems, and the cure.",
      answer: "The folder does not exist on other computers, and a second run finds the file of the first one. Hand the path in from outside and use `@TempDir` in the test.",
    },
  ],
  "builds-in-a-team": [
    {
      task: "Add the wrapper to your project and build with it. Which files do you commit?",
      answer: "`mvnw`, `mvnw.cmd` and the folder `.mvn`. The folder `target` stays outside, in `.gitignore`.",
    },
    {
      task: "A build fails, and the last lines name `maven-surefire-plugin`. Is the code broken?",
      answer: "It compiled, because the compiler comes earlier. `surefire` runs the tests, so at least one test failed. Look higher up for the list below `Failures` or `Errors`.",
    },
  ],
};
