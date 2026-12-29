import type { ExerciseSet } from "../types";

export const dsaTreesGraphs: ExerciseSet = {
  "walking-through-a-tree": [
    {
      task: "Root 4, left 2 (1, 3), right 6. Write preorder, inorder and postorder.",
      answer: "4 2 1 3 6; 1 2 3 4 6; 1 3 2 6 4.",
    },
  ],
  "what-should-the-children-report": [
    {
      task: "What must each child report to find the longest way between two points?",
      answer: "Its height. In the point, left plus right height is a candidate.",
    },
  ],
  "search-trees": [
    {
      task: "Insert 5, 3, 8, 4 into a search tree. Where is 4?",
      answer: "To the right of 3.",
    },
  ],
  "heaps": [
    {
      task: "Insert 1 into the smallest-first heap `[2, 5, 3]`. Show the result.",
      answer: "`[1, 2, 3, 5]`: 1 swaps with 5, then with 2.",
    },
  ],
  "word-trees": [
    {
      task: "How many nodes without the root do \"to\", \"tea\" and \"ten\" need?",
      answer: "5: t, o, e, a, n.",
    },
  ],
  "maps-of-friends": [
    {
      task: "Write the neighbour lists for the edges A-B, A-C, B-C.",
      answer: "A: B, C. B: A, C. C: A, B.",
    },
  ],
  "islands-and-mazes": [
    {
      task: "Count the islands (sides only): `110 / 001 / 011`.",
      answer: "2.",
    },
  ],
  "socks-before-shoes": [
    {
      task: "B needs A, C needs A, D needs B and C. Give all possible orders.",
      answer: "A B C D and A C B D.",
    },
  ],
  "shortest-roads": [
    {
      task: "A-B 4, A-C 1, C-B 2, B-D 1. What is the cheapest way from A to D?",
      answer: "A C B D with 4.",
    },
  ],
  "joining-groups": [
    {
      task: "Five people, joined: 1-2, 3-4, 2-3. How many groups?",
      answer: "2: {1, 2, 3, 4} and {5}.",
    },
  ],
};
