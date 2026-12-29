import { code, heading, list, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const dsaTheoryDetail: Lesson[] = [
  {
    slug: "first-algorithms-by-hand",
    title: "First algorithms by hand",
    summary: "Walk through recursion, quicksort, search in networks, cheapest paths, greedy choice and nearest neighbours with small examples.",
    level: "beginner",
    minutes: 12,
    body: [
      text("Take a pencil. Each of these methods becomes clear with one small example."),
      heading("A box in a box"),
      text("A function that calls itself needs an end and a step towards it. The computer puts each call on a stack, like boxes, and opens them in reverse order."),
      code("Sum of a list", `
static int sum(List<Integer> xs) {
    if (xs.isEmpty()) return 0;                        // the end
    return xs.getFirst() + sum(xs.subList(1, xs.size()));  // the step
}`),
      text("A floor of 1,050 by 462 centimetres shall be covered with the largest equal square tiles. Two squares of 462 fit, and a strip of 462 by 126 remains. Ask the same for the strip, and so on until it fits exactly: 42 centimetres."),
      heading("Divide by a pivot"),
      text("Quicksort: choose one, put smaller ones left, larger ones right, sort both. If the pivot always lies at the edge, it takes n rounds, and in the middle only log n. A random pivot is nearly always good."),
      heading("Who is nearest?"),
      text("You look for somebody who can repair a bicycle. First ask friends, then their friends: a queue. Remember who has been asked, or you go in circles. The first one found is at the smallest distance in steps."),
      heading("Cheapest and not shortest"),
      code("Dijkstra by hand", `
start -> A 9, start -> B 3, B -> A 4, A -> end 2, B -> end 8
costs: A 9, B 3, end ?
take B (3): A becomes 7, end becomes 11
take A (7): end becomes 9
result: start, B, A, end = 9`),
      text("Always take the cheapest one not yet finished, and improve its neighbours. This works only without negative costs. With them, Bellman-Ford goes over all edges again and again."),
      heading("Greedy"),
      text("Each delivery van serves several villages. Find the fewest vans for all. The number of choices doubles with each van. Greedy: always take the one that serves the most new villages. Not always perfect, but quick and close. For filling a bag with whole things, greedy can miss the best."),
      heading("A table of small answers"),
      code("Common letters in a row: stone and tonic", `
        T  O  N  I  C
   S    0  0  0  0  0
   T    1  0  0  0  0
   O    0  2  0  0  0
   N    0  0  3  0  0
   E    0  0  0  0  0
equal letters: left upper cell + 1, otherwise 0. Answer: 3`),
      text("Each cell is a smaller question. Ask: what is in the cell, and from which cells does it come?"),
      heading("Nearest neighbours"),
      text("Is this stone fruit a cherry or a plum? Compare weight and colour with known ones, take the three nearest, and let them vote. For a number, such as visitors at a pool tomorrow, take the average of the most similar days."),
      code("Distance", `
static double distance(double[] a, double[] b) {
    double sum = 0;
    for (int i = 0; i < a.length; i++) sum += Math.pow(a[i] - b[i], 2);
    return Math.sqrt(sum);
}`),
      text("Choose properties that matter, and bring them to the same scale, or the one with large numbers decides alone. Similar tasks: suggestions of films, reading handwriting, filtering spam."),
    ],
    check: {
      question: "You have found the way with the fewest stops. When is it also the cheapest?",
      options: ["Always", "When every step costs the same", "Never", "With negative costs"],
      answer: 1,
      why: "Then the number of steps and the cost are the same thing.",
    },
  },
  {
    slug: "sorting-and-searching-in-depth",
    title: "Sorting and searching in depth",
    summary: "Compare all classic sorting methods, sort files larger than memory, and search with better hash tables.",
    level: "advanced",
    minutes: 13,
    body: [
      text("There is no best method. There is one for your data."),
      heading("A comparison"),
      code("Method          usual        worst        extra      keeps equal ones in order", `
insertion       n^2          n^2          none       yes, very quick if nearly sorted
selection       n^2          n^2          none       no, only n swaps
shell           about n^1.3  depends      none       no
merge           n log n      n log n      n          yes
quick           n log n      n^2          log n      no
heap            n log n      n log n      none       no
counting        n + k        n + k        n + k      yes, for small numbers
radix           d * (n + k)  same         n + k      yes, digit by digit`),
      text("Shellsort is insertion with large steps first: sort every 13th, every 4th, then every one. The steps 1, 4, 13, 40 come from `3h + 1`."),
      text("Quicksort in practice: the middle one of three as pivot, insertion for pieces below about 15, the larger half last to keep the stack small, three parts (smaller, equal, larger) for many equal values."),
      code("Three parts in one walk", `
static void sort(int[] a, int lo, int hi) {
    if (lo >= hi) return;
    int less = lo, i = lo + 1, more = hi, pivot = a[lo];
    while (i <= more) {
        if (a[i] < pivot) swap(a, less++, i++);
        else if (a[i] > pivot) swap(a, i, more--);
        else i++;
    }
    sort(a, lo, less - 1);
    sort(a, more + 1, hi);
}
static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }`),
      text("Large records: sort only their numbers or references. The k-th smallest: divide and go on in only one half, on average in linear time."),
      heading("Larger than memory"),
      text("Read pieces, sort each, write. Then merge many at once with a small heap. A heap can also make first runs about twice as long as memory: if the next value fits behind the last written one, it joins this run, otherwise it waits for the next. With few drives, runs are spread in Fibonacci numbers, so that each merge ends with one empty drive (polyphase)."),
      heading("Hash tables closely"),
      list(
        "With lists: at load `a`, about `a` steps. With open addressing, an unsuccessful search takes up to `1/(1 - a)` steps: 2 when half full, 10 at 90 %.",
        "Linear steps make clusters. A second hash as step width avoids them. Deleted places need a mark.",
        "Multiplication or division by a prime. Choosing the function by chance protects against bad input.",
        "If all keys are known, two levels give a table without any collision.",
        "On disk: extendible hashing doubles only a list of addresses and splits only the full block.",
      ),
      heading("Searching"),
      list(
        "Binary search: `log2 n`. Interpolation guesses the place from the value, like in a telephone book. Good for even data.",
        "Lists that sort themselves: move the found one to the front.",
        "Digital trees use bits of the key. A Patricia tree skips bits that decide nothing. Ternary trees store words with little memory.",
      ),
    ],
    check: {
      question: "Nearly sorted data, 1,000 values, at most 3 places wrong. Which one is quick?",
      options: ["Selection", "Insertion", "Quick with the first as pivot", "Radix always"],
      answer: 1,
      why: "Each value moves at most a few places, so it is nearly linear.",
    },
  },
  {
    slug: "analysis-and-advanced-trees",
    title: "Analysis and advanced trees",
    summary: "Solve recurrences, average over many operations, and compare heaps and trees for special tasks.",
    level: "advanced",
    minutes: 13,
    body: [
      text("How do you know how long something takes without running it?"),
      heading("Reading growth"),
      text("`O` is an upper limit, `Ω` a lower one, `Θ` both. Constants fall away: `3n^2 + 100n` is `Θ(n^2)`."),
      text("To show that a loop is right, find a sentence that is true before each round, for example \"the first i are sorted\". Check start, step and end."),
      heading("Recurrences"),
      code("The master rule: T(n) = a T(n/b) + f(n), compare f with n^(log_b a)", `
T(n) = 2T(n/2) + n       equal     -> n log n      merge sort
T(n) = 8T(n/2) + n^2     smaller   -> n^3          simple matrix product
T(n) = 7T(n/2) + n^2     smaller   -> n^2.81       with seven products
T(n) = T(n/2) + 1        equal     -> log n        binary search
T(n) = 3T(n/4) + n log n larger    -> n log n`),
      text("Otherwise draw the tree of calls and add up level by level, or guess and prove by induction."),
      heading("Average and chance"),
      text("Expected value of a sum is the sum of expected values. If you hire each better candidate of n in random order, that happens about `ln n` times. Mix input yourself, and nobody can choose bad input for you. A fair shuffle swaps place i with a random one from i to the end."),
      code("Fair shuffle", `
for (int i = 0; i < a.length - 1; i++) swap(a, i, i + random.nextInt(a.length - i));`),
      heading("Paid in advance"),
      text("A list that doubles its size copies rarely. Pay 3 for each entry: one for writing and two saved for later moving. So each costs a constant amount on average. Three ways to show it: add all up, save credit, or define a potential."),
      heading("Trees with more"),
      list(
        "Red-black: root and leaves black, no red with a red child, equally many blacks on each way. Height at most `2 log2(n + 1)`. Inserting colours red, then recolours or turns at most twice. Deleting turns at most three times.",
        "B-tree of degree t: each node except the root has t-1 to 2t-1 keys. Split full ones on the way down. When deleting, borrow from a neighbour or join. With 1,000 keys in a node, three levels hold a billion.",
        "Extra data: with the size of each subtree, you find the k-th and the rank. With the largest end, you find overlapping intervals.",
      ),
      heading("Heaps"),
      code("binary     binomial    Fibonacci (average)", `
insert          log n      log n       1
smallest        1          log n       1
remove smallest log n      log n       log n
join two        n          log n       1
make smaller    log n      log n       1`),
      text("Fibonacci heaps make Dijkstra quicker in theory. In practice, simple ones usually win. For whole numbers up to u, a van Emde Boas tree finds the next one in `log log u`."),
      text("Joining groups with \"smaller below larger\" and shortened paths takes almost constant time."),
    ],
    check: {
      question: "T(n) = 4T(n/2) + n. What is the result?",
      options: ["n log n", "n^2", "n", "n^3"],
      answer: 1,
      why: "n^(log2 4) = n^2 is larger than n, so it decides.",
    },
  },
  {
    slug: "graphs-flows-and-dynamic-tables-in-depth",
    title: "Graphs and tables in depth",
    summary: "Compare graph methods by their cost, follow maximum flow step by step, and fill classic tables by hand.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Most real networks are sparse, so choose the way of storing first: lists for few edges, a matrix for many or for the question \"is there an edge?\"."),
      heading("What a walk in depth shows"),
      text("Note when each point is entered and left. Then:"),
      list(
        "An edge to one still open is a back edge: there is a circle.",
        "By leaving time, the reverse gives an order for tasks.",
        "Strongly connected parts: walk, then walk the reversed graph in order of leaving time.",
        "A point is critical if a child cannot reach above it. If there is none, two separate ways exist between any two.",
      ),
      text("All of it takes `V + E`."),
      heading("Costs"),
      code("Method                      cost            use", `
breadth first               V + E           fewest steps
order of tasks + relax      V + E           no circles, also longest way
Dijkstra with heap          (V+E) log V     no negative edges
Bellman-Ford                V * E           negative edges, finds bad circles
Floyd-Warshall              V^3             all pairs, dense
Johnson                     V*E log V       all pairs, sparse, shifts weights
Kruskal / Prim              E log V         smallest connecting tree
transitive closure          V^3 / 64        with bits: who reaches whom?`),
      text("Why does the smallest tree work? Across every cut between two groups, the cheapest edge is safe. Differences such as `x - y <= 5` can also be solved as shortest paths."),
      heading("Flow"),
      code("Find a free way and use it", `
S->A 10, S->B 5, A->B 15, A->T 5, B->T 10
S-A-T  5     left: S->A 5
S-A-B-T 5    left: S->A 0, B->T 5
S-B-T  5     total 15 = the narrowest cut around S (10 + 5)`),
      text("Used edges get a way back, so that a bad choice can be corrected. If you always take the shortest free way, the number of rounds is limited (`V * E^2` in total). Another idea, push-relabel: flood water from the source, lift points so that it runs on."),
      text("Pairs of workers and jobs are a flow with ones. Stable pairs: each proposes in the order of their wishes, and the other keeps the best so far. Afterwards nobody would rather change with one who also wants to."),
      heading("Tables"),
      list(
        "Cutting a rod: `best[n] = max(price[i] + best[n - i])`.",
        "Product of matrices: `m[i][j] = min over k of m[i][k] + m[k+1][j] + p[i-1]*p[k]*p[j]`.",
      ),
      code("10x30, 30x5, 5x60", `
(AB)C: 10*30*5 + 10*5*60  = 1,500 + 3,000  = 4,500
A(BC): 30*5*60 + 10*30*60 = 9,000 + 18,000 = 27,000`),
      list(
        "Best search tree: frequent words near the top, trying each as root.",
        "Conditions: the best solution contains best parts, and the same parts repeat. Longest simple way in a graph does not have the first property.",
      ),
      text("Greedy needs proof: show that a first choice is part of some best solution. For problems with the structure of a matroid, such as choosing edges without circles by weight, it is always right."),
    ],
    check: {
      question: "All points, few edges, one negative edge without a bad circle, one start. Which method?",
      options: ["Dijkstra", "Bellman-Ford", "Breadth first", "Prim"],
      answer: 1,
      why: "Dijkstra may finish a point too early if a negative edge comes later.",
    },
  },
  {
    slug: "text-shapes-and-numbers",
    title: "Text, shapes and numbers",
    summary: "Search and parse text, work with points in the plane, and calculate with polynomials, equations and large numbers.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Here are methods from three fields that you meet less often, each with its core idea."),
      heading("Text"),
      list(
        "Search: after a mismatch, use what you know about the pattern (KMP). Compare from the right and jump far (Boyer-Moore). Keep a number for the window and roll it on (Rabin-Karp).",
        "Patterns with choice and repetition become a machine with several states at once. It goes over the text one time and cannot run for ever, unlike tools that try one way after another.",
        "A grammar describes nested things.",
      ),
      code("A small calculator by rules", `
// expr = term { "+" term } ; term = factor { "*" factor } ; factor = number | "(" expr ")"
static final class Calc {
    final String s; int i;
    Calc(String s) { this.s = s; }
    long expr()   { long v = term();   while (eat('+')) v += term();   return v; }
    long term()   { long v = factor(); while (eat('*')) v *= factor(); return v; }
    long factor() {
        if (eat('(')) { long v = expr(); if (!eat(')')) throw new IllegalArgumentException(") missing"); return v; }
        int from = i;
        while (i < s.length() && Character.isDigit(s.charAt(i))) i++;
        return Long.parseLong(s.substring(from, i));
    }
    boolean eat(char c) { if (i < s.length() && s.charAt(i) == c) { i++; return true; } return false; }
}`),
      text("From top to bottom, a rule becomes a method. From bottom to top, a table decides whether to read on or to join."),
      list(
        "Encryption with a random key as long as the text and used once cannot be broken. All else rests on effort.",
      ),
      heading("Shapes"),
      list(
        "Which way does it turn? `(b.x-a.x)*(c.y-a.y) - (b.y-a.y)*(c.x-a.x)`: positive is left. With it, you test whether two lines cross.",
        "Inside a polygon? Draw a ray, and count crossings: odd means inside.",
        "Hull: sort the points, walk, and remove whenever it turns right. Or wrap it like a gift.",
        "Closest pair: halve, solve both, check only a narrow strip, and there only a few neighbours. `n log n`.",
        "Range: a grid, or a tree that divides by x and y in turns. Crossings of lines: sweep from left to right with a sorted set of the active ones.",
        "Who is the nearest post office? The plane is divided into regions (Voronoi). Its reverse, neighbours joined by lines, gives the Delaunay triangles.",
      ),
      heading("Numbers"),
      list(
        "Polynomial: `((a*x + b)*x + c)`, only n multiplications (Horner). Two polynomials multiply in `n log n` by going to points and back (FFT).",
        "Equations: remove one unknown after another. Always take the row with the largest number for the next step, or small errors grow. For many right sides, keep the two triangular tables (LU).",
        "Curves through points: one polynomial swings wildly between many points. Pieces of degree 3 that join smoothly (splines) are better. If data has errors, use the line with the smallest sum of squares.",
        "Areas: trapezoids, or Simpson with parabolas. Halve where the result still changes.",
        "Greatest common divisor by remainders, also with `ax + by = gcd`, which gives inverses. Powers by squaring. Large primes: tests by chance (Miller-Rabin), wrong with less than 1 in 4 for each round.",
        "Random numbers: `x = (a*x + c) mod m` is quick and can be predicted, so never use it for secrets.",
      ),
    ],
    check: {
      question: "Which method tells whether a point lies in a shape with corners?",
      options: ["Distance to the centre", "Count how often a ray from it crosses the border", "Sort the corners", "Closest pair"],
      answer: 1,
      why: "Each crossing changes between inside and outside. An odd number means inside.",
    },
  },
  {
    slug: "hard-problems-and-parallel-work",
    title: "Hard problems and parallel work",
    summary: "Recognise hard problems, live with good approximations, plan with linear programs and calculate on many cores.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Some problems have no known quick solution. Knowing this saves weeks."),
      heading("Classes"),
      list(
        "P: can be solved quickly. NP: a given solution can be checked quickly. Every problem in P is in NP.",
        "NP-complete: if one of them had a quick solution, all would. To show it for yours, turn a known hard one into it, not the reverse.",
      ),
      code("Known hard ones", `
satisfy a formula, largest group where all know each other, fewest guards for all corridors,
round trip through all cities, choosing numbers with an exact sum, three colours for a map`),
      text("Little changes matter: two colours are easy, three are hard. Shortest way is easy, longest simple way is hard."),
      heading("What to do"),
      list(
        "Small input: try all with cutting. Leave a branch when it cannot beat the best so far.",
        "Special form: a tree, small numbers (a backpack by table costs n * W).",
        "Close enough: guards by taking both ends of any uncovered corridor gives at most twice the best. A round trip along the smallest tree is at most twice as long, if direct ways are never longer than detours.",
        "Improve: swap two parts as long as it helps, sometimes accept a worse step to escape (simulated annealing).",
        "Chance: throw a coin for each condition of three parts, and on average 7/8 are met.",
      ),
      heading("Linear programs"),
      code("Bread and cake", `
most of 3x + 5y with x <= 4, 2y <= 12, 3x + 2y <= 18
corners: (0,0)=0 (4,0)=12 (4,3)=27 (2,6)=36 (0,6)=30   ->  2 bread, 6 cake`),
      text("The best lies at a corner. Simplex walks from corner to corner, always upwards. Each problem has a mirror image whose value limits yours from above (duality). Flows and shortest paths can be written this way. If only whole numbers are allowed, it becomes hard."),
      heading("Many cores"),
      text("Work is all steps together, span is the longest chain that cannot be divided. With p cores, it takes at least `work/p` and at least `span`."),
      code("Fork and join in Java", `
static class Sum extends RecursiveTask<Long> {
    final int[] a; final int lo, hi;
    Sum(int[] a, int lo, int hi) { this.a = a; this.lo = lo; this.hi = hi; }
    protected Long compute() {
        if (hi - lo < 10_000) { long s = 0; for (int i = lo; i < hi; i++) s += a[i]; return s; }
        int mid = (lo + hi) >>> 1;
        var left = new Sum(a, lo, mid);
        left.fork();
        return new Sum(a, mid, hi).compute() + left.join();
    }
}`),
      text("A race happens if two threads use the same place and one writes. Merge sort can be parallel, but simple merging stays a bottleneck, so also divide the merging: middle of one, binary search in the other. Special chips pass data in time from cell to cell (systolic), for example for multiplying matrices."),
      text("Some things no program can do: decide for every program whether it will ever stop."),
    ],
    check: {
      question: "Your problem looks like \"visit all customers with the shortest round trip\". What do you do for 5,000 customers?",
      options: ["Try all orders", "A quick start and then improvements, or a ready-made solver", "Give up", "Dijkstra from the first"],
      answer: 1,
      why: "Good solutions, a few percent from the best, are found in seconds.",
    },
  },
  {
    slug: "interview-families-with-new-exercises",
    title: "Families of interview exercises",
    summary: "Practise one new exercise for each classic family, with the idea first and short solutions.",
    level: "advanced",
    minutes: 14,
    body: [
      text("Interview questions repeat a small number of ideas. Read the exercise, think for ten minutes, then look at the idea."),
      heading("How to work in the interview"),
      text("Repeat the task in your words, ask about limits, give an example, say a simple solution with its cost, improve, write, test with a small and an empty case. Think aloud. If you are stuck: try an example by hand, simplify, start with n = 1, go through structures (\"would a map help?\"), or look for a similar one."),
      text("For questions about you: situation, what you did, result, what you learned. Prepare five stories: a conflict, a failure, something difficult, something you led, something you are proud of. Ask questions of your own. Compare an offer by work, people and learning, and not only by money."),
      heading("Testing and objects"),
      text("\"How would you test a pen, a lift, a login?\" Who uses it, for what, normal cases, borders, misuse, load, failure. \"Design a car park\": collect nouns and verbs, classes, who knows whom, one main course, then extensions."),
      heading("Near the machine"),
      list(
        "C and C++: a pointer is an address, `new` needs `delete`, `virtual` decides at run time which method runs, a base class needs a virtual destructor, `delete` twice is a fault. A copy of a class with pointers must also copy what they point at. A smart pointer counts its users.",
        "The stack grows with calls, the heap is shared. Is a machine little-endian? Look at the first byte of the number 1.",
        "Threads: a deadlock needs four things: only one may hold it, hold and wait, nobody takes it away, a circle. Break one, usually with a fixed order.",
      ),
      code("Three threads print in turn", `
static class Turns {
    private int next = 0;
    synchronized void run(int me, int all, Runnable work) throws InterruptedException {
        while (next != me) wait();
        work.run();
        next = (next + 1) % all;
        notifyAll();
    }
}`),
    ],
    check: {
      question: "You are stuck. What does the interviewer want to see most?",
      options: ["Silence until the perfect solution", "How you make the problem smaller and think aloud", "That you know it by heart", "A change of subject"],
      answer: 1,
      why: "They want to know how it is to work with you on something new.",
    },
  },
  {
    slug: "probability-networks-and-rare-structures",
    title: "Probability and rarer structures",
    summary: "Count and estimate chances, sort with a fixed net of comparisons, and meet structures for special questions.",
    level: "advanced",
    minutes: 13,
    body: [
      text("This closes the gaps: things that appear in one chapter and are useful for years."),
      heading("Counting and chance"),
      list(
        "Choose k of n: n! / (k! (n-k)!), the binomial coefficient. In order: n! / (n-k)!.",
        "Pigeonhole: 13 people, 12 months, so two share one.",
        "Bernoulli trial: yes or no with probability p. The first success comes after 1/p tries on average. In n tries, expect n*p.",
        "Birthday paradox: among 23 people, two share a birthday with more than 50 %. In a table with n places, the first collision comes after about the square root of n.",
        "Balls into n bins until each has one: about n ln n.",
        "The longest row of heads in n throws is about log2 n.",
        "Bayes: a test finds 99 % of the ill and wrongly reports 1 % of the healthy. If 1 of 1,000 is ill, only about 9 % of the reported ones are.",
        "Catalan numbers 1, 2, 5, 14, 42 count search trees with n values or right brackets.",
      ),
      heading("A net that sorts"),
      text("A sorting network makes the same comparisons whatever the data is, so chips can do them side by side. If it sorts all rows of 0 and 1, it sorts everything. A bitonic sorter takes a row that rises and then falls, compares each with its partner half a length away, and repeats in both halves. Depth about (log n)^2 / 2."),
      heading("Rarer structures"),
      list(
        "Interval tree: which bookings overlap this time? A search tree by start, with the largest end in each subtree.",
        "k-d tree: points divided by x and y in turns, for ranges and nearest neighbours.",
        "Skip list: a linked list with express lanes chosen by coin. Treap: a search tree by key and a heap by chance. Splay tree: moves what was used to the top. Scapegoat tree: rebuilds a part when it leans too far.",
        "Suffix array: all endings of a text, sorted. Any word is then found by halving. The suffix tree answers in time of the word's length.",
        "Rope: a long text as a tree, for editors. Bloom filter: \"surely not\" or \"perhaps\". Count-min sketch: estimates frequencies.",
        "Merkle tree: hashes of hashes, to compare large data quickly.",
      ),
      heading("Faster than school"),
      list(
        "Karatsuba multiplies long numbers with three in place of four half products: n^1.585.",
        "Strassen multiplies matrices with seven in place of eight: n^2.81. It loses some accuracy and pays only for large ones.",
        "Fast Fourier transform: values at the complex roots of one, by halving, n log n.",
        "Chinese remainder theorem: 2 for division by 3 and 3 by 5 means 8, and then every 15.",
        "Euler and Fermat: a^(p-1) = 1 mod p if p is prime and does not divide a. A Carmichael number fools this test, but not Miller-Rabin.",
      ),
      heading("Small classics"),
      list(
        "Gray code: neighbours differ in one bit: `i ^ (i >> 1)`.",
        "Josephus: n in a circle, each k-th leaves. The last place, counted from 0: `f(1) = 0`, `f(n) = (f(n-1) + k) % n`.",
        "Hamilton: visit each point once (hard). Euler: use each edge once (easy: at most two points with an odd number of edges).",
        "Reservoir sampling: k lines from an endless stream: line i replaces one of them with probability k/i.",
        "Skyline: sort all left and right edges, keep heights in a heap, note each change of the highest.",
      ),
      code("Best place to stop: longest palindrome around each middle", `
static String longestPalindrome(String s) {
    String best = "";
    for (int mid = 0; mid < s.length(); mid++)
        for (int right = mid; right <= mid + 1; right++) {
            int lo = mid, hi = right;
            while (lo >= 0 && hi < s.length() && s.charAt(lo) == s.charAt(hi)) { lo--; hi++; }
            if (hi - lo - 1 > best.length()) best = s.substring(lo + 1, hi);
        }
    return best;
}`),
      text("This takes n^2 steps. Manacher's method reuses earlier results and needs only n."),
    ],
    check: {
      question: "A test is positive, and the illness is very rare. What is true?",
      options: ["You are surely ill", "Most positive results can still be false", "The test is useless", "The chance is 99 %"],
      answer: 1,
      why: "Few ill people give few true reports, while 1 % of very many healthy people gives more false ones.",
    },
  },
  {
    slug: "sorting-beyond-comparing",
    title: "Sorting beyond comparing",
    summary: "Counting, radix and bucket sort, choosing the k-th element, sorting data larger than memory, and sorting in hardware.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Comparing elements needs at least about `n log n` steps. With knowledge about the values, you can be faster."),
      heading("Counting sort"),
      text("If all values are between 0 and k, count how often each one occurs. Running sums then say where each value belongs."),
      code("Stable: equal keys keep their order", `
static int[] countingSort(int[] a, int k) {
    int[] count = new int[k + 1];
    for (int x : a) count[x]++;
    for (int v = 1; v <= k; v++) count[v] += count[v - 1];
    int[] out = new int[a.length];
    for (int i = a.length - 1; i >= 0; i--) out[--count[a[i]]] = a[i];
    return out;
}`),
      text("Time and memory are `n + k`. Going from the back keeps equal elements in order."),
      heading("Radix sort"),
      text("Sort by the last digit, then by the one before it, up to the first. This works only if each round is stable. Old machines sorted punched cards like this. For 32-bit numbers, four rounds with 256 boxes are enough. Going from the first digit to the last is also possible: then each box is sorted separately, which is good for texts."),
      heading("Bucket sort"),
      text("If values are spread evenly between 0 and 1, throw them into n boxes and sort each small box. On average this is linear. If all land in one box, the advantage is gone."),
      heading("The k-th smallest without sorting"),
      text("Quickselect splits like quicksort, but goes on only in the part that contains the wanted place. On average that is n + n/2 + n/4 and so on, which is linear. With bad luck it is `n^2`."),
      text("There is also a way that is always linear: make groups of five, take the middle of each, find the middle of these middles in the same way, and use it to split. At least about 30% fall away in each round. In practice, a random choice is quicker."),
      text("Finding smallest and largest together needs only about `3n/2` comparisons: compare pairs first, then the smaller with the smallest and the larger with the largest."),
      heading("Data larger than memory"),
      text("External sorting reads as much as fits, sorts it, and writes it as a run. Then it merges many runs at once with a small heap that holds the first element of each."),
      code("100 GB with 4 GB of memory", `
25 runs of 4 GB, each sorted in memory
one merge of 25 runs: read each in blocks, take the smallest, write
Disk: read twice, written twice`),
      text("Replacement selection makes runs about twice as long as memory: after an element is written, the next one from the input may still join the same run if it is not smaller. Databases sort like this, and the merge step is the reason why one large sort on disk is not a disaster."),
      heading("Sorting networks"),
      text("A comparator takes two wires and puts the smaller value on top. A fixed pattern of comparators sorts every input, and those that do not touch each other work at the same time. Bitonic sort needs about `log² n` rounds. Graphic cards use this."),
      text("To test a network, it is enough to try all inputs of zeros and ones. If it sorts them, it sorts everything (zero-one principle)."),
    ],
    check: {
      question: "Why must each round of radix sort be stable?",
      options: ["To save memory", "So that the order from the earlier digits is kept among equal digits", "Because numbers may be negative", "It must not"],
      answer: 1,
      why: "After sorting by the tens, numbers with the same tens must still be ordered by their ones.",
    },
  },
  {
    slug: "balanced-trees-step-by-step",
    title: "Balanced trees, step by step",
    summary: "2-3-4 trees, red-black trees and B-trees are one idea in three forms. Follow what an insert does in each.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A plain search tree becomes a list if you insert sorted values. Balanced trees repair themselves."),
      heading("2-3-4 trees"),
      text("A node holds one, two or three keys and has two, three or four children. All leaves lie on the same level."),
      text("To insert, walk down. Split every full node on the way: its middle key goes up to the parent, and the rest become two nodes. The parent has room, because you split it before if it was full. At the end, put the key into a leaf. The tree grows at the root, so all leaves stay on one level."),
      heading("Red-black trees"),
      text("The same tree with simple nodes. Red children belong to the node of their black parent, so a black node with its red children is one node with up to three keys."),
      code("The rules", `
1. Every node is red or black. The root is black.
2. A red node has no red child.
3. Every way from a node down to an empty place passes the same number of black nodes.`),
      text("So the longest way is at most twice as long as the shortest, and the height is at most `2 log2(n + 1)`."),
      text("A new node is red. If its parent is red too, look at the uncle:"),
      list(
        "Uncle red: colour parent and uncle black, the grandparent red, and go on from there. In 2-3-4 language this is a split.",
        "Uncle black, the three nodes in a bend: rotate at the parent, and you have a straight line.",
        "Uncle black, straight line: rotate at the grandparent and swap the colours of the two. Done.",
      ),
      text("A rotation changes three links and keeps the order of the keys. An insert needs at most two rotations, a removal at most three. `TreeMap` works like this."),
      heading("AVL trees"),
      text("Here the heights of the two sides may differ by at most one. They are flatter, so searching is a little quicker, but there are more rotations when removing."),
      heading("B-trees"),
      text("For disks, a node should fill a whole block. A B-tree of minimum degree t has between t-1 and 2t-1 keys in each node, except the root. With 1,000 children for each node, three levels hold a billion keys."),
      list(
        "Insert: split full nodes on the way down, as above.",
        "Remove: make sure that a node has at least t keys before you go into it. If it has too few, borrow one through the parent from a neighbour, or join two neighbours with the key between them.",
      ),
      text("In a B+ tree all data is in the leaves, which are linked, so a range is read from left to right. Databases use this form."),
      heading("Other ideas"),
      list(
        "Splay tree: every key you touch moves to the top. There is no extra data, and the average over many steps is `log n`.",
        "Treap: each key gets a random priority, and the tree is a heap for the priorities.",
        "Skip list: a linked list with fast lanes chosen by coin toss. Easy to use with several threads.",
      ),
      heading("Extra data in a node"),
      text("If each node also knows the size of its subtree, you find the k-th key and the rank of a key in `log n`. If it knows the largest end of its intervals, you find overlaps. The rule: the extra value must be computable from the node and its two children."),
    ],
    check: {
      question: "You insert into a red-black tree. Parent and uncle are both red. What do you do?",
      options: ["Rotate at the parent", "Change three colours and go on at the grandparent", "Delete the uncle", "Nothing"],
      answer: 1,
      why: "In a 2-3-4 tree this is a full node that gets split. The middle key goes up.",
    },
  },
  {
    slug: "hashing-in-depth",
    title: "Hashing in depth",
    summary: "How good hash functions are built, two ways to deal with collisions, and tables that never have any.",
    level: "advanced",
    minutes: 11,
    body: [
      text("A hash table turns a key into a place. Two questions decide its speed: how even are the places, and what happens when two keys want the same one?"),
      heading("From key to place"),
      list(
        "Remainder: `h = k mod m`. Choose a prime for m that is not close to a power of two. With m = 256, only the last byte would count.",
        "Multiply: take the fractional part of `k * 0.618...` and multiply by m. In whole numbers: multiply by a large odd number and take the upper bits. m may be a power of two.",
        "Text: Horner's method with a base such as 31: `h = h * 31 + c`.",
      ),
      heading("Chains"),
      text("Each place holds a list. With n keys and m places, the load is `α = n / m`. An unsuccessful search looks at α keys on average. Java's `HashMap` doubles above a load of 0.75, and turns a chain of eight or more into a tree if the table is large enough."),
      heading("Open addressing"),
      text("All keys lie in the table itself. If a place is taken, try others in a fixed order."),
      list(
        "Linear: the next one, and the next. Good for the processor's cache, but long blocks grow together.",
        "Quadratic: in growing steps.",
        "Double: the step comes from a second hash function. It must never be 0 and have no common factor with m.",
      ),
      text("An unsuccessful search needs about `1 / (1 - α)` attempts with a good spread. At 50% that is 2, at 90% it is 10."),
      text("You cannot simply empty a place when you delete, because searches would stop there too early. Leave a mark, \"deleted\", or move later keys back."),
      heading("Against bad luck and bad people"),
      text("With a fixed function, somebody can choose keys that all land in one place and make your server crawl. Universal hashing chooses the function at random at the start, for example `((a*k + b) mod p) mod m` with random a and b and a prime p. Then two different keys collide with a chance of at most about 1/m, whatever the keys are."),
      heading("No collisions at all"),
      text("If all keys are known in advance, perfect hashing uses two levels. The first spreads the keys. Each place with j keys gets its own small table with `j²` places, and its function is chosen again until there is no collision. In total this still needs only linear memory."),
      text("Cuckoo hashing gives each key two possible places. If both are full, one key is thrown out and moves to its other place. A search looks at two places at most."),
      heading("Relatives"),
      list(
        "Bloom filter: several hash functions set bits. It answers \"surely not\" or \"probably\". With 10 bits for each key and 7 functions, about 1% of the answers \"probably\" are wrong.",
        "Rolling hash: from the hash of letters 1 to 5 you get the one of 2 to 6 in one step. Used for searching in text.",
        "Cryptographic hash, such as SHA-256: nobody can find a second text with the same result. Slower, and not needed for tables.",
      ),
    ],
    check: {
      question: "An open table is 90% full. About how many attempts does an unsuccessful search need?",
      options: ["1", "2", "10", "90"],
      answer: 2,
      why: "`1 / (1 - 0.9)` is 10. So such tables grow early.",
    },
  },
  {
    slug: "tables-for-hard-choices",
    title: "Classic tables, step by step",
    summary: "Four famous uses of dynamic programming with their formulas: common parts, order of products, search trees, and line breaks.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Dynamic programming always follows the same way: what is the last decision, which smaller problems remain, in which order do I fill the table, and how do I read the decisions back?"),
      heading("The longest common part"),
      text("Two texts, letters in order, gaps allowed. Look at the last letters."),
      code("The formula and the table for TRAIN and RAIL", `
L[i][j] = L[i-1][j-1] + 1               if the letters are equal
          max(L[i-1][j], L[i][j-1])     otherwise

        R  A  I  L
     0  0  0  0  0
  T  0  0  0  0  0
  R  0  1  1  1  1
  A  0  1  2  2  2
  I  0  1  2  3  3
  N  0  1  2  3  3        result: RAI`),
      text("Go back from the lower right corner: at a diagonal step the letter belongs to the result. `git diff` solves this problem."),
      heading("The best brackets for a product of matrices"),
      text("`A1` is 20x50, `A2` is 50x2, `A3` is 2x40. `(A1 A2) A3` costs 2,000 + 1,600 = 3,600 multiplications, `A1 (A2 A3)` costs 4,000 + 40,000 = 44,000."),
      text("`m[i][j] = min over k of m[i][k] + m[k+1][j] + p[i-1] * p[k] * p[j]`. Fill by length: first all pairs, then triples. Time `n^3`. The same shape solves cutting a stick, popping balloons and splitting a polygon into triangles."),
      heading("The best search tree"),
      text("If you know how often each key is looked up, frequent keys belong near the top. But the most frequent as root is not always best."),
      text("`e[i][j] = min over root r of e[i][r-1] + e[r+1][j] + w(i, j)`, where w is the sum of the frequencies, because every key in the subtree goes one level deeper."),
      heading("Beautiful paragraphs"),
      text("Break words into lines so that the ragged end looks even. The cost of a line is the cube of its free spaces, and the last line is free. `best[j] = min over i of best[i-1] + cost(i, j)`. Taking as many words as fit in each line is quick, but not always the nicest. TeX works like this."),
      heading("When does it work?"),
      list(
        "Best parts: a best solution contains best solutions of its parts. Shortest ways have this property. Longest ways without repeating a place do not.",
        "Repeated parts: the same small problems come again and again. If they never do, plain divide and conquer is enough.",
      ),
      text("Count the work: number of different problems times the choices in each."),
      heading("Or can you be greedy?"),
      text("Choosing meetings: always take the one that ends first. It is right, because it leaves the most room, and any best plan can be changed to begin with it without getting worse. This \"swap\" argument is the usual proof. For the backpack where you may take parts of things, greedy by value for each kilogram works. For whole things it does not."),
    ],
    check: {
      question: "In which order do you fill the table for the brackets?",
      options: ["Row by row from the top", "By the length of the chain", "At random", "From the largest to the smallest"],
      answer: 1,
      why: "Longer chains need the results of all shorter ones inside them.",
    },
  },
  {
    slug: "graphs-the-whole-toolbox",
    title: "Graphs: the whole toolbox",
    summary: "Depth-first times, strongly connected parts, spanning trees, and which shortest-way method fits which graph.",
    level: "advanced",
    minutes: 13,
    body: [
      text("You know how to walk through a graph. These tools build on that walk."),
      heading("Two times for each node"),
      text("In a depth-first search, write down when you enter a node and when you leave it. The intervals are either inside each other or apart, like brackets. An edge to a node that is entered but not yet left goes back up, and it proves a circle."),
      list(
        "Topological order: nodes sorted by leaving time, latest first.",
        "Bridges and cut points: note for each node the earliest entry time it can reach with one edge back. If a child cannot reach above its parent, the parent is a cut point.",
      ),
      heading("Strongly connected parts"),
      text("In a directed graph, two nodes belong together if each can reach the other."),
      steps(
        "Walk depth-first and note the nodes when you leave them.",
        "Turn all edges around.",
        "Walk again, starting with the node that was left last. Each tree you find is one part.",
      ),
      text("Seen from far away, the parts form a graph without circles."),
      heading("The cheapest net"),
      text("A spanning tree connects all nodes without a circle. The key fact: for any division of the nodes into two groups, the cheapest edge between them is safe to take."),
      list(
        "Kruskal: sort all edges, and take each one that joins two different groups. Groups are kept with union-find, which is nearly constant with path compression and union by size.",
        "Prim: grow from one node, always with the cheapest edge outwards, using a heap.",
      ),
      heading("Shortest ways: which method?"),
      code("Choose by your graph", `
no weights                         breadth-first search            V + E
weights 0 and 1                    deque in place of a queue       V + E
no circles (directed)              relax in topological order      V + E
weights not negative               Dijkstra with a heap            E log V
negative weights allowed           Bellman-Ford                    V * E
all pairs, small graph             Floyd-Warshall                  V^3
all pairs, few edges               Johnson                         V E log V
one target, with an estimate       A*                              depends`),
      text("To relax an edge means: if the way over this edge is shorter, write it down. Bellman-Ford relaxes all edges V-1 times. If something still improves afterwards, there is a circle with negative length, and no shortest way exists."),
      text("Floyd-Warshall allows one more stop between in each round: `d[i][j] = min(d[i][j], d[i][k] + d[k][j])`, with k in the outer loop. With \"or\" and \"and\" in place of min and plus, it answers who can reach whom."),
      text("Johnson gives every node a height with one run of Bellman-Ford, so that all edges become non-negative: `w + h(u) - h(v)`. Then it uses Dijkstra from every node."),
      text("A* adds an estimate of the rest of the way to the priority. If it never estimates too much, the result is right."),
      heading("Hidden graphs"),
      list(
        "Conditions such as `x - y <= 5` are edges. Bellman-Ford finds values for them or shows that there are none.",
        "Exchange rates: with `-log(rate)` as weight, a negative circle is a way to earn money.",
        "A project plan: the longest way through a graph without circles is the earliest end (critical path).",
      ),
    ],
    check: {
      question: "Some edges have negative weights, but there is no negative circle. Which method is right?",
      options: ["Dijkstra", "Bellman-Ford", "Breadth-first search", "Prim"],
      answer: 1,
      why: "Dijkstra fixes a node's distance too early when a later edge can still make it smaller.",
    },
  },
  {
    slug: "flows-and-matching-step-by-step",
    title: "Flows and matching, step by step",
    summary: "How much water fits through a net of pipes, who works with whom, and how to find stable pairs.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Pipes have a limit. How much can flow from the source s to the target t? The same question answers how to give jobs to people."),
      heading("The idea"),
      text("Send something along any way that still has room. To be able to correct a bad choice, add for every used edge an edge backwards: sending along it takes flow back. The graph with the remaining room is the residual graph."),
      code("Until no way is left", `
while there is a way from s to t in the residual graph:
    push = smallest room on this way
    for each edge on it:  room -= push,  room of the reverse edge += push
    total += push`),
      text("This is the method of Ford and Fulkerson. With the shortest way each time (breadth-first), it needs at most `V * E` rounds and is called Edmonds-Karp."),
      heading("Cuts"),
      text("A cut divides the nodes into a side with s and one with t. Its size is the sum of the limits from the first to the second. No flow can be larger than any cut. At the end, the nodes that s can still reach form a cut exactly as large as the flow: the largest flow equals the smallest cut. So you also know the bottleneck."),
      heading("Another way: push and relabel"),
      text("Fill the pipes at the source completely. Each node may hold too much for a while, and pushes it to a lower neighbour. If there is none, it raises itself. It ends when only s and t hold anything. For dense graphs this is faster."),
      heading("Pairs"),
      text("People on the left, jobs on the right, an edge if somebody can do the job. Add a source to all people and a target behind all jobs, each edge with limit 1. The largest flow is the largest number of pairs."),
      text("Directly: for each person, try to find a job. If it is taken, ask its owner to look for another one. The chain of swaps is called an augmenting path."),
      list(
        "Hopcroft-Karp looks for many such chains at once: `E √V`.",
        "With costs for each pair, the Hungarian method finds the cheapest full matching in `n^3`.",
        "In graphs without two sides, use Edmonds' blossom method.",
      ),
      heading("Stable pairs"),
      text("Students and hospitals each have a list of wishes. A pair is unstable if two who are not together prefer each other to what they have."),
      code("Gale and Shapley", `
while a student is free and has hospitals left on the list:
    ask the best one not asked yet
    if the hospital is free: accept for now
    else if it prefers the new one: accept, and the old one is free again
    else: refuse`),
      text("It ends after at most `n^2` questions and is always stable. The side that asks gets its best possible result."),
      heading("What else is a flow?"),
      text("Counting ways without a shared edge, planning who works in which shift, separating foreground from background in a picture, deciding which team can still win."),
    ],
    check: {
      question: "Why are there edges backwards in the residual graph?",
      options: ["Water flows back", "They let a later round take back an earlier choice", "To count twice", "For negative costs"],
      answer: 1,
      why: "Without them the first way chosen could block the best result.",
    },
  },
  {
    slug: "proving-that-a-problem-is-hard",
    title: "Proving that a problem is hard",
    summary: "P, NP and complete problems: how one hard problem makes another hard, and four honest ways to live with it.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Some problems have resisted for fifty years. If you recognise one, you save yourself months."),
      heading("Classes"),
      list(
        "P: solvable in a time that is a power of n, such as `n^3`.",
        "NP: a proposed solution can be checked in such a time. A filled sudoku is easy to check.",
        "NP-hard: at least as hard as everything in NP.",
        "NP-complete: both in NP and NP-hard.",
      ),
      text("Everything in P is also in NP. Whether the two are equal is the most famous open question of computer science. Most people think that they are not."),
      heading("Reduction"),
      text("To show that B is hard, take a problem A that is known to be hard, and translate every question about A quickly into a question about B with the same answer. If B were easy, A would be too. The direction matters: from the known to the new."),
      code("A family tree of hard problems", `
circuit satisfiability
  -> SAT: can this formula become true?
    -> 3-SAT: only three terms in each clause
      -> clique: k people who all know each other
        -> vertex cover: k nodes that touch all edges
          -> Hamiltonian circle -> travelling salesman
      -> subset sum: do some of the numbers add up to t?`),
      heading("One reduction in full"),
      text("From 3-SAT to clique: for each clause, draw three nodes, one for each term. Connect two nodes if they are in different clauses and do not contradict each other (x and not x). With m clauses, the formula can become true exactly if there is a clique of m nodes: it chooses one true term in each clause."),
      text("From clique to vertex cover: take the same nodes and exactly the missing edges. A group is a clique in the first graph exactly if the others are a cover in the second."),
      heading("What to do with a hard problem"),
      steps(
        "Look at your case. Small n, trees, or small numbers may be easy. Subset sum with a target t takes only `n * t`.",
        "Search cleverly. Backtracking stops early. Branch and bound also calculates a limit for each branch: if even the best case is worse than what you have, cut it off.",
        "Accept nearly the best, with a promise. For vertex cover, take both ends of any uncovered edge: at most twice the best. For set cover, always take the set that covers most: about `ln n` times. For a round trip where the direct way is never longer, walk around the cheapest net: at most twice, and with Christofides' method at most 1.5 times.",
        "Improve step by step without a promise. Hill climbing takes the best small change until none helps. Simulated annealing sometimes accepts a worse one, less often as time passes, and so escapes from small hills.",
      ),
      text("Some problems have no good promise at all: for the general round trip, a guaranteed factor would already solve a hard problem."),
      text("Beyond all this there are questions that no program can answer, such as whether any given program will ever stop."),
    ],
    check: {
      question: "You want to show that your planning problem is NP-hard. What do you translate?",
      options: ["Your problem into 3-SAT", "A known hard problem into yours", "Your problem into sorting", "Nothing, a slow program is proof enough"],
      answer: 1,
      why: "If you could solve yours quickly, you could solve the known one through the translation.",
    },
  },
  {
    slug: "text-patterns-and-grammars",
    title: "Text, patterns and grammars",
    summary: "Search with an automaton, squeeze text, and read a formula like a compiler does.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Search boxes, regular expressions and programming languages stand on the same few ideas."),
      heading("Looking for a word"),
      text("The simple way tries every place and compares: `n * m` at worst. Better ideas:"),
      list(
        "KMP remembers how much of the pattern still fits after a mismatch, and never goes back in the text.",
        "Boyer-Moore compares from the end of the pattern. If the letter in the text does not occur in the pattern, it jumps over the whole length. For long patterns it reads only a part of the text.",
        "Rabin-Karp compares rolling hashes, which is good for many patterns of the same length.",
        "Aho-Corasick puts many words into one trie with links for mismatches and finds all in one go.",
      ),
      heading("Automata"),
      text("A finite automaton has states and moves with each letter to the next. For the pattern `aba`, the state is the number of letters that fit so far."),
      code("States for aba", `
state   on a   on b   other
  0      1      0      0
  1      1      2      0
  2      3      0      0
  3      1      2      0        3 = found`),
      text("A regular expression becomes an automaton. In the deterministic kind, each letter leads to exactly one state. The other kind may be in several states at once. If you follow all at once, the time is `n * m`. Many languages try one after another instead, and a pattern such as `(a+)+b` can then take exponential time."),
      heading("Grammars"),
      text("Brackets inside brackets cannot be described by a finite automaton, because it cannot count without a limit. For this you need a grammar."),
      code("Sums and products", `
expr   = term   { ("+" | "-") term }
term   = factor { ("*" | "/") factor }
factor = number | "(" expr ")"`),
      text("A recursive descent parser has one method for each rule. That `*` binds more tightly than `+` follows from the levels. Tools such as ANTLR write a parser from the grammar."),
      text("A compiler works in stages: letters to words (scanner), words to a tree (parser), checking types, improving, and writing machine code."),
      heading("Squeezing"),
      list(
        "Run length: `aaaab` becomes `4a1b`.",
        "Huffman: frequent letters get short codes, and no code is the beginning of another. Join the two rarest again and again.",
        "LZ77 and relatives: \"the same 20 letters as 300 places before\". Used in gzip and PNG together with Huffman.",
      ),
      text("No method makes every file smaller. There are fewer short files than long ones."),
      heading("Hiding"),
      text("Caesar shifted each letter by three. With only 25 shifts, you can try all. Replacing each letter by another has a huge number of keys, but letters keep their frequency: the most common sign is probably an e. A key as long as the text, truly random and used only once, cannot be broken. But you must bring the key there. Modern ciphers such as AES mix and replace in many rounds."),
    ],
    check: {
      question: "Why can a finite automaton not check whether brackets match?",
      options: ["Brackets are special signs", "It would have to count without a limit, but it has a fixed number of states", "It is too slow", "It can"],
      answer: 1,
      why: "A stack or a recursive method can remember any depth.",
    },
  },
  {
    slug: "heaps-that-can-merge",
    title: "Heaps that can be merged",
    summary: "Binary, binomial and Fibonacci heaps compared, and when the simple one is still the best.",
    level: "advanced",
    minutes: 9,
    body: [
      text("A binary heap in an array is simple and quick. But joining two of them takes linear time. Other shapes do better."),
      heading("Binomial heaps"),
      text("A binomial tree of order 0 is one node. One of order k is made of two of order k-1: the root with the larger key becomes a child of the other. So it has exactly `2^k` nodes."),
      text("A binomial heap holds at most one tree of each order, like the digits of a binary number. 13 elements are 8 + 4 + 1, so trees of the orders 3, 2 and 0."),
      list(
        "Merge: like adding binary numbers with a carry. `log n`.",
        "Insert: merge with a heap of one element.",
        "Remove the smallest: its children are themselves a heap. Merge them back.",
      ),
      heading("Fibonacci heaps"),
      text("They are lazy. Insert and merge only put trees into a list. The tidying up happens when the smallest is removed: then trees of the same order are joined until each order occurs once."),
      text("To make a key smaller, cut the node off and put it into the list. If a parent loses a second child, it is cut off too. This keeps the trees large enough. Their smallest sizes are Fibonacci numbers, hence the name."),
      code("Time for each operation (amortized for Fibonacci)", `
                    binary     binomial   Fibonacci
insert              log n      log n      1
look at smallest    1          log n      1
remove smallest     log n      log n      log n
make key smaller    log n      log n      1
merge               n          log n      1`),
      text("With them, Dijkstra takes `E + V log V`. In practice, the many pointers make them slow, and a binary heap or a heap with four children wins. A pairing heap is a simple relative that is quick in practice."),
      heading("Building all at once"),
      text("Turning an array into a binary heap from the last parent up to the root is linear, not `n log n`, because most nodes are near the bottom and sink only a little."),
      heading("Whole numbers as keys"),
      text("If keys are whole numbers below u, a van Emde Boas tree finds the next larger key in `log log u`. For priorities with few values, an array of queues is enough."),
    ],
    check: {
      question: "How many trees does a binomial heap with 21 elements have?",
      options: ["1", "3", "5", "21"],
      answer: 1,
      why: "21 is 16 + 4 + 1, which are three ones in binary.",
    },
  },
  {
    slug: "problem-families-for-interviews",
    title: "Families of interview problems",
    summary: "Fifteen kinds of tasks, the clue in the text for each, and the idea that solves it, with small worked examples.",
    level: "advanced",
    minutes: 14,
    body: [
      text("Hundreds of tasks are asked in interviews. They belong to few families. Learn to see the family."),
      heading("The clue and the idea"),
      list(
        "\"Sorted\", or \"the smallest value for which it works\": binary search, also over answers.",
        "\"Longest part with a condition\": a window with two ends.",
        "\"Pairs with a sum\": a hash set, or two pointers after sorting.",
        "\"The k largest\", \"a stream\", \"the middle value\": heaps.",
        "\"Next larger\", \"brackets\", \"rectangle under bars\": a stack.",
        "\"All combinations\": recursion with undo.",
        "\"Fewest steps\": breadth-first search. \"With costs\": Dijkstra.",
        "\"What must come first\": topological order.",
        "\"Same group?\": union-find.",
        "\"In how many ways\", \"the best sum\": dynamic programming.",
        "\"Overlapping times\": sort by start or by end, or sweep over events.",
        "\"Without extra memory\": use the array itself, signs, or bits.",
        "\"Prefix of words\": trie.",
        "\"Very large numbers\": rest after division, digits in an array.",
        "\"Design a class with fast ...\": join two structures, such as map and linked list.",
      ),
      heading("Without extra memory"),
      text("The values 1 to n, some twice: which are missing? Put each value at its own place."),
      code("Every number goes home", `
for (int i = 0; i < a.length; i++)
    while (a[i] != a[a[i] - 1]) {          // not at home yet
        int home = a[i] - 1, t = a[home];
        a[home] = a[i]; a[i] = t;
    }
// afterwards every i with a[i] != i + 1 is missing`),
      text("Each exchange brings one number home for good, so the time is O(n)."),
      heading("Three colours"),
      text("Sort an array with only 0, 1 and 2 in one pass: `low` is the border of the zeros, `high` of the twos, `i` walks. A 0 goes to `low`, a 2 to `high`, a 1 stays. After an exchange with `high`, do not move `i`, because the new value is unknown."),
      heading("Sweep over events"),
      text("How many meeting rooms do we need? Write \"+1\" at each start and \"-1\" at each end, sort by time with ends first, and add up. The largest sum is the answer."),
      code("Rooms for 9-11, 10-12, 11-13", `
9:+1 -> 1,  10:+1 -> 2,  11:-1 -> 1,  11:+1 -> 2,  12:-1 -> 1,  13:-1 -> 0      two rooms`),
      heading("A sample from a stream"),
      text("Choose k elements fairly from a stream of unknown length: keep the first k. For element number i (from 1), choose a number from 1 to i. If it is at most k, replace that one. In the end everybody had the chance k/n."),
      heading("Lists and trees"),
      text("A pointer with double speed finds the middle of a list, and a circle. For the entry of the circle, start a second pointer at the head and move both one step at a time. For a tree without a stack, Morris's idea threads the way back through empty links."),
      heading("Tasks about concurrency"),
      text("Printers in turn, readers and writers, a bounded queue, philosophers with forks. Name the shared data, choose a lock for it, wait in a loop, and always take several locks in the same order."),
      heading("Tasks without code"),
      text("\"How many litres of paint does a town use?\" State your assumptions, multiply, and check the size of the result. \"How would you test a pen?\" Ask who uses it, then test normal use, limits and abuse."),
      heading("In the interview"),
      steps(
        "Repeat the task and ask about size, order, repeats and empty input.",
        "Do an example by hand.",
        "Say the simple solution and its cost.",
        "Look for the clue, improve, and explain before you write.",
        "Write clear code, then walk through it with your example.",
        "Test the empty, the smallest and a strange case.",
      ),
      text("For questions about you, tell a story in four parts: situation, task, what you did, result. Prepare one each for a conflict, a mistake, leading and a hard problem."),
    ],
    check: {
      question: "\"Find the smallest daily limit so that all parcels are sent within 5 days.\" Which family?",
      options: ["Stack", "Binary search over the answer", "Trie", "Union-find"],
      answer: 1,
      why: "If a limit works, every larger one works too. So search for the border.",
    },
  },
];
