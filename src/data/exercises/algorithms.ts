import type { ExerciseSet } from "../types";

export const algorithms: ExerciseSet = {
  "two-pointers-and-windows": [
    {
      task: "Largest sum of 3 neighbours in `[2, 1, 5, 1, 3, 2]`. Follow the window by hand.",
      answer: "8, 7, 9, 6. The largest is 9.",
    },
    {
      task: "Write it for any `k`.",
      answer: "Add the new one and subtract the one that leaves.",
      code: `
static int bestWindow(int[] a, int k) {
    int sum = 0, best = Integer.MIN_VALUE;
    for (int i = 0; i < a.length; i++) {
        sum += a[i];
        if (i >= k) sum -= a[i - k];
        if (i >= k - 1) best = Math.max(best, sum);
    }
    return best;
}`,
    },
  ],
  "hash-maps-and-heaps": [
    {
      task: "Find two numbers with the sum 10 in `[3, 8, 7, 1]` in one walk.",
      answer: "For each, ask whether `10 - x` was seen. At 7, 3 is in the set.",
    },
    {
      task: "The 3 largest of a million numbers: which structure, and how large?",
      answer: "A heap with the smallest on top and 3 entries.",
    },
  ],
  "trees-and-graphs": [
    {
      task: "Tree: 1 with children 2 and 3, and 2 with 4 and 5. Order for depth first and breadth first?",
      answer: "1 2 4 5 3 and 1 2 3 4 5.",
    },
    {
      task: "Which one finds the fewest steps in a maze?",
      answer: "Breadth first.",
    },
  ],
  "dynamic-programming-step-by-step": [
    {
      task: "In how many ways can you climb 5 steps taking 1 or 2 at a time?",
      answer: "1, 2, 3, 5, 8: eight ways.",
    },
    {
      task: "Write the rule for \"largest sum without two neighbours\".",
      answer: "`best(i) = max(best(i-1), best(i-2) + a[i])`.",
    },
  ],
};
