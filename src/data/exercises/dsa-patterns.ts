import type { ExerciseSet } from "../types";

export const dsaPatterns: ExerciseSet = {
  "prefix-sums-and-best-stretch": [
    {
      task: "`[3, 1, 4, 2]`: write the running sums, and get the sum from place 1 to 3.",
      answer: "0, 3, 4, 8, 10. 10 - 3 = 7.",
    },
  ],
  "two-pointers": [
    {
      task: "Sorted `[1, 2, 4, 7, 11]`, goal 9. Follow the pointers.",
      answer: "1+11 too large, 1+7 too small, 2+7 = 9.",
    },
  ],
  "sliding-window": [
    {
      task: "Longest part of \"abcab\" without a repeated letter?",
      answer: "3: \"abc\", \"bca\" or \"cab\".",
    },
  ],
  "binary-search": [
    {
      task: "Find 7 in `[1, 3, 5, 7, 9, 11]`. Which places do you look at with `mid = (lo + hi) / 2`?",
      answer: "Place 2 (5), place 4 (9), place 3 (7).",
    },
  ],
  "binary-search-on-the-answer": [
    {
      task: "Piles 3, 6, 7, 11 and 8 hours, one pile for each hour. What is the smallest speed?",
      answer: "4: 1 + 2 + 2 + 3 = 8 hours. With 3 it takes 10.",
    },
  ],
  "tables-and-grids": [
    {
      task: "Turn the table 1 2 / 3 4 clockwise. What comes out, and by which two steps?",
      answer: "3 1 / 4 2. Mirror along the diagonal, then reverse each row.",
    },
  ],
  "linked-lists": [
    {
      task: "Reverse 1 -> 2 -> 3. Which three variables do you need?",
      answer: "Previous, current and next.",
    },
  ],
  "slow-and-fast": [
    {
      task: "A list has 6 nodes. Where is the slow one when the fast one reaches the end?",
      answer: "At the 4th, the second of the two middle ones.",
    },
  ],
  "stacks-and-queues": [
    {
      task: "Are the brackets in `([)]` right? Show the stack.",
      answer: "No. After `([`, a `)` comes, but `[` lies on top.",
    },
  ],
  "monotonic-stack": [
    {
      task: "For `[2, 1, 5]`, find the next larger number of each.",
      answer: "5, 5, none.",
    },
  ],
  "greedy-and-intervals": [
    {
      task: "Join `[1,4] [3,6] [8,9]`.",
      answer: "`[1,6] [8,9]`.",
    },
  ],
  "backtracking": [
    {
      task: "Write all subsets of {a, b, c} in the order in which backtracking finds them.",
      answer: "{}, a, ab, abc, ac, b, bc, c.",
    },
  ],
  "bits": [
    {
      task: "Calculate `6 & 3`, `6 | 3`, `6 ^ 3`, `6 & -6`.",
      answer: "2, 7, 5, 2.",
    },
  ],
};
