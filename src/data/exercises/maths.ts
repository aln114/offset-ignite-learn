import type { ExerciseSet } from "../types";

export const maths: ExerciseSet = {
  "powers-logarithms-and-sums": [
    {
      task: "How many steps do these loops make: `for i in 1..n`, and inside `for j in 1..i`?",
      answer: "1 + 2 + ... + n, which is n(n+1)/2. For n = 1,000 that is 500,500.",
    },
    {
      task: "An array starts with room for 1 and doubles when it is full. How many elements are copied in total until 1,024 fit?",
      answer: "1 + 2 + 4 + ... + 512 = 1,023. This is less than one copy for each element.",
    },
  ],
  "sets-logic-and-proof": [
    {
      task: "Rewrite `!(age >= 18 && hasTicket)` without the outer `!`.",
      answer: "`age < 18 || !hasTicket`.",
    },
    {
      task: "Show with an invariant that this adds up an array: `sum = 0; for (i = 0; i < n; i++) sum += a[i];`",
      answer: "Before each round, `sum` is the total of the first i elements. At the start i is 0 and the sum of nothing is 0. Each round adds `a[i]`, so it holds for i+1. At the end i is n, so `sum` is the total of all.",
    },
    {
      task: "Is \"lives in the same street as\" an equivalence relation?",
      answer: "Yes, if everybody has one address. It is reflexive, symmetric and transitive, and the groups are the streets.",
    },
  ],
  "counting-without-listing": [
    {
      task: "How many passwords have 8 small letters? And how many have exactly 8 different small letters?",
      answer: "`26^8`, about 209 billion. With different letters 26 * 25 * ... * 19, about 63 billion.",
    },
    {
      task: "Write a method for `C(n, k)` without overflow in the middle for moderate numbers.",
      answer: "Multiply and divide in turns. The value after each step is itself a whole number.",
      code: `
static long choose(int n, int k) {
    k = Math.min(k, n - k);
    long result = 1;
    for (int i = 1; i <= k; i++) result = result * (n - k + i) / i;
    return result;
}`,
    },
  ],
  "chance-and-averages": [
    {
      task: "Three servers each work with 99%, independently. You need at least one. What is the chance?",
      answer: "All three fail with 0.01 * 0.01 * 0.01, which is one in a million. So 99.9999%. In reality they often fail together, for example with the power, so the true value is lower.",
    },
    {
      task: "You need all three services for one page. What is the chance now?",
      answer: "`0.99^3`, about 97%. Long chains are weaker than each link.",
    },
  ],
  "clock-arithmetic-and-primes": [
    {
      task: "Two lights blink every 12 and every 18 seconds, and now they blink together. When do they do it again?",
      answer: "After the smallest common multiple: 12 / 6 * 18 = 36 seconds.",
    },
    {
      task: "Find the smallest number that leaves 2 when divided by 3 and 3 when divided by 5.",
      answer: "Try 3, 8, 13 and so on: 8 mod 3 is 2. The answer is 8, and the next is 23.",
    },
  ],
  "matrices-and-equations": [
    {
      task: "Multiply a 2x3 matrix by a 3x1 vector: rows (1 0 2) and (0 3 1), vector (4, 5, 6).",
      answer: "1*4 + 0*5 + 2*6 = 16 and 0*4 + 3*5 + 1*6 = 21.",
    },
    {
      task: "Points (1, 2), (2, 3), (3, 5). Find the best line.",
      answer: "n = 3, Σx = 6, Σy = 10, Σxy = 23, Σx² = 14. m = (69 - 60) / (42 - 36) = 1.5, c = (10 - 9) / 3, about 0.33.",
    },
  ],
  "curves-areas-and-random-numbers": [
    {
      task: "At 10:00 it is 14 degrees, at 12:00 it is 20. Estimate 10:30.",
      answer: "14 + 6 * 0.5 / 2 = 15.5 degrees.",
    },
    {
      task: "Find the root of 10 with Newton's method, starting at 3. Two steps.",
      answer: "(3 + 10/3) / 2 = 3.16667, then (3.16667 + 10/3.16667) / 2 = 3.16228. The true value begins with 3.16227.",
    },
  ],
  "points-lines-and-shapes": [
    {
      task: "Find the area of the shape with the corners (0,0), (4,0), (4,3), (0,3).",
      answer: "The terms are 0, 12, 12 and 0. Half of 24 is 12, which is 4 times 3.",
    },
    {
      task: "How do you test whether a point lies in a triangle?",
      answer: "Calculate the turn for each of the three sides with the point. If all have the same sign, it is inside. A 0 means that it is on a side.",
    },
  ],
  "how-running-time-grows": [
    {
      task: "Find `T(n) = 3 T(n/2) + n`. A known way to multiply large numbers has this recurrence.",
      answer: "`log2 3` is about 1.585 and n grows slower. So `n^1.585`, which is better than the school method with `n^2`.",
    },
    {
      task: "A counter in binary is increased n times. One step may change many digits. What is the average?",
      answer: "The last digit changes each time, the next every second time, then every fourth. n + n/2 + n/4 and so on is less than 2n, so fewer than 2 changes for each step.",
    },
  ],
  "best-plans-and-fast-waves": [
    {
      task: "Change the bakery: a cake now earns 4. What is the best plan?",
      answer: "The corners give 90, 20*3 + 20*4 = 140, and 40*4 = 160. So only 40 cakes.",
    },
    {
      task: "Multiply `(1 + 2x)` by `(3 + x)` with values at 0, 1 and -1.",
      answer: "The first has 1, 3, -1 and the second 3, 4, 2. The products are 3, 12, -2. The constant is 3. The sum of the other two is 10 = 2(3 + c), so c = 2. The difference is 14 = 2b, so b = 7. The result is `3 + 7x + 2x²`.",
    },
  ],
};
