import type { ExerciseSet } from "../types";

export const dsaTheory: ExerciseSet = {
  "first-algorithms-by-hand": [
    {
      task: "With the squares method, find the largest square for 48 by 18.",
      answer: "48 = 2*18 + 12, 18 = 12 + 6, 12 = 2*6. The answer is 6.",
    },
    {
      task: "Find the cheapest way: S-A 4, S-B 1, B-A 2, A-E 1, B-E 5.",
      answer: "S, B, A, E = 1 + 2 + 1 = 4.",
    },
    {
      task: "Known films as (action, romance): A (9,1) liked, B (1,9) not, C (8,3) liked. A new one is (7,2). What do the three nearest say?",
      answer: "Distances: A 2.2, C 1.4, B 9.2. Two of three say liked.",
    },
  ],
  "sorting-and-searching-in-depth": [
    {
      task: "How many steps does an unsuccessful search take at most on average with open addressing at 80 % load?",
      answer: "1 / (1 - 0.8) = 5.",
    },
    {
      task: "100 GB of data and 4 GB memory. How many sorted pieces are there, and how many merge steps with 32 at once?",
      answer: "25 pieces, one step.",
    },
    {
      task: "Write a method that sorts letters a to z in a string without comparing.",
      answer: "Count: `int[] n = new int[26]; for (char c : s.toCharArray()) n[c - 'a']++;`, then append each letter `n[i]` times.",
    },
  ],
  "analysis-and-advanced-trees": [
    {
      task: "T(n) = 9T(n/3) + n^2. Solve it.",
      answer: "n^(log3 9) = n^2 is equal to f, so Θ(n^2 log n).",
    },
    {
      task: "A counter in binary counts from 0 to n. How many digits change in total?",
      answer: "The last one n times, the next n/2, then n/4, and so on: fewer than 2n. On average, fewer than 2 for each step.",
    },
    {
      task: "Someone shuffles by swapping each place with any random place from the whole array. Why is this not fair for 3 cards?",
      answer: "There are 27 equally likely ways for 6 orders, and 27 is not divisible by 6. Some orders must be more frequent.",
    },
  ],
  "graphs-flows-and-dynamic-tables-in-depth": [
    {
      task: "Rod prices: length 1: 1, 2: 5, 3: 8, 4: 9. What is the best for length 4?",
      answer: "Two pieces of 2: 10.",
    },
    {
      task: "Which edges are in the smallest tree: A-B 1, B-C 2, A-C 3, C-D 4, B-D 5?",
      answer: "A-B, B-C, C-D with 7 in total. A-C and B-D would close circles.",
    },
    {
      task: "How can you tell with walking in depth whether tasks contain a circle?",
      answer: "If you reach a point that is open, meaning entered and not yet left, there is one.",
    },
  ],
  "text-shapes-and-numbers": [
    {
      task: "Extend the calculator with minus.",
      answer: "In `expr`: `while (true) { if (eat('+')) v += term(); else if (eat('-')) v -= term(); else return v; }`.",
    },
    {
      task: "Does the way (0,0), (2,0), (3,2) turn left or right?",
      answer: "(2-0)*(2-0) - (0-0)*(3-0) = 4, positive, so left.",
    },
    {
      task: "Calculate 3^13 mod 7 by squaring.",
      answer: "3^2 = 2, 3^4 = 4, 3^8 = 16 mod 7 = 2. 13 = 8 + 4 + 1: 2*4*3 = 24 mod 7 = 3.",
    },
    {
      task: "Solve x + y = 5 and 2x - y = 1 by elimination.",
      answer: "Second minus two times the first: -3y = -9, so y = 3 and x = 2.",
    },
  ],
  "hard-problems-and-parallel-work": [
    {
      task: "Work 1,000 and span 10. What speed-up is possible at most? How long does it take with 8 cores at least?",
      answer: "1,000 / 10 = 100. At least 125 steps.",
    },
    {
      task: "Find guards with the \"both ends\" rule for the corridors A-B, B-C, C-D.",
      answer: "Take A-B: guards A and B, which covers B-C. Then C-D: C and D. Four guards. The best would be two: B and C. Exactly twice.",
    },
    {
      task: "Maximise x + 2y with x + y <= 4, x <= 3, y <= 2, none negative.",
      answer: "Corners: (0,0) 0, (3,0) 3, (3,1) 5, (2,2) 6, (0,2) 4. The best is (2,2) with 6.",
    },
  ],
  "interview-families-with-new-exercises": [
    {
      task: "Arrays: in a list of daily steps, find the longest stretch in which every day is higher than the day before.",
      answer: "One walk with a counter that goes back to 1 when it does not rise. O(n) time, O(1) memory.",
      code: `
static int longestRise(int[] a) {
    int best = a.length == 0 ? 0 : 1, run = 1;
    for (int i = 1; i < a.length; i++) {
        run = a[i] > a[i - 1] ? run + 1 : 1;
        best = Math.max(best, run);
    }
    return best;
}`,
    },
    {
      task: "Strings: write \"aaabcc\" as \"a3bc2\", but only if it gets shorter.",
      answer: "Count equal neighbours with a `StringBuilder`, add numbers above 1, and compare the lengths at the end.",
    },
    {
      task: "Lists: two linked lists hold numbers with the lowest digit first. Add them.",
      answer: "Walk both together, keep a carry, create a node with `sum % 10`, and go on while a list or a carry is left.",
    },
    {
      task: "Stacks: build a stack that also tells its smallest value at once.",
      answer: "Keep a second stack with the smallest so far at each level.",
    },
    {
      task: "Trees: are two points in a tree cousins, at the same depth with different parents?",
      answer: "Breadth first, level by level, remembering parents. Compare when both appear in the same level.",
    },
    {
      task: "Bits: how many bits must change to turn a into b?",
      answer: "`Integer.bitCount(a ^ b)`.",
    },
    {
      task: "Bits: swap even and odd bits of an int.",
      answer: "`((x & 0xAAAAAAAA) >>> 1) | ((x & 0x55555555) << 1)`.",
    },
    {
      task: "Recursion: in how many ways can you pay 1 rupee with coins of 50, 25, 10 and 5?",
      answer: "A table: `ways[0] = 1`, for each coin add `ways[s - coin]`. For 100 the result is 40.",
    },
    {
      task: "Searching: a sorted list was turned at an unknown place. Find a value in log n.",
      answer: "One half around the middle is always sorted. Check whether the value lies in it, otherwise go to the other half.",
    },
    {
      task: "Heaps: numbers keep arriving. Give the middle value at any time.",
      answer: "Two heaps: the smaller half with the largest on top, the larger half with the smallest on top. Keep the sizes equal or differing by 1.",
    },
    {
      task: "Sampling: choose one line at random from a file whose length you do not know, reading it once.",
      answer: "Keep line i with probability 1/i. At the end each has the same chance.",
    },
    {
      task: "Chance: with a coin that shows heads with an unknown probability p, make a fair decision.",
      answer: "Throw twice. Heads-tails is yes, tails-heads is no, and otherwise repeat. Both have probability p(1-p).",
    },
    {
      task: "Graphs: change one word into another, one letter at a time, using only words from a list.",
      answer: "Breadth first. For neighbours, replace each letter with `*` and keep a map from pattern to words.",
    },
    {
      task: "Plane: which straight line goes through the most of the given points?",
      answer: "For each point, count slopes to all others as a shortened fraction in a map. O(n^2).",
    },
    {
      task: "Large data: 4 billion numbers of 32 bits, 1 GB memory. Find one that is missing.",
      answer: "One bit for each possible number needs 512 MB. With less: count by the upper 16 bits, find a block with too few, then read once more for this block.",
    },
    {
      task: "Threads: four people at a table with one fork between each two. How do they all eat without blocking for ever?",
      answer: "Everyone takes the fork with the lower number first. Then no circle of waiting can arise.",
    },
    {
      task: "Design: a cache with a fixed size that throws out what was not used for longest.",
      answer: "A map to nodes of a doubly linked list. Used ones go to the front, and the last is removed. In Java: `LinkedHashMap` with `accessOrder = true` and `removeEldestEntry`.",
    },
    {
      task: "Games: who has won in noughts and crosses on an n by n board, right after each move?",
      answer: "Counters for each row, column and both diagonals, +1 and -1. When one reaches n or -n, that player has won. O(1) for each move.",
    },
  ],
  "probability-networks-and-rare-structures": [
    {
      task: "Use n = 1,000 people, 1 of them ill, and the test from above. How many positive results do you expect, and how many are right?",
      answer: "About 1 true and 10 false. So 1 of 11, about 9 %.",
    },
    {
      task: "Josephus with n = 5 and k = 2. Who stays, counted from 0?",
      answer: "f(1)=0, f(2)=0, f(3)=2, f(4)=0, f(5)=2. Place 2, the third person.",
    },
    {
      task: "Can you draw a figure with edges A-B, B-C, C-A, A-D in one line?",
      answer: "Yes. Only A (3) and D (1) have an odd number, so start at one and end at the other.",
    },
    {
      task: "Write the Gray code for 0 to 7.",
      answer: "000, 001, 011, 010, 110, 111, 101, 100.",
    },
  ],
  "sorting-beyond-comparing": [
    {
      task: "Sort 418, 275, 603, 218, 475, 613, 205 with radix sort. Write down each round.",
      answer: "By ones: 603, 613, 275, 475, 205, 418, 218. By tens: 603, 205, 613, 418, 218, 275, 475. By hundreds: 205, 218, 275, 418, 475, 603, 613.",
    },
    {
      task: "Write quickselect for the k-th smallest (k from 0).",
      answer: "Split around a random pivot and move only one border.",
      code: `
static int select(int[] a, int k) {
    int lo = 0, hi = a.length - 1;
    var rnd = java.util.concurrent.ThreadLocalRandom.current();
    while (true) {
        int p = a[rnd.nextInt(lo, hi + 1)], i = lo, j = hi;
        while (i <= j) {
            while (a[i] < p) i++;
            while (a[j] > p) j--;
            if (i <= j) { int t = a[i]; a[i++] = a[j]; a[j--] = t; }
        }
        if (k <= j) hi = j; else if (k >= i) lo = i; else return a[k];
    }
}`,
    },
  ],
  "balanced-trees-step-by-step": [
    {
      task: "Insert 1, 2, 3, 4, 5 into an empty 2-3-4 tree.",
      answer: "1, 2, 3 share one node. For 4, the full node is split: 2 goes up, and the leaves are 1 and 3 4. Then 5 joins: 3 4 5.",
    },
    {
      task: "How many keys can a B-tree with t = 100 hold at most with three levels?",
      answer: "A node has at most 199 keys and 200 children. 199 * (1 + 200 + 40,000) is about 8 million.",
    },
    {
      task: "Write the left rotation.",
      answer: "The right child goes up, and its left subtree changes sides.",
      code: `
Node rotateLeft(Node x) {
    Node y = x.right;
    x.right = y.left;
    y.left = x;
    return y;          // the new top of this part
}`,
    },
  ],
  "hashing-in-depth": [
    {
      task: "Insert 16, 9, 23, 30, 2 into a table of 7 places with `k mod 7` and linear probing.",
      answer: "16 mod 7 = 2, to 2. 9 mod 7 = 2 is taken, to 3. 23 mod 7 = 2: 2 and 3 are taken, to 4. 30 mod 7 = 2, to 5. 2 goes to 6. All five wanted the same place.",
    },
    {
      task: "Why does deleting by emptying break the table of the last exercise?",
      answer: "Empty place 3, where 9 was. A search for 23 looks at 2, then at 3, finds it empty and says \"not there\", although 23 is at 4.",
    },
  ],
  "tables-for-hard-choices": [
    {
      task: "Matrices 2x3, 3x4, 4x2. Which order is cheaper?",
      answer: "`(A B) C`: 2*3*4 + 2*4*2 = 24 + 16 = 40. `A (B C)`: 3*4*2 + 2*3*2 = 24 + 12 = 36. The second.",
    },
    {
      task: "Write the common part with a table and return its length.",
      answer: "One extra row and column of zeros avoid special cases.",
      code: `
static int common(String a, String b) {
    int[][] l = new int[a.length() + 1][b.length() + 1];
    for (int i = 1; i <= a.length(); i++)
        for (int j = 1; j <= b.length(); j++)
            l[i][j] = a.charAt(i - 1) == b.charAt(j - 1) ? l[i - 1][j - 1] + 1 : Math.max(l[i - 1][j], l[i][j - 1]);
    return l[a.length()][b.length()];
}`,
    },
  ],
  "graphs-the-whole-toolbox": [
    {
      task: "Why must k be the outer loop in Floyd-Warshall?",
      answer: "After round k, all shortest ways that use only the nodes up to k as stops are known. If k is inside, a pair is finished before the parts of its way are known.",
    },
    {
      task: "Write union-find with path compression.",
      answer: "Each node points towards the leader of its group.",
      code: `
int[] parent, size;                      // parent[i] = i, size[i] = 1 at the start
int find(int x) {
    while (x != parent[x]) x = parent[x] = parent[parent[x]];
    return x;
}
boolean union(int a, int b) {
    a = find(a); b = find(b);
    if (a == b) return false;            // same group: this edge would close a circle
    if (size[a] < size[b]) { int t = a; a = b; b = t; }
    parent[b] = a; size[a] += size[b];
    return true;
}`,
    },
  ],
  "flows-and-matching-step-by-step": [
    {
      task: "s to a: 3, s to b: 2, a to b: 1, a to t: 2, b to t: 3. Find the largest flow and a cut.",
      answer: "2 over a to t, 2 over b to t, 1 over a, b, t. Total 5. The edges leaving s, 3 + 2, are a cut of size 5.",
    },
    {
      task: "Three students, A: x y, B: x, C: y z. Match all of them.",
      answer: "B needs x, so A takes y, and C takes z.",
    },
    {
      task: "Two students A and B both prefer x to y. x prefers B, y prefers A. What does the method give?",
      answer: "A asks x and is accepted for now. B asks x, x prefers B, and A is free. A asks y. Result: B with x, A with y.",
    },
  ],
  "proving-that-a-problem-is-hard": [
    {
      task: "Is \"find a way through all cities of at most 500 km\" in NP?",
      answer: "Yes. Given a route, you add up the distances and check that each city appears once.",
    },
    {
      task: "Find a cover with the simple rule for the edges ab, bc, cd, de. Compare it with the best.",
      answer: "Take ab, so a and b. Uncovered: cd and de. Take cd, so c and d. Now all are covered with four nodes. The best is b and d with two. The factor is 2, as promised.",
    },
  ],
  "text-patterns-and-grammars": [
    {
      task: "Encode with Huffman: a 5 times, b 2, c 1, d 1. How many bits in total?",
      answer: "Join c and d (2), then with b (4), then with a. Lengths: a 1, b 2, c 3, d 3. 5 + 4 + 3 + 3 = 15 bits, against 18 with two bits each.",
    },
    {
      task: "Write a parser that calculates `2*(3+4)-1`.",
      answer: "One method for each rule of the grammar.",
      code: `
static class Calc {
    final String s; int i = 0;
    Calc(String s) { this.s = s; }
    boolean eat(char c) { if (i < s.length() && s.charAt(i) == c) { i++; return true; } return false; }
    int expr() { int v = term(); while (true) { if (eat('+')) v += term(); else if (eat('-')) v -= term(); else return v; } }
    int term() { int v = factor(); while (true) { if (eat('*')) v *= factor(); else if (eat('/')) v /= factor(); else return v; } }
    int factor() {
        if (eat('(')) { int v = expr(); eat(')'); return v; }
        int start = i; while (i < s.length() && Character.isDigit(s.charAt(i))) i++;
        return Integer.parseInt(s.substring(start, i));
    }
}
// new Calc("2*(3+4)-1").expr() == 13`,
    },
  ],
  "heaps-that-can-merge": [
    {
      task: "You must join two priority queues often. Which heap do you choose?",
      answer: "A binomial or pairing heap. With a binary heap you would insert the smaller one element by element, which is fine only if one is tiny.",
    },
    {
      task: "Turn 5, 9, 3, 1, 8, 2 into a heap with the smallest on top, from the last parent.",
      answer: "Parents are at 2, 1, 0. At 2: 3 and 2 swap, giving 5 9 2 1 8 3. At 1: 9 and 1 swap, giving 5 1 2 9 8 3. At 0: 5 and 1 swap, giving 1 5 2 9 8 3. 5 is smaller than 9 and 8, so it is finished.",
    },
  ],
  "problem-families-for-interviews": [
    {
      task: "Write the sorting of 0, 1 and 2 in one pass.",
      answer: "Three pointers.",
      code: `
static void colours(int[] a) {
    int low = 0, i = 0, high = a.length - 1;
    while (i <= high) {
        if (a[i] == 0) { int t = a[low]; a[low++] = a[i]; a[i++] = t; }
        else if (a[i] == 2) { int t = a[high]; a[high--] = a[i]; a[i] = t; }
        else i++;
    }
}`,
    },
    {
      task: "Which family: \"In which order can I install these packages?\"",
      answer: "Topological order. If there is a circle, there is no answer.",
    },
    {
      task: "Write a method that chooses k elements fairly from an `Iterator<Integer>`.",
      answer: "Reservoir sampling.",
      code: `
static List<Integer> sample(Iterator<Integer> it, int k, Random r) {
    List<Integer> keep = new ArrayList<>();
    for (int i = 1; it.hasNext(); i++) {
        int x = it.next();
        if (i <= k) keep.add(x);
        else { int p = r.nextInt(i); if (p < k) keep.set(p, x); }
    }
    return keep;
}`,
    },
  ],
  "trees-that-stay-balanced": [
    {
      task: "Insert 1, 2, 3 into a simple search tree. What does it look like, and which turn repairs it?",
      answer: "A chain to the right. A left rotation around 1 makes 2 the root.",
    },
    {
      task: "How high is a balanced tree with a million entries?",
      answer: "About 20.",
    },
  ],
  "cost-over-time-and-sorting-limits": [
    {
      task: "A list doubles from 4 to 8 to 16. How many copies for 16 entries in total, starting at 4?",
      answer: "4 + 8 = 12, less than one for each entry.",
    },
    {
      task: "Sort `[170, 45, 75, 90, 2]` by digits. Show each round.",
      answer: "Ones: 170 90 2 45 75. Tens: 2 45 170 75 90. Hundreds: 2 45 75 90 170.",
    },
  ],
  "how-compression-works": [
    {
      task: "Write `WWWWBBBWW` by counting repeats.",
      answer: "`4W3B2W`.",
    },
    {
      task: "Letters a 5, b 2, c 1, d 1. Give codes by Huffman, and count the bits.",
      answer: "For example a 0, b 10, c 110, d 111: 5 + 4 + 3 + 3 = 15 bits, not 18.",
    },
  ],
  "flows-and-matching": [
    {
      task: "S to A 4, S to B 3, A to T 2, B to T 5, A to B 2. What is the largest flow?",
      answer: "7: A sends 2 directly and 2 through B, and B sends 3 + 2 = 5.",
    },
    {
      task: "Three helpers and three jobs: x can 1 and 2, y only 1, z 2 and 3. Match them.",
      answer: "y 1, x 2, z 3.",
    },
  ],
  "problems-that-resist": [
    {
      task: "Your boss wants the best round trip for 60 customers, exactly and at once. What do you say?",
      answer: "Exact can take very long. A very good one within seconds is possible, a few percent above the best.",
    },
    {
      task: "Easy or hard: shortest way; longest way without repeats; colouring a map with 2 colours?",
      answer: "Easy, hard, easy.",
    },
  ],
  "numbers-parallel-work-and-puzzles": [
    {
      task: "Calculate 2^10 mod 7.",
      answer: "1024 = 146*7 + 2, so 2. Or 2^3 = 1, and 2^10 = 2.",
    },
    {
      task: "10 % of the work cannot be divided. What is the largest speed-up with very many cores?",
      answer: "10 times.",
    },
  ],
};
