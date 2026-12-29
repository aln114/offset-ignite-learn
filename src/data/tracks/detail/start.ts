import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const startLessons: Lesson[] = [
  {
    slug: "what-a-program-is",
    title: "What a program is",
    summary: "A program is a list of exact steps. See what happens between the text you type and the thing that runs.",
    level: "beginner",
    minutes: 6,
    body: [
      text("This lesson is for people who have never programmed. In six minutes you will know what happens between typing code and seeing it run."),
      text("A computer can do a few simple things very fast: keep numbers, compare them, add them, and jump to another step. A program is a list of such steps, written by a person."),
      heading("From text to action"),
      text("You write the steps as text in a programming language such as Java or Python. This text is called source code. The computer's processor does not understand it. A tool translates it."),
      list(
        "A compiler translates the whole text first. You run the result. C works like this.",
        "An interpreter reads the text and carries it out at once. Bash works like this.",
        "Java mixes both: a compiler makes a compact form, and the Java virtual machine runs it.",
      ),
      heading("The parts of a computer"),
      list(
        "The processor (CPU) carries out the steps.",
        "The memory (RAM) holds what a program works with now. It is fast, and it is empty after a restart.",
        "The disk keeps files when the power is off. It is much slower.",
        "The operating system, such as Windows, macOS or Linux, shares all of this between programs.",
      ),
      text("Analogy: the disk is a bookshelf, the memory is your desk, and the processor is you."),
      heading("Six ideas in every language"),
      list(
        "`name = \"Asha\"` keeps a value under a name.",
        "`if age > 17: ...` decides.",
        "`repeat for each name: ...` repeats.",
        "`greet(name)` starts a group of steps that has a name.",
        "`[\"Asha\", \"Ben\", \"Chen\"]` is a list of values.",
        "`print(\"Hello\")` shows Hello on the screen.",
      ),
      text("Every programming language has these six. Only the spelling changes."),
      note("Making mistakes is normal. People who write programs for a living read error messages every day."),
    ],
    check: {
      question: "Which part keeps your files when the computer is switched off?",
      options: ["The processor", "The memory", "The disk", "The compiler"],
      answer: 2,
      why: "Memory is empty after a restart. The disk keeps its content.",
    },
  },
  {
    slug: "files-folders-and-the-terminal",
    title: "Files, folders and the terminal",
    summary: "Find your way through folders, learn what a path is, and type your first commands on Windows, macOS or Linux.",
    level: "beginner",
    minutes: 8,
    body: [
      text("Programmers type many commands. It looks old, but it is quick, exact, and easy to repeat."),
      heading("Files and paths"),
      text("A file holds data. A folder (also called a directory) holds files and other folders. A path says where something is."),
      list(
        "Windows: `C:\\Users\\Asha\\notes.txt`",
        "macOS: `/Users/asha/notes.txt`",
        "Linux: `/home/asha/notes.txt`",
      ),
      text("An absolute path starts at the very top. A relative path starts where you are now. `.` means this folder and `..` means the folder above."),
      text("The end of a file name, such as `.txt` or `.java`, is a hint about its content. In Windows, switch on \"File name extensions\" in the View menu of the file explorer, so that you can see it."),
      heading("Open a terminal"),
      list(
        "Windows: press the Windows key, type `Terminal`, press Enter. It opens PowerShell.",
        "macOS: press Command and Space, type `Terminal`, press Enter.",
        "Linux: search for `Terminal` in the menu.",
      ),
      heading("First commands"),
      text("These work in PowerShell, macOS and Linux:"),
      code("Look around and make a folder", `
pwd                  # where am I?
ls                   # what is here?
mkdir practice       # make a folder
cd practice          # go into it
cd ..                # go one level up`),
      text("Three habits save a lot of typing. Press Tab to complete a name. Press the up arrow to get the last command back. Press Ctrl and C to stop a running program."),
      heading("Text files are not Word files"),
      text("Source code is plain text, without fonts or colours. A word processor adds hidden data, so do not use it for code. Use a code editor."),
      note("`rm` deletes without a recycle bin. Read such a command twice before you press Enter."),
    ],
    check: {
      question: "You are in `/home/asha/practice`. Where does `cd ..` take you?",
      options: ["To `/`", "To `/home/asha`", "To `/home/asha/practice/practice`", "Nowhere"],
      answer: 1,
      why: "Two dots mean the folder above the one you are in.",
    },
  },
  {
    slug: "install-your-tools",
    title: "Install your tools",
    summary: "Set up Java, Git, an editor and Docker on Windows, macOS or Linux, and check that each one answers.",
    level: "beginner",
    minutes: 10,
    body: [
      text("You need only a few tools for this course. Install them when you reach the track that uses them. Java, Git and an editor are enough to begin."),
      heading("A tool that installs tools"),
      text("A package manager downloads and installs programs with one command, and updates them later. Windows has `winget`. For macOS, install Homebrew from its website, `brew.sh`. Linux has its own, such as `apt` on Ubuntu."),
      code("Windows, in the terminal", `
winget install EclipseAdoptium.Temurin.25.JDK
winget install Git.Git
winget install Microsoft.VisualStudioCode`),
      code("macOS", `
brew install --cask temurin@25
brew install git
brew install --cask visual-studio-code`),
      code("Ubuntu Linux", `
sudo apt update
sudo apt install openjdk-25-jdk git
sudo snap install code --classic`),
      text("The package names can change. If one is not found, use `winget search temurin`, `brew search temurin` or `apt search openjdk`."),
      heading("Check"),
      text("Close the terminal, open a new one, and ask each tool for its version."),
      code("Every tool should answer with a number", `
java -version
javac -version
git --version`),
      heading("\"Command not found\""),
      text("The terminal looks for programs in a list of folders. This list is called `PATH`. If a tool is installed but not found, its folder is missing from the list, or the terminal is older than the installation."),
      list(
        "First open a new terminal.",
        "On Windows, search the start menu for \"environment variables\", edit `Path`, and add the `bin` folder of the tool. `JAVA_HOME` should hold the Java folder without `bin`.",
        "On macOS and Linux, add a line such as `export PATH=\"$HOME/tools/bin:$PATH\"` to `~/.zshrc` or `~/.bashrc`.",
      ),
      heading("Docker and Linux on Windows"),
      text("Docker runs databases and other servers without installing each of them. On Windows and macOS, install Docker Desktop. On Windows it uses WSL 2, a real Linux inside Windows. `wsl --install` in an administrator terminal sets it up, and it is also a good place to practise the Linux and Bash tracks."),
      text("On Linux, follow the instructions for your system on Docker's website, then test with `docker run hello-world`."),
      heading("An editor"),
      text("Visual Studio Code is light and works for every language. IntelliJ IDEA knows Java very well. Both show mistakes while you type. Begin with one and stay with it for some weeks."),
      note("Install only from the maker's website or a package manager. A search result with \"free download\" in its name can carry unwanted programs."),
    ],
    check: {
      question: "You installed Java, but the terminal says that `java` is not found. What do you try first?",
      options: ["Install Windows again", "Open a new terminal", "Buy more memory", "Delete `PATH`"],
      answer: 1,
      why: "A terminal reads `PATH` when it starts, so an old window does not know the new tool.",
    },
  },
  {
    slug: "your-first-program",
    title: "Your first program, step by step",
    summary: "Type a small program, run it, change it, and learn what each line does.",
    level: "beginner",
    minutes: 9,
    body: [
      text("Now you will write a real program. Type it by hand. You learn more than by copying."),
      heading("Write and run"),
      steps(
        "Make a folder `practice` and open it in your editor.",
        "Make a file `Hello.java`. The capital H matters.",
        "Type the program below and save it.",
        "In the terminal, go to the folder and run `java Hello.java`.",
      ),
      code("Hello.java", `
public class Hello {
    public static void main(String[] args) {
        String name = "Asha";
        int age = 12;
        System.out.println("Hello " + name);
        System.out.println("Next year you are " + (age + 1));
    }
}`),
      text("It prints two lines: `Hello Asha` and `Next year you are 13`."),
      heading("Line by line"),
      list(
        "`public class Hello` opens a class. In Java, all code lives in classes. For now, see it as a box with a name.",
        "`main` is the place where Java begins.",
        "`String name` makes a place for text. `int age` makes a place for a whole number.",
        "`System.out.println` prints a line. `+` joins text, and it adds numbers.",
        "Every step ends with `;`. Curly brackets show what belongs together.",
      ),
      heading("Ask, decide, repeat"),
      code("Quiz.java", `
import java.util.Scanner;

public class Quiz {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int answer = 0;
        while (answer != 42) {
            System.out.print("What is 6 times 7? ");
            answer = in.nextInt();
            if (answer != 42) System.out.println("Not yet, try again.");
        }
        System.out.println("Right!");
    }
}`),
      text("`while` repeats as long as the condition in brackets is true. `!=` means \"is not equal to\"."),
      heading("Change it"),
      text("Change one thing, run it, and look at what happens. This is the best way to learn: guess first, then run, and compare."),
    ],
    check: {
      question: "What happens if you call the file `hello.java` but the class `Hello`, and compile it with `javac`?",
      options: ["Nothing special", "The compiler complains, because a public class must be in a file with the same name", "The program prints in small letters", "The file is deleted"],
      answer: 1,
      why: "Java compares the names exactly, and capital letters count.",
    },
  },
  {
    slug: "reading-error-messages",
    title: "Reading error messages",
    summary: "An error message tells you what went wrong and where. Learn to read it calmly and to find the cause.",
    level: "beginner",
    minutes: 7,
    body: [
      text("A red message is not a judgement. It is the most exact help you will get."),
      heading("Two moments"),
      text("Some mistakes are found before the program runs. The compiler does not understand a line."),
      code("The compiler found a missing semicolon", `
Hello.java:3: error: ';' expected
        String name = "Asha"
                            ^`),
      text("Read it like this: file `Hello.java`, line 3, a `;` is missing, and the little arrow shows the place. If there are many errors, repair only the first one and try again. The others often follow from it."),
      text("Other mistakes appear while the program runs."),
      code("A stack trace", `
Exception in thread "main" java.lang.ArithmeticException: / by zero
        at Shop.average(Shop.java:12)
        at Shop.main(Shop.java:5)`),
      text("The first line says what happened. The lines below say where: line 12 of `Shop.java`, which was called from line 5. Look for the first line that names your own file."),
      text("The third kind of mistake shows no message: the program runs, and the answer is wrong."),
      heading("A calm method"),
      steps(
        "Read the whole message, slowly.",
        "Go to the line it names. Look also at the line before.",
        "Say in your own words what the program should do there.",
        "Print the values just before the line, or stop there with a debugger.",
        "Make the smallest program that still shows the mistake.",
        "Change one thing at a time.",
      ),
      heading("The debugger"),
      text("Your editor can stop a program at a line. Click beside the line number to set a breakpoint, and start with \"Debug\". You see every value, and go forward one step at a time."),
      heading("Asking for help"),
      text("Say what you wanted, what you did, and the full message as text. Show the small program. Often you find the answer while you write the question. Before you paste something into a public place, take out passwords and names."),
    ],
    check: {
      question: "A compiler shows 14 errors. What do you do first?",
      options: ["Start again from an empty file", "Repair the first one and compile again", "Repair the last one", "Ignore them"],
      answer: 1,
      why: "One mistake can confuse the compiler for many lines after it.",
    },
  },
  {
    slug: "numbers-and-text-inside",
    title: "Numbers and text inside a computer",
    summary: "Everything is made of zeros and ones. See how they become numbers, letters, colours and files.",
    level: "beginner",
    minutes: 9,
    body: [
      text("A computer has billions of tiny switches. Each is off or on, which we write as 0 or 1. One such place is a bit. Eight bits are a byte."),
      heading("Counting with two digits"),
      text("We usually count with ten digits. Each place is worth ten times the one to its right. With two digits, each place is worth twice as much: 1, 2, 4, 8, 16, and so on."),
      code("Reading 1101", `
place value    8  4  2  1
digit          1  1  0  1      8 + 4 + 1 = 13`),
      text("A byte can hold 256 different values, from 0 to 255. With n bits you get two to the power of n values."),
      heading("Hexadecimal"),
      text("Long rows of zeros and ones are hard to read. So we take four bits together and write them as one sign: 0 to 9, then a to f for 10 to 15. `1101` is `d`. A byte needs two signs, so 255 is `ff`. In code, it is written `0xff`. Colours on websites use it: `#ff0000` is full red, no green, no blue."),
      heading("Negative numbers and fractions"),
      text("An `int` in Java has 32 bits and goes from about minus 2.1 billion to plus 2.1 billion. If you add one to the largest, you land at the smallest. This is called overflow."),
      text("Numbers with a point are stored like scientific notation, in twos. 0.1 has no exact form there, just as one third has none in ours. So `0.1 + 0.2` gives `0.30000000000000004`. For money, count in cents or use a decimal type."),
      heading("Text"),
      text("Every letter has a number. In the old ASCII table, `A` is 65 and `a` is 97. Unicode gives a number to the signs of nearly all languages, and to emojis. UTF-8 is the usual way to store them: one byte for English letters, two to four for others."),
      text("If you see strange signs where a letter with an accent should be, a file was written with one table and read with another."),
      heading("Sizes"),
      text("A kilobyte is 1,000 bytes, a megabyte is a million, a gigabyte is a billion. Some tools count with 1,024 and should write KiB, MiB and GiB. Network speed is given in bits per second, so divide by eight for bytes."),
      note("A file is only a row of bytes. A picture, a song and a program differ only in how a program reads them."),
    ],
    check: {
      question: "How many different values fit into 10 bits?",
      options: ["10", "100", "512", "1,024"],
      answer: 3,
      why: "Two to the power of ten is 1,024.",
    },
  },
  {
    slug: "how-the-web-works",
    title: "How the web works",
    summary: "Follow a click from your browser to a server and back, and meet the words that every later track uses.",
    level: "beginner",
    minutes: 8,
    body: [
      text("You type an address, and a page appears. Many things happen in between."),
      heading("Client and server"),
      text("Your browser is a client: it asks. A server is a program that waits for questions and answers them. The word is also used for the computer on which it runs."),
      code("What a click does", `
browser   -> "Where is shop.example?"         -> name server (DNS)
browser   <- "At 203.0.113.7"                 <-
browser   -> GET /products/12                 -> web server
                                                 asks the database
browser   <- 200 OK and the page              <-`),
      heading("An address in parts"),
      text("`https://shop.example/products?colour=red`"),
      list(
        "`https` is the way of talking, with encryption.",
        "`shop.example` is the name of the server.",
        "`/products` is the path to the thing you want.",
        "`colour=red` is extra information.",
      ),
      heading("Questions and answers"),
      text("A request has a method. `GET` reads, `POST` sends something new, `PUT` replaces, `PATCH` changes a part, `DELETE` removes. The answer has a number: 200 means fine, 301 moved, 404 not found, 401 log in first, 403 not allowed, 500 the server made a mistake."),
      text("Pages are made of three languages: HTML for the content, CSS for the look, JavaScript for behaviour. Programs talk to each other with JSON, which looks like this:"),
      code("JSON", `
{ "id": 12, "name": "Lamp", "price": 19.5, "colours": ["red", "white"] }`),
      text("An API is the list of questions that a program answers for other programs."),
      heading("Front, back and behind"),
      text("The frontend is what you see. The backend is the program on the server. The database keeps the data. This course is mostly about the backend and the machines under it."),
      note("See it yourself: open a page, press F12, choose \"Network\", and load the page again. Every line is a request."),
    ],
    check: {
      question: "A page shows error 500. Whose mistake is it most likely?",
      options: ["Yours", "Your browser's", "The server's", "The name server's"],
      answer: 2,
      why: "Numbers from 500 on mean that the server failed while it handled a correct question.",
    },
  },
  {
    slug: "how-to-learn-this-course",
    title: "How to go from zero to expert",
    summary: "A route through this site in three rounds. Each stage ends with a small project and a test, so you know when to go on.",
    level: "beginner",
    minutes: 6,
    body: [
      text("Nobody learns all of this in a month. Go in stages, and build something small in each."),
      heading("Three rounds"),
      steps(
        "The essentials: ten stages of mostly easy lessons, from your first program over Java, Git, tests, SQL and the terminal to a small service that runs on a server.",
        "Depth: the same subjects in full, with harder lessons. Take the stages that fit your work first.",
        "Expert: whole courses on what happens inside the tools. Choose what you need.",
      ),
      text("The path From zero to expert shows every stage. The Next button under a lesson follows it, unless you choose another path."),
      text("Beginner, intermediate and advanced are marked on every lesson. In the second round, you may leave out the advanced ones and come back later."),
      heading("The end of a stage"),
      text("Every stage has its own page with a small project and a test of up to ten questions. Build the project first. If you pass the test with 80 percent, go on. If not, the page names the lessons to read again."),
      heading("How to use a lesson"),
      list(
        "Read it once. Then close it and say in your own words what it was about.",
        "Type the examples and change them.",
        "Do the exercises before you open the answers.",
        "Come back after a day, a week and a month. Trying to remember is what makes it stay.",
      ),
      heading("Projects that teach"),
      text("The projects of the first round grow with you. You begin with a quiz in the terminal. Then you write a book list, put it under Git, give it tests and a database, and turn it into a web service. After that comes the large guided project, a small shop with orders."),
      heading("When you are stuck"),
      text("Go back one step, not ten. Make the problem smaller. Take a walk. Most hard things become clear at the second or third visit."),
      note("Thirty minutes every day beat five hours on Sunday."),
    ],
    check: {
      question: "What shows best that you understood a lesson?",
      options: ["You read it twice", "You marked it in colour", "You can explain it and solve an exercise without looking", "You copied the code"],
      answer: 2,
      why: "Remembering and using is harder than recognising, and it lasts longer.",
    },
  },
];
