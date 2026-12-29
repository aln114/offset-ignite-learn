import type { ExerciseSet } from "../types";

export const dsaDynamic: ExerciseSet = {
  "remember-what-you-solved": [
    {
      task: "How many calls does the simple `fib(5)` make in total, if `fib(0)` and `fib(1)` return at once?",
      answer: "15. With memory, only a few.",
    },
  ],
  "take-it-or-leave-it": [
    {
      task: "Houses `[2, 7, 9, 3, 1]`, never two neighbours. What is the most?",
      answer: "12 (2 + 9 + 1).",
    },
  ],
  "ways-through-a-grid": [
    {
      task: "How many ways are there through 3 x 3 cells, only right and down?",
      answer: "6.",
    },
  ],
  "packing-a-backpack": [
    {
      task: "Weights 1, 3, 4 with values 15, 20, 30, and capacity 4. What is best?",
      answer: "35, with the first two.",
    },
  ],
  "comparing-two-words": [
    {
      task: "How many changes turn \"cat\" into \"cart\" and \"cat\" into \"dog\"?",
      answer: "1 and 3.",
    },
  ],
  "growing-rows": [
    {
      task: "Longest growing row in `[3, 1, 4, 2, 5]`?",
      answer: "3, for example 3, 4, 5.",
    },
  ],
  "buying-and-selling": [
    {
      task: "Prices `[7, 1, 5, 3, 6]`. Best with one trade? With as many as you like?",
      answer: "5. And 4 + 3 = 7.",
    },
  ],
  "pieces-trees-and-teams": [
    {
      task: "Multiply tables 2x3, 3x4, 4x1. Which order is cheaper?",
      answer: "First the last two: 12 + 6 = 18. The other way: 24 + 8 = 32.",
    },
  ],
};
