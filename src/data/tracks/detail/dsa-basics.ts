import { code, heading, list, note, text } from "../../blocks";
import type { Lesson } from "../../types";

export const dsaBasicsDetail: Lesson[] = [
  {
    slug: "places-in-memory",
    title: "Places in memory: together or scattered",
    summary: "See how a list lies in the computer's memory, and choose between a row of neighbours and a chain of clues.",
    level: "beginner",
    minutes: 9,
    body: [
      text("Think of the memory of a computer as a huge car park. Every space has a number, called its address. When your program wants to keep something, it asks for spaces and gets an address back."),
      text("If you have several things to keep, there are two ways to park them."),
      heading("Together: the array"),
      text("Eight friends arrive in eight cars and want to stand side by side. That is an array: all elements lie next to each other."),
      code("Finding a place by calculating", `
first car at space 200, each car takes 1 space
car with index 0  →  200
car with index 5  →  200 + 5 = 205`),
      text("Counting starts at 0, because the number says how many steps you go from the start. The number is called the index. The computer does not search. It calculates, so reading element 5 and element 5 million takes the same time."),
      text("Trouble comes with friend number nine. If space 208 belongs to somebody else, all nine have to move to a new row that is long enough."),
      heading("Reserving extra space"),
      text("You could ask for twenty spaces at once. This helps, and it has two costs:"),
      list(
        "If only nine cars come, eleven spaces are empty and nobody else can use them.",
        "If the twenty-first car comes, everybody moves after all.",
      ),
      text("Java's `ArrayList` does exactly this. It keeps spare places, and when they are full, it moves to an area that is about one and a half times as large. Moves are rare, so adding at the end is fast on average."),
      heading("Scattered: the linked list"),
      text("Or each car stands wherever there is room, and a note behind its window says where the next one is. That is a linked list. Nobody ever has to move, and a hundred single spaces are as good as a hundred in a row."),
      text("To add one in the middle, you change two notes. To find the fiftieth, however, you must walk past forty-nine others, because only the forty-ninth knows where it is."),
      heading("Side by side"),
      code("What each one costs", `
                          array     linked list
read element number i     O(1)      O(n)
insert in the middle      O(n)      O(1), if you already stand there
delete in the middle      O(n)      O(1), if you already stand there`),
      text("The words \"if you already stand there\" matter. Walking to the place takes O(n). Most lists remember their first and last element, so work at both ends is really O(1)."),
      text("Jumping to any place is called random access. Going through one after another is called sequential access. An array can do both, a linked list only the second."),
      note("In practice, arrays win more often than the table suggests. The processor fetches neighbours from memory together, so running through a row is much faster than following notes. Take `ArrayList` unless you have measured a reason."),
      heading("Both at once"),
      text("You can mix them: a row of 26 places, one for each first letter, and at each place a chain with all names that begin with it. To find \"Mia\", you calculate place 12 and follow a short chain. It is faster to search than one long chain, and easier to extend than a sorted row. A hash table is this idea with a better way of choosing the place."),
    ],
    check: {
      question: "Why is reading element 900 of an array as quick as reading element 2?",
      options: ["The array is sorted", "Its address can be calculated from the start address", "Arrays are always short", "The computer remembers all elements"],
      answer: 1,
      why: "Start plus index gives the place. A linked list has to be walked through.",
    },
  },
];
