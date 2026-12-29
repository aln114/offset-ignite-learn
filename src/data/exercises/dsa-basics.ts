import type { ExerciseSet } from "../types";

export const dsaBasics: ExerciseSet = {
  "places-in-memory": [
    {
      task: "You write down every purchase, and once a month you add everything up. Many additions, one walk from start to end. What fits?",
      answer: "A linked list is enough, because you only add at the end and read in order. An `ArrayList` does it just as well, since adding at the end is fast on average.",
    },
    {
      task: "Names are searched thousands of times an hour with binary search. Array or linked list? And what is unpleasant when a new person signs up?",
      answer: "An array, because binary search jumps to the middle. A new name must go to its sorted place, so all later names move up by one, which is O(n).",
    },
    {
      task: "In a kitchen, waiters add orders at the back and the cook takes them from the front. Which one, and which class in Java?",
      answer: "A linked list fits, since work happens only at the two ends. In Java, take `ArrayDeque`: a row that is used like a ring, with O(1) at both ends.",
    },
    {
      task: "Selection sort looks through n, then n - 1, then n - 2 elements. Why is it still O(n²)?",
      answer: "Together that is n(n + 1)/2 looks, about half of n². Big O leaves out constant factors such as one half.",
    },
  ],
  "what-dsa-means": [
    {
      task: "Your phone's contacts: which structure and which method find \"Ravi\" quickly?",
      answer: "A sorted list and halving, or a table by name.",
    },
  ],
  "counting-steps": [
    {
      task: "Two loops inside each other over n = 1,000. How many steps, and what is the class?",
      answer: "1,000,000, O(n^2).",
    },
  ],
  "number-puzzles": [
    {
      task: "Turn 1,204 round with `% 10` and `/ 10`. Write each step.",
      answer: "4, 40, 402, 4021.",
    },
  ],
  "recursion": [
    {
      task: "Write `power(2, 5)` with recursion, and list the calls.",
      answer: "`power(b, n) = n == 0 ? 1 : b * power(b, n - 1)`. Calls for 5, 4, 3, 2, 1, 0; the result is 32.",
    },
  ],
  "arrays": [
    {
      task: "Move all zeros in `[0, 3, 0, 5]` to the end without a second array.",
      answer: "A writer at 0: copy 3, copy 5, then fill the rest with 0: `[3, 5, 0, 0]`.",
    },
  ],
  "strings": [
    {
      task: "Is \"Never odd or even\" the same backwards? Describe the method.",
      answer: "Yes. Two pointers from both ends, skip spaces, compare in small letters.",
    },
  ],
  "simple-sorting": [
    {
      task: "Sort `[4, 1, 3]` with insertion, and write each step.",
      answer: "`[1, 4, 3]`, `[1, 3, 4]`.",
    },
  ],
  "fast-sorting": [
    {
      task: "Merge `[2, 7]` and `[3, 5, 9]` by hand. How many comparisons?",
      answer: "2, 3, 5, 7, 9 with four comparisons.",
    },
  ],
  "hashing": [
    {
      task: "Find the first letter that appears only once in \"tomato\".",
      answer: "Count, then go through again: t 2, o 2, m 1. The answer is m.",
    },
  ],
};
