import type { ExerciseSet } from "../types";

export const dsaExpert: ExerciseSet = {
  "searching-in-text": [
    {
      task: "Give the table of longest borders for \"abab\".",
      answer: "0, 0, 1, 2.",
    },
  ],
  "range-questions": [
    {
      task: "Many changes and many sums of ranges on 1,000 values. How many steps does each take in a segment tree?",
      answer: "About 10 to 20, so log n.",
    },
  ],
  "bridges-and-circles": [
    {
      task: "Edges 1-2, 2-3, 3-1, 3-4. Which one is a bridge?",
      answer: "3-4.",
    },
  ],
  "useful-mathematics": [
    {
      task: "How many zeros are at the end of 25! ?",
      answer: "6: 25/5 + 25/25.",
    },
  ],
  "designing-your-own-structures": [
    {
      task: "Insert, delete and random choice, all in O(1). Which two structures do you join?",
      answer: "A list, and a map from value to its place. For deleting, move the last one into the gap.",
    },
  ],
  "from-knowing-to-solving": [
    {
      task: "n is up to 200,000. Which costs are possible within a second?",
      answer: "n or n log n. n^2 would be 40 billion steps.",
    },
  ],
};
