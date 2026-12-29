import { code, heading, list, note, steps, text } from "../blocks";
import type { SmallProject } from "../projects";

/** Each solution was built and run before it was written down here. Most of these projects continue the one before. */
export const firstRound: SmallProject[] = [
  {
    slug: "terminal-quiz",
    title: "A quiz in the terminal",
    summary: "Write a small quiz with three questions that greets the player, counts points and says something kind at the end.",
    minutes: 60,
    body: [
      text("This is your first program that somebody else can play. Choose a subject you like: football, animals, or things from the first lessons."),
      heading("What it should do"),
      list(
        "Ask for the name and greet the player with it.",
        "Ask three questions, one after the other.",
        "Say after each answer whether it was right. If not, show the right answer.",
        "Count the points and print the result, with a different sentence for all, some or no points.",
      ),
      heading("A good order"),
      steps(
        "Make a file `Quiz.java` that only prints a greeting. Run it.",
        "Ask for the name. `new Scanner(System.in)` reads from the keyboard, and `nextLine()` gives you the text of one line.",
        "Add one question and compare the answer. Run it with a right and with a wrong answer.",
        "Add a variable `points` that starts at 0 and grows with each right answer.",
        "Copy the question part twice and change it. Then write the end.",
      ),
      text("Texts are compared with `answer.equals(\"24\")` and not with `==`. `trim()` cuts spaces at both ends, and `equalsIgnoreCase` treats `Mercury` and `mercury` as equal."),
      note("Run the program after each small step. If something breaks, you know that it was the last five lines."),
      heading("If you want more"),
      list("Give a second try for a wrong answer.", "Ask at the end whether the player wants another round. A `while` loop does this.", "Let a friend play without your help and watch where they hesitate."),
    ],
    done: ["The quiz runs from start to end with `java Quiz.java`.", "It counts right for 0, 2 and 3 correct answers. You have tried all of them.", "`Mercury`, `mercury` and ` Mercury ` all count as right."],
    solution: [
      code("Quiz.java", `
import java.util.Scanner;

public class Quiz {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int points = 0;

        System.out.print("What is your name? ");
        String name = in.nextLine();
        System.out.println("Hello " + name + ", here are three questions.");

        System.out.print("1. How many legs do three spiders have? ");
        if (in.nextLine().trim().equals("24")) {
            System.out.println("Right!");
            points = points + 1;
        } else {
            System.out.println("No, it is 24. One spider has eight legs.");
        }

        System.out.print("2. Which planet is closest to the sun? ");
        if (in.nextLine().trim().equalsIgnoreCase("Mercury")) {
            System.out.println("Right!");
            points = points + 1;
        } else {
            System.out.println("No, it is Mercury.");
        }

        System.out.print("3. Which command shows the folder you are in? ");
        if (in.nextLine().trim().equalsIgnoreCase("pwd")) {
            System.out.println("Right!");
            points = points + 1;
        } else {
            System.out.println("No, it is pwd.");
        }

        System.out.println(name + ", you have " + points + " of 3 points.");
        if (points == 3) {
            System.out.println("Perfect!");
        } else if (points > 0) {
            System.out.println("Good start. Try again for all three.");
        } else {
            System.out.println("Read the answers above and try again.");
        }
    }
}`),
      text("The three questions look almost the same. That is fine for now. In the next stage you learn methods and lists, which let you write this part only once."),
    ],
  },
  {
    slug: "book-list",
    title: "A reading list that remembers",
    summary: "Build a list of books in the terminal. You can add and tick off books, and they are still there tomorrow.",
    minutes: 150,
    body: [
      text("With this program you keep track of the books you want to read. It will stay with you: in the next stages it gets a history, tests, a database and at last a web address."),
      heading("What it should do"),
      list(
        "`add` asks for a title and an author and puts the book on the list.",
        "`list` shows all books with a number and a tick for those you have read.",
        "`read` asks for a number and ticks off that book.",
        "`quit` ends the program.",
        "After each change, the list is saved in the file `books.txt`. At the start, the program loads it.",
      ),
      code("How it may look", `
Commands: add, list, read, quit
> add
Title: Momo
Author: Michael Ende
> read
Number: 1
> list
1. [x] Momo, Michael Ende`),
      heading("A good order"),
      steps(
        "Write a record `Book` with a title, an author and whether it was read.",
        "Keep the books in an `ArrayList`. Put two into it by hand and print them with numbers.",
        "Write the loop that reads commands. Begin with `list` and `quit`.",
        "Add `add` and `read`. A record cannot change, so `read` puts a new book in the place of the old one.",
        "Save the list as text, one book per line, for example `Momo;Michael Ende;true`.",
        "Load it at the start. If there is no file yet, the list is empty.",
      ),
      text("`Files.write(path, lines)` saves a list of lines, and `Files.readAllLines(path)` gives them back. `line.split(\";\", -1)` cuts a line into its parts."),
      heading("Think about trouble"),
      list("What if somebody types `nine` where a number is needed, or a 9 when there are three books?", "What if a title is empty?", "What if a title contains the sign that separates the parts in your file?"),
    ],
    done: ["Books are still there after you stop and start the program.", "A wrong command, a wrong number and an empty title give a message and do not stop the program.", "The first start, without a file, works."],
    solution: [
      code("Books.java", `
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Books {
    record Book(String title, String author, boolean read) {}

    private static final Path FILE = Path.of("books.txt");

    public static void main(String[] args) throws IOException {
        List<Book> books = load();
        Scanner in = new Scanner(System.in);
        System.out.println("Commands: add, list, read, quit");

        while (true) {
            System.out.print("> ");
            if (!in.hasNextLine()) return;
            switch (in.nextLine().trim()) {
                case "add" -> {
                    String title = ask(in, "Title: ");
                    String author = ask(in, "Author: ");
                    if (title.isEmpty() || title.contains(";") || author.contains(";")) {
                        System.out.println("A title is needed, and no semicolon is allowed.");
                    } else {
                        books.add(new Book(title, author, false));
                        save(books);
                    }
                }
                case "list" -> print(books);
                case "read" -> {
                    markRead(books, ask(in, "Number: "));
                    save(books);
                }
                case "quit" -> {
                    return;
                }
                default -> System.out.println("I know add, list, read and quit.");
            }
        }
    }

    static String ask(Scanner in, String question) {
        System.out.print(question);
        return in.nextLine().trim();
    }

    static void print(List<Book> books) {
        if (books.isEmpty()) System.out.println("No books yet.");
        for (int i = 0; i < books.size(); i++) {
            Book book = books.get(i);
            System.out.println((i + 1) + ". [" + (book.read() ? "x" : " ") + "] " + book.title() + ", " + book.author());
        }
    }

    static void markRead(List<Book> books, String number) {
        try {
            int index = Integer.parseInt(number) - 1;
            Book old = books.get(index);
            books.set(index, new Book(old.title(), old.author(), true));
        } catch (NumberFormatException | IndexOutOfBoundsException e) {
            System.out.println("There is no book with this number.");
        }
    }

    static List<Book> load() throws IOException {
        List<Book> books = new ArrayList<>();
        if (Files.exists(FILE)) {
            for (String line : Files.readAllLines(FILE)) {
                String[] parts = line.split(";", -1);
                books.add(new Book(parts[0], parts[1], parts[2].equals("true")));
            }
        }
        return books;
    }

    static void save(List<Book> books) throws IOException {
        List<String> lines = new ArrayList<>();
        for (Book book : books) lines.add(book.title() + ";" + book.author() + ";" + book.read());
        Files.write(FILE, lines);
    }
}`),
      text("The file format is simple, and it has a price: a semicolon in a title is refused. Later a database removes this limit."),
    ],
  },
  {
    slug: "book-list-in-git",
    title: "Put the reading list under Git",
    summary: "Give your program a history, make a conflict on purpose, solve it, and take back a bad commit.",
    minutes: 75,
    body: [
      text("Your reading list works. Now you make it safe to change. You will also cause the two situations that frighten beginners most, while nothing is at stake."),
      heading("Part 1: a clean start"),
      steps(
        "Write a `README.md` that says in three lines what the program does and how to start it.",
        "Write a `.gitignore`. Your personal list `books.txt` and compiled `.class` files do not belong in the history.",
        "Make the repository, look at `git status`, and commit.",
      ),
      heading("Part 2: a conflict on purpose"),
      steps(
        "Make a branch `greeting`. On it, change the first line that the program prints, and commit.",
        "Go back to `main`. Change the same line in another way, and commit.",
        "Merge `greeting`. Git stops and marks both versions in the file.",
        "Decide what the line should be, remove the marks, run the program, and commit.",
      ),
      heading("Part 3: a bad commit"),
      steps(
        "Break the program on purpose and commit it.",
        "Take it back with `git revert HEAD`. Look at the history: the mistake and its repair are both there.",
      ),
      note("Say before each command what you expect `git status` to show afterwards. When you are wrong, you have found something to learn."),
      heading("If you want more"),
      list("Put the project on GitHub or GitLab. Look through the files first: whatever you push there may be seen by others.", "Make your next change with a pull request, even if you are the only person."),
    ],
    done: ["`git status` says that there is nothing to commit, and `books.txt` does not appear.", "`git log --oneline --graph` shows two lines that meet in a merge.", "The program runs after the merge and after the revert.", "You can explain the difference between `git revert` and `git reset`."],
    solution: [
      code("Part 1", `
printf 'books.txt\\n*.class\\n' > .gitignore
git init
git add .
git status -s          # .gitignore, Books.java, README.md and nothing else
git commit -m "Add a reading list for the terminal"`),
      code("Part 2", `
git switch -c greeting
# change the line, then:
git commit -am "Say the name of the program at the start"
git switch main
# change the same line in another way, then:
git commit -am "Explain the commands in a sentence"
git merge greeting`),
      code("What Git writes into the file", `
<<<<<<< HEAD
        System.out.println("You can type add, list, read or quit");
=======
        System.out.println("Reading list. Commands: add, list, read, quit");
>>>>>>> greeting`),
      code("Repair it, and part 3", `
# leave one good line, without the marks, and run the program
git add Books.java
git commit -m "Merge the greeting"
git branch -d greeting

git commit -am "Break it"
git revert --no-edit HEAD`),
      code("The history at the end (your ids differ)", `
* 90260e7 Revert "Break it"
* 6d420c2 Break it
*   8dc3705 Merge the greeting
|\\
| * cfe1979 Say the name of the program at the start
* | 2250232 Explain the commands in a sentence
|/
* 0de0495 Add a reading list for the terminal`),
    ],
  },
  {
    slug: "book-list-with-tests",
    title: "A reading list with tests",
    summary: "Turn the one-file program into a Maven project with small classes, and let tests watch over its rules.",
    minutes: 150,
    body: [
      text("Your list is one file in which everything is mixed: questions, rules and saving. That is hard to test. In this project you pull it apart. What the program does stays the same."),
      heading("Four small classes"),
      list(
        "`Book` is one book. It refuses an empty title and a semicolon.",
        "`BookList` holds the rules: add, mark as read, give me all. It knows nothing about files or the terminal.",
        "`BookFile` loads and saves. The path comes in through the constructor.",
        "`Main` talks to the person and calls the other three.",
      ),
      heading("A good order"),
      steps(
        "Make the folders and a `pom.xml` with Java 25 and JUnit, as in the course Maven and tests from zero.",
        "Move the record `Book` over. Write a test for the empty title, and see it fail before you add the check.",
        "Write `BookList` together with its tests. Think of the edges: number 0, number 1, one more than there are books.",
        "Write `BookFile`. Test with `@TempDir` that a list comes back the way it was saved.",
        "Write `Main` last. It has no rules of its own, so you try it by hand.",
        "Commit after each step.",
      ),
      note("If you find yourself wanting to test `Main`, look whether a rule has hidden there. Move it to `BookList`."),
    ],
    done: ["`mvn package` ends with `BUILD SUCCESS` and runs at least eight tests.", "The program behaves as before and can read your old `books.txt`.", "If you change `number < 1` into `number < 0`, a test fails. Try it.", "The folder `target` is not in Git."],
    solution: [
      text("The `pom.xml` is the one from the lessons, with JUnit as its only dependency."),
      code("src/main/java/books/Book.java", `
package books;

record Book(String title, String author, boolean read) {
    Book {
        if (title.isBlank()) throw new IllegalArgumentException("A title is needed");
        if ((title + author).contains(";")) throw new IllegalArgumentException("No semicolon is allowed");
    }

    Book asRead() {
        return new Book(title, author, true);
    }
}`),
      code("src/main/java/books/BookList.java", `
package books;

import java.util.ArrayList;
import java.util.List;

/** The rules of the list. It knows nothing about files or the terminal. */
class BookList {
    private final List<Book> books = new ArrayList<>();

    BookList(List<Book> start) {
        books.addAll(start);
    }

    void add(String title, String author) {
        books.add(new Book(title, author, false));
    }

    /** People count from 1. */
    void markRead(int number) {
        if (number < 1 || number > books.size()) {
            throw new IllegalArgumentException("There is no book " + number);
        }
        books.set(number - 1, books.get(number - 1).asRead());
    }

    List<Book> all() {
        return List.copyOf(books);
    }
}`),
      code("src/main/java/books/BookFile.java", `
package books;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

/** Keeps books in a text file, one per line. */
class BookFile {
    private final Path file;

    BookFile(Path file) {
        this.file = file;
    }

    List<Book> load() throws IOException {
        List<Book> books = new ArrayList<>();
        if (!Files.exists(file)) return books;
        for (String line : Files.readAllLines(file)) {
            String[] parts = line.split(";", -1);
            if (parts.length != 3) throw new IOException("Cannot read this line: " + line);
            books.add(new Book(parts[0], parts[1], parts[2].equals("true")));
        }
        return books;
    }

    void save(List<Book> books) throws IOException {
        List<String> lines = new ArrayList<>();
        for (Book book : books) lines.add(book.title() + ";" + book.author() + ";" + book.read());
        Files.write(file, lines);
    }
}`),
      code("src/main/java/books/Main.java", `
package books;

import java.io.IOException;
import java.nio.file.Path;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws IOException {
        BookFile file = new BookFile(Path.of("books.txt"));
        BookList list = new BookList(file.load());
        Scanner in = new Scanner(System.in);
        System.out.println("Commands: add, list, read, quit");

        while (true) {
            System.out.print("> ");
            if (!in.hasNextLine()) return;
            try {
                switch (in.nextLine().trim()) {
                    case "add" -> list.add(ask(in, "Title: "), ask(in, "Author: "));
                    case "read" -> list.markRead(Integer.parseInt(ask(in, "Number: ")));
                    case "list" -> print(list.all());
                    case "quit" -> {
                        return;
                    }
                    default -> System.out.println("I know add, list, read and quit.");
                }
                file.save(list.all());
            } catch (NumberFormatException e) {
                System.out.println("Please type a number.");
            } catch (IllegalArgumentException e) {
                System.out.println(e.getMessage());
            }
        }
    }

    private static String ask(Scanner in, String question) {
        System.out.print(question);
        return in.nextLine().trim();
    }

    private static void print(List<Book> books) {
        for (int i = 0; i < books.size(); i++) {
            Book book = books.get(i);
            System.out.println((i + 1) + ". [" + (book.read() ? "x" : " ") + "] " + book.title() + ", " + book.author());
        }
    }
}`),
      code("src/test/java/books/BookListTest.java", `
package books;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class BookListTest {
    private final BookList list = new BookList(List.of(new Book("Momo", "Michael Ende", false)));

    @Test
    void addsNewBooksAtTheEndAsUnread() {
        list.add("Emma", "Jane Austen");

        assertEquals(new Book("Emma", "Jane Austen", false), list.all().get(1));
    }

    @Test
    void marksTheFirstBookAsRead() {
        list.markRead(1);

        assertEquals(List.of(new Book("Momo", "Michael Ende", true)), list.all());
    }

    @ParameterizedTest
    @ValueSource(ints = {-1, 0, 2})
    void refusesNumbersOutsideTheList(int number) {
        assertThrows(IllegalArgumentException.class, () -> list.markRead(number));
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "  ", "One; two"})
    void refusesTitlesThatCannotBeSaved(String title) {
        assertThrows(IllegalArgumentException.class, () -> list.add(title, "Somebody"));
        assertEquals(1, list.all().size());
    }
}`),
      code("src/test/java/books/BookFileTest.java", `
package books;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class BookFileTest {
    @TempDir
    Path folder;

    @Test
    void loadsWhatItSaved() throws IOException {
        BookFile file = new BookFile(folder.resolve("books.txt"));
        List<Book> books = List.of(new Book("Momo", "Michael Ende", true), new Book("Emma", "", false));

        file.save(books);

        assertEquals(books, file.load());
    }

    @Test
    void startsEmptyWithoutAFile() throws IOException {
        assertEquals(List.of(), new BookFile(folder.resolve("none.txt")).load());
    }

    @Test
    void saysWhichLineIsBroken() throws IOException {
        Path path = folder.resolve("books.txt");
        Files.writeString(path, "only a title\\n");

        IOException error = assertThrows(IOException.class, () -> new BookFile(path).load());

        assertEquals("Cannot read this line: only a title", error.getMessage());
    }
}`),
      code("Start it", `
mvn package
java -cp target/books-1.0.jar books.Main`),
    ],
  },
  {
    slug: "word-counter",
    title: "Which words come most often?",
    summary: "Count the words of a whole book in two ways, measure both, and see with your own eyes what counting steps means.",
    minutes: 120,
    body: [
      text("Take a long text, for example a free book from Project Gutenberg, saved as a text file. Which ten words come most often? You will answer this twice: once in a simple, slow way, and once with a map."),
      heading("What it should do"),
      list(
        "Read a file whose name is given at the start: `java Words.java book.txt`.",
        "Cut the text into words. `The`, `the` and `the,` are the same word.",
        "Print the ten most frequent words. If two come equally often, the alphabet decides.",
        "Do the counting twice, and print how long each way took.",
      ),
      heading("The two ways"),
      steps(
        "With a list: for each word, walk through all words that you have already found. If it is there, add one. If not, put it at the end.",
        "With a `HashMap`: the word is the key and the number is the value. `merge(word, 1, Integer::sum)` does the counting.",
      ),
      text("Before you measure, write down your guess. With n words in the text and m different ones, how many steps does each way need?"),
      heading("Sort by hand"),
      text("Write the sorting yourself, with one of the simple methods from the lessons. It is enough here, and it is good practice. In daily work you would call `sort` of the list."),
      heading("A text that is hard for the list"),
      text("Real books repeat their words, so the list stays short. This little program makes 100,000 random words, about 20,000 of them different. Now the difference jumps out."),
      code("MakeText.java", `
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Random;

public class MakeText {
    public static void main(String[] args) throws Exception {
        Random random = new Random(7);
        StringBuilder text = new StringBuilder();
        for (int i = 0; i < 100_000; i++) {
            int number = random.nextInt(20_000);
            for (int rest = number + 1; rest > 0; rest /= 26) text.append((char) ('a' + rest % 26));
            text.append(' ');
        }
        Files.writeString(Path.of("big.txt"), text);
    }
}`),
    ],
    done: ["For the text `The cat sat on the mat. The dog did not; the CAT did!` the first line is `4  the`, followed by `cat` and `did` with 2 each.", "Both ways find the same number of different words.", "You have written down both times for the random text and can explain the difference in one sentence.", "An empty file does not stop the program with an exception."],
    solution: [
      code("Words.java", `
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Words {
    record Count(String word, int times) {}

    public static void main(String[] args) throws IOException {
        List<String> words = split(Files.readString(Path.of(args[0])));

        long start = System.nanoTime();
        List<Count> slow = countWithList(words);
        long middle = System.nanoTime();
        List<Count> fast = countWithMap(words);
        long end = System.nanoTime();

        sort(fast);
        for (int i = 0; i < Math.min(10, fast.size()); i++) {
            System.out.println(fast.get(i).times() + "  " + fast.get(i).word());
        }
        System.out.println(words.size() + " words, " + fast.size() + " different");
        System.out.println("list: " + (middle - start) / 1_000_000 + " ms, map: " + (end - middle) / 1_000_000 + " ms");
        if (slow.size() != fast.size()) throw new IllegalStateException("The two ways differ");
    }

    /** Small letters only, cut at everything that is not a letter. */
    static List<String> split(String text) {
        List<String> words = new ArrayList<>();
        StringBuilder word = new StringBuilder();
        for (char c : (text.toLowerCase() + " ").toCharArray()) {
            if (Character.isLetter(c)) {
                word.append(c);
            } else if (!word.isEmpty()) {
                words.add(word.toString());
                word.setLength(0);
            }
        }
        return words;
    }

    /** For each word, look through all words found so far: n times m steps. */
    static List<Count> countWithList(List<String> words) {
        List<Count> counts = new ArrayList<>();
        for (String word : words) {
            int found = -1;
            for (int i = 0; i < counts.size() && found < 0; i++) {
                if (counts.get(i).word().equals(word)) found = i;
            }
            if (found < 0) counts.add(new Count(word, 1));
            else counts.set(found, new Count(word, counts.get(found).times() + 1));
        }
        return counts;
    }

    /** The map jumps to the right place: about n steps. */
    static List<Count> countWithMap(List<String> words) {
        Map<String, Integer> counts = new HashMap<>();
        for (String word : words) counts.merge(word, 1, Integer::sum);
        List<Count> result = new ArrayList<>();
        counts.forEach((word, times) -> result.add(new Count(word, times)));
        return result;
    }

    /** Insertion sort: most frequent first, equal ones by the alphabet. */
    static void sort(List<Count> counts) {
        for (int i = 1; i < counts.size(); i++) {
            Count current = counts.get(i);
            int place = i;
            while (place > 0 && comesBefore(current, counts.get(place - 1))) {
                counts.set(place, counts.get(place - 1));
                place--;
            }
            counts.set(place, current);
        }
    }

    static boolean comesBefore(Count a, Count b) {
        if (a.times() != b.times()) return a.times() > b.times();
        return a.word().compareTo(b.word()) < 0;
    }
}`),
      code("Our times for the random text", `
100000 words, 19866 different
list: 9925 ms, map: 15 ms`),
      text("Your numbers will differ, the relation will not. The list makes up to 20,000 comparisons for each single word. The map needs about one step, however many words it already knows."),
    ],
  },
  {
    slug: "library-database",
    title: "A database for a library",
    summary: "Design three tables for books, readers and loans, fill them, and answer seven questions with SQL.",
    minutes: 150,
    body: [
      text("Your friends borrow your books, and you have lost track. Build a small database that knows who has what. Use PostgreSQL, as in the lessons."),
      heading("The tables"),
      list(
        "`books`: title, author, and how many copies you own.",
        "`readers`: name and e-mail address. No two readers may have the same address.",
        "`loans`: which book, which reader, lent on, due on, and returned on. The last one is empty while the book is away.",
      ),
      text("Let the database guard the rules. A loan must belong to a real book and a real reader. You own at least one copy of each book. A book cannot come back before it was lent."),
      heading("Fill them"),
      text("Insert four books, three readers and five loans. Make it interesting: one book that nobody ever borrowed, one reader without a loan, one loan that is late, and one that came back."),
      heading("Seven questions"),
      steps(
        "Who has which book at the moment? The one that is due first comes first.",
        "Which loans were late on a certain day, and by how many days?",
        "Which books have never been lent?",
        "How many copies of each book are on the shelf?",
        "How many loans did each reader have? Readers without a loan appear with 0.",
        "What is the latest loan of each reader?",
        "A reader brings a book back. Write the change, inside a transaction.",
      ),
      note("Work out each answer by hand from your rows first. Otherwise you will believe whatever the query says."),
    ],
    done: ["A loan of a book that does not exist is refused by the database, and so is a book with 0 copies.", "All seven answers match what you worked out by hand.", "The files `tables.sql` and `questions.sql` are in Git, and running them on an empty database gives the same result again."],
    solution: [
      code("tables.sql", `
CREATE TABLE books (
  id     integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title  text    NOT NULL,
  author text    NOT NULL,
  copies integer NOT NULL CHECK (copies >= 1)
);

CREATE TABLE readers (
  id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name  text NOT NULL,
  email text NOT NULL UNIQUE
);

CREATE TABLE loans (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  book_id     integer NOT NULL REFERENCES books (id),
  reader_id   integer NOT NULL REFERENCES readers (id),
  lent_on     date    NOT NULL,
  due_on      date    NOT NULL,
  returned_on date,
  CHECK (due_on >= lent_on),
  CHECK (returned_on >= lent_on)
);

INSERT INTO books (title, author, copies) VALUES
  ('Momo', 'Michael Ende', 2),
  ('Emma', 'Jane Austen', 1),
  ('Dracula', 'Bram Stoker', 1),
  ('Heidi', 'Johanna Spyri', 3);

INSERT INTO readers (name, email) VALUES
  ('Ida', 'ida@library.example'),
  ('Tom', 'tom@library.example'),
  ('Lea', 'lea@library.example');

INSERT INTO loans (book_id, reader_id, lent_on, due_on, returned_on) VALUES
  (1, 1, '2027-01-04', '2027-01-25', '2027-01-20'),
  (1, 2, '2027-01-11', '2027-02-01', NULL),
  (2, 1, '2027-01-12', '2027-02-02', '2027-02-05'),
  (3, 1, '2027-02-08', '2027-03-01', NULL),
  (1, 1, '2027-02-15', '2027-03-08', NULL);`),
      code("questions.sql", `
-- 1. Who has which book at the moment?
SELECT r.name, b.title, l.due_on
FROM loans l
JOIN readers r ON r.id = l.reader_id
JOIN books b ON b.id = l.book_id
WHERE l.returned_on IS NULL
ORDER BY l.due_on;

-- 2. Which loans were late on 10 February 2027?
SELECT r.name, b.title, DATE '2027-02-10' - l.due_on AS days_late
FROM loans l
JOIN readers r ON r.id = l.reader_id
JOIN books b ON b.id = l.book_id
WHERE l.returned_on IS NULL AND l.due_on < DATE '2027-02-10';

-- 3. Which books have never been lent?
SELECT b.title
FROM books b
WHERE NOT EXISTS (SELECT 1 FROM loans l WHERE l.book_id = b.id);

-- 4. How many copies of each book are on the shelf?
SELECT b.title, b.copies - COUNT(l.id) AS on_shelf
FROM books b
LEFT JOIN loans l ON l.book_id = b.id AND l.returned_on IS NULL
GROUP BY b.id
ORDER BY b.title;

-- 5. How many loans did each reader have, with 0 for those without?
SELECT r.name, COUNT(l.id) AS loans
FROM readers r
LEFT JOIN loans l ON l.reader_id = r.id
GROUP BY r.id
ORDER BY loans DESC, r.name;

-- 6. The latest loan of each reader
SELECT name, title, lent_on
FROM (
  SELECT r.name, b.title, l.lent_on,
         ROW_NUMBER() OVER (PARTITION BY r.id ORDER BY l.lent_on DESC, l.id DESC) AS place
  FROM loans l
  JOIN readers r ON r.id = l.reader_id
  JOIN books b ON b.id = l.book_id
) AS ranked
WHERE place = 1
ORDER BY name;

-- 7. Tom brings Momo back
BEGIN;
UPDATE loans SET returned_on = DATE '2027-02-20'
WHERE book_id = 1 AND reader_id = 2 AND returned_on IS NULL;
COMMIT;`),
      code("Answers to questions 1 and 4", `
 name |  title  |   due_on
------+---------+------------
 Tom  | Momo    | 2027-02-01
 Ida  | Dracula | 2027-03-01
 Ida  | Momo    | 2027-03-08

  title  | on_shelf
---------+----------
 Dracula |        0
 Emma    |        1
 Heidi   |        3
 Momo    |        0`),
      text("In question 4, the condition `returned_on IS NULL` stands in the `ON` part. In `WHERE`, it would let books with only finished loans disappear from the list."),
    ],
  },
  {
    slug: "log-report",
    title: "A report from a web log",
    summary: "Write a Bash script that reads the log of a web server and shows what was asked for, what failed and what was slow.",
    minutes: 120,
    body: [
      text("Web servers write one line for each request. In a real job, such a file has millions of lines, and somebody asks what went wrong last night. Your script gives a first answer in a second."),
      code("access.log, to practise with", `
2027-03-01T08:00:01 GET /books 200 12
2027-03-01T08:00:04 GET /books/7 404 3
2027-03-01T08:01:10 POST /books 201 41
2027-03-01T08:02:00 GET /books 200 9
2027-03-01T08:02:31 GET /report 500 1200
2027-03-01T08:02:59 GET /books/2 200 7
2027-03-01T08:03:20 GET /report 500 1310
2027-03-01T08:04:02 GET /books 200 11`),
      text("The columns are the time, the method, the path, the status and the duration in milliseconds. A status from 500 on is a mistake of the server."),
      heading("What it should do"),
      list(
        "`./log-report access.log` prints the number of requests, the number for each status, and the three most wanted pages.",
        "It lists the requests that took longer than 1000 milliseconds, the slowest first. A second argument changes the limit.",
        "Without a file, it explains how it is used. A file that it cannot read gives a clear message.",
        "Messages about errors go to standard error. The exit code is not 0 if something is wrong, so that other programs notice it.",
      ),
      heading("A good order"),
      steps(
        "Try each part at the prompt first. `cut -d ' ' -f 4 access.log | sort | uniq -c` counts the statuses.",
        "Put the parts that work into a file with `#!/usr/bin/env bash` in the first line.",
        "Add `set -euo pipefail`, so that the script stops at the first error.",
        "Check the arguments at the top.",
        "Try to break it: no argument, a file that is not there, a word in place of the limit, an empty file.",
      ),
      text("`awk '$5 > 1000'` prints the lines whose fifth column is larger than 1000."),
    ],
    done: ["For the file above, the report shows 8 requests, `/books` with 4 as the most wanted page, and two slow requests.", "Wrong use and a missing file give a message and an exit code other than 0. `echo $?` shows it.", "A name with a space works, because every variable stands in quotation marks.", "The script `shellcheck`, if you have it installed, finds nothing."],
    solution: [
      code("log-report", `
#!/usr/bin/env bash
# log-report: summarise a web log with the columns time, method, path, status, milliseconds
set -euo pipefail

usage() {
    echo "Usage: log-report FILE [SLOW_MS]" >&2
    exit 2
}

[ $# -ge 1 ] && [ $# -le 2 ] || usage
file=$1
slow=\${2:-1000}

[[ $slow =~ ^[0-9]+$ ]] || usage
if [ ! -r "$file" ]; then
    echo "log-report: cannot read $file" >&2
    exit 1
fi

echo "Requests: $(wc -l < "$file" | tr -d ' ')"

echo
echo "By status:"
cut -d ' ' -f 4 "$file" | sort | uniq -c

echo
echo "Most wanted pages:"
cut -d ' ' -f 3 "$file" | sort | uniq -c | sort -k1,1nr -k2 | head -n 3

echo
echo "Slower than $slow ms:"
awk -v limit="$slow" '$5 > limit { print $5, $2, $3 }' "$file" | sort -nr

errors=$(awk '$4 >= 500' "$file" | wc -l | tr -d ' ')
if [ "$errors" -gt 0 ]; then
    echo
    echo "Server errors: $errors" >&2
    exit 3
fi`),
      code("Its report", `
Requests: 8

By status:
      4 200
      1 201
      1 404
      2 500

Most wanted pages:
      4 /books
      2 /report
      1 /books/2

Slower than 1000 ms:
1310 GET /report
1200 GET /report

Server errors: 2`),
      text("The exit code is 3 when there were server errors, 2 for wrong use and 1 for a file that cannot be read. You may choose other numbers. Write them down for the users of your script."),
    ],
  },
  {
    slug: "book-service",
    title: "The reading list as a web service",
    summary: "Put your reading list behind a web address with Spring Boot, a database and clear answers for wrong requests.",
    minutes: 240,
    body: [
      text("Now your list leaves the terminal. Any browser, phone or program can talk to it. You already know every part from the lessons. What is new is that you put them together alone."),
      heading("The addresses"),
      list(
        "`GET /api/books` gives all books.",
        "`GET /api/books/3` gives one book, or 404 if it does not exist.",
        "`POST /api/books` takes a title and an author, and answers with 201 and the new book.",
        "`PUT /api/books/3/finished` marks the book as read.",
      ),
      heading("Rules"),
      list("An empty title gives 400, and so does a title of more than 200 letters.", "Books survive a restart. H2 can keep its data in a file, so you need no server for the database.", "The SQL uses named places such as `:id`, never text that you join yourself."),
      heading("A good order"),
      steps(
        "Make a project on start.spring.io with Maven, Java 25, and the parts Spring Web, Validation, JDBC and H2.",
        "Write the table in `schema.sql` with `CREATE TABLE IF NOT EXISTS`.",
        "Write a store that reads and writes with `JdbcClient`.",
        "Write a service with the rules, and test it with a mock of the store.",
        "Write the controller. Try each address with `curl`, also with wrong input.",
      ),
      note("Use the name `finished` and not `read` for the column. You will be glad in every sentence about reading and writing."),
      heading("If you want more"),
      list("Add `DELETE`, and think about what the second identical call should answer.", "Let `GET /api/books?finished=false` show only the open ones."),
    ],
    done: ["All four addresses work with `curl`.", "A wrong request gives 400 or 404 with a short text, never 500.", "After a restart, the books are still there.", "`mvn package` runs your tests of the service, and they pass."],
    solution: [
      code("pom.xml", `
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>

  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>4.2.1</version>
    <relativePath/>
  </parent>

  <groupId>com.example</groupId>
  <artifactId>book-service</artifactId>
  <version>1.0</version>

  <properties>
    <java.version>25</java.version>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-webmvc</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-jdbc</artifactId>
    </dependency>
    <dependency>
      <groupId>com.h2database</groupId>
      <artifactId>h2</artifactId>
      <scope>runtime</scope>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-test</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>`),
      code("src/main/resources/application.properties", `
spring.datasource.url=jdbc:h2:file:./data/books
spring.sql.init.mode=always`),
      code("src/main/resources/schema.sql", `
CREATE TABLE IF NOT EXISTS books (
  id       BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title    VARCHAR(200) NOT NULL,
  author   VARCHAR(200) NOT NULL,
  finished BOOLEAN NOT NULL
);`),
      text("The class `BookApplication` is the usual start class with `@SpringBootApplication`. All classes are in the package `com.example.books`. The imports are left out in the next blocks, except where they are easy to mix up."),
      code("Book.java and BookStore.java", `
record Book(long id, String title, String author, boolean finished) {}

@Repository
class BookStore {
    private final JdbcClient db;

    BookStore(JdbcClient db) {
        this.db = db;
    }

    List<Book> all() {
        return db.sql("SELECT id, title, author, finished FROM books ORDER BY id").query(Book.class).list();
    }

    Optional<Book> find(long id) {
        return db.sql("SELECT id, title, author, finished FROM books WHERE id = :id")
                .param("id", id).query(Book.class).optional();
    }

    Book add(String title, String author) {
        var key = new GeneratedKeyHolder();
        db.sql("INSERT INTO books (title, author, finished) VALUES (:title, :author, FALSE)")
                .param("title", title).param("author", author).update(key, "id");
        return new Book(key.getKeyAs(Long.class), title, author, false);
    }

    /** Says whether there was such a book. */
    boolean finish(long id) {
        return db.sql("UPDATE books SET finished = TRUE WHERE id = :id").param("id", id).update() == 1;
    }
}`),
      code("BookService.java", `
@Service
class BookService {
    private final BookStore store;

    BookService(BookStore store) {
        this.store = store;
    }

    List<Book> all() {
        return store.all();
    }

    Book get(long id) {
        return store.find(id).orElseThrow(() -> new BookNotFound(id));
    }

    Book add(String title, String author) {
        return store.add(title.strip(), author.strip());
    }

    Book finish(long id) {
        if (!store.finish(id)) throw new BookNotFound(id);
        return get(id);
    }
}

class BookNotFound extends RuntimeException {
    BookNotFound(long id) {
        super("There is no book " + id);
    }
}`),
      code("BookApi.java", `
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/books")
class BookApi {
    record NewBook(@NotBlank @Size(max = 200) String title, @NotBlank @Size(max = 200) String author) {}

    private final BookService books;

    BookApi(BookService books) {
        this.books = books;
    }

    @GetMapping
    List<Book> all() {
        return books.all();
    }

    @GetMapping("/{id}")
    Book one(@PathVariable long id) {
        return books.get(id);
    }

    @PostMapping
    ResponseEntity<Book> add(@Valid @RequestBody NewBook wish) {
        Book book = books.add(wish.title(), wish.author());
        return ResponseEntity.created(URI.create("/api/books/" + book.id())).body(book);
    }

    @PutMapping("/{id}/finished")
    Book finish(@PathVariable long id) {
        return books.finish(id);
    }

    @ExceptionHandler
    ProblemDetail notFound(BookNotFound e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }
}`),
      code("BookServiceTest.java", `
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BookServiceTest {
    @Mock
    BookStore store;

    @InjectMocks
    BookService service;

    @Test
    void finishesABookThatExists() {
        var done = new Book(3, "Momo", "Michael Ende", true);
        when(store.finish(3)).thenReturn(true);
        when(store.find(3)).thenReturn(Optional.of(done));

        assertEquals(done, service.finish(3));
    }

    @Test
    void saysWhichBookIsMissing() {
        when(store.finish(9)).thenReturn(false);

        var error = assertThrows(BookNotFound.class, () -> service.finish(9));

        assertEquals("There is no book 9", error.getMessage());
    }

    @Test
    void cutsSpacesAroundTheTitle() {
        service.add("  Momo ", "Michael Ende");

        verify(store).add("Momo", "Michael Ende");
    }
}`),
      code("Try it", `
$ curl -i -H 'Content-Type: application/json' \\
    -d '{"title":"Momo","author":"Michael Ende"}' http://localhost:8080/api/books
HTTP/1.1 201
Location: /api/books/1
{"id":1,"title":"Momo","author":"Michael Ende","finished":false}

$ curl -X PUT http://localhost:8080/api/books/1/finished
{"id":1,"title":"Momo","author":"Michael Ende","finished":true}

$ curl http://localhost:8080/api/books/9
{"detail":"There is no book 9","status":404,"title":"Not Found"}`),
      text("There is no login yet, so keep this service on your own computer. The stage about safe web services shows what is missing before strangers may reach it."),
    ],
  },
  {
    slug: "ship-the-book-service",
    title: "Put the book service online",
    summary: "Pack the book service into a container, let a pipeline test every change, and open it on your phone from anywhere.",
    minutes: 190,
    body: [
      text("Your service runs on your computer, with your Java and your folders. Now you pack it so that it runs the same everywhere, and a server checks each change before it counts."),
      heading("Part 1: the image"),
      steps(
        "Add the Maven wrapper to the project with `mvn wrapper:wrapper`, and commit it.",
        "Write a `Dockerfile` with two stages: one with the JDK that builds, and one with only a JRE that runs.",
        "Do not run the service as administrator in the container.",
        "Write a `.dockerignore` with `target`, `data` and `.git`.",
        "Build the image and start it. Try the addresses again.",
      ),
      heading("Part 2: data that stays"),
      text("Remove the container and start a new one. Your books are gone, because they lived inside it. Write a `compose.yaml` with a named volume for the folder `data`, and try the same again."),
      heading("Part 3: the pipeline"),
      steps(
        "Put the project on GitHub, or use GitLab with its own file format.",
        "Write a workflow that runs all tests for each pull request, and then builds the image.",
        "Make a pull request with a broken test. See the red mark, repair it, and see it turn green.",
      ),
      heading("Part 4: look inside"),
      text("Read the log with `docker compose logs -f` while you send requests. Then stop the container and look at the last lines. Did the service close down in order, or was it killed?"),
      heading("Part 5: online"),
      steps(
        "Let the service take its port from the variable `PORT`, with 8080 as the standard, and push it.",
        "Put it on a hosting platform with a free plan, as in the lesson about the internet. A tunnel from your laptop also counts.",
        "Open `/api/books` on a phone that is not in your Wi-Fi. Add a book with `curl`, and send the address to a friend.",
        "Change one message, push it, and watch the new version arrive.",
      ),
      note("The service has no login. Use invented data only, and delete the service on the platform when you are done."),
    ],
    done: ["`docker compose up --build` starts the service on a computer without Java.", "The books survive `docker compose down` and a new start.", "`docker compose exec books id` does not say `root`.", "A pull request with a failing test is marked red.", "`/api/books` opens on a phone outside of your Wi-Fi."],
    solution: [
      code("Dockerfile", `
FROM eclipse-temurin:25-jdk-alpine AS build
WORKDIR /work
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
COPY src/ src/
RUN sh mvnw --batch-mode package

FROM eclipse-temurin:25-jre-alpine
WORKDIR /app
RUN adduser -D books && mkdir data && chown books data
COPY --from=build /work/target/book-service-1.0.jar app.jar
USER books
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]`),
      code("One more line in application.properties", `
server.port=\${PORT:8080}`),
      code("compose.yaml", `
services:
  books:
    build: .
    ports:
      - "8080:8080"
    volumes:
      - book-data:/app/data

volumes:
  book-data:`),
      code(".github/workflows/build.yml", `
name: build
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-java@v6
        with:
          distribution: temurin
          java-version: 25
          cache: maven
      - run: sh mvnw --batch-mode verify
      - run: docker build --tag book-service .`),
      list(
        "`sh mvnw` also works when the script was committed from Windows and has no right to be executed.",
        "The folder `data` belongs to the user `books`. A new named volume takes over this owner, so the service may write there.",
        "`docker compose down -v` would also delete the volume, and with it your books.",
      ),
    ],
  },
];
