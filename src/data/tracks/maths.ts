import type { Track } from "../types";
import { mathsLessons } from "./detail/maths";

export const maths: Track = {
  id: "maths",
  title: "Maths for programmers",
  description: "Only the maths that code needs, from powers and sets to chance, matrices and geometry, each with small numbers you can check by hand.",
  lessons: mathsLessons,
  questions: [
    { id: "maths-1", question: "What does a logarithm tell you about an algorithm?", answer: ["How often you can halve something until one is left. For a million, that is about 20.", "So an algorithm that halves its input each time stays quick, even for huge data."], followUp: "Why does the base not matter in O(log n)?" },
    { id: "maths-2", question: "What is the difference between a permutation and a combination?", answer: ["In a permutation the order counts: 3 out of 5 people for gold, silver and bronze give 60 ways.", "In a combination it does not: 3 out of 5 for a team give 10."], followUp: "How many passwords have 8 small letters?" },
    { id: "maths-3", question: "What is an expected value?", answer: ["The average over very many tries: each value times its chance, added up. For a die it is 3.5.", "Expected values may be added, even if the events depend on each other. This makes the analysis of quicksort and hashing simple."], followUp: "Is the expected value a likely value?" },
    { id: "maths-4", question: "Explain Bayes' rule with an example.", answer: ["It turns a chance around: from \"test positive if ill\" to \"ill if test positive\".", "If 1 in 1,000 is ill and the test is wrong for 1% of healthy people, only about 9% of the positive ones are ill."], followUp: "What changes with a second test?" },
    { id: "maths-5", question: "What is proof by induction?", answer: ["Show that a statement holds for the first case. Then show that if it holds for one case, it holds for the next.", "It is the twin of recursion, and a loop invariant is the same idea for loops."], followUp: "Prove that 1 + 2 + ... + n = n(n + 1) / 2." },
    { id: "maths-6", question: "What does \"a mod n\" help with in programs?", answer: ["It keeps numbers in a circle: hash tables, ring buffers, days of the week, check digits, encryption.", "In Java `%` can be negative, so use `Math.floorMod`."], followUp: "Why should you reduce after each multiplication?" },
    { id: "maths-7", question: "What does the median tell you that the average does not?", answer: ["The median is the middle value, so a few extreme values do not move it.", "For answer times, look at the median and the 95th and 99th percentile, because the average hides slow requests."], followUp: "Can you average percentiles of two servers?" },
    { id: "maths-8", question: "How do you test on which side of a line a point lies?", answer: ["Take the cross product of the vectors from the start to the end and from the start to the point.", "Positive means left, negative right, zero on the line. With integers this is exact, and it is the base of hulls and intersections."], followUp: "What can go wrong with very large coordinates?" },
  ],
};
