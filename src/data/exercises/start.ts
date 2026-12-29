import type { ExerciseSet } from "../types";

export const start: ExerciseSet = {
  "what-a-program-is": [
    {
      task: "Write the steps for making tea as exactly as you can. Then find a step where a machine would not know what to do.",
      answer: "\"Boil water\" already hides steps: how much water, in what, and how do you know that it boils? A program must say all of this. For example: fill 300 ml, switch on, wait until 100 degrees, switch off.",
    },
    {
      task: "Which of the six ideas do you need for \"send a reminder to everyone who has not paid\"?",
      answer: "A list of people, repeating over the list, a decision about who has paid, and a named group of steps that sends one message.",
    },
  ],
  "files-folders-and-the-terminal": [
    {
      task: "Make a folder `school` with a folder `maths` in it, go into `maths`, and come back to where you started.",
      answer: "`mkdir school`, `cd school`, `mkdir maths`, `cd maths`, `cd ../..`. The last command goes up two levels at once.",
    },
    {
      task: "Is `photos/2025/beach.jpg` absolute or relative?",
      answer: "Relative, because it does not start at the top. It is searched from the folder in which you are.",
    },
  ],
  "install-your-tools": [
    {
      task: "Find out which file really runs when you type `java`.",
      answer: "`where.exe java` on Windows, `which java` on macOS and Linux. If two are listed, the first one in `PATH` wins.",
    },
    {
      task: "You have Java 17 and 21 installed, and `java -version` shows 17. What do you change?",
      answer: "Put the `bin` folder of 21 before the one of 17 in `PATH`, and set `JAVA_HOME` to 21. On Ubuntu, `sudo update-alternatives --config java` lets you choose.",
    },
  ],
  "your-first-program": [
    {
      task: "Change `Quiz` so that it counts the attempts and prints the number at the end.",
      answer: "Make a number before the loop, add one in each round, and print it afterwards.",
      code: `
int tries = 0;
while (answer != 42) {
    tries++;
    // ... the rest as before
}
System.out.println("Right! Attempts: " + tries);`,
    },
    {
      task: "Print the numbers from 1 to 10, each on its own line.",
      answer: "Use a `for` loop, which counts for you.",
      code: `
for (int i = 1; i <= 10; i++) {
    System.out.println(i);
}`,
    },
  ],
  "reading-error-messages": [
    {
      task: "`Exception in thread \"main\" java.lang.ArrayIndexOutOfBoundsException: Index 3 out of bounds for length 3`. What went wrong?",
      answer: "The list has three places with the numbers 0, 1 and 2. The program asked for place 3. Often a loop uses `<=` where `<` is right.",
    },
    {
      task: "A program should print the average of 3 and 4, but prints 3. There is no message. Why?",
      answer: "`(3 + 4) / 2` with whole numbers cuts off the part after the point. Write `(3 + 4) / 2.0`.",
    },
  ],
  "numbers-and-text-inside": [
    {
      task: "Write 25 with zeros and ones, and in hexadecimal.",
      answer: "16 + 8 + 1, so `11001`. In groups of four: `0001 1001`, which is `0x19`.",
    },
    {
      task: "Your line has 40 megabits per second. How long does a file of 1 gigabyte take?",
      answer: "40 megabits are 5 megabytes per second. 1,000 divided by 5 is 200 seconds, a little more than three minutes.",
    },
    {
      task: "How many bytes does the word `café` need in UTF-8?",
      answer: "Five: one for each of c, a and f, and two for é.",
    },
  ],
  "how-the-web-works": [
    {
      task: "In a terminal, run `curl -i https://example.com`. Name three things in the answer.",
      answer: "The first line has the status, such as `HTTP/2 200`. Then come headers such as `content-type`. After an empty line comes the page itself as HTML.",
    },
    {
      task: "Which method and path fit \"change the price of product 12\"?",
      answer: "`PATCH /products/12` with a body such as `{\"price\": 21}`. `PUT` fits if you send the whole product.",
    },
  ],
  "how-to-learn-this-course": [
    {
      task: "Imagine a program that keeps a list of your books. Write down three things that it must be able to do.",
      answer: "For example: add a book, show all books of an author, mark a book as read. Small and exact points are easier to finish than \"manage books\".",
    },
    {
      task: "Make a plan for one week with 30 minutes a day.",
      answer: "One example: Monday to Thursday one lesson each with exercises, Friday repeat the exercises you got wrong, Saturday work on the project, Sunday free.",
    },
  ],
};
