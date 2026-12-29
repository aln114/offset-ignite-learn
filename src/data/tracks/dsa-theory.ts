import { code, heading, list, note, steps, text } from "../blocks";
import type { Track } from "../types";
import { dsaTheoryDetail } from "./detail/dsa-theory";

export const dsaTheory: Track = {
  id: "dsa-theory",
  title: "DSA: how and why",
  description: "The ideas behind the tools: balanced trees, amortised cost, compression, flows, hard problems and numbers.",
  lessons: [
    {
      slug: "trees-that-stay-balanced",
      title: "Trees that stay balanced",
      summary: "See how AVL, red-black, B-trees and skip lists keep every search short, whatever order the data arrives in.",
      level: "advanced",
      minutes: 9,
      body: [
        text("Put the numbers 1 to 1,000 in order into a simple search tree, and you get a long chain. Each search then walks through hundreds of nodes. A balanced tree repairs itself after each change, so that about ten steps are enough."),
        heading("The rotation"),
        text("All repairs use one small move. Two nodes change places, and the order from left to right stays the same."),
        code("Rotate to the right", `
//      y            x
//     / \\          / \\
//    x   C   ->   A   y
//   / \\              / \\
//  A   B            B   C
static Node rotateRight(Node y) {
    Node x = y.left;
    y.left = x.right;
    x.right = y;
    return x;                // the new top of this part
}`),
        heading("AVL trees"),
        text("The heights of the left and right side of each node may differ by one at most. After an insertion, walk back up. At the first node that breaks the rule, one or two rotations repair it. Two are needed when the long side bends, first left and then right, or the other way round."),
        heading("Red-black trees"),
        text("Each node has a colour. Two rules matter: a red node has no red child, and every path down to an empty place passes the same number of black ones. So the longest path is at most twice as long as the shortest. The balance is looser than in an AVL tree, and changes need fewer rotations. Java's `TreeMap` uses this kind."),
        heading("B-trees for disks"),
        text("A disk always reads a whole block, so a node with one key would be a waste. A node of a B-tree has hundreds of keys and children. If a node is full, it is split, and its middle key moves up to the parent. The tree grows at the top, so all leaves have the same depth."),
        code("How flat is it?", `
500 children per node
level 1:         1 node
level 2:       500 nodes
level 3:   250,000 nodes
4 levels find one of about 60 billion keys`),
        text("In the B+ variant that databases use, all rows are in the leaves, and the leaves are linked. So a range is read by walking along the bottom."),
        heading("Other answers"),
        list(
          "Splay tree: each key you touch moves to the top. Keys used often stay near it.",
          "Treap: each node gets a random priority as well. Chance keeps it flat.",
          "Skip list: a sorted linked list with faster lanes above it. A coin decides how many lanes a new element joins. Java offers it as `ConcurrentSkipListMap`.",
        ),
        heading("Remembering more"),
        text("If each node also stores the size of its part, you can find the hundredth smallest key in a few steps. If it stores the highest end of all intervals below it, you can find overlaps. Such extra facts are cheap when each node can work them out from its children."),
        note("You will hardly ever write one yourself. Knowing them tells you when `TreeMap` is better than `HashMap`: for order, ranges and nearest keys."),
      ],
      check: {
        question: "Why does a B-tree have hundreds of keys in one node?",
        options: ["To use less memory", "Because a disk reads a whole block anyway", "Because rotations are forbidden", "To avoid sorting"],
        answer: 1,
        why: "Each level costs one read. Wide nodes mean few levels.",
      },
    },
    {
      slug: "cost-over-time-and-sorting-limits",
      title: "Cost over time and the limits of sorting",
      summary: "Work out the average price of rare expensive steps, solve recurrences, and sort without comparing or without enough memory.",
      level: "advanced",
      minutes: 9,
      body: [
        text("Big O describes how the work grows with the input. This lesson looks at three finer questions: what if only a few steps are expensive, what does a recursive method cost, and how fast can sorting ever be?"),
        heading("Three signs"),
        list(
          "O: grows at most this fast.",
          "Omega: grows at least this fast.",
          "Theta: both, so exactly this fast apart from a constant.",
        ),
        text("They say something different from best, average and worst case. Each of these cases can have its own O."),
        heading("Expensive now and then"),
        text("An `ArrayList` that is full doubles its space and copies everything. That one `add` is slow. But for n elements, all copies together are 1 + 2 + 4 + ... and stay below 2n. Spread over all calls, each costs a constant amount. This is the amortised cost."),
        text("Analogy: a yearly bus pass is a large payment on one day, and a small price for each ride. If the list grew by only ten places each time, the copies would add up to about n squared."),
        heading("What a recursion costs"),
        text("Write it as a sum: number of parts, size of the parts, and the work outside the calls. Draw the levels and add them up."),
        code("Three typical results", `
T(n) = 2 T(n/2) + n     every level costs n, log n levels   -> n log n   (merge sort)
T(n) = T(n/2) + 1       one step per level                  -> log n     (binary search)
T(n) = 2 T(n/2) + 1     the last level dominates            -> n         (visiting a tree)`),
        heading("Why n log n is a limit"),
        text("A sort that only compares gets one yes or no per question. There are n! possible orders, and each answer removes at best half of them. So about n log n questions are needed, however clever you are."),
        heading("Sorting without comparing"),
        list(
          "Counting sort: for small whole numbers, count how often each occurs. Time n + k for k possible values.",
          "Radix sort: sort by the last digit, then the one before, and so on. Each round must be stable, which means that equal elements keep their order.",
          "Bucket sort: spread evenly distributed values over boxes and sort each box.",
        ),
        code("Counting sort", `
static int[] sort(int[] values, int max) {      // values from 0 to max
    int[] count = new int[max + 1];
    for (int v : values) count[v]++;
    int[] result = new int[values.length];
    int place = 0;
    for (int v = 0; v <= max; v++)
        for (int i = 0; i < count[v]; i++) result[place++] = v;
    return result;
}`),
        heading("More data than memory"),
        steps(
          "Read as much as fits, sort it, write it to a file. Repeat.",
          "Open all sorted files at once.",
          "Always take the smallest first element, found with a heap, and write it to the result.",
        ),
        text("Reading in large blocks matters more here than the number of comparisons."),
        heading("The k-th smallest"),
        text("You need not sort for that. Split around a chosen element as in quicksort, and go on only in the part that contains the wanted place. On average, this takes n steps."),
        note("In practice, caches matter too. Walking through an array is much faster than jumping through a linked list with the same number of steps."),
      ],
      check: {
        question: "An `ArrayList` sometimes copies everything. What does one `add` cost on average over many calls?",
        options: ["Constant", "log n", "n", "n squared"],
        answer: 0,
        why: "All copies together stay below 2n, so each call pays a constant share.",
      },
    },
    {
      slug: "how-compression-works",
      title: "How compression works",
      summary: "Make data smaller without losing anything, with short codes for common letters and pointers to repeated text.",
      level: "advanced",
      minutes: 8,
      body: [
        text("A text file usually shrinks to a third. Nothing is lost, because ordinary data contains a lot that could be guessed. Compression looks for exactly that."),
        heading("Counting repeats"),
        text("Run-length encoding writes `W12 B3` instead of twelve white and three black dots. It is great for simple drawings and useless for normal text."),
        heading("Short codes for common letters"),
        text("Normally, every letter takes the same number of bits. Huffman coding gives frequent letters short codes and rare ones long codes. No code is the beginning of another, so no separators are needed."),
        steps(
          "Count how often each letter occurs. Each one becomes a small tree.",
          "Join the two rarest trees under a new node with the sum of both.",
          "Repeat until one tree is left.",
          "Going left means 0, going right means 1. The path to a letter is its code.",
        ),
        code("Build the tree with a heap", `
sealed interface Tree permits Leaf, Pair { int count(); }
record Leaf(char letter, int count) implements Tree { }
record Pair(Tree left, Tree right, int count) implements Tree { }

static Tree build(Map<Character, Integer> counts) {      // at least one letter
    var heap = new PriorityQueue<Tree>(Comparator.comparingInt(Tree::count));
    counts.forEach((letter, count) -> heap.add(new Leaf(letter, count)));
    while (heap.size() > 1) {
        Tree a = heap.remove(), b = heap.remove();
        heap.add(new Pair(a, b, a.count() + b.count()));
    }
    return heap.remove();
}
static void codes(Tree tree, String path, Map<Character, String> out) {
    switch (tree) {
        case Leaf leaf -> out.put(leaf.letter(), path.isEmpty() ? "0" : path);
        case Pair pair -> {
            codes(pair.left(), path + "0", out);
            codes(pair.right(), path + "1", out);
        }
    }
}`),
        text("For \"banana\", `a` occurs three times, `n` twice and `b` once. With `a` = 0, `n` = 11 and `b` = 10, the word takes 9 bits instead of 48. The receiver also needs the table, so very short texts can even grow."),
        text("This is a greedy method that is really optimal: the two rarest letters can always lie deepest without any loss."),
        heading("Pointing back"),
        text("The other idea is to replace a repeated piece by \"go back 40 letters and copy 12\". The LZ77 family does this. LZW, a relative, builds a dictionary of pieces as it reads, and the receiver builds the same one. ZIP and gzip combine both ideas: first pointers, then Huffman codes."),
        heading("Is there a limit?"),
        text("Yes. Entropy measures how much surprise each letter contains. No lossless method can beat it on average. So a compressed or encrypted file hardly shrinks a second time, and no method makes every file smaller."),
        heading("With loss"),
        text("Pictures, sound and film may leave out what people hardly notice. JPEG describes small squares as a mix of coarse and fine patterns and stores the fine ones less exactly. That is unsuitable for text and program files."),
        note("Compress before you encrypt, not afterwards. And do not compress secrets together with text that a stranger controls, because the size can reveal them."),
      ],
      check: {
        question: "Why can Huffman codes be read without separators?",
        options: ["They all have the same length", "No code is the beginning of another", "They are sorted", "The receiver guesses"],
        answer: 1,
        why: "As soon as the bits match a code, it is finished, because no longer one starts the same way.",
      },
    },
    {
      slug: "flows-and-matching",
      title: "Flows and matching",
      summary: "Find out how much fits through a network, where its narrowest place is, and how to pair people with tasks.",
      level: "advanced",
      minutes: 9,
      body: [
        text("Water flows through pipes of different width from a source to a sink. How much arrives at most? The same question hides behind roads, data lines and even the distribution of shifts."),
        heading("Look for a free path, again and again"),
        steps(
          "Find a path from source to sink on which every pipe still has room.",
          "Send as much as its narrowest pipe allows.",
          "Note the used room, and allow the same amount backwards.",
          "Repeat until there is no path.",
        ),
        text("The way backwards is the trick. It means: take back an earlier decision. Without it, a bad first path could block the best solution."),
        code("Always take the shortest free path", `
static int maxFlow(int[][] room, int source, int sink) {     // room is changed
    int total = 0, n = room.length;
    while (true) {
        int[] from = new int[n];
        Arrays.fill(from, -1);
        from[source] = source;
        var queue = new ArrayDeque<Integer>(List.of(source));
        while (!queue.isEmpty() && from[sink] == -1) {
            int a = queue.remove();
            for (int b = 0; b < n; b++)
                if (from[b] == -1 && room[a][b] > 0) { from[b] = a; queue.add(b); }
        }
        if (from[sink] == -1) return total;
        int amount = Integer.MAX_VALUE;
        for (int b = sink; b != source; b = from[b]) amount = Math.min(amount, room[from[b]][b]);
        for (int b = sink; b != source; b = from[b]) {
            room[from[b]][b] -= amount;
            room[b][from[b]] += amount;
        }
        total += amount;
    }
}`),
        text("With breadth-first search, the number of rounds depends only on the size of the network and not on the width of the pipes."),
        heading("The narrowest place"),
        text("Cut the network into two halves, source on one side and sink on the other. The pipes that cross the cut limit the flow. The largest flow is always equal to the smallest cut. So if you find both and they match, you have proof that nothing better exists. After the last round, the points you can still reach from the source form one side of that cut."),
        heading("Pairing"),
        text("Ravi can do the early and late shift, Asha only the late one, Meena the early and night shift. Who does what? Draw people on the left, shifts on the right, and a line for each possibility. Add a source before all people and a sink behind all shifts, each pipe with width 1. The largest flow is the largest number of pairs."),
        text("If everyone also has an order of preference on both sides, it is a different task: stable matching. One side asks in order of preference, and the other keeps the best offer so far. In the end, no two would both rather have each other."),
        heading("Shapes in the plane"),
        text("A related family of tasks uses points and lines. One small calculation carries most of it:"),
        code("Does the path turn left or right?", `
static long turn(long ax, long ay, long bx, long by, long cx, long cy) {
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);   // > 0 left, < 0 right, 0 straight
}`),
        list(
          "Do two segments cross? The ends of each lie on different sides of the other.",
          "The tight rope around all points, the convex hull: sort the points and drop every one that would make a right turn.",
          "The closest pair: split by a line, solve both halves, and check only a narrow strip in the middle.",
          "Many segments: move a vertical line across and keep only what it touches, in a sorted tree.",
        ),
        note("For squares on a map, a k-d tree or a quadtree finds nearby points without checking all."),
      ],
      check: {
        question: "What does the way backwards achieve in a flow?",
        options: ["It sends water back to the source", "It lets the method correct an earlier choice", "It makes pipes wider", "It finds shorter paths"],
        answer: 1,
        why: "Flow that was sent through a pipe can be redirected later, so a bad start does no harm.",
      },
    },
    {
      slug: "problems-that-resist",
      title: "Problems that resist",
      summary: "Recognise problems without a known fast solution, and choose between small inputs, good enough and lucky.",
      level: "advanced",
      minutes: 9,
      body: [
        text("Some tasks look harmless. Find the shortest round trip through 60 towns. There are more possible orders than atoms in the Earth, and nobody knows a method that is always fast. It helps to recognise such problems, so that you do not search for weeks."),
        heading("P and NP"),
        list(
          "P: problems that can be solved in polynomial time, such as n squared. Sorting and shortest paths belong here.",
          "NP: problems whose solution can be checked quickly once somebody shows it to you.",
          "NP-complete: the hardest in NP. A fast method for one of them would solve all.",
          "NP-hard: at least as hard, but the answer need not be easy to check.",
        ),
        text("A filled-in sudoku is quickly checked. Finding it is the hard part. Whether P and NP are really different is one of the great open questions."),
        heading("Showing that a problem is hard"),
        text("Take a problem that is known to be hard and translate it into yours. If your problem had a fast solution, the known one would have one too. The direction matters: from the known one to the new one."),
        list(
          "Can this logical formula become true? The first problem of this kind.",
          "Is there a group of k people who all know each other?",
          "Can a map be coloured with three colours?",
          "Do some of these numbers add up to exactly this sum?",
          "Which things fit best into a backpack?",
        ),
        text("Small differences decide. The shortest path is easy, and the longest without repeats is hard. Two colours are easy, three are hard."),
        heading("What to do then"),
        list(
          "Is your input small? For 20 things, try all combinations, and cut branches early.",
          "Is it a special case? On trees, many hard problems become easy.",
          "Are the numbers small? Dynamic programming solves the backpack in items times capacity.",
          "Is nearly the best enough? Some methods come with a promise.",
          "Heuristics: begin with some solution and improve it by small changes. Now and then accept a step back, so that you do not get stuck.",
          "A solver: describe the task as formulas and let a finished program search.",
        ),
        code("At most twice the best", `
// choose points so that every line has at least one of its ends chosen
static Set<Integer> cover(List<int[]> lines) {
    Set<Integer> chosen = new HashSet<>();
    for (int[] line : lines)
        if (!chosen.contains(line[0]) && !chosen.contains(line[1])) {
            chosen.add(line[0]);
            chosen.add(line[1]);
        }
    return chosen;
}`),
        text("The lines that trigger a choice share no ends, so every solution needs at least one point for each. We take two. More than twice the best is impossible."),
        heading("Linear programming"),
        text("Many planning tasks look like this: make the profit as large as possible while wood, hours and storage are limited, and everything grows in proportion. The limits form a shape with corners, and a best solution is always at a corner. The simplex method walks from corner to corner. Finished solvers handle thousands of variables. If the answers must be whole numbers, the task becomes hard again."),
        heading("Help from chance"),
        text("Some methods roll dice. One kind is always right and only usually fast, such as quicksort with a random choice. The other is always fast and only usually right, such as a test for prime numbers. If you repeat it, the chance of a mistake soon becomes tiny."),
        heading("What no program can do"),
        text("No program can decide for every other program whether it will ever end. This is the halting problem. It is not a question of speed. That is why analysis tools always miss something or warn once too often."),
      ],
      check: {
        question: "How do you show that your new problem X is hard?",
        options: ["Translate X into a hard problem", "Translate a known hard problem into X", "Try many inputs", "Write it in another language"],
        answer: 1,
        why: "Then a fast solution for X would also solve the known hard problem.",
      },
    },
    {
      slug: "numbers-parallel-work-and-puzzles",
      title: "Big numbers, parallel work and puzzles",
      summary: "Meet the ideas behind encryption and fast multiplication, split work across cores, and handle brain teasers calmly.",
      level: "advanced",
      minutes: 9,
      body: [
        text("These last topics are rare in daily work, but they stand behind things you use every hour. Here you get the idea of each."),
        heading("Calculating with remainders"),
        text("On a clock, 10 plus 5 is 3. Calculating with remainders works the same way, and the numbers never become large. With repeated squaring, even a power with a hundred-digit exponent takes only a few hundred steps."),
        code("A power with a remainder", `
static long power(long base, long exponent, long mod) {   // mod below about 3 billion
    long result = 1 % mod;
    base %= mod;
    while (exponent > 0) {
        if ((exponent & 1) == 1) result = result * base % mod;
        base = base * base % mod;
        exponent >>= 1;
    }
    return result;
}`),
        text("This is the heart of RSA encryption. Multiplying two huge primes is easy. Getting them back from the product takes far too long, as far as we know. Whether a number is prime can be tested quickly with random trials."),
        note("Use `BigInteger` to learn, and a tested library for real encryption. Home-made versions leak secrets through timing and small mistakes."),
        heading("Multiplying faster"),
        text("At school, multiplying two numbers of n digits takes n squared steps. If you split them cleverly, three small multiplications replace four, and it gets faster. Matrices have a similar trick, with seven instead of eight."),
        text("The fast Fourier transform, FFT, goes further. It describes a series of values by the waves it contains, in n log n steps. In that form, a complicated mixing of two series becomes a simple multiplication, value by value. It is used for sound, pictures and very large numbers."),
        heading("Many cores"),
        list(
          "Work: all steps added up. Span: the longest chain of steps that must wait for each other.",
          "With endless cores, you still need the span. If a tenth of the program cannot be divided, it will never be more than ten times as fast.",
          "Split until the parts are small, but not tiny, because handing over costs time as well.",
        ),
        code("Divide a sum among cores", `
class Sum extends RecursiveTask<Long> {
    private final int[] data; private final int from, to;
    Sum(int[] data, int from, int to) { this.data = data; this.from = from; this.to = to; }
    @Override protected Long compute() {
        if (to - from <= 10_000) {
            long sum = 0;
            for (int i = from; i < to; i++) sum += data[i];
            return sum;
        }
        int middle = (from + to) >>> 1;
        Sum left = new Sum(data, from, middle);
        left.fork();                                   // another core may take it
        long right = new Sum(data, middle, to).compute();
        return right + left.join();
    }
}
long total = ForkJoinPool.commonPool().invoke(new Sum(data, 0, data.length));`),
        text("For data on many machines, the same idea is called map and reduce: each works on its own part, results are sorted by key, and each key is added up in one place."),
        heading("Probability in short"),
        list(
          "\"And\" with independent events: multiply. \"Or\" with events that exclude each other: add.",
          "\"At least once\": calculate \"never\" and subtract it from 1.",
          "Expected value: each result times its chance, added up. You may add expected values, even if the events are connected.",
        ),
        text("In a group of 23 people, the chance of a shared birthday is above one half. This is also why hashes collide sooner than people think."),
        heading("Brain teasers"),
        steps(
          "Say what you understood, and ask about gaps.",
          "Try a tiny version: two instead of a hundred.",
          "Look for what never changes, or for a rule in the small results.",
          "Think backwards from the goal.",
          "Say what you are thinking. The path counts more than the answer.",
        ),
        text("Example: nine equal coins, one is heavier, and you have a balance. Compare three with three. The heavier group contains it, and if both are equal, it is in the third. Then compare one with one. Two weighings are enough, because each has three possible results and three times three is nine."),
      ],
      check: {
        question: "One fifth of a program cannot be divided. How much faster can it get with endless cores?",
        options: ["Endlessly", "Twenty times", "Five times", "Twice"],
        answer: 2,
        why: "The fifth remains, however little time the rest takes. 1 divided by 1/5 is 5.",
      },
    },
    ...dsaTheoryDetail,
  ],
  questions: [
    { id: "dsa-theory-1", question: "Why do databases use B+ trees and not red-black trees?", answer: ["Reading a block from storage is the expensive part. A node with hundreds of keys fills a block, so three or four reads find any row.", "The leaves are linked, so ranges and sorted output come almost for free."], followUp: "When is a hash index better, and what can it not do?" },
    { id: "dsa-theory-2", question: "What does amortised constant time mean?", answer: ["A single call may be slow, but any long series of calls costs a constant amount per call.", "It is not an average over luck. It holds for every series, as when an `ArrayList` doubles its space."], followUp: "For which kind of system is amortised cost not good enough?" },
    { id: "dsa-theory-3", question: "Your task turns out to be NP-hard. What do you do?", answer: ["Ask how large the input really is and whether it has a special form. Then a complete search with early cuts, or dynamic programming, may be enough.", "Otherwise use an approximation with a promise, a heuristic or a solver, and agree with others what \"good enough\" means."], followUp: "How would you measure how far a heuristic is from the best?" },
  ],
};
