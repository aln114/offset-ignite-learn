import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const dsaProblemNotebookLessons: Lesson[] = [
  {
    slug: "loops-that-hide-their-cost",
    title: "Loops that hide their cost",
    summary: "Read a dozen small loops, guess how often each one runs, and learn the few questions that give the right answer every time.",
    level: "beginner",
    minutes: 10,
    body: [
      text("You know the simple rule: a loop over n things costs n steps, and a loop inside a loop costs n times n. Interview tasks and exams like loops in which this rule gives a wrong answer. This lesson collects them."),
      text("Three questions solve nearly all of them. How does the variable change in each round? At which value does it stop? And is the inner loop equally long in every round of the outer loop?"),
      text("In all examples, `work` counts how often the inner line runs. `lg n` means: how often can you halve n until 1 is left? For 1,000,000 that is about 20."),
      heading("The variable does not grow by one"),
      code("Steps.java", `
static long growingSteps(int n) {              // the step gets longer each time
    long work = 0;
    for (int step = 1, sum = 1; sum <= n; step++, sum += step) work++;
    return work;
}
static long squares(int n) {                   // the test compares the square
    long work = 0;
    for (int i = 1; (long) i * i <= n; i++) work++;
    return work;
}
static long timesThree(int n) {                // the variable is multiplied
    long work = 0;
    for (long i = 1; i < n; i *= 3) work++;
    return work;
}`),
      text("In the first loop, `sum` is 1, then 1 + 2, then 1 + 2 + 3. After k rounds it is k * (k + 1) / 2, so about half of k². The loop ends when this passes n. So k is about the square root of 2n. For a million, that is 1,413 rounds and not a million."),
      text("The second loop stops when i² passes n: exactly `√n` rounds, rounded down."),
      text("In the third loop, `i` is 1, 3, 9, 27 and so on. It passes n after `log n` rounds with base 3. Every loop that multiplies or divides its variable by a fixed number is logarithmic. The base only changes a factor."),
      note("Write down the first five values of the variable. Then ask for a formula for the value after k rounds. Set it equal to n. This finds the answer more safely than looking at the shape of the loop."),
      heading("The inner loop has a different length each time"),
      code("Inner.java", `
static long halvingRounds(int n) {             // n, then n/2, then n/4 ...
    long work = 0;
    for (int size = n; size >= 1; size /= 2)
        for (int i = 0; i < size; i++) work++;
    return work;
}
static long jumps(int n) {                     // jump by i
    long work = 0;
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= n; j += i) work++;
    return work;
}`),
      text("Many people say `n log n` for the first one, because the outer loop has `lg n` rounds. But only the first round is long. The total is n + n/2 + n/4 + ..., and this never reaches 2n. So it is linear."),
      text("In the second one, the inner loop has n rounds for i = 1, half of them for i = 2, a third for i = 3. The total is n * (1 + 1/2 + 1/3 + ... + 1/n). The sum in brackets grows very slowly, like a logarithm. It is about 0.69 * lg n. So the cost is `n log n`, although neither of the two loops looks like a logarithm."),
      text("A relative: add up `lg 1 + lg 2 + ... + lg n`. This is `lg` of the product 1 * 2 * ... * n. Half of the parts are at least `lg(n/2)`, so the total is also of the order `n log n`."),
      heading("A break, and a door that is rarely open"),
      code("Doors.java", `
static long leavesAtOnce(int n) {              // two loops, but a break
    long work = 0;
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= n; j++) { work++; break; }
    return work;
}
static long[] rareDoor(int n) {                // {tests of the if, runs of the inner line}
    long tests = 0, work = 0;
    for (int i = 1; i < n; i++)
        for (int j = i; j < i * i; j++) {
            tests++;
            if (j % i == 0)                    // only when j is a multiple of i
                for (int k = 0; k < j; k++) work++;
        }
    return new long[] {tests, work};
}`),
      text("The break ends the inner loop after one round. Two loops, cost n."),
      text("The second method is a favourite trap. Three loops: `i` up to n, `j` up to n², `k` up to n². So it looks like n to the power 5. But the door `j % i == 0` is open only for j = i, 2i, 3i and so on. Below i² these are only i - 1 values. For each of them the inner loop runs j times. For one i that makes about i * i²/2, half of i³. Added up over all i, it is n⁴/8."),
      text("Do not forget the tests themselves. They run about n³/3 times. Here the inner line is larger, so the total is `Θ(n⁴)`. If the inner loop were a single step, the tests would decide."),
      heading("Count the last test, too"),
      text("\"How many comparisons does this loop make?\" is another question than \"how many rounds?\"."),
      code("Checks.java", `
static long comparisons(int n) {               // for (int j = 1; j <= n; j *= 2) { }
    long checks = 0;
    long j = 1;
    while (true) {
        checks++;                              // this is the comparison j <= n
        if (j > n) return checks;
        j *= 2;
    }
}`),
      text("The body runs for 1, 2, 4, ... up to the largest power of two that is not above n. That is `lg n`, rounded down, plus 1 rounds. One more comparison fails and ends the loop. So the answer is `lg n`, rounded down, plus 2. For n = 8 the comparisons see 1, 2, 4, 8 and 16, which makes 5."),
      text("Rounding up and adding 1 seems to work for 5, 6 and 7. For 8 it gives 4 and is wrong. Test exact counts at a power of two and at its neighbours."),
      heading("The measured numbers"),
      code("Counts for n = 1,000", `
growingSteps            44     about √(2n)
squares                 31     √n
timesThree               7     log n, base 3
halvingRounds        1,994     below 2n
jumps                8,053     n ln n = 6,908, and a little more
leavesAtOnce         1,000     n
rareDoor       124,583,708,250     about n⁴ / 8`),
      text("A good habit follows from this table: double n and count again. If the count doubles, it is linear. Four times as much means n², sixteen times as much means n⁴, and one more round means a logarithm."),
      heading("Best and worst case"),
      text("Some loops can stop early. A test for prime numbers tries divisors up to `√n` and returns when one fits. For an even number it stops after one try, for a prime it needs all `√n` tries. So say both: the best case is a fixed number of steps, the worst case is `Θ(√n)`."),
    ],
    check: {
      question: "The outer loop halves `size` from n down to 1. The inner loop runs `size` times. What is the total cost?",
      options: ["n log n, because the outer loop has lg n rounds", "log n", "n, because n + n/2 + n/4 + ... stays below 2n", "n², because there are two loops"],
      answer: 2,
      why: "The rounds are not equally long. Each is half of the one before, so all later rounds together are shorter than the first one.",
    },
  },
  {
    slug: "recursions-that-shrink-slowly",
    title: "Recursions that shrink by one, by parts, or by a root",
    summary: "Find the cost of recursive programs that the master rule does not cover, with one picture and one check by program.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("You know recurrences such as `T(n) = 2T(n/2) + n`, where `T(n)` is the time for size n. The master rule solves them, because the size is divided. Many programs shrink in another way: by one, into unequal parts, or to a square root. For each kind there is one short thought."),
      heading("The size shrinks by a fixed amount"),
      text("`T(n) = a * T(n - b) + work`. Each call starts `a` new calls, and each of them is smaller by `b`. The depth is about `n / b`, so it is long. What matters is `a`."),
      list(
        "One new call, `a = 1`: the levels are simply added up. `T(n) = T(n-3) + n²` is n² + (n-3)² + (n-6)² + ... That is n/3 parts, together about n³/9. One power more than the work of a single call.",
        "Two or more new calls: the number of calls is multiplied on each level. `T(n) = 3T(n-1) + 1` has 3 to the power n calls at the bottom. The own work hardly matters.",
        "With `b = 2`, only half as many levels exist. `T(n) = 3T(n-2) + 1` grows like 3 to the power n/2, about 1.73 to the power n.",
      ),
      text("This is why \"try all possibilities\" is slow and \"treat one item, then go on\" is not."),
      text("Here is a case where the own work does matter: `T(n) = 2T(n-1) + 2^n`. The top costs `2^n`. Below it are two calls with `2^(n-1)` each, together `2^n` again. All n levels cost the same, so the answer is `n * 2^n`. It is the same picture as in merge sort, only with other numbers."),
      heading("Fibonacci is not 2 to the power n"),
      code("Fib.java", `
static long calls = 0;
static long fib(int n) {
    calls++;
    return n < 2 ? n : fib(n - 1) + fib(n - 2);
}`),
      text("Two calls each time, so `2^n`? This is an upper limit, and it is far too high. The right branch is shorter than the left one, so the tree is not full. If `C(n)` is the number of calls, then `C(n) = C(n-1) + C(n-2) + 1`. That is almost the rule of the Fibonacci numbers themselves. The exact result is `2 * fib(n+1) - 1`."),
      text("For n = 30 that is 2,692,537 calls. `2^30` would be more than a billion. The true growth is 1.618 to the power n."),
      heading("The value and the time are two things"),
      text("Look at `T(n) = 2T(n-1) - 1` with `T(0) = 1`. Put in the numbers: T(1) = 1, T(2) = 1, T(3) = 1. Always 1! Does a program with this rule take constant time?"),
      text("No. Two different questions hide here. If the formula describes the time, the time is 1. But a program that computes this value with two recursive calls still makes `2^(n+1) - 1` calls to find out that the answer is 1. Always ask whether a formula describes a result or a cost."),
      heading("Unequal parts"),
      text("`T(n) = T(n/2) + T(n/4) + T(n/8) + n`. Add up the sizes of the parts: 1/2 + 1/4 + 1/8 = 7/8. So the second level costs 7/8 of the first, the third 7/8 of the second. The levels shrink by a fixed factor, and the first one decides. The total is at most `n * (1 + 7/8 + 49/64 + ...) = 8n`. So it is linear."),
      text("What if the own work is n²? Then compare the squares. `T(n) = T(n/2) + T(2n/3) + n²` has the second level (1/2)² + (2/3)² = 1/4 + 4/9 = 25/36 of n². That is less than 1, so the answer is `Θ(n²)`, at most `36/11 * n²`. The parts together are larger than n here, 1/2 + 2/3, and it does not matter."),
      list(
        "Add up how much work the children do compared with the parent.",
        "Less than 1: the root decides, and the answer is the work of the root.",
        "Exactly 1: every level costs the same, as in merge sort, so multiply by the number of levels, which is of the order `log n`.",
        "More than 1: the leaves decide, and you have to count them.",
      ),
      heading("A square root in the brackets"),
      text("`T(n) = T(√n) + 1` is known to be `lg lg n`: write n as `2^m`, and the root halves m. The same change of names solves its relatives."),
      text("`T(n) = 2T(√n) + lg n`. With `m = lg n`, this says `S(m) = 2S(m/2) + m`. You know this one, it is merge sort: `m * lg m`. Now go back: `T(n) = lg n * lg lg n`."),
      text("`T(n) = 2T(√n) + 1` becomes `S(m) = 2S(m/2) + 1`, which is linear in m. So `T(n) = Θ(lg n)`."),
      text("And `T(n) = √n * T(√n) + n`? Here a problem of size n is split into √n parts of size √n. Divide the whole line by n and call `T(n)/n` by the new name `U(n)`. The rule becomes `U(n) = U(√n) + 1`. So `U` is `lg lg n`, and `T(n) = n * lg lg n`. For a million, `lg lg n` is between 4 and 5."),
      heading("Let a program check you"),
      code("Ratios.py", `
from functools import lru_cache
from math import isqrt, log2, sqrt

@lru_cache(None)
def three(n): return 1 if n < 3 else three(n - 3) + n * n
@lru_cache(None)
def parts(n): return 1 if n < 8 else parts(n // 2) + parts(n // 4) + parts(n // 8) + n
@lru_cache(None)
def squares(n): return 1 if n < 3 else squares(n // 2) + squares(2 * n // 3) + n * n
def root(m):    return 1 if m <= 1 else root(m / 2) + 1     # T(n) / n for n = 2^m

print([round(three(n) / n**3, 4) for n in (300, 900)])
for n in (10**3, 10**6, 10**9):
    print(n, round(parts(n) / n, 2), round(squares(n) / n**2, 3))
print([root(m) for m in (4, 16, 64, 1024)])`),
      code("Output", `
[0.1128, 0.1117]
1000 3.8 3.197
1000000 6.19 3.272
1000000000 7.21 3.273
[3, 5, 7, 11]`),
      text("The first line runs towards 1/9. The second column stays below 8, the third below 36/11, which is 3.273. This is what a right guess looks like. If the numbers grow slowly but do not stop, a logarithm is missing in your guess. The last line shows `lg lg n`, plus 1, for n = 2^4, 2^16, 2^64 and 2^1024: even for enormous n it stays tiny."),
      heading("Which one grows faster?"),
      text("To put strange functions in order, compare their logarithms. Products become sums, and powers become products."),
      list(
        "`lg` of `n^(lg n)` is `(lg n)²`.",
        "`lg` of `2^n` is n.",
        "`lg` of `n!` is about `n lg n`.",
      ),
      text("So `n^(lg n)` grows slower than `2^n`, and `2^n` slower than `n!`. One warning: only a clear difference of the logarithms counts. `n` and `n²` have the logarithms `lg n` and `2 lg n`, which look alike up to a factor, and yet the functions are different. In the same way, `2^(3n)` is `8^n`, and this is not `O(2^n)`."),
    ],
    check: {
      question: "`T(n) = T(n/3) + T(n/4) + n²`. What is the answer?",
      options: ["n² log n, because there are log n levels", "n³", "n², because the children do 1/9 + 1/16 of the work of the parent", "n, because the parts add up to less than n"],
      answer: 2,
      why: "Compare the work of one level with the next. 1/9 + 1/16 is 25/144, far below 1. So the levels shrink quickly and the root decides.",
    },
  },
  {
    slug: "circles-and-counting-out",
    title: "Lists that go in circles, and counting out",
    summary: "Build a circular list with one clever pointer, split it, play the counting-out game, and send runners with odd speeds.",
    level: "beginner",
    minutes: 10,
    body: [
      text("In a normal linked list the last node points to nothing. In a circular list it points back to the first. Round after round, everybody gets a turn: players at a table, programs that share one processor, pictures in a slide show."),
      text("There is no `null` at the end, so every loop needs another way to stop, and that is where most mistakes happen."),
      heading("Keep the last node, not the first"),
      text("Which node should the list remember? Most people say the first. Then adding at the end means a walk around the whole circle, O(n), only to find the last node."),
      text("Remember the last node instead. The first one is then simply `last.next`, one step away. Now both ends are close."),
      code("Ring.java", `
static class Node { int value; Node next; Node(int v) { value = v; } }

static class Ring {
    Node last;                                  // null means: empty
    void addFirst(int v) {
        Node n = new Node(v);
        if (last == null) { last = n; n.next = n; return; }     // points to itself
        n.next = last.next;
        last.next = n;
    }
    void addLast(int v) { addFirst(v); last = last.next; }      // the new first is now the last
    int removeFirst() {
        if (last == null) throw new NoSuchElementException();
        Node first = last.next;
        if (first == last) last = null;                         // it was the only one
        else last.next = first.next;
        return first.value;
    }
    int removeLast() {                                          // must find the one before: O(n)
        if (last == null) throw new NoSuchElementException();
        int v = last.value;
        Node before = last;
        while (before.next != last) before = before.next;
        if (before == last) last = null;
        else { before.next = last.next; last = before; }
        return v;
    }
    List<Integer> values() {
        List<Integer> out = new ArrayList<>();
        if (last == null) return out;
        Node n = last;
        do { n = n.next; out.add(n.value); } while (n != last);
        return out;
    }
}`),
      text("Look at `addLast`. It puts the new node between last and first, exactly like `addFirst`. Then it only says: \"this one is the last\". In a circle, front and back are the same gap. Only `removeLast` is slow, because nobody knows the node before the last. If you need it often, use links in both directions."),
      text("Two borders deserve a test each time: the empty circle, and the circle with one node, which points to itself."),
      text("The loop in `values` is a `do ... while`. A normal `while (n != start)` would end at once, since we begin at the place where we want to stop."),
      heading("Cut a circle into two"),
      text("\"Divide a circular list into two circles of equal size. If the number is odd, the first gets one more.\""),
      text("The simple way counts the nodes and walks half of the way. That is O(n) and fine. One walk with two runners does it, too: the fast one takes two steps, the slow one takes one. When the fast one comes back to the start, the slow one is in the middle."),
      code("Halves.java", `
static Node[] halves(Node head) {              // returns the heads of both circles
    if (head == null || head.next == head) return new Node[] {head, null};
    Node slow = head, fast = head;
    while (fast.next != head && fast.next.next != head) {
        slow = slow.next;
        fast = fast.next.next;
    }
    if (fast.next != head) fast = fast.next;   // even number: one more step to the end
    Node second = slow.next;
    slow.next = head;                          // close the first circle
    fast.next = second;                        // close the second circle
    return new Node[] {head, second};
}`),
      text("The order matters. First remember `second`, then change the links."),
      heading("Counting out"),
      text("Children stand in a circle and count: one, two, three, out! They go on behind the gap, until one child is left. With 7 children and \"every third\", the children leave in the order 3, 6, 2, 7, 5, 1. Child 4 wins. Which place should you choose for n children and every k-th?"),
      text("The honest way plays the game. Start at the last node, take k - 1 steps, and remove the next node."),
      code("CountingOut.java", `
static int play(int n, int k) {                // the number of the winner, 1 to n
    Ring ring = new Ring();
    for (int i = 1; i <= n; i++) ring.addLast(i);
    Node before = ring.last;
    while (before.next != before) {
        for (int i = 1; i < k; i++) before = before.next;
        before.next = before.next.next;        // the k-th is out
    }
    return before.value;
}
static int winner(int n, int k) {
    int place = 0;                             // one child: it stands at place 0
    for (int size = 2; size <= n; size++) place = (place + k) % size;
    return place + 1;
}`),
      text("Playing costs n * k steps. For a million children and every thousandth, that is a billion."),
      text("The second method needs only n steps and no list. The idea: think backwards. Number the places from 0. In a circle of `size` children, the first one out stands at place k - 1. After that, the game goes on with `size - 1` children, and the count begins at place k. So who stands at place p in the smaller game stood at place `p + k` before, counted around the circle. That is the line in the loop."),
      text("Check it with n = 7 and k = 3. The place runs through 0, 1, 1, 0, 3, 0, 3. So the winner stands at place 3, and that is child 4."),
      note("Both methods must agree. A slow method that plays the game exactly as told is the best test for a formula."),
      heading("Runners with other speeds"),
      text("You know that a runner with one step and a runner with two steps must meet in a circle. Then one goes back to the start, both take single steps, and they meet where the circle begins. Does this work with other speeds?"),
      text("Say the circle has L nodes and the way to it has a nodes. After t rounds, runners with speeds p and q are apart by (q - p) * t steps. They stand on the same node if both are in the circle and this distance is a multiple of L."),
      list(
        "Speeds 2 and 3: the distance is t, so they meet when t is a multiple of L. The slow runner has gone 2t steps, also a multiple of L. So the second part works as well.",
        "Speeds 1 and 3: the distance is 2t. They always meet. But if L is even, they may meet after half a round, for example t = L/2. Then the slow runner has not gone a multiple of L, and the second part finds a wrong node or never ends.",
      ),
      text("So meeting is easy, and finding the beginning needs more. With speeds 1 and 2 both things hold, and nothing is saved by running faster. Stay with 1 and 2."),
      text("Once they have met, the length of the circle is easy: leave one runner there, let the other go around, and count. To repair the list, walk around the circle from its beginning to the node before it, and set its link to `null`."),
    ],
    check: {
      question: "Why does a circular list store its last node and not its first?",
      options: ["The last node has the largest value", "The garbage collector needs it", "The first node can change", "From the last node, the first is one step away, so both ends are reached in O(1)"],
      answer: 3,
      why: "From the first node, you would have to walk around the whole circle to find the last one.",
    },
  },
  {
    slug: "one-walk-over-a-list",
    title: "One walk over a list of unknown length",
    summary: "Find places like n/3 or the square root of n without knowing n, sort a list into two lanes, and add long numbers in one pass.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("\"The list is long, and you do not know how long. You may walk over it once.\" This sentence turns easy tasks into good puzzles. This lesson collects those that the usual pair of runners does not solve directly."),
      code("The node", `
static class Node {
    int value; Node next;
    Node(int value, Node next) { this.value = value; this.next = next; }
}`),
      heading("A second pointer that moves now and then"),
      text("\"Return the node at place n/k, rounded up.\" The simple way counts first and walks again: two walks. For one walk, ask: when does the answer change while the list grows?"),
      text("Take k = 3. For 1, 2 or 3 nodes the answer is node 1. For 4, 5 or 6 nodes it is node 2. So the answer moves one place at nodes 1, 4, 7, 10 and so on. Let a second pointer move exactly then."),
      text("The same thought finds the node at place `√n`, rounded down. Its answer moves when the count reaches 1, 4, 9, 16. And \"the last node whose place is a multiple of k\" jumps to the front runner at each multiple."),
      code("Places.java", `
static Node fraction(Node head, int k) {       // place n/k, rounded up
    Node answer = null;
    int count = 0;
    for (Node n = head; n != null; n = n.next)
        if (count++ % k == 0) answer = answer == null ? head : answer.next;
    return answer;
}
static Node root(Node head) {                  // place √n, rounded down
    Node answer = null;
    long count = 0, side = 1;
    for (Node n = head; n != null; n = n.next)
        if (++count == side * side) { answer = answer == null ? head : answer.next; side++; }
    return answer;
}
static Node lastMultiple(Node head, int k) {   // 19 nodes, k = 3: node 18
    Node answer = null;
    int place = 1;
    for (Node n = head; n != null; n = n.next, place++)
        if (place % k == 0) answer = n;
    return answer;
}`),
      text("All three need O(n) time, two or three variables, and one walk. Look at how the counting begins. In `lastMultiple`, places start at 1. If you start at 0, you get node 19 and not node 18, a typical mistake. Say aloud whether the first node is number 0 or number 1."),
      note("The pattern: imagine that the list grows by one node. How does the answer change? If it stays or moves one step, one walk is enough."),
      text("This also works with a stream of data that you cannot read twice."),
      heading("Two lanes: even values first"),
      text("\"Put all even values before all odd ones, and keep the order inside both groups.\" Build two lists while you walk, and join them at the end. No node is copied."),
      code("EvensFirst.java", `
static Node evensFirst(Node head) {
    Node evens = new Node(0, null), odds = new Node(0, null);   // two helpers
    Node e = evens, o = odds;
    for (Node n = head; n != null; n = n.next)
        if (n.value % 2 == 0) e = e.next = n;
        else o = o.next = n;
    o.next = null;                             // without this line, the list may become a circle
    e.next = odds.next;
    return evens.next;
}`),
      text("Two lines at the end carry the risk. The last odd node still has its old link. If an even node stood behind it, that link leads back into the first lane, and a walk never ends. So cut it with `o.next = null`."),
      text("And the head has changed. The method must return the new head. A method that returns the old one works only when the first value was even."),
      text("The helpers also save the questions \"is this the first even one?\" and \"are there any even ones at all?\". Test with only even, only odd, and no values."),
      heading("Swap neighbours, take in turns"),
      text("\"Swap each pair: 1 2 3 4 5 becomes 2 1 4 3 5.\" And: \"Take one node from each list in turn, until one is empty, then the rest.\""),
      code("Pairs.java", `
static Node swapPairs(Node head) {
    Node start = new Node(0, head), before = start;
    while (before.next != null && before.next.next != null) {
        Node first = before.next, second = first.next;
        first.next = second.next;
        second.next = first;
        before.next = second;
        before = first;                        // first is now the back one of the pair
    }
    return start.next;
}
static Node inTurns(Node a, Node b) {
    Node start = new Node(0, null), end = start;
    while (a != null) {
        end = end.next = a;
        a = a.next;
        Node t = a; a = b; b = t;              // the other list is next
    }
    end.next = b;
    return start.next;
}`),
      text("A list with one node must come back unchanged. In versions without a helper node, this case often returns `null`, and the list is lost."),
      text("In `inTurns`, the two names change places after each step. So one line of code serves both lists. When the list whose turn it is becomes empty, the rest of the other is added in one step. The loop has at most 2 * min(n, m) + 1 rounds."),
      text("Taking in turns is not merging. Two sorted lists do not give a sorted list this way: 1 2 and 5 6 become 1 5 2 6."),
      heading("What two sorted lists have in common"),
      text("Compare the two front values. The smaller one cannot occur in the other list any more, so go on there. If they are equal, note the value and go on in both."),
      code("Common.java", `
static List<Integer> common(Node a, Node b) {
    List<Integer> out = new ArrayList<>();
    while (a != null && b != null) {
        if (a.value < b.value) a = a.next;
        else if (a.value > b.value) b = b.next;
        else { out.add(a.value); a = a.next; b = b.next; }
    }
    return out;
}`),
      text("That is O(n + m) instead of O(n * m) for comparing everything with everything. If a value occurs twice in one list and three times in the other, it is noted twice."),
      heading("Add with the large digits first"),
      text("Two lists hold long numbers with the largest digit first: `9 9 5` and `7`. You add from the right, but lists run from the left. The known ways are to turn the lists around or to use two stacks. There is a third one, with O(1) extra memory besides the result."),
      text("A carry only travels through nines. So remember the last digit that is not a nine. When a carry comes, this digit grows by one, and all nines behind it become zeros."),
      code("AddLargeFirst.java", `
static Node add(Node a, Node b) {              // 995 + 7: 9 -> 9 -> 5 and 7
    int n = length(a), m = length(b);
    if (n < m) { Node t = a; a = b; b = t; int s = n; n = m; m = s; }
    Node start = new Node(0, null), end = start, calm = start;   // calm: last digit below 9
    for (int left = n; left > 0; left--, a = a.next) {
        int sum = a.value;
        if (left <= m) { sum += b.value; b = b.next; }
        if (sum > 9) {
            calm.value++;
            for (Node z = calm.next; z != null; z = z.next) z.value = 0;
            sum -= 10;
        }
        end = end.next = new Node(sum, null);
        if (sum < 9) calm = end;
    }
    return start.value > 0 || start.next == null ? start : start.next;
}
static int length(Node n) { int c = 0; for (; n != null; n = n.next) c++; return c; }`),
      text("Follow 995 + 7. The digits 9 and 9 are written, and `calm` stays at the helper in front, which is 0. Then 5 + 7 = 12: the helper becomes 1, both nines become 0, and 2 is written. The result is 1002."),
      text("Each digit becomes zero at most once in this way, because `calm` moves behind it afterwards. So the total stays O(n + m)."),
    ],
    check: {
      question: "You have to return the middle third of a list, but the length is unknown. What is the key question for a solution with one walk?",
      options: ["Is the list sorted?", "How does the answer change when the list grows by one node?", "How much memory does one node need?", "Can the list be turned around?"],
      answer: 1,
      why: "If the places in the answer only stand still or move forward by one, a slow pointer can follow the front one.",
    },
  },
  {
    slug: "lists-with-clever-nodes",
    title: "Lists with clever nodes: XOR, blocks and fast lanes",
    summary: "Save half of the links in a two-way list, store many values in one node, and build a skip list that searches in log n steps.",
    level: "advanced",
    minutes: 10,
    body: [
      text("A plain linked list has three weak points. Links cost memory. Nodes lie scattered, so the processor waits for memory. And a search must look at every node. Three relatives repair one point each."),
      heading("One link that leads in both directions"),
      text("In a two-way list, each node stores the node before and the node after. An XOR list stores only one number: `before XOR after`. XOR compares bits and gives 1 where they differ. It has a useful property: `(a XOR b) XOR a` is `b` again. Whoever knows one neighbour can calculate the other."),
      text("You always know one: the node you are coming from. So walk with two variables, the last node and the current one. The next one is `link XOR last`."),
      text("In C, the numbers are memory addresses. Java does not give you addresses, and the garbage collector moves objects. But we can keep the nodes in arrays and use their index. Index 0 means \"nobody\"."),
      code("XorList.java", `
static class XorList {
    int[] value = new int[4], link = new int[4];
    int used = 0, first = 0, last = 0;          // place 0 stays empty: "nobody"
    void addLast(int v) {
        if (++used == value.length) {
            value = Arrays.copyOf(value, 2 * used);
            link = Arrays.copyOf(link, 2 * used);
        }
        value[used] = v;
        link[used] = last;                      // before = last, after = 0
        if (last == 0) first = used;
        else link[last] ^= used;                // its "after" was 0, now it is the new one
        last = used;
    }
    List<Integer> walk(int from) {              // walk(first) forwards, walk(last) backwards
        List<Integer> out = new ArrayList<>();
        int before = 0;
        for (int n = from; n != 0; ) {
            out.add(value[n]);
            int next = link[n] ^ before;
            before = n;
            n = next;
        }
        return out;
    }
}`),
      text("The same method walks in both directions. Only the start differs. You could even turn the whole list around in O(1): exchange `first` and `last`."),
      text("Try the numbers. The nodes 1, 2, 3 hold the links 0 XOR 2 = 2, then 1 XOR 3 = 2, then 2 XOR 0 = 2. Coming from 1, at node 2: 2 XOR 1 = 3. Coming from 3: 2 XOR 3 = 1."),
      text("The price: with only a node in your hand, you can go nowhere. You need a neighbour, too. So you cannot remove a node in O(1) if you know only the node itself, and that is the main reason for two-way lists. Today this is an exercise and an idea for tiny devices."),
      text("The same trick exists for trees: a node stores `parent XOR left` and `parent XOR right`. Then you can go down and up again without a stack. On the way up, you must also know whether you come from the left or the right child."),
      heading("Many values in one node"),
      text("Now a node holds a small array instead of one value. This is called an unrolled list."),
      text("Count the memory for a million `int` values, with 8 bytes for each link and 16 bytes that the system needs for each piece of memory. A two-way list with single values: 4 + 8 + 8 + 16 = 36 bytes for each value. With blocks of 100 values: 400 for the values, 8 for the link, 4 for the count and 16 for the system, together 428. That is 4.28 bytes for each value. Even if the blocks are only half full, it is far below 36."),
      text("The second gain is speed. The values of a block lie side by side, so a walk loads many of them at once."),
      text("To find the value at place i, jump from block to block and subtract the counts. With blocks of about `√n` values there are about `√n` blocks, so finding costs O(√n)."),
      text("To insert into a full block, there are two ways. Either split it into two half full blocks. Or keep all blocks full and push one value over the border of each following block. In the second case each block should be a small circular array: then taking one from the back and putting one at the front is O(1), and the whole insertion is O(√n)."),
      code("Blocks.java", `
static class Blocks {
    static final int SIZE = 4;                  // small, so that splits happen in a test
    static class Block { int[] a = new int[SIZE]; int count; Block next; }
    final Block head = new Block();
    int get(int i) {
        Block b = head;
        while (i >= b.count) { i -= b.count; b = b.next; }
        return b.a[i];
    }
    void insert(int i, int v) {                 // 0 <= i <= number of values
        Block b = head;
        while (i > b.count) { i -= b.count; b = b.next; }
        if (b.count == SIZE) {                  // full: move the back half to a new block
            Block half = new Block();
            half.count = SIZE / 2;
            b.count = SIZE - half.count;
            System.arraycopy(b.a, b.count, half.a, 0, half.count);
            half.next = b.next;
            b.next = half;
            if (i > b.count) { i -= b.count; b = half; }
        }
        System.arraycopy(b.a, i, b.a, i + 1, b.count - i);
        b.a[i] = v;
        b.count++;
    }
}`),
      text("You meet this idea in text editors, in queues that grow block by block, and in the leaves of B+ trees in databases."),
      heading("Fast lanes"),
      text("A sorted list is slow to search, because you cannot jump into the middle. So add a second lane above it that stops only at every second node. A third lane stops at every fourth node, and so on. Search in the top lane first. When the next stop would be too far, go down one lane. With `lg n` lanes, two or fewer steps are needed on each. That is like binary search."),
      text("But an insertion would destroy the exact pattern. A skip list gives up the pattern and throws a coin. Each new node stands in the lowest lane. While the coin shows heads, it joins one more lane. On average, half of the nodes are in lane 2, a quarter in lane 3. All links together are about `n + n/2 + n/4 + ...`, so fewer than 2n."),
      code("SkipList.java", `
static class SkipList {
    static class Node {
        final int key; final Node[] next;
        Node(int key, int lanes) { this.key = key; next = new Node[lanes]; }
    }
    static final int MAX = 24;
    final Node head = new Node(0, MAX);         // its key is never read
    final Random coin = new Random();
    Node[] before(int key) {                    // in each lane: the last node below key
        Node[] path = new Node[MAX];
        Node n = head;
        for (int lane = MAX - 1; lane >= 0; lane--) {
            while (n.next[lane] != null && n.next[lane].key < key) n = n.next[lane];
            path[lane] = n;                     // go down here
        }
        return path;
    }
    boolean contains(int key) {
        Node n = before(key)[0].next[0];
        return n != null && n.key == key;
    }
    boolean add(int key) {
        Node[] path = before(key);
        if (path[0].next[0] != null && path[0].next[0].key == key) return false;
        int lanes = 1;
        while (lanes < MAX && coin.nextBoolean()) lanes++;
        Node n = new Node(key, lanes);
        for (int i = 0; i < lanes; i++) { n.next[i] = path[i].next[i]; path[i].next[i] = n; }
        return true;
    }
    boolean remove(int key) {
        Node[] path = before(key);
        Node n = path[0].next[0];
        if (n == null || n.key != key) return false;
        for (int i = 0; i < n.next.length; i++) path[i].next[i] = n.next[i];
        return true;
    }
}`),
      text("All three operations begin with the same walk. It remembers in each lane where it went down. These are exactly the nodes whose links must change."),
      text("Searching costs O(log n) steps on average. In the worst case, when the coin is very unlucky, it is O(n), but for large n this practically never happens. Note what the chance depends on: on the coin, not on your data. Keys that arrive in sorted order do no harm, while a simple search tree would become a long line."),
      text("Why not a balanced tree? A skip list needs no rotations. An insertion changes only a few links next to the new node, so several threads can work in it at the same time. Java has `ConcurrentSkipListMap` for this."),
    ],
    check: {
      question: "You stand on a node of an XOR list and know nothing else. Where can you go?",
      options: ["To the next node only", "To the node before only", "In both directions", "Nowhere, because you need one neighbour to calculate the other"],
      answer: 3,
      why: "The node stores only the mixture of both neighbours. One of them must be known to get the other one out.",
    },
  },
  {
    slug: "orders-from-a-stack",
    title: "What a stack can put in order, and a calculator",
    summary: "Decide which orders a stack can produce, reverse a stack with recursion, keep its middle at hand, and calculate formulas in one pass.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("A stack gives back the last thing first. That sounds simple, but interview questions about it can be tricky. This lesson collects four kinds that go beyond matching brackets."),
      heading("Is this list of actions possible?"),
      text("Write P for push and T for take. A plan such as `PPTPTT` tells you what to do with an empty stack. Which plans are possible, if the stack shall be empty at the end?"),
      text("Two rules are enough. Reading from the left, there may never be more T than P, because you cannot take from an empty stack. And at the end both numbers must be equal. One counter checks this: add 1 for P, subtract 1 for T. It may touch zero, but it may not fall below, and it must end at zero."),
      text("It is the same question as \"do these brackets fit?\", with P as the opening one. For one kind of bracket you need only this counter and no stack."),
      heading("Can this order come out?"),
      text("Coaches 1, 2, 3, 4, 5, 6 come on a track and may be pushed into a dead end, which works like a stack. In between, you can take coaches out at the end where they came in. Can they leave in the order `3 2 5 6 4 1`? And in the order `1 5 4 6 2 3`?"),
      text("Do not think up a clever plan. Simply play: push the next coach, then take out as long as the top is the one that is wanted now. There is never a reason to wait: if the wanted coach is on top, everything pushed onto it would only stand in its way."),
      code("Orders.java", `
static String plan(int[] wanted) {             // 1..n in the order in which they shall leave
    StringBuilder out = new StringBuilder();
    Deque<Integer> stack = new ArrayDeque<>();
    int next = 0;
    for (int coach = 1; coach <= wanted.length; coach++) {
        stack.push(coach);
        out.append('P');
        while (!stack.isEmpty() && stack.peek() == wanted[next]) {
            stack.pop();
            out.append('T');
            next++;
        }
    }
    return stack.isEmpty() ? out.toString() : null;    // null: impossible
}`),
      text("Each coach is pushed once and taken at most once, so it is O(n). The first order works with the plan `PPPTTPPTPTTT`. The second does not: when 5 leaves, the coaches 2, 3 and 4 are inside, with 4 on top and 2 at the bottom. So 3 must leave before 2."),
      text("This gives a rule you can see without playing. An order is impossible exactly when it contains three coaches in the pattern \"largest, smallest, middle\", not necessarily side by side. Here 5, 2, 3. When 5 leaves, 2 and 3 are both still inside, and the later one lies on top."),
      text("How many orders are possible? For n = 1, 2, 3, 4 there are 1, 2, 5, 14 of 1, 2, 6, 24. These are the Catalan numbers again, since each possible order belongs to exactly one correct plan of P and T."),
      heading("Turn a stack around with recursion only"),
      text("\"Reverse the order in a stack. You may use only push and pop, and no second structure.\" The trick is that recursion has a stack of its own: the open calls."),
      code("Reverse.java", `
static void reverse(Deque<Integer> s) {
    if (s.isEmpty()) return;
    int top = s.pop();
    reverse(s);                                // trust: the rest is now reversed
    putUnder(s, top);
}
static void putUnder(Deque<Integer> s, int x) {
    if (s.isEmpty()) { s.push(x); return; }
    int top = s.pop();
    putUnder(s, x);
    s.push(top);
}`),
      text("`putUnder` lifts everything, lays x on the ground, and puts everything back. It costs as many steps as there are items. `reverse` calls it for each item. So the time is O(n²), and the open calls need O(n) memory. With a queue it would be O(n) time. So this is an exercise in recursion, not a good tool."),
      heading("The middle at hand"),
      text("\"Build a stack that also finds and removes its middle item, each in O(1).\""),
      text("An array finds the middle at once, but removing it moves half of the items. A linked list removes in O(1), but finds slowly. So keep a list and a pointer to the middle, and move this pointer by at most one step per action."),
      text("When does it move? Let the middle be number n/2 from the bottom, rounded up. When n grows from 1 to 2, the middle stays 1. When it grows from 2 to 3, the middle becomes 2. So it goes up when the new n is odd. After a removal it goes down when the new n is even."),
      text("The pointer walks up and down, so the nodes need links in both directions. With links in one direction only, one of the two moves is impossible."),
      code("MiddleStack.java", `
static class MiddleStack {
    static class Node { int value; Node up, down; }
    Node top, middle;
    int size;
    void push(int v) {
        Node n = new Node();
        n.value = v;
        n.down = top;
        if (top != null) top.up = n;
        top = n;
        if (++size == 1) middle = n;
        else if (size % 2 == 1) middle = middle.up;
    }
    int pop() {
        if (size == 0) throw new NoSuchElementException();
        Node n = top;
        if (--size % 2 == 0) middle = middle.down;     // first the pointer, then the node
        top = n.down;
        if (top != null) top.up = null;
        return n.value;
    }
    int removeMiddle() {
        if (size == 0) throw new NoSuchElementException();
        Node n = middle;
        if (n.up != null) n.up.down = n.down; else top = n.down;
        if (n.down != null) n.down.up = n.up;
        middle = --size % 2 == 0 ? n.down : n.up;
        return n.value;
    }
}`),
      text("Check `removeMiddle` with 1 2 3 4 5. The middle is 3. Without it there are 1 2 4 5, and number 2 from the bottom is 2, the node below. Remove once more: 1 4 5 is left, and the middle is 4, the node above the removed one."),
      heading("Calculate a formula in one pass"),
      text("\"Calculate `2 + 3 * 4 ^ 2`, where `^` means power.\" You know how to turn a formula into postfix form and calculate that. Both steps can run at the same time, with one stack for numbers and one for signs."),
      text("The rule for a new sign: first carry out the signs on the stack that are stronger. If a sign is equally strong, it depends on the side. `9 - 4 - 3` means `(9 - 4) - 3`, so the older sign goes first. But `2 ^ 3 ^ 2` means `2 ^ (3 ^ 2)`, so the older sign must wait. If you forget this, you get 64 and not 512."),
      code("Formula.java", `
static long calculate(String text) {           // digits, + - * / ^ and brackets
    Deque<Long> numbers = new ArrayDeque<>();
    Deque<Character> signs = new ArrayDeque<>();
    for (int i = 0; i < text.length(); i++) {
        char c = text.charAt(i);
        if (c == ' ') continue;
        if (Character.isDigit(c)) {
            long n = 0;
            while (i < text.length() && Character.isDigit(text.charAt(i)))
                n = 10 * n + text.charAt(i++) - '0';
            i--;                               // the for loop steps forward again
            numbers.push(n);
        } else if (c == '(') {
            signs.push(c);
        } else if (c == ')') {
            while (signs.peek() != '(') apply(numbers, signs.pop());
            signs.pop();
        } else {
            while (!signs.isEmpty() && (rank(signs.peek()) > rank(c)
                    || rank(signs.peek()) == rank(c) && c != '^'))
                apply(numbers, signs.pop());
            signs.push(c);
        }
    }
    while (!signs.isEmpty()) apply(numbers, signs.pop());
    return numbers.pop();
}
static int rank(char c) {
    return switch (c) { case '+', '-' -> 1; case '*', '/' -> 2; case '^' -> 3; default -> 0; };
}
static void apply(Deque<Long> numbers, char sign) {
    long b = numbers.pop(), a = numbers.pop();                     // b was pushed last
    numbers.push(switch (sign) {
        case '+' -> a + b;
        case '-' -> a - b;
        case '*' -> a * b;
        case '/' -> a / b;
        default -> { long p = 1; for (long i = 0; i < b; i++) p *= a; yield p; }
    });
}`),
      text("Two details decide. An opening bracket has rank 0, so no sign outside carries out something inside. And the number on top is the second one: for `9 - 4`, the 4 comes out first."),
      text("The method expects a correct formula. A real one must also report missing brackets, a missing number and a sign in front such as `-5`."),
    ],
    check: {
      question: "Coaches 1 to 5 enter a dead end in this order. Which order can never come out?",
      options: ["1 2 3 4 5", "5 4 3 2 1", "2 1 4 3 5", "4 1 3 2 5"],
      answer: 3,
      why: "4, 1, 3 is \"largest, smallest, middle\". When 4 leaves, 1, 2 and 3 are inside with 3 on top, so 1 cannot be next.",
    },
  },
  {
    slug: "queues-bent-and-folded",
    title: "Queues bent into rings, folded and turned",
    summary: "Count the items in a ring without mistakes, let the ring grow, and rearrange queues with one stack or one queue as the only helper.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("A queue gives out what came first. Two groups of tasks belong to it. In the first you build the queue in an array that is used as a ring. In the second you rearrange a queue, and only the official actions are allowed: add at the back, take from the front, and ask for the size."),
      heading("How many items are in the ring?"),
      text("An array with n places is used as a ring. `front` is the place of the first item. `rear` is the place where the next one will go. Both move by one and jump from n - 1 to 0. How many items are inside?"),
      text("If `rear` is larger than `front`, it is `rear - front`. If the queue has passed the end of the array, the difference is negative, and n has to be added. One formula covers both: `(rear - front + n) % n`."),
      text("Try it with n = 8. For front 2 and rear 7 it gives 13 % 8 = 5. For front 6 and rear 1 it gives 3 % 8 = 3: the places 6, 7 and 0."),
      text("Now the trap. In an empty queue, `front` and `rear` are equal. In a completely full one they are equal, too. The formula gives 0 for both. Two numbers cannot tell the cases apart. There are three ways out:"),
      list(
        "Keep one place empty. Full means then: `(rear + 1) % n == front`. A ring with n places holds n - 1 items.",
        "Store `front` and the number of items, and calculate `rear`. This is the clearest way for daily use.",
        "Let both counters grow without end, as `long` values, and take the rest by n only when you touch the array. Then the size is simply `rear - front`.",
      ),
      text("Other texts let `rear` point to the last item itself. Then all formulas change by one. Before you use a formula, say what the two names mean."),
      code("GrowingRing.java", `
static class GrowingRing {
    int[] a = new int[2];
    int front, count;
    void add(int v) {
        if (count == a.length) {
            int[] b = new int[2 * count];
            for (int i = 0; i < count; i++) b[i] = a[(front + i) % count];
            a = b;
            front = 0;                         // the ring is now cut open and straight
        }
        a[(front + count++) % a.length] = v;
    }
    int take() {
        if (count == 0) throw new NoSuchElementException();
        int v = a[front];
        front = (front + 1) % a.length;
        count--;
        return v;
    }
}`),
      text("When the ring grows, a plain copy is wrong. The items that stood behind the end, at places 0, 1 and so on, must follow the others directly. So copy in the order of the queue, starting at `front`."),
      text("Doubling makes the adding O(1) on average. If you add only a fixed number of places each time, for example 10, then n additions copy 10 + 20 + 30 + ... items, about n²/20. So the average cost of one addition grows with n. For a million items that is 50 billion copies instead of about a million."),
      heading("Turn the first k around"),
      text("\"Reverse the first k items of a queue, and leave the rest in order.\" For k = 3, `1 2 3 4 5` becomes `3 2 1 4 5`."),
      text("Push the first k on a stack, and add them back from the stack. Now the queue holds `4 5 3 2 1`. The rest stands in front, in the right order among themselves. So take each of the other n - k items once and add it at the back."),
      code("Fold.java", `
static void turnFirst(Queue<Integer> q, int k) {       // 0 <= k <= size
    Deque<Integer> stack = new ArrayDeque<>();
    int rest = q.size() - k;                           // before anything changes
    for (int i = 0; i < k; i++) stack.push(q.remove());
    while (!stack.isEmpty()) q.add(stack.pop());
    for (int i = 0; i < rest; i++) q.add(q.remove());
}
static void zip(Queue<Integer> q) {                    // 1 2 3 4 5 6 -> 1 4 2 5 3 6
    int half = q.size() / 2;                           // the size must be even
    Deque<Integer> stack = new ArrayDeque<>();
    for (int i = 0; i < half; i++) stack.push(q.remove());
    while (!stack.isEmpty()) q.add(stack.pop());       // 4 5 6 3 2 1
    for (int i = 0; i < half; i++) q.add(q.remove());  // 3 2 1 4 5 6
    for (int i = 0; i < half; i++) stack.push(q.remove());
    while (!stack.isEmpty()) {                         // stack 1 2 3, queue 4 5 6
        q.add(stack.pop());
        q.add(q.remove());
    }
}`),
      text("Calculate `rest` first. A loop condition that asks for `q.size()` again and again is a common mistake, because the size changes while you work."),
      heading("Two halves into each other"),
      text("\"The queue holds an even number of items. Mix the first half with the second half, like the teeth of a zip. Your only helper is one stack.\""),
      text("With a second queue it would be easy. A stack turns the order around. So use it twice: two turns cancel each other. The comments in `zip` show the queue after each step. When the first half finally lies on the stack, 1 is on top, and 4 stands at the front of the queue."),
      text("Learn the move `q.add(q.remove())`. It turns the queue by one place, and it is what makes such tasks possible without a second queue."),
      heading("From a queue to a stack, first one on top"),
      text("\"Move all items of a queue to an empty stack, so that the first one of the queue is on top. Besides these two, you have only one variable.\""),
      text("Moving once puts the last one on top. That is wrong, but useful. Move everything to the stack, back to the queue, and to the stack again. After the first two moves the queue is reversed. The third move puts its last item, the original first one, on top. Three walks, O(n)."),
      heading("A stack made of one queue"),
      text("A stack from two queues is well known. One is enough. After adding a new item at the back, turn the queue until this item stands at the front."),
      code("OneQueue.java", `
static class StackFromQueue {
    final Queue<Integer> q = new ArrayDeque<>();
    void push(int v) {
        q.add(v);
        for (int i = 1; i < q.size(); i++) q.add(q.remove());   // the size stays the same here
    }
    int pop() { return q.remove(); }
}`),
      text("Pushing costs O(n), taking costs O(1). You can also decide the other way around: push in O(1), and when something is taken, turn n - 1 times. One of the two actions has to pay. Choose the version in which the frequent action is the cheap one."),
      heading("Look, but do not destroy"),
      text("\"A stack holds pairs. From the bottom, items 1 and 2 form a pair, then 3 and 4 and so on. A last single item is ignored. Are the two numbers of each pair neighbours, such as 6 and 7 or 7 and 6? The stack must look the same afterwards.\""),
      text("Pairs count from the bottom, but you can only take from the top. With an even number of items this makes no difference: take two and compare. With an odd number, the top item is the single one, so put it aside first. Everything you take goes into a helper, and at the end it goes back."),
      code("NeighbourPairs.java", `
static boolean neighbourPairs(Deque<Integer> stack) {
    Deque<Integer> aside = new ArrayDeque<>();
    if (stack.size() % 2 == 1) aside.push(stack.pop());
    boolean good = true;
    while (!stack.isEmpty()) {
        int a = stack.pop(), b = stack.pop();
        if (Math.abs((long) a - b) != 1) good = false;   // do not return here
        aside.push(a);
        aside.push(b);
    }
    while (!aside.isEmpty()) stack.push(aside.pop());
    return good;
}`),
      text("If you return at the first bad pair, the caller loses half of the stack. \"Leave everything as you found it\" is a requirement that interviewers often add, and tests should check it."),
    ],
    check: {
      question: "A ring with n places stores only `front` and `rear`, where `rear` is the next free place. Why can it hold only n - 1 items safely?",
      options: ["One place is needed for the size", "With n items, front and rear would be equal, exactly as in an empty queue", "The rest by n is never n - 1", "Arrays in Java have one hidden place"],
      answer: 1,
      why: "If all n places may be used, you need one more piece of information, such as the count.",
    },
  },
  {
    slug: "trees-floor-by-floor",
    title: "Floor by floor: many tasks, one frame",
    summary: "Solve a dozen tasks on binary trees with one walk through the levels, and learn how leaves, full nodes and empty links are connected.",
    level: "beginner",
    minutes: 10,
    body: [
      text("You know that a queue visits a tree level by level. Surprisingly many tasks are this one walk with one line changed. This lesson gives you the frame, then the tasks, and then a few facts about counting that serve as free tests."),
      code("Frame.java", `
static class Node {
    int value; Node left, right;
    Node(int value, Node left, Node right) {
        this.value = value; this.left = left; this.right = right;
    }
}
static List<List<Node>> floors(Node root) {
    List<List<Node>> all = new ArrayList<>();
    List<Node> floor = root == null ? List.of() : List.of(root);
    while (!floor.isEmpty()) {
        all.add(floor);
        List<Node> below = new ArrayList<>();
        for (Node n : floor) {
            if (n.left != null) below.add(n.left);
            if (n.right != null) below.add(n.right);
        }
        floor = below;
    }
    return all;
}`),
      text("Here each floor is a list of its own. It costs O(n) time and memory. If you are not allowed to keep all floors, handle each one inside the loop and forget it. Then you need only the widest floor, at most about n/2 nodes."),
      heading("Six answers from the same floors"),
      list(
        "Number of floors: the length of the list. Some people call this the height. Others count the steps between nodes, which is one less. Ask which one is meant.",
        "Deepest node, the last one: the last node of the last floor.",
        "From the bottom to the top: read the list of floors backwards, each floor still from left to right.",
        "Zigzag: turn every second floor around when you read it.",
        "Largest value in a tree without order: compare all nodes.",
        "The floor with the largest sum: add up each floor and remember the best.",
      ),
      text("The last one hides a typical mistake."),
      code("Sums.java", `
static int bestFloor(Node root) {              // number of the floor, the root is 0
    int best = -1, number = 0;
    long bestSum = 0;
    for (List<Node> floor : floors(root)) {
        long sum = 0;
        for (Node n : floor) sum += n.value;
        if (best == -1 || sum > bestSum) { best = number; bestSum = sum; }
        number++;
    }
    return best;
}`),
      text("Many programs start with \"best sum so far is 0\". If all values are negative, no floor is better than 0, and the answer is nonsense. Let the first floor be the first candidate. The same is true for every \"find the largest\" task."),
      heading("Add and remove in a tree without order"),
      text("\"Insert a value into a binary tree that has no order. Keep the tree flat.\" Walk floor by floor and put the new node into the first gap. If the tree had no gaps before, it stays without gaps."),
      text("\"Remove a value.\" You cannot simply cut the node out, because it may have two children. The trick: take the value of the deepest last node, write it into the node that shall go, and remove the deepest node. It has no children, so this is easy."),
      code("Change.java", `
static Node insert(Node root, int v) {
    Node fresh = new Node(v, null, null);
    if (root == null) return fresh;
    Queue<Node> q = new ArrayDeque<>(List.of(root));
    while (true) {
        Node n = q.remove();
        if (n.left == null) { n.left = fresh; return root; }
        if (n.right == null) { n.right = fresh; return root; }
        q.add(n.left);
        q.add(n.right);
    }
}
static Node remove(Node root, int v) {         // removes one node with this value
    Node hit = null, last = null, parent = null;
    for (List<Node> floor : floors(root))
        for (Node n : floor) {
            if (hit == null && n.value == v) hit = n;
            last = n;
        }
    if (hit == null) return root;              // nothing to do
    if (last == root) return null;             // it was the only node
    for (List<Node> floor : floors(root))
        for (Node n : floor)
            if (n.left == last || n.right == last) parent = n;
    hit.value = last.value;
    if (parent.right == last) parent.right = null; else parent.left = null;
    return root;
}`),
      text("Both methods return the root, since it can change: a tree may begin with nothing or end with nothing. A method that only writes `root = fresh` changes its own copy of the variable, and the caller sees no new tree."),
      text("A search tree needs another way, because there the order would be destroyed."),
      heading("Leaves, half nodes, full nodes"),
      text("Give nodes names by their number of children: a leaf has 0, a half node has 1, a full node has 2. Counting them is one line in the frame. But there is more to know."),
      text("In every tree that is not empty: number of leaves = number of full nodes + 1. Why? Start with one node: 1 leaf, 0 full nodes. Now add nodes one by one below others. If the parent was a leaf, it becomes a half node, the new node is a leaf, and nothing changes in the balance. If the parent was a half node, it becomes full, and there is one leaf more. Both sides grow by one."),
      text("And the empty links: n nodes have 2n links together. Each node except the root is reached by exactly one. So n - 1 links are in use, and `n + 1` are empty. This is true for every binary tree, not only for full ones. More than half of all links lead nowhere. So a method that returns 1 for `null`, and otherwise the sum of both sides, does not count the leaves. It counts the empty links."),
      note("Such facts are free tests. Count leaves, full nodes and empty links in a random tree and compare. If the numbers do not fit, your counting is wrong."),
      heading("Columns"),
      text("Hold a tree against a wall. The root is in column 0. The left child is one column to the left, the right child one to the right. What is the sum of each column?"),
      code("Columns.java", `
static List<Long> columns(Node root) {         // from left to right
    Map<Integer, Long> sums = new TreeMap<>();
    add(root, 0, sums);
    return new ArrayList<>(sums.values());
}
static void add(Node n, int column, Map<Integer, Long> sums) {
    if (n == null) return;
    sums.merge(column, (long) n.value, Long::sum);
    add(n.left, column - 1, sums);
    add(n.right, column + 1, sums);
}`),
      text("For the tree with 1 on top, 2 and 3 below, and 4, 5, 6, 7 on the last floor, the sums are 4, 2, 12, 3, 7. The nodes 1, 5 and 6 share column 0. A `TreeMap` keeps the columns in order."),
      text("If the values themselves are wanted, from top to bottom in each column, walk by floors, because the recursion reaches deep nodes on the left before higher ones on the right."),
      heading("Cut something away"),
      text("\"Remove all leaves.\" \"Remove all half nodes, and let their only child take their place.\""),
      text("Think of a method that gets a tree and returns the changed tree. The parent simply stores what comes back."),
      code("Prune.java", `
static Node withoutLeaves(Node n) {
    if (n == null || n.left == null && n.right == null) return null;
    n.left = withoutLeaves(n.left);
    n.right = withoutLeaves(n.right);
    return n;
}
static Node withoutHalves(Node n) {
    if (n == null) return null;
    n.left = withoutHalves(n.left);
    n.right = withoutHalves(n.right);
    if (n.left == null && n.right != null) return n.right;
    if (n.right == null && n.left != null) return n.left;
    return n;
}`),
      text("The order inside the method makes a difference. `withoutLeaves` asks first and goes down later. So it removes only the old leaves. If you asked after the two calls, each parent would become a leaf and disappear as well, and in the end nothing would be left."),
      text("`withoutHalves` works from the bottom. When a node is checked, everything below it is already in order. Afterwards every node has no child or two children."),
    ],
    check: {
      question: "A tree has 50 leaves and 12 half nodes. How many nodes does it have?",
      options: ["111", "100", "62", "It cannot be known"],
      answer: 0,
      why: "There is one full node less than leaves, so 49. Together 50 + 12 + 49 = 111.",
    },
  },
  {
    slug: "same-tree-or-not",
    title: "Same tree or not, and what a list tells about a tree",
    summary: "Compare trees in four different ways, count how many shapes exist, and learn which lists of nodes describe exactly one tree.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("\"Are these two trees the same?\" Before you write code, ask what \"the same\" means. There are at least four answers, and each is a small change of the same method."),
      code("Compare.java", `
static class Node {
    int value; Node left, right;
    Node(int value, Node left, Node right) {
        this.value = value; this.left = left; this.right = right;
    }
}
static boolean equal(Node a, Node b) {         // same shape and same values
    if (a == null || b == null) return a == b;
    return a.value == b.value && equal(a.left, b.left) && equal(a.right, b.right);
}
static boolean sameShape(Node a, Node b) {     // the values do not count
    if (a == null || b == null) return a == b;
    return sameShape(a.left, b.left) && sameShape(a.right, b.right);
}
static boolean mirrored(Node a, Node b) {      // as if you looked into a mirror
    if (a == null || b == null) return a == b;
    return a.value == b.value && mirrored(a.left, b.right) && mirrored(a.right, b.left);
}`),
      text("The first line does two jobs: if both are `null`, `a == b` is true. If only one is `null`, it is false. All three methods walk through both trees at the same time and stop at the first difference. So they cost at most O(min(n, m)) steps."),
      text("A tree is symmetric if its left side is the mirror of its right side: `mirrored(root.left, root.right)`."),
      heading("The same after turning some children"),
      text("The fourth kind: \"May I exchange left and right at any nodes so that both trees get the same shape?\" At each node there are two chances, straight or crossed."),
      code("Turned.java", `
static boolean turned(Node a, Node b) {
    if (a == null || b == null) return a == b;
    return turned(a.left, b.left) && turned(a.right, b.right)
        || turned(a.left, b.right) && turned(a.right, b.left);
}`),
      text("It is short and right. It looks like O(n), but that is not true. Each call can start up to four calls on halves. `T(n) = 4T(n/2) + 1` would be n². Not all four calls can take long everywhere, but it is still far more than linear. A test with pairs of trees that are nearly equal at every node shows it. With 298 nodes `turned` made 11,194 calls, with 596 nodes 34,915, and with 1,194 nodes 107,898. Twice the nodes, three times the work."),
      text("A better way does not compare trees with each other. It gives every shape a number. A shape is described by the numbers of its two children. Put the smaller number first, and left and right do not matter any more."),
      code("ShapeNumbers.java", `
static int shape(Node n, Map<List<Integer>, Integer> known) {
    if (n == null) return 0;
    int a = shape(n.left, known), b = shape(n.right, known);
    List<Integer> key = List.of(Math.min(a, b), Math.max(a, b));
    return known.computeIfAbsent(key, k -> known.size() + 1);
}
static boolean turnedFast(Node a, Node b) {
    Map<List<Integer>, Integer> known = new HashMap<>();
    return shape(a, known) == shape(b, known);
}`),
      text("Each node is visited once, with one look into a hash map, so it is O(n + m) on average. Both trees must use the same map. The same idea finds equal parts inside one large tree: they get the same number."),
      note("When you compare many things with many others, look for a name that is the same exactly for equal things. Then you compare names."),
      heading("How many shapes are there?"),
      text("With 1, 2 and 3 nodes there are 1, 2 and 5 shapes of binary trees. Somebody sees `2^n - n` in these numbers. It fits: 2 - 1, 4 - 2, 8 - 3. For 4 nodes it gives 12. The truth is 14."),
      text("Count properly: one node is the root, and the others are divided. With 4 nodes, left and right get 0 and 3, 1 and 2, 2 and 1, or 3 and 0. That makes 1*5 + 1*2 + 2*1 + 5*1 = 14. The next numbers are 42 and 132. A formula that fits three small cases is only a guess."),
      heading("Which lists describe one tree only?"),
      text("You write the values of a tree in one of the known orders and send only this list. Can the receiver build the tree again? Let all values be different."),
      list(
        "One list alone: no, except for special trees.",
        "Inorder together with preorder, postorder or the order by floors: yes. The other list tells the root, and the inorder tells which nodes are left and right of it.",
        "Preorder together with postorder: no. A root 1 with only a left child 2, and a root 1 with only a right child 2, both give `1 2` and `2 1`.",
        "Even all three without the inorder are not enough. The two small trees also have the same order by floors.",
      ),
      text("So the inorder is the list that knows left from right."),
      text("But there are exceptions. If every node has no child or two children, preorder and postorder are enough. The second value in the preorder is the left child. Its place in the postorder tells how large the left part is, because it is the last one of its part there."),
      code("FromPreAndPost.java", `
static Node build(int[] pre, int[] post) {     // each node has 0 or 2 children, values differ
    Map<Integer, Integer> place = new HashMap<>();
    for (int i = 0; i < post.length; i++) place.put(post[i], i);
    return build(pre, 0, 0, pre.length, place);
}
static Node build(int[] pre, int p, int q, int size, Map<Integer, Integer> place) {
    if (size == 0) return null;                // the part starts at pre[p] and at post[q]
    Node n = new Node(pre[p], null, null);
    if (size == 1) return n;
    int left = place.get(pre[p + 1]) - q + 1;  // the left child is the last of its part in post
    n.left = build(pre, p + 1, q, left, place);
    n.right = build(pre, p + 1 + left, q + left, size - 1 - left, place);
    return n;
}`),
      heading("One list is enough if it says more"),
      text("A list becomes complete when it also tells where the tree stops. The common way is a mark for each empty place: `8 3 . . 9 . .`."),
      text("If each node has 0 or 2 children, one letter per node is enough: I for an inner node, L for a leaf. The preorder `I L I L L` belongs to exactly one shape. The rule for reading: an I is followed by two complete trees, an L by nothing."),
      text("Is a text of this kind valid at all? Count open places. At the start one place is open. Every node fills one. An inner node opens k new ones, if each inner node has k children. The text is valid if the number is above zero before each node and zero at the end."),
      code("Signs.java", `
static boolean valid(String signs, int k) {    // I opens k places, L opens none
    int open = 1;
    for (char c : signs.toCharArray()) {
        if (open == 0) return false;           // the tree was already complete
        open += c == 'I' ? k - 1 : -1;
    }
    return open == 0;
}
static Node fromSigns(String signs, int[] at) {
    char c = signs.charAt(at[0]++);
    if (c == 'L') return new Node(0, null, null);
    Node left = fromSigns(signs, at);
    return new Node(1, left, fromSigns(signs, at));
}`),
      text("The array `at` with one number is the place in the text that all calls share. A `static` variable would do the same, but then the second use of the method would start at the wrong place."),
      text("What if somebody gives you only the plain values in preorder and says \"each node has 0 or k children\"? That is not enough. The list `1 2 3 4 5` with k = 2 belongs to two trees: the node with the two children 3 and 4 may be the left child 2, or 2 is a leaf and 3 has the children 4 and 5. Ask for the marks."),
    ],
    check: {
      question: "Two trees have the same preorder and the same postorder, and all values are different. What do you know?",
      options: ["They are equal", "They are mirror images", "They can differ at nodes with only one child, where left and right are not visible", "They have a different number of nodes"],
      answer: 2,
      why: "Neither order tells whether an only child stands left or right. With 0 or 2 children everywhere, the trees are equal.",
    },
  },
  {
    slug: "trees-in-other-clothes",
    title: "Trees in other clothes: children lists, parent arrays, formulas",
    summary: "Store trees with any number of children in two links, find heights in an array of parents, and turn formulas into trees and back.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("A tree does not have to be a node with `left` and `right`. A folder has any number of files. A company list stores only the boss of each person. A formula is a tree, although it looks like a line of text. This lesson shows these three clothes and the tasks that belong to them."),
      heading("Any number of children with two links"),
      text("A node may have six children, one, or none. Six links in each node would waste memory, and a seventh child would not fit. A list in each node works well, and it is what you normally write in Java."),
      text("There is an older and leaner form. Each node has exactly two links: to its first child, and to its next sibling. Siblings are nodes with the same parent. All children of a node form a chain."),
      code("Family.java", `
static class Node {
    int value; Node child, next;               // first child, next sibling
    Node(int value) { this.value = value; }
    void add(Node c) { c.next = child; child = c; }     // the new one becomes the first
}
static int children(Node n) {
    int count = 0;
    for (Node c = n.child; c != null; c = c.next) count++;
    return count;
}
static long sum(Node n) {                      // n, everything below, and its later siblings
    return n == null ? 0 : n.value + sum(n.child) + sum(n.next);
}
static int height(Node n) {                    // steps to the deepest node, one node: 0
    int best = -1;
    for (Node c = n.child; c != null; c = c.next) best = Math.max(best, height(c));
    return best + 1;
}`),
      text("Look at the shape of the class. It has two links, so it is a binary tree in disguise: \"child\" plays left, \"next\" plays right. Every tree and even a whole forest can be stored this way. Many methods for binary trees can be used directly, such as `sum`."),
      text("But not all. The height of the disguised tree is not the height of the real one, since a step to a sibling does not go down. So `height` has a loop over the children."),
      text("Two small traps. \"How many siblings has this node?\" A walk along `next` finds only the younger ones. To find all of them, you need the parent: siblings are the children of the parent without the node itself. And `sum(n)` includes the later siblings of n. For the sum of one part only, start with `n.value + sum(n.child)`."),
      heading("A tree as an array of parents"),
      text("`parent[i]` is the number of the parent of node i, and the root has -1. For example `parent = {-1, 0, 0, 1, 3, 3, 2}`. This is a very compact form. You can go up quickly, but not down."),
      text("\"How high is the tree?\" The direct way starts at each node, goes up to the root and counts. In a tree that is one long chain, that is 1 + 2 + 3 + ... steps, O(n²)."),
      text("The same ways are walked again and again. So write down the depth of each node when you know it."),
      code("Heights.java", `
static int height(int[] parent) {
    int[] depth = new int[parent.length];      // 0: not known yet, the root gets 1
    int best = 0;
    for (int i = 0; i < parent.length; i++) {
        int steps = 0, n = i;
        while (n != -1 && depth[n] == 0) { steps++; n = parent[n]; }
        int d = steps + (n == -1 ? 0 : depth[n]);
        best = Math.max(best, d);
        for (n = i; n != -1 && depth[n] == 0; n = parent[n]) depth[n] = d--;
    }
    return best - 1;                           // steps, not nodes. An empty tree gives -1
}`),
      text("The first loop goes up only as far as the depth is unknown. The second one fills in the depths on the same way. Each node gets its depth once, so the total is O(n), also for a long chain."),
      text("There are no recursive calls here. That is on purpose: a chain of a million nodes would overflow the stack of calls."),
      text("If the array comes from outside, it can contain a circle, for example 3 is the parent of 4 and 4 the parent of 3. Then the first loop never ends. Count the steps and stop when there are more than n."),
      heading("How high and how low?"),
      text("100 nodes, and each may have up to 4 children. How high can the tree be, and how flat?"),
      text("The highest tree is a chain: 99 steps. If one node must have all four children, put the four below one node of the chain. Only one of them can carry the chain further, so three nodes are lost for the height: 96."),
      text("The flattest tree fills each floor: 1, 4, 16, 64 and so on. Up to height 3 that is 85 nodes, up to height 4 it is 341. So 100 nodes need height 4. In general, with k children, height h has room for `(k^(h+1) - 1) / (k - 1)` nodes. Look for the smallest h that is enough, and do not forget to round up."),
      heading("From postfix to a tree"),
      text("In the formula `(a + b * c) / d` the sign that is carried out last is the root. Numbers and names are leaves. Building the tree from the postfix form `a b c * + d /` needs one stack. But now the stack holds trees and not numbers."),
      code("FormulaTree.java", `
static class Part {
    final String text; final Part left, right;
    Part(String text, Part left, Part right) {
        this.text = text; this.left = left; this.right = right;
    }
}
static Part fromPostfix(String postfix) {      // the parts are separated by blanks
    Deque<Part> stack = new ArrayDeque<>();
    for (String s : postfix.split(" ")) {
        if ("+-*/".contains(s)) {
            Part right = stack.pop(), left = stack.pop();    // the right one comes out first
            stack.push(new Part(s, left, right));
        } else stack.push(new Part(s, null, null));
    }
    Part root = stack.pop();
    if (!stack.isEmpty()) throw new IllegalArgumentException("a sign is missing");
    return root;
}`),
      text("Watch the order. For `b c *` the part `c` lies on top. If you give the first popped part to the left side, `6 2 /` becomes 2 / 6."),
      text("The three known walks give the three forms of writing. Preorder gives the prefix form, postorder gives the postfix form again. Inorder gives the normal form, but without brackets it is ambiguous. `a + b * c` and `(a + b) * c` have the same inorder without brackets."),
      heading("Only the brackets that are needed"),
      text("Brackets around every part are always right and ugly. When is a pair really needed? If the sign inside is weaker than the sign outside. If both are equally strong, a pair is needed only on the right side: `a - (b - c)` is not `a - b - c`."),
      code("Brackets.java", `
static int rank(String s) { return "+-".contains(s) ? 1 : "*/".contains(s) ? 2 : 3; }
static String write(Part p) {
    if (p.left == null) return p.text;
    String l = write(p.left), r = write(p.right);
    if (rank(p.left.text) < rank(p.text)) l = "(" + l + ")";
    if (rank(p.right.text) <= rank(p.text)) r = "(" + r + ")";
    return l + " " + p.text + " " + r;
}`),
      text("For `a b c * + d /` it writes `(a + b * c) / d`. For `a + (b + c)` it keeps the brackets. In mathematics they are not needed there, but with computer numbers the order of additions can change the result, so keeping them is careful and right."),
      text("Compilers build such trees and work on them: a part with only fixed numbers can be calculated before the program runs."),
    ],
    check: {
      question: "You store a tree with \"first child\" and \"next sibling\". Why is the height of this two-link structure not the height of the real tree?",
      options: ["Because leaves are not stored", "Because a step to a sibling is counted like a step down", "Because the root has no sibling", "Because the children are sorted"],
      answer: 1,
      why: "Ten children of one node form a chain of ten links, but they all stand on the same floor.",
    },
  },
  {
    slug: "search-tree-questions",
    title: "Questions to a search tree",
    summary: "Find split points, nearest keys and counts by walking down once, compare and join two trees, and count how thin a balanced tree can be.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("In a search tree, everything left of a node is smaller and everything right of it is larger. So most questions need only one walk from the root down: O(h) steps, where h is the height. If your solution visits all nodes, ask yourself which half could have been skipped."),
      code("SearchTree.java", `
static class Node {
    final int key; Node left, right; int size = 1;    // size: nodes in this part of the tree
    Node(int key) { this.key = key; }
}
static int size(Node n) { return n == null ? 0 : n.size; }
static Node insert(Node n, int key) {
    if (n == null) return new Node(key);
    if (key < n.key) n.left = insert(n.left, key);
    else if (key > n.key) n.right = insert(n.right, key);
    n.size = 1 + size(n.left) + size(n.right);
    return n;
}`),
      heading("Where do two ways split?"),
      text("\"Find the lowest common ancestor of the keys a and b. Both are in the tree.\" In a tree without order you must search both sides. Here you only walk down as long as both keys lie on the same side."),
      code("Split.java", `
static Node split(Node n, int a, int b) {
    while (true) {
        if (a < n.key && b < n.key) n = n.left;
        else if (a > n.key && b > n.key) n = n.right;
        else return n;                         // between them, or equal to one of them
    }
}
static int steps(Node n, int key) {
    int count = 0;
    while (n.key != key) { n = key < n.key ? n.left : n.right; count++; }
    return count;
}
static int distance(Node root, int a, int b) {
    Node s = split(root, a, b);
    return steps(s, a) + steps(s, b);
}`),
      text("The last line of `split` matters. Many solutions test \"a is smaller and b is larger\". Then the case \"a is itself the ancestor of b\" is forgotten, and the walk goes past the answer. Ask the other way around, as here: go on only if both are strictly on one side."),
      text("The shortest way between two nodes always goes over the split point. So the distance is the sum of two short walks."),
      heading("The nearest key"),
      text("The floor of x is the largest key that is not above x. The ceiling is the smallest key that is not below x. The closest key is one of these two."),
      code("Nearest.java", `
static Integer floor(Node n, int x) {          // null: all keys are larger
    Integer best = null;
    while (n != null) {
        if (n.key == x) return x;
        if (n.key < x) { best = n.key; n = n.right; }   // good, but maybe there is a larger one
        else n = n.left;
    }
    return best;
}
static int closest(Node n, int x) {            // the tree is not empty, smaller key on a tie
    int best = n.key;
    while (n != null) {
        long d = Math.abs((long) n.key - x), old = Math.abs((long) best - x);
        if (d < old || d == old && n.key < best) best = n.key;
        n = x < n.key ? n.left : n.right;
    }
    return best;
}`),
      text("Why can `closest` ignore the other side? If x is smaller than the key here, all keys on the right are even farther away. Java's `TreeMap` offers `floorKey` and `ceilingKey` for this."),
      heading("How many are larger?"),
      text("With the size in each node, counting needs one walk. Each time you go left, the node itself and its whole right side are larger than x."),
      code("Count.java", `
static int larger(Node n, int x) {             // number of keys > x
    int count = 0;
    while (n != null) {
        if (x < n.key) { count += 1 + size(n.right); n = n.left; }
        else n = n.right;
    }
    return count;
}`),
      text("The number of keys from a to b, both included, is `larger(a - 1) - larger(b)`. That is O(h), however many keys lie in between. Listing them costs O(h + number of results). And without the sizes, a range count must visit every node in the range."),
      heading("Keep only a range"),
      text("\"Remove all keys below lo or above hi.\" Do not delete one by one. If a node is too small, its whole left side is too small as well. So the answer is whatever remains of its right side."),
      code("Trim.java", `
static Node trim(Node n, int lo, int hi) {
    if (n == null) return null;
    if (n.key < lo) return trim(n.right, lo, hi);
    if (n.key > hi) return trim(n.left, lo, hi);
    n.left = trim(n.left, lo, hi);
    n.right = trim(n.right, lo, hi);
    n.size = 1 + size(n.left) + size(n.right);
    return n;
}`),
      text("This version does not even enter the parts that are thrown away. It visits the nodes that stay and the two ways along the borders: O(h + number of keys that stay)."),
      heading("Two trees at the same time"),
      text("\"Do two search trees contain the same keys?\" The shapes may differ. \"List all keys that are in both trees.\" \"Join two trees.\""),
      text("The simple way writes both trees into lists. It works in O(n + m), but it needs memory for everything, and it reads both trees completely, even if the first keys already differ."),
      text("A better tool is an iterator, an object that gives out the next key when asked. It keeps only the open way down on a stack."),
      code("Iterator.java", `
static class InOrder {
    final Deque<Node> open = new ArrayDeque<>();
    InOrder(Node root) { down(root); }
    void down(Node n) { for (; n != null; n = n.left) open.push(n); }
    boolean hasNext() { return !open.isEmpty(); }
    int next() {
        Node n = open.pop();
        down(n.right);
        return n.key;
    }
}
static boolean sameKeys(Node a, Node b) {
    InOrder x = new InOrder(a), y = new InOrder(b);
    while (x.hasNext() && y.hasNext()) if (x.next() != y.next()) return false;
    return x.hasNext() == y.hasNext();
}`),
      text("Each node is pushed and popped once, so `next` costs O(1) on average. The memory is O(h)."),
      text("With two iterators you can merge two trees like two sorted lists. For \"in both\" and \"in one of them\", compare the two front keys, exactly as with lists."),
      text("To join two trees into one balanced tree, merge them and build the new tree from the sorted keys. If the number of keys is known, one walk is enough: build the left half first, then take the next key for the root, then build the right half."),
      code("FromSorted.java", `
static Node build(Iterator<Integer> sorted, int n) {    // takes n keys in rising order
    if (n == 0) return null;
    Node left = build(sorted, n / 2);
    Node root = new Node(sorted.next());
    root.left = left;
    root.right = build(sorted, n - n / 2 - 1);
    root.size = n;
    return root;
}`),
      text("The keys are read strictly from front to back. So this also works for a linked list, without ever searching for its middle. It is O(n), while the version that looks for the middle again and again costs O(n log n)."),
      heading("How thin can a balanced tree be?"),
      text("In an AVL tree, the heights of both sides differ by at most 1 at every node. What is the smallest number of nodes with height h, if one node alone has height 0?"),
      text("Take a root, one side as high as allowed, and the other one lower by 1, both as thin as possible: `N(h) = N(h-1) + N(h-2) + 1`. With N(0) = 1 and N(1) = 2 this gives 1, 2, 4, 7, 12, 20, 33. These numbers grow like 1.618 to the power h. So an AVL tree with n nodes is at most about `1.44 * lg n` high."),
      text("How many different thinnest trees are there for a height? The higher side can stand left or right, and both sides can be chosen freely: `S(h) = 2 * S(h-1) * S(h-2)`, with S(0) = 1 and S(1) = 2. That gives 1, 2, 4, 16, 128. The numbers explode, because the choices multiply."),
      note("A tree is an AVL tree only if the condition holds at every node and the keys are in order. Testing the root alone proves nothing."),
    ],
    check: {
      question: "You look for the key closest to 40 and stand at key 55. Which part can still contain a closer key?",
      options: ["The right side only", "The left side only", "Both sides", "None, 55 is the answer"],
      answer: 1,
      why: "All keys on the right are larger than 55, so they are farther away. On the left there can be keys between 40 and 55, or just below 40.",
    },
  },
  {
    slug: "threads-through-a-tree",
    title: "Threads: a tree that knows who comes next",
    summary: "Use the empty links of a binary tree as signs to the next node, and walk through it in order without a stack and without recursion.",
    level: "advanced",
    minutes: 9,
    body: [
      text("A binary tree with n nodes has 2n links, and n + 1 of them are empty. That is more than half. At the same time, a walk through the tree needs a stack, only to find the way back up. The idea of a threaded tree is to put both together: write the way back into the empty links."),
      heading("What stands in an empty link?"),
      text("If a node has no right child, its right link points to the next node in order. Such a link is called a thread. It is not a child, it is a signpost."),
      text("If a node has no left child, its left link can point to the node before it, in the same way. Trees with only the first kind are called right-threaded, trees with both kinds fully threaded. For walking forwards, the right threads are enough, and this lesson uses only them."),
      text("A program must see the difference between a child and a signpost. Otherwise it goes up along a thread, believes that it goes down, and runs in circles. So each node gets one more bit: `isThread`."),
      code("Threaded.java", `
static class Node {
    int key; Node left, right;
    boolean isThread = true;                   // right is a signpost and not a child
    Node(int key) { this.key = key; }
}
static Node first(Node n) {
    while (n != null && n.left != null) n = n.left;
    return n;
}
static Node next(Node n) {                     // the next one in order, or null
    return n.isThread ? n.right : first(n.right);
}
static List<Integer> inOrder(Node root) {
    List<Integer> out = new ArrayList<>();
    for (Node n = first(root); n != null; n = next(n)) out.add(n.key);
    return out;
}`),
      text("Read `next` as a sentence. If the right link is a signpost, follow it: there is the next one. If it is a child, the next one is the leftmost node in that right part."),
      text("The whole walk needs one variable. One single call of `next` can take many steps down, but over the whole walk each link is used at most twice. So the walk is O(n), and one step costs O(1) on average."),
      heading("New nodes and their signposts"),
      text("Take a search tree. Keys come in, and each new node becomes a leaf. Which signposts change?"),
      list(
        "The new node becomes a left child of p. The next one after it is p itself. So its thread points to p. Nothing else changes.",
        "The new node becomes a right child of p. Until now, p had a thread to some node s. Now the new node comes directly after p, and s after the new node. So the new node takes over the thread to s, and the right link of p becomes a real child.",
      ),
      code("Insert.java", `
static Node insert(Node root, int key) {
    Node fresh = new Node(key);
    if (root == null) return fresh;            // its thread is null: nobody comes after it
    Node n = root;
    while (true) {
        if (key == n.key) return root;
        if (key < n.key) {
            if (n.left == null) { fresh.right = n; n.left = fresh; return root; }
            n = n.left;
        } else {
            if (n.isThread) {
                fresh.right = n.right;         // take over the signpost ...
                n.right = fresh;               // ... and become a real child
                n.isThread = false;
                return root;
            }
            n = n.right;
        }
    }
}`),
      text("Look at the test on the right side. It asks `n.isThread` and not `n.right == null`. In this tree, an empty right link exists only at the very last node."),
      text("An example by hand. Insert 20, 10, 30, 15. The 20 has no signpost. The 10 is a left child: thread to 20. The 30 is a right child of 20: it takes over the empty signpost. The 15 is a right child of 10: it takes over the thread to 20, and 10 now has a child. The walk is 10, then its child 15, over the thread to 20, then the child 30, and the end."),
      text("You can also squeeze a node between p and its right child r. The new node gets r as its right child, and p gets the new node. The threads below r stay right. Only with threads to the node before, the leftmost node below r must get a new one: it pointed to p, and now the new node stands between them."),
      heading("Another order in the same tree"),
      text("The threads show the way in order. Do they help for preorder, where a node comes before its children?"),
      text("Yes. After a node comes its left child, if there is one. Otherwise its right child. If it has neither, go up along the threads until you find a node with a real right child. This child is next."),
      code("PreOrder.java", `
static Node nextPre(Node n) {
    if (n.left != null) return n.left;
    while (n != null && n.isThread) n = n.right;     // climb over the signposts
    return n == null ? null : n.right;               // the first real right child
}`),
      text("Why is this right? A thread leads from the last node of a left part to the node above this part. There the left side is finished, and the right side is next. If this node has no right child, its own link is a thread again, and the climb goes on."),
      text("Postorder is the hard one. There, a node comes after both children, so you would have to get from the right child to its parent. The threads lead to the next one in order, and that is a node farther up. With these signposts alone it takes a long detour. Use a stack or parent links instead."),
      heading("Signposts for a moment"),
      text("Threads that stay in the tree make each change more complicated. There is a middle way, known as Morris's method. It walks through a normal tree and sets a thread only when it goes down to the left. When it comes back over this thread, it removes it. In the end the tree is unchanged, and no extra bit was needed."),
      text("The price: for a short time the tree is wrong. If a second thread reads the same tree at that moment, or if an exception ends the walk in between, there is trouble. An \"only reading\" method that secretly changes the data is dangerous in real programs."),
      heading("Is it still worth it?"),
      list(
        "The memory of a stack is O(h). In a balanced tree with a million nodes that is about 20 to 30 entries. Threads save almost nothing there.",
        "They help when the tree can be very deep, or when an iterator shall start at any given node and go on from there.",
        "The idea of using empty places for useful signs lives on. The leaves of a B+ tree in a database are linked to the next leaf, so that a range can be read from left to right without going up.",
      ),
    ],
    check: {
      question: "A program walks through a right-threaded tree and never ends. What is the most likely mistake?",
      options: ["It follows a signpost as if it were a child and then goes down again", "The tree is not balanced", "Two keys are equal", "The last node has no thread"],
      answer: 0,
      why: "A thread leads up. Whoever goes to the leftmost node from there comes back to nodes that were already visited.",
    },
  },
  {
    slug: "heap-questions",
    title: "Questions that show whether you know a heap",
    summary: "Remove from the middle of a heap, find its largest value, list small values quickly, and serve the smallest and the largest at once.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("A min-heap promises only one thing: no parent is larger than its children. It does not say whether the left or the right child is smaller. Many interview questions test whether you know exactly what follows from this promise, and what does not."),
      text("We use an array from place 0. The children of place i are `2i + 1` and `2i + 2`, the parent is `(i - 1) / 2`, rounded down."),
      heading("Remove from the middle"),
      text("\"Remove the value at place i.\" Known is the removal at the top: put the last value there and let it sink. At place i, most people do the same. That is only half right."),
      code("MinHeap.java", `
static class MinHeap {
    int[] a = new int[16];
    int count;
    void add(int v) {
        if (count == a.length) a = Arrays.copyOf(a, 2 * count);
        a[count] = v;
        rise(count++);
    }
    int removeAt(int i) {
        if (i < 0 || i >= count) throw new IndexOutOfBoundsException();
        int v = a[i];
        a[i] = a[--count];                     // the last value fills the gap
        if (i < count) { sink(i); rise(i); }   // at most one of the two does something
        return v;
    }
    void rise(int i) {
        while (i > 0 && a[i] < a[(i - 1) / 2]) { swap(i, (i - 1) / 2); i = (i - 1) / 2; }
    }
    void sink(int i) {
        while (2 * i + 1 < count) {
            int c = 2 * i + 1;
            if (c + 1 < count && a[c + 1] < a[c]) c++;
            if (a[i] <= a[c]) return;
            swap(i, c);
            i = c;
        }
    }
    void swap(int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }
}`),
      text("The last value comes from another part of the tree. It can be smaller than the new parent. Take the heap `1, 10, 2, 11, 12, 3, 4` and remove the 11 at place 3. The last value, 4, comes to this place, below the 10. It cannot sink, it must rise."),
      text("If the value sinks, the smaller child comes to place i. It was below the old value and is not smaller than the parent, so `rise` does nothing then. So you may simply call both."),
      text("Three details break many programs: `(i - 1) / 2` needs its brackets. The loop in `rise` must stop at place 0: a loop such as `while (i >= 0)` never ends there, because the parent of place 0 is again 0. And `sink` must end when nothing is swapped."),
      text("If you know only the value and not the place, you first have to search. A heap gives no help there, so it costs O(n). Programs that remove often keep a map from value to place."),
      heading("Where is the largest value of a min-heap?"),
      text("Let all values be different. Then it has no children, because they would have to be larger still. So it is a leaf. Leaves are the places from `count / 2` to `count - 1`. You must look at all of them, O(n), but only at half of the array."),
      text("Check the border with a small odd number. With 3 values, the leaves are places 1 and 2, and 3 / 2 is 1. The formula `(count + 1) / 2` gives 2 and misses one."),
      text("A related question: at which depth can the ninth smallest value stand, if all values are different and the top has depth 0? All its ancestors are smaller, and there are only eight smaller values. So its depth is at most 8. The second smallest is always directly below the top. And how many values does a heap of height h hold? At least 2^h, with one node on the last floor, and at most 2^(h+1) - 1."),
      heading("All values below a limit"),
      text("\"List all values below x.\" Do not take them out one by one. Start at the top. If a value is not below x, nothing under it is, so turn back."),
      code("Below.java", `
static void below(MinHeap h, int i, int x, List<Integer> out) {
    if (i >= h.count || h.a[i] >= x) return;
    out.add(h.a[i]);
    below(h, 2 * i + 1, x, out);
    below(h, 2 * i + 2, x, out);
}`),
      text("With m values in the answer, at most 2m + 1 places are looked at: each hit asks two children. The heap stays as it is. But the answer does not come in sorted order."),
      heading("The n best pairs"),
      text("\"Two arrays with n numbers each. Find the n largest sums of one number from each array.\" An idea that sounds right: put both arrays into max-heaps, take the top of each, add, and repeat. That is wrong. For `10, 1` and `9, 8` it gives 19 and 9. But 10 + 8 = 18 is better than 9."),
      text("Sort both arrays from large to small. For each number of the first array, the partner sums fall. So these are n sorted lists, and we want the n largest values of all: the known merge with a heap."),
      code("BestSums.java", `
static List<Long> bestSums(int[] x, int[] y, int n) {
    int[] a = down(x), b = down(y);
    PriorityQueue<int[]> heap = new PriorityQueue<>(        // {place in a, place in b}
        (p, q) -> Long.compare((long) a[q[0]] + b[q[1]], (long) a[p[0]] + b[p[1]]));
    if (b.length > 0)
        for (int i = 0; i < Math.min(n, a.length); i++) heap.add(new int[] {i, 0});
    List<Long> out = new ArrayList<>();
    while (out.size() < n && !heap.isEmpty()) {
        int[] p = heap.remove();
        out.add((long) a[p[0]] + b[p[1]]);
        if (p[1] + 1 < b.length) heap.add(new int[] {p[0], p[1] + 1});
    }
    return out;
}
static int[] down(int[] a) {
    return Arrays.stream(a).boxed().sorted(Comparator.reverseOrder())
        .mapToInt(Integer::intValue).toArray();
}`),
      text("All n² sums are never calculated. The cost is O(n log n)."),
      heading("Smallest and largest at the same time"),
      text("\"Give me the smallest and the largest in O(1), and remove both in O(log n).\" One heap can do only one side. Use two, one of each kind, with the same items in both."),
      text("If an item leaves one heap, it must also leave the other. Either each item knows its place in both arrays, and you use `removeAt`. Or you are lazy: mark the item as gone, and throw it away when it comes to the top of the other heap."),
      code("BothEnds.java", `
static class BothEnds {
    static class Item { final int value; boolean gone; Item(int v) { value = v; } }
    final PriorityQueue<Item> small, large;
    BothEnds() {
        Comparator<Item> byValue = Comparator.comparingInt(i -> i.value);
        small = new PriorityQueue<>(byValue);
        large = new PriorityQueue<>(byValue.reversed());
    }
    void add(int v) { Item i = new Item(v); small.add(i); large.add(i); }
    Integer removeSmallest() { return take(small); }        // null: empty
    Integer removeLargest() { return take(large); }
    private static Integer take(PriorityQueue<Item> heap) {
        while (!heap.isEmpty()) {
            Item i = heap.remove();
            if (!i.gone) { i.gone = true; return i.value; }
        }
        return null;
    }
}`),
      text("Each item is thrown away once in each heap, so the average cost stays O(log n). The price is memory: items that are gone can stay in the other heap for a long time. A `TreeMap` from value to number does the same job with one structure."),
    ],
    check: {
      question: "You remove a value from the middle of a min-heap and put the last value into the gap. What must happen next?",
      options: ["It only has to sink", "It only has to rise", "It may have to sink or to rise, depending on its neighbours", "The heap must be built again"],
      answer: 2,
      why: "The last value comes from another branch. It can be larger than the new children or smaller than the new parent.",
    },
  },
  {
    slug: "groups-by-hand",
    title: "Groups by hand: what union-find really stores",
    summary: "See why \"belongs together\" makes groups, build union-find in a single array, avoid its three classic mistakes, and measure regions.",
    level: "intermediate",
    minutes: 9,
    body: [
      text("Union-find answers one question very quickly: do these two belong to the same group? You know the finished tool with a captain for each group. This lesson looks at what is behind it: when groups make sense at all, how one array is enough, and where hand-written versions fail."),
      heading("When does a relation make groups?"),
      text("\"Belongs together\" divides things into clean groups only if three rules hold."),
      list(
        "Each thing belongs together with itself.",
        "If a belongs to b, then b belongs to a.",
        "If a belongs to b, and b to c, then a belongs to c.",
      ),
      text("A relation with these three rules is called an equivalence relation. \"Can be reached by train\", with trains in both directions, is one. \"Is at most as old as\" is none, because the second rule fails. \"Lives at most 5 km away\" is none, because the third rule fails: a chain of neighbours can cross a whole country."),
      text("Before you use union-find, check the third rule. The structure will always act as if it were true."),
      text("You could store the relation as a table with a cell for each pair. That is n² cells, a trillion for a million things. One group name per thing needs only n places. The rules make this possible."),
      heading("From names to trees"),
      text("The first idea: `name[i]` is the name of the group. Asking is one step. But joining two groups must rename all members of one of them, up to n steps, and n joins cost up to n²."),
      text("The second idea: each thing points to another one of its group, and the last one in this chain, the root, stands for the group. Joining changes one link. But the chains can get long: join 0 to 1, then the group to 2, then to 3, and so on. A question at the bottom then costs n steps."),
      text("The repair is known: hang the smaller tree below the larger one, and shorten chains when you walk along them. Then n actions cost practically n steps."),
      heading("One array is enough"),
      text("The size is needed only for roots, and roots have nobody to point to. So one array can hold both. If the number is negative, the place is a root, and the number without its sign is the size. Otherwise it is a link."),
      code("Groups.java", `
static class Groups {
    final int[] link;                          // negative: a root, and -link is the size
    Groups(int n) { link = new int[n]; Arrays.fill(link, -1); }
    int root(int i) {
        int r = i;
        while (link[r] >= 0) r = link[r];
        while (link[i] >= 0) { int up = link[i]; link[i] = r; i = up; }   // shorten the way
        return r;
    }
    boolean join(int a, int b) {
        a = root(a);
        b = root(b);
        if (a == b) return false;
        if (link[a] > link[b]) { int t = a; a = b; b = t; }   // -2 > -5: b is the larger group
        link[a] += link[b];
        link[b] = a;
        return true;
    }
    int size(int i) { return -link[root(i)]; }
}`),
      text("Read the sizes twice: the larger group has the smaller number, because of the minus sign."),
      text("Three mistakes are typical for this form."),
      list(
        "The test for a root is `link[r] == -1`. This is true only as long as the group has one member.",
        "The test is `link[r] <= 0`. But 0 is a real place. A thing that hangs below number 0 is then taken for a root.",
        "The method `join` links a and b themselves and not their roots. Then a member is torn out of its old group.",
      ),
      text("A fourth one belongs to the version that compares heights. If both trees are equally high, the height grows by one. If they are not, the lower one goes below the higher one and nothing grows. Programs often forget one of the two unequal cases."),
      text("Shortening the ways makes the stored heights too large. That does no harm: they are still upper limits. One then says rank and not height, and both ideas work together."),
      heading("All joins first, or all questions first"),
      text("How long can a series of n actions take, if you know their order? If all questions come first, each thing is its own root, and every question is one step. If all joins of roots come first and then the questions, it is linear as well. A question may be long, but it shortens the way for every node that it passes. Such a node hangs directly below the root afterwards and never costs extra again. So each node is paid for once."),
      text("Only the mixture of joins and questions makes the exact calculation difficult. The result is a factor that is at most 4 for all sizes in practice."),
      heading("The largest region in a picture"),
      text("\"A grid holds 0 and 1. Cells with 1 that touch, also at a corner, form a region. How many cells has the largest one?\""),
      code("Region.java", `
static int largest(int[][] g) {
    int rows = g.length, cols = rows == 0 ? 0 : g[0].length, best = 0;
    Groups groups = new Groups(rows * cols);
    int[][] before = {{0, -1}, {-1, -1}, {-1, 0}, {-1, 1}};       // four of eight are enough
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++) {
            if (g[r][c] == 0) continue;
            for (int[] d : before) {
                int y = r + d[0], x = c + d[1];
                if (y >= 0 && x >= 0 && x < cols && g[y][x] == 1)
                    groups.join(r * cols + c, y * cols + x);
            }
            best = Math.max(best, groups.size(r * cols + c));
        }
    return best;
}`),
      text("Each pair of neighbours is seen once, from its later cell. So only four directions are needed. The cost is practically linear in the number of cells."),
      text("A search in depth does the same, and there is a mistake in it that looks harmless. Many people have learned backtracking: mark a cell, try all neighbours, and remove the mark on the way back. For regions, the mark must stay. If it is removed, the program tries all ways without repetition. It finds the longest way and not the size of the region, and it can take practically forever."),
      text("A region in the form of a Y shows it, with the cells (0,0), (0,2), (1,1), (2,1), (3,1). It has five cells. But a single way visits at most four of them, because it cannot take both arms and the stem."),
      note("Ask what the mark means. \"Already counted\" stays. \"On the way that I am trying now\" is removed when you go back."),
    ],
    check: {
      question: "In the array form, `link[7]` is -4. What does this mean?",
      options: ["7 hangs below 4", "7 has been removed", "7 is the root of a group with four members", "The group of 7 has four subgroups"],
      answer: 2,
      why: "A negative number marks a root, and without the sign it is the size of the group.",
    },
  },
  {
    slug: "marks-inside-the-array",
    title: "Marks and counts inside the array",
    summary: "Find repeated values with one walk, use the array itself as a notebook, and count bits for a whole range of numbers.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("The easiest way to find something twice is a second structure, such as a set. Often that is fine. But interviewers like to ask: \"and without extra memory?\" This lesson shows what the array itself can remember, and when this trick breaks."),
      heading("Repeated first: two meanings"),
      text("\"Visitors sign with their number: `5 2 7 2 5 9`. Which number is the first one that is repeated?\""),
      text("There are two good answers, so ask before you code."),
      list(
        "The first visitor who comes back at all is 5. Its first signature is the earliest among all repeated numbers.",
        "The first return that you notice is 2. When you read from the left, the second 2 comes before the second 5.",
      ),
      text("The slow way compares each number with all later ones. This costs O(n²) time and no extra memory. With a set, one walk is enough for both questions. Only the direction of the walk is different."),
      code("Repeats.java", `
static int firstReturn(int[] a) {            // whose second visit comes first?
    Set<Integer> seen = new HashSet<>();
    for (int v : a) if (!seen.add(v)) return v;
    return -1;
}
static int earliestWhoReturns(int[] a) {     // whose first visit comes first?
    Set<Integer> later = new HashSet<>();
    int answer = -1;
    for (int i = a.length - 1; i >= 0; i--) if (!later.add(a[i])) answer = a[i];
    return answer;
}`),
      text("Look at the second method. It walks from right to left. If a number is already in the set, the same number stands somewhere further right, so it is repeated. Each new hit stands further left than the one before, so the last hit is the answer. Both methods need O(n) time and O(n) memory."),
      heading("A minus sign as a mark"),
      text("Now a promise is added: all values lie between 1 and n, and n is the length of the array. Then each value is also the number of a place. To note \"I have seen 5\", make the value at place 5 negative."),
      code("SignMarks.java", `
static int earliestWhoReturnsInPlace(int[] a) {   // values 1..n, the array is repaired at the end
    int answer = -1;
    for (int i = a.length - 1; i >= 0; i--) {
        int v = Math.abs(a[i]);                   // the sign is a mark, not part of the value
        if (a[v - 1] < 0) answer = v;             // the mark for v was already set
        else a[v - 1] = -a[v - 1];
    }
    for (int i = 0; i < a.length; i++) a[i] = Math.abs(a[i]);
    return answer;
}`),
      text("The extra memory is O(1). Three things can go wrong:"),
      list(
        "A value 0 cannot carry a mark, because -0 is 0. Values from 0 to n - 1 need another trick, see below.",
        "You forget `Math.abs`. Then a marked value becomes a negative place number, and the program crashes.",
        "Somebody else reads the array at the same time. For a moment, its content is wrong. So say clearly that you change the input, and repair it.",
      ),
      heading("Whole counts in the same place"),
      text("\"In a poll, n people choose one of the answers 0 to n - 1. Which answer was chosen most often?\""),
      text("A sign can hold only yes or no. For a count, use this idea: add n to place v for each vote for v. The old value is smaller than n, so it stays readable as the remainder. The count is the quotient."),
      code("MostVotes.java", `
static int mostVotes(int[] a) {                   // values 0..n-1, n at most 46,340
    int n = a.length, best = 0;
    for (int i = 0; i < n; i++) a[a[i] % n] += n; // % n gives the old value back
    for (int i = 1; i < n; i++) if (a[i] / n > a[best] / n) best = i;
    for (int i = 0; i < n; i++) a[i] %= n;        // repair
    return best;
}`),
      text("For `3 1 3 0 3`, the array becomes `8 6 3 15 3` after the first loop. Divide by 5, and you read the counts 1, 1, 0, 3, 0."),
      text("The largest possible value is n * n + n - 1. For an `int`, n must not be larger than 46,340. For more, use `long[]`, or count in a normal second array. In real programs, the second array is the better choice: it is clearer, and memory is rarely the problem."),
      heading("Change the parity, then use XOR"),
      text("XOR lets everything vanish that appears an even number of times. You know this from the single sock among pairs. What if the counts do not fit? Then make them fit."),
      text("\"Each number from 1 to n appears three times in a list, but one appears only twice. Which one?\" XOR over the list alone leaves a useless mix, since three is odd. So add each number from 1 to n once more. Now the normal ones appear four times and vanish. The wanted one appears three times and stays."),
      code("OneTooFew.java", `
static int onlyTwice(int[] a, int n) {            // every other value of 1..n is there three times
    int x = 0;
    for (int v : a) x ^= v;
    for (int v = 1; v <= n; v++) x ^= v;
    return x;
}`),
      text("The rule behind it: before you use XOR, write down how often each kind of value appears, and ask what is odd."),
      heading("Small tools for the lowest bits"),
      code("With x = 01011000 (88)", `
x & -x             00001000    only the lowest 1
(x & -x) - 1       00000111    a mask over the zeros at the end
~x & (x + 1)       00000001    a 1 at the place of the lowest 0
x & 7              00000000    x modulo 8, only for powers of two`),
      text("The third line also works when the number ends with ones: for 01011011 it gives 00000100."),
      text("Two traps. First, `x & 7` and `x % 8` agree only for x of 0 or more: in Java, `-1 & 7` is 7, but `-1 % 8` is -1. There is no such short form for modulo 10. Second, Java, C and C++ read `x & x - 1 == 0` as `x & (x - 1 == 0)`. Java refuses to compile it. C accepts it and gives a wrong answer. So write the brackets: `(x & (x - 1)) == 0`."),
      heading("All ones from 1 to n"),
      text("\"How many ones do you write if you write all numbers from 1 to n in binary?\" Counting each number costs about n steps. For n of a billion, this is slow. Look at the columns instead."),
      code("The numbers 0 to 7", `
column 0:   0 1 0 1 0 1 0 1      one 0, one 1, and again
column 1:   0 0 1 1 0 0 1 1      two zeros, two ones
column 2:   0 0 0 0 1 1 1 1      four zeros, four ones`),
      text("A column repeats with a period that is twice as long as its block of ones. So count the complete periods, and then look at the rest."),
      code("OnesUpTo.java", `
static long onesUpTo(int n) {                     // ones in 0, 1, ..., n
    long total = 0, count = (long) n + 1;         // so many numbers, with 0
    for (long block = 1; block <= n; block *= 2) {
        total += count / (2 * block) * block;     // complete periods
        total += Math.max(0, count % (2 * block) - block);
    }
    return total;
}`),
      text("For n = 7 it gives 12, and for a billion only 30 rounds are needed. The time is O(log n)."),
    ],
    check: {
      question: "An array holds values from 0 to n - 1. Why is the minus sign a bad mark here?",
      options: ["Negative numbers need more memory", "The value n - 1 has no place", "A 0 stays 0 when you change its sign, so its mark is lost", "The array would have to be sorted first"],
      answer: 2,
      why: "The mark for value v is the sign at place v. If a 0 stands there, no sign can be seen. Adding n works, because it changes a 0, too.",
    },
  },
  {
    slug: "pairs-that-nearly-fit",
    title: "Pairs and triples that nearly fit",
    summary: "Find sums nearest to a goal, right angles among sticks, mirrored rides, popular things in many lists, and a value that fills half of an array.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("\"Find two numbers with the sum s\" is a classic. Interviewers often change one word of it. \"Nearly\" and \"in both directions\" are such words. This lesson trains these changes."),
      heading("Two corrections that nearly cancel"),
      text("\"A machine makes small errors: `14 -9 3 -25 11 27`. Choose two of them whose sum is as near to zero as possible.\""),
      text("The slow way tries all pairs: O(n²). A hash set does not help here, because we do not know which partner we are looking for. Order helps. Sort the errors and put one finger on the smallest and one on the largest."),
      code("NearZero.java", `
static int[] nearZero(int[] values) {             // at least two values
    int[] a = values.clone();
    Arrays.sort(a);
    int i = 0, j = a.length - 1;
    int[] best = { a[i], a[j] };
    while (i < j) {
        long sum = (long) a[i] + a[j];
        if (Math.abs(sum) < Math.abs((long) best[0] + best[1])) best = new int[] { a[i], a[j] };
        if (sum < 0) i++; else j--;
    }
    return best;
}`),
      code("By hand, sorted: -25 -9 3 11 14 27", `
-25 + 27 =   2    best so far, too large, so the right finger moves
-25 + 14 = -11    too small, so the left finger moves
 -9 + 14 =   5    right finger
 -9 + 11 =   2    right finger
 -9 +  3 =  -6    the end; the answer is -25 and 27`),
      text("Why may a finger move? Say the sum is negative. The small value already has the largest partner that is left. With any other partner, the sum is even more negative, so further from zero. This small value has had its best chance and can go. For a positive sum it is the same on the other side."),
      text("Sorting costs O(n log n), the walk O(n). Look at `long`: two large `int` values can overflow, and then a huge sum looks like a small one."),
      text("For a goal other than zero, compare the sum with the goal. Nothing else changes."),
      heading("Three that nearly cancel"),
      text("Fix the smallest of the three and use the two fingers for the rest behind it. This gives O(n²) in place of O(n³) for all triples."),
      code("NearZeroThree.java", `
static long nearZeroThree(int[] values) {         // at least three values; returns the sum
    int[] a = values.clone();
    Arrays.sort(a);
    long best = (long) a[0] + a[1] + a[2];
    for (int first = 0; first < a.length - 2; first++) {
        int i = first + 1, j = a.length - 1;      // both behind first: no value is used twice
        while (i < j) {
            long sum = (long) a[first] + a[i] + a[j];
            if (Math.abs(sum) < Math.abs(best)) best = sum;
            if (sum < 0) i++; else j--;
        }
    }
    return best;
}`),
      text("The most frequent mistake is to let the fingers start at place 0. Then one value may be used twice, and the \"best\" triple does not exist."),
      heading("A right angle from three sticks"),
      text("\"You have sticks of different lengths. Can three of them form a triangle with a right angle?\" You need `x * x + y * y = z * z`. The square of the longest stick is the goal. This time it is a goal from the array itself."),
      code("RightAngle.java", `
static boolean rightAngle(int[] sticks) {
    long[] q = new long[sticks.length];
    for (int i = 0; i < q.length; i++) q[i] = (long) sticks[i] * sticks[i];
    Arrays.sort(q);                               // square first, sort afterwards
    for (int k = q.length - 1; k >= 2; k--)       // the longest one
        for (int i = 0, j = k - 1; i < j; ) {
            long sum = q[i] + q[j];
            if (sum == q[k]) return true;
            if (sum < q[k]) i++; else j--;
        }
    return false;
}`),
      text("Lengths are never negative. But if the same task comes with plain numbers, the order of the two steps matters: -9 is smaller than 2, and its square 81 is larger than 4. So the squares of a sorted list need not be sorted."),
      text("The time is O(n²). Going from the largest goal down has a second advantage: the partners are always the ones on the left of it."),
      heading("There and back"),
      text("\"A list of taxi rides has the form from, to. Report each pair of places with a ride in both directions.\" The slow way compares each ride with all others. Instead, keep the rides that you have seen and ask for the mirrored one."),
      code("ThereAndBack.java", `
record Ride(int from, int to) { }

static List<Ride> thereAndBack(List<Ride> rides) {
    Set<Ride> seen = new HashSet<>(), told = new HashSet<>();
    List<Ride> out = new ArrayList<>();
    for (Ride r : rides) {
        Ride back = new Ride(r.to(), r.from());
        boolean both = r.from() != r.to() && seen.contains(back);
        if (both && !told.contains(back) && told.add(r)) out.add(r);
        seen.add(r);
    }
    return out;
}`),
      text("A map from `from` to `to` is a common wrong answer. One place can have many rides, and the second `put` deletes the first. The whole pair must be the key. A `record` is a good key, because Java writes `equals` and `hashCode` for it."),
      text("Two more questions for the interviewer: does a ride from 4 to 4 count as its own mirror? And if a pair appears many times, is it reported once? The code says no and yes."),
      heading("In the most lists"),
      text("\"Twelve friends each write a list of films. Which film stands on the most lists?\" Counting all entries is nearly right. But if somebody writes a film twice on one list, it must count once. So turn each list into a set first."),
      code("OnMostLists.java", `
static String onMostLists(List<List<String>> lists) {
    Map<String, Integer> count = new HashMap<>();
    for (List<String> list : lists)
        for (String film : new HashSet<>(list)) count.merge(film, 1, Integer::sum);
    String best = null;
    for (String film : count.keySet())
        if (best == null || count.get(film) > count.get(best)) best = film;
    return best;
}`),
      text("The time is O(all entries), and so is the memory. If only the words matter that are on every list, begin with the shortest list and throw out what the others do not have."),
      heading("A value that fills one half"),
      text("\"An array has 2n places and n + 1 different values. So one value appears n times, and all others once. Find it.\""),
      text("A set finds it in O(n) time with O(n) memory. Can we do without the set? Think of the repeated value as people who do not want to stand near each other. With n people on 2n places, they have on average only two places each. They cannot all keep a distance of three."),
      code("HalfTheSame.java", `
static int halfTheSame(int[] a) {                 // 2n places, one value n times, n >= 2
    for (int gap = 1; gap <= 3; gap++)
        for (int i = 0; i + gap < a.length; i++)
            if (a[i] == a[i + gap]) return a[i];
    throw new IllegalArgumentException("promise broken");
}`),
      text("Why up to 3? If the distance is always 3 or more, n values need at least `3 * (n - 1) + 1` places. This is more than 2n as soon as n is 3 or more. Only for n = 2 it fits: in `6 1 8 6`, the two sixes have the distance 3. A solution that checks only the distances 1 and 2 fails exactly here."),
      text("There is also a solution with luck: choose two random places. If they are different places and hold the same value, you are done. The chance is about 1/4 for each try, so about four tries are enough on average. This also works when the data is too large to read completely."),
      note("Small promises in the task are gold. \"One value fills half of the array\" allows O(1) memory, and \"sorted\" allows two fingers. Collect all promises before you think about code."),
    ],
    check: {
      question: "In `nearZero`, the sum of the two values under the fingers is negative. Why is it right to move the left finger?",
      options: ["Because the left value is always the wrong one", "Every other partner that is left is smaller, so the sum would only get further from zero", "Because the array contains more negative values", "Otherwise the loop would not end"],
      answer: 1,
      why: "The left value has just met the largest partner that is left. It cannot do better, so we may forget it.",
    },
  },
  {
    slug: "valleys-peaks-and-far-pairs",
    title: "Valleys, peaks and far pairs",
    summary: "Search in O(log n) without a sorted array, find a low point in a grid, the fullest shelf, and the longest time between two rising prices.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Binary search is often taught as \"a method for sorted arrays\". But it needs less. It needs a reason to throw away one half. This lesson collects such reasons. Then it shows a walk with two fingers in which both only go forwards."),
      heading("A road that goes up and then down"),
      text("\"The heights along a road rise and then fall: `2 5 9 14 11 8 3`. Is there a place with the height 8?\" Looking at everything costs O(n)."),
      text("The array is not sorted, but it consists of two sorted parts. If we know the top, two normal binary searches are enough. And the top can be found by halving, too. Look at the middle and at its right neighbour. If the road still rises, the top is further right. Otherwise it is here or further left."),
      code("Mountain.java", `
static int find(int[] h, int x) {                 // rises strictly, then falls strictly; not empty
    int lo = 0, hi = h.length - 1;
    while (lo < hi) {
        int mid = (lo + hi) >>> 1;
        if (h[mid] < h[mid + 1]) lo = mid + 1; else hi = mid;
    }
    int top = lo;
    int left = search(h, 0, top, x, 1);
    return left >= 0 ? left : search(h, top + 1, h.length - 1, x, -1);
}
static int search(int[] h, int lo, int hi, int x, int sign) {     // sign -1: falling part
    while (lo <= hi) {
        int mid = (lo + hi) >>> 1;
        int c = sign * Integer.compare(h[mid], x);
        if (c == 0) return mid;
        if (c < 0) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}`),
      text("Three searches, each O(log n). The word \"strictly\" is important. With `1 1 1 1 9 1`, the middle says \"equal\", and nobody can know on which side the 9 stands. With equal neighbours, you can only read everything in the worst case."),
      heading("A valley in any row"),
      text("\"Find a place that is not higher than its neighbours. Any such place is fine. The numbers have no order at all.\""),
      text("This sounds as if you must look at everything. For the lowest place of all, that is true. But we only want a local valley. Go to the middle and look at the right neighbour. If it is lower, step to that side. Walk downhill in your mind: either it goes on down to the end of the array, and then the end is a valley, or it rises again somewhere, and there is one before that. So this side surely has a valley."),
      code("Valley.java", `
static int valley(int[] h) {                      // no neighbour is lower; not empty
    int lo = 0, hi = h.length - 1;
    while (lo < hi) {
        int mid = (lo + hi) >>> 1;
        if (h[mid] > h[mid + 1]) lo = mid + 1; else hi = mid;
    }
    return lo;
}`),
      text("Only O(log n) places are read, out of an array without order. The other side may also have a valley, even a deeper one. We do not care."),
      heading("A valley in a grid"),
      text("\"In a grid of n times n heights, find a cell that is not higher than its four neighbours.\" The slow way checks all n² cells."),
      text("A tempting idea is to start somewhere and always step to a lower neighbour. This is right, but the way can be long: a snake through the grid visits about half of all cells."),
      text("Better: give each column one number, its lowest height. This row of numbers is a normal array. Find a valley in it, with the method from above."),
      code("GridValley.java", `
static int[] gridValley(int[][] h) {              // {row, column}
    int lo = 0, hi = h[0].length - 1;
    while (lo < hi) {
        int mid = (lo + hi) >>> 1;
        if (h[lowestRow(h, mid)][mid] > h[lowestRow(h, mid + 1)][mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    return new int[] { lowestRow(h, lo), lo };
}
static int lowestRow(int[][] h, int col) {
    int best = 0;
    for (int r = 1; r < h.length; r++) if (h[r][col] < h[best][col]) best = r;
    return best;
}`),
      text("Why is the result a valley? The cell is the lowest of its column, so the neighbours above and below are not lower. The lowest cells of the next columns are not lower either, so the neighbours on the left and right are not lower."),
      text("Only O(log n) columns are read completely, so the time is O(n log n). For a grid of 1,000 times 1,000, that is about 20 columns instead of a thousand."),
      text("It can even be done in O(n): read the frame of the grid, the middle row and the middle column, take the lowest cell of these, look at its neighbours, and go on in the quarter that has something lower. The areas halve, so the sum is n + n/2 + n/4 and so on. The frame is necessary. Without it, the search can walk into a quarter and later leave it again."),
      heading("The fullest shelf"),
      text("\"Each shelf is filled from the left, without holes. In the grid, 1 means a box and 0 an empty place. Which shelf has the most boxes?\""),
      text("Counting everything costs O(rows * columns). Binary search for the last 1 in each row costs O(rows * log columns). But look: after the first shelf, we do not want to know how full the others are. We only want to know whether they are fuller."),
      code("FullestShelf.java", `
static int fullestShelf(int[][] g) {              // each row: ones, then zeros; -1 if all are empty
    int best = -1, col = 0;                       // the best shelf so far has col boxes
    for (int r = 0; r < g.length; r++)
        while (col < g[r].length && g[r][col] == 1) {
            best = r;
            col++;
        }
    return best;
}`),
      text("`col` never goes back, so the time is O(rows + columns). The same form is useful wherever you look for a record: ask only whether the record is broken."),
      heading("The longest time between a low and a higher price"),
      text("\"The prices of a share by day: `8 3 5 9 1 4 2`. Find two days as far apart as possible, so that the later price is higher.\" Attention: we do not want the largest profit. We want the largest distance."),
      text("The slow way checks all pairs in O(n²). Which days can be the first day? Only a day with a new lowest price. If an earlier day was as low or lower, it would be the better first day. In the same way, only a day that is higher than everything after it is useful as the last day."),
      text("So prepare two rows: the lowest price up to each day, and the highest price from each day on. Then walk through both with two fingers."),
      code("LongestRise.java", `
static int longestRise(int[] p) {                 // largest j - i with p[j] > p[i], -1 if none
    int n = p.length;
    int[] low = new int[n], high = new int[n];
    for (int i = 0; i < n; i++) low[i] = i == 0 ? p[0] : Math.min(low[i - 1], p[i]);
    for (int j = n - 1; j >= 0; j--) high[j] = j == n - 1 ? p[j] : Math.max(high[j + 1], p[j]);
    int best = -1;
    for (int i = 0, j = 0; i < n && j < n; ) {
        if (low[i] < high[j]) { best = j > i ? Math.max(best, j - i) : best; j++; }
        else i++;
    }
    return best;
}`),
      code("By hand", `
day      0  1  2  3  4  5  6
price    8  3  5  9  1  4  2
low      8  3  3  3  1  1  1
high     9  9  9  9  4  4  2`),
      text("Day 1 with 3 is low enough for day 5 with 4, so the answer is 4. In the code, `i` stays while `j` moves on as long as it fits. When it does not fit any more, a lower start is needed, so `i` moves. We never have to move `j` back, because a smaller distance would not be interesting. The time is O(n), the memory O(n)."),
      note("For each halving, write down one sentence: \"in the part that I keep, there is surely an answer\". For the valley, the sentence is about walking downhill. If you do not find such a sentence, do not halve."),
    ],
    check: {
      question: "Why can you find a valley in an unsorted array with O(log n) looks, but not its lowest value?",
      options: ["The lowest value is always at the end", "Valleys are always in the middle", "The lower neighbour proves that its side has a valley, but it says nothing about where the lowest value is", "The array becomes sorted during the search"],
      answer: 2,
      why: "Any valley is accepted, so one safe side is enough. The lowest value of all can hide on the side you threw away.",
    },
  },
  {
    slug: "orders-between-sorted-and-not",
    title: "Orders between sorted and unsorted",
    summary: "Make waves, count the fewest swaps, mix two halves in place, match keys with locks, and take the values around the middle.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Complete sorting costs O(n log n) when you can only compare. Some tasks want less than a sorted array. Others want a different order. The first question is always: how much order do I really need?"),
      heading("A wave"),
      text("\"Seat people of different heights in a row so that it goes up and down: low, high, low, high.\" Exactly: `a0 <= a1 >= a2 <= a3 >= ...`."),
      text("A first solution: sort, then swap the neighbours 1 and 2, 3 and 4, and so on. It is right and costs O(n log n). But one walk is enough."),
      code("Wave.java", `
static void wave(int[] a) {                       // a0 <= a1 >= a2 <= a3 ...
    for (int i = 1; i < a.length; i++) {
        boolean up = i % 2 == 1;                  // place i should be a high one
        if (up ? a[i - 1] > a[i] : a[i - 1] < a[i]) {
            int t = a[i - 1]; a[i - 1] = a[i]; a[i] = t;
        }
    }
}`),
      text("Does a swap destroy what was right before? Say place i should be low, but `a[i]` is larger than the high one at i - 1. We swap. Now the high place holds something even higher. Its left neighbour was not higher than the old value, so it fits the new one, too. For the other direction it is the same. So everything to the left stays right, and the time is O(n)."),
      heading("The fewest swaps"),
      text("\"All values are different. You may swap any two places. How many swaps do you need at least to sort the array?\""),
      text("Look where each value wants to go. In `40 10 50 20 30`, the place 0 holds 40, which belongs to place 3. There stands 20, which belongs to 1. There stands 10, which belongs to 0. This is a circle of three places. The other circle is 50 and 30."),
      code("FewestSwaps.java", `
static int fewestSwaps(int[] a) {                 // all values different
    int n = a.length, swaps = 0;
    Integer[] from = new Integer[n];              // from[i]: where the i-th smallest stands now
    for (int i = 0; i < n; i++) from[i] = i;
    Arrays.sort(from, Comparator.comparingInt(i -> a[i]));
    boolean[] done = new boolean[n];
    for (int i = 0; i < n; i++) {
        int length = 0;
        for (int j = i; !done[j]; j = from[j]) { done[j] = true; length++; }
        if (length > 1) swaps += length - 1;
    }
    return swaps;
}`),
      text("A circle of k places needs k - 1 swaps. Fewer are impossible: one swap can cut one circle into two, but never into three. At the end, there must be n circles of length 1. So the answer is n minus the number of circles. For the example: 5 - 2 = 3."),
      text("If only neighbours may be swapped, the answer is different: it is the number of pairs in the wrong order. For the example, that is 5. Read the task twice."),
      heading("Mix two halves"),
      text("\"An array holds first n boys and then n girls: `b1 b2 b3 g1 g2 g3`. Change it to `b1 g1 b2 g2 b3 g3`.\" With a second array, it is one loop: person i of the first half goes to place `2 * i`, person i of the second half to `2 * i + 1`. That is O(n) time and O(n) memory."),
      text("In place, use halving. Cut both groups into two parts, so that you have `B1 B2 G1 G2`. The parts B2 and G1 stand in the wrong order. Exchange these two blocks, and you get `B1 G1 B2 G2`. Now two smaller tasks of the same kind remain."),
      code("Zip.java", `
static void zip(int[] a) { zip(a, 0, a.length / 2); }

static void zip(int[] a, int start, int n) {      // n of each kind, from start on
    if (n < 2) return;
    int k = n / 2;                                // B1 and G1 get k people each
    turnBlocks(a, start + k, start + n, start + n + k);
    zip(a, start, k);
    zip(a, start + 2 * k, n - k);
}
static void turnBlocks(int[] a, int from, int mid, int to) {     // X Y becomes Y X
    reverse(a, from, mid);
    reverse(a, mid, to);
    reverse(a, from, to);
}
static void reverse(int[] a, int from, int to) {  // to is not included
    for (to--; from < to; from++, to--) { int t = a[from]; a[from] = a[to]; a[to] = t; }
}`),
      code("With n = 3", `
b1 b2 b3 g1 g2 g3      k = 1: exchange "b2 b3" and "g1"
b1 g1 b2 b3 g2 g3      left task is done, right task: b2 b3 g2 g3
b1 g1 b2 g2 b3 g3`),
      text("Each level costs O(n), and there are log n levels: O(n log n) time. The recursion needs O(log n) memory. Some versions of this trick work only if n is a power of two, because they swap the two middle parts place by place. Exchanging blocks by three reversals has no such limit."),
      heading("Keys and locks"),
      text("\"There are n keys and n locks, each key fits exactly one lock. You cannot compare two keys or two locks with each other. You can only try a key in a lock, and feel: too small, fits, too large.\" The slow way tries every key in every lock: O(n²)."),
      text("Sorting the keys is impossible, and still quicksort helps. A key can divide the locks into smaller and larger ones, and it finds its own lock. This lock then divides the keys."),
      code("KeysAndLocks.java", `
static void match(int[] keys, int[] locks) { match(keys, locks, 0, keys.length - 1); }

static void match(int[] keys, int[] locks, int lo, int hi) {
    if (lo >= hi) return;
    int key = keys[ThreadLocalRandom.current().nextInt(lo, hi + 1)];
    int p = split(locks, lo, hi, key);            // compares locks only with a key
    split(keys, lo, hi, locks[p]);                // compares keys only with a lock
    match(keys, locks, lo, p - 1);
    match(keys, locks, p + 1, hi);
}
static int split(int[] a, int lo, int hi, int other) {     // other fits exactly one of them
    for (int i = lo; i < hi; ) {
        if (a[i] < other) swap(a, i++, lo++);
        else if (a[i] == other) swap(a, i, hi);   // park the partner at the end
        else i++;
    }
    swap(a, lo, hi);
    return lo;
}
static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }`),
      text("As in quicksort, the time is O(n log n) on average with a random choice, and O(n²) with much bad luck. Both arrays end up sorted, so partners have the same place. The lesson behind it: what you cannot compare directly, you can often compare through a third thing."),
      heading("Around the middle"),
      text("\"Give me the k salaries that are nearest to the median.\" The median is the value in the middle after sorting. There are two readings, and they give different answers."),
      list(
        "Nearest by place: the k values around the middle of the sorted row.",
        "Nearest by value: the k values with the smallest difference from the median.",
      ),
      text("For `10 11 12 13 14 90 91` and k = 5, the median is 13. By value the answer is 10, 11, 12, 13, 14. By place it is 11, 12, 13, 14, 90."),
      code("NearMedian.java", `
static int[] nearMedian(int[] values, int k) {    // by value; the smaller one wins a tie
    int[] a = values.clone();
    Arrays.sort(a);
    int lo = 0, hi = a.length, m = a[(a.length - 1) / 2];
    while (hi - lo > k)                           // throw away the worse end
        if ((long) m - a[lo] > (long) a[hi - 1] - m) lo++; else hi--;
    return Arrays.copyOfRange(a, lo, hi);
}`),
      text("This is O(n log n). You can reach O(n) on average without sorting: find the median with quickselect, compute the difference of each value from it, and use quickselect again for the k smallest differences. The k values come out without an order. If they must be sorted, add O(k log k)."),
      note("Quickselect with a random pivot needs O(n) time on average, not O(n log k). It goes on in only one of the two parts, and the parts shrink like n, n/2, n/4."),
    ],
    check: {
      question: "Why does the swap in `wave` not break the part on the left?",
      options: ["The high place gets an even higher value, or the low place an even lower one", "The left part is sorted", "The next step repairs it", "Swaps between neighbours never change a comparison"],
      answer: 0,
      why: "Exchange happens only if the new value is more extreme in the wanted direction. So the neighbour on the left still fits.",
    },
  },
  {
    slug: "words-in-a-three-way-tree",
    title: "Words in a tree with three ways",
    summary: "Store words so that prefixes and order stay available with little memory, follow words on a moving page, and use all endings of a text.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Where do you keep a large set of words? The answer depends on the questions that you will ask. This lesson gives a small guide, then builds a structure that is often forgotten, and ends with two tasks that need more than one structure."),
      heading("Which question do you ask?"),
      list(
        "Only \"is this word there?\": a hash set. It reads the word once and jumps to its place.",
        "\"Which word comes next?\" or \"all words from ca to cz\": a balanced search tree, such as `TreeSet`. Each step down compares two words.",
        "\"All words that begin with ca\": a trie, a tree with one level for each letter. Or again a `TreeSet`, because these words stand side by side.",
      ),
      text("A trie answers in O(L) steps, where L is the length of the word. A good hash function also reads all L letters. So the trie is not faster. Its advantage is the order and the prefixes."),
      text("The price of a simple trie is memory. With 26 letters, each node has 26 pointers, and most of them are empty."),
      heading("Three ways at each letter"),
      text("A ternary search tree keeps one letter in each node, and only three pointers:"),
      list(
        "low: go here if your letter is smaller. You stay at the same letter of your word.",
        "same: go here if your letter is equal. Now look at the next letter of your word.",
        "high: go here if your letter is larger.",
      ),
      text("So it is a small search tree of letters, and behind each letter hangs the tree for the rest."),
      code("WordTree.java", `
static class WordTree {
    private static class Node { char c; boolean end; Node low, same, high; }
    private Node root;

    void add(String w) { if (!w.isEmpty()) root = add(root, w, 0); }
    private Node add(Node n, String w, int i) {
        char c = w.charAt(i);
        if (n == null) { n = new Node(); n.c = c; }
        if (c < n.c) n.low = add(n.low, w, i);
        else if (c > n.c) n.high = add(n.high, w, i);
        else if (i + 1 < w.length()) n.same = add(n.same, w, i + 1);
        else n.end = true;                        // only the last letter ends a word
        return n;
    }
    private Node find(String w) {                 // the node of the last letter, or null
        Node n = root;
        for (int i = 0; n != null; ) {
            char c = w.charAt(i);
            if (c < n.c) n = n.low;
            else if (c > n.c) n = n.high;
            else if (++i == w.length()) return n;
            else n = n.same;
        }
        return null;
    }
    boolean contains(String w) {
        Node n = w.isEmpty() ? null : find(w);
        return n != null && n.end;
    }
    List<String> startingWith(String prefix) {    // in the order of the alphabet
        List<String> out = new ArrayList<>();
        Node n = prefix.isEmpty() ? null : find(prefix);
        if (n != null && n.end) out.add(prefix);
        Node rest = prefix.isEmpty() ? root : n == null ? null : n.same;
        collect(rest, new StringBuilder(prefix), out);
        return out;
    }
    private void collect(Node n, StringBuilder way, List<String> out) {
        if (n == null) return;
        collect(n.low, way, out);
        way.append(n.c);
        if (n.end) out.add(way.toString());
        collect(n.same, way, out);
        way.setLength(way.length() - 1);          // take the letter back
        collect(n.high, way, out);
    }
}`),
      code("After adding cup, cap, cups, cat", `
c
|same
u ----low---- a
|same         |same
p (end)       p (end) ----high---- t (end)
|same
s (end)`),
      text("Search `cat` by hand. The c is equal, so go to u with the letter a. The a is smaller, so go low. There a is equal, so go to p with the letter t. The t is larger, so go high. There t is equal, it was the last letter, and the node is marked as an end."),
      text("Two mistakes are frequent. Do not mark each new node as an end: then `cu` would be a word. And do not go to the next letter when you go low or high."),
      heading("What does it cost?"),
      text("A search needs at most L steps to the `same` side, plus some steps to the side. If the words arrive in a random order, that is about L + log n steps. If they arrive sorted, the small trees become long chains, up to 26 steps per letter. So add the words in random order, or begin with the middle word of the sorted list and then do the same with both halves."),
      text("Because the letters are visited in order, `startingWith(\"\")` gives all words sorted. The length of the longest word is a recursion, too: the largest of low, 1 + same, and high."),
      text("\"Which word comes next after `cat`?\" Do not try all letter combinations until one is in the list. There can be millions of them. In a `TreeSet`, `higher(\"cat\")` answers in O(L log n). In the word tree, go down as in a search, and note everything that comes later in the alphabet: a node where you turn low, the high tree of a node with an equal letter, and at the end the same tree of the last letter. The first word in the last thing you noted is the next word."),
      heading("The top word on a moving page"),
      text("\"A text is scrolled line by line. Some words disappear at the top, others appear at the bottom. At any time, tell the most frequent word that can be seen.\""),
      text("Counting all visible words after each step is slow. A map from word to count is quick to change, but the largest count is hard to find. Add a second structure that is sorted by count. If a count changes, move the word there from one group to the next."),
      code("VisibleWords.java", `
static class VisibleWords {
    private final Map<String, Integer> count = new HashMap<>();
    private final TreeMap<Integer, TreeSet<String>> byCount = new TreeMap<>();

    void appear(String w) { change(w, 1); }
    void disappear(String w) { change(w, -1); }   // only for words that are visible
    private void change(String w, int by) {
        int old = count.getOrDefault(w, 0), now = old + by;
        if (old > 0) {
            byCount.get(old).remove(w);
            if (byCount.get(old).isEmpty()) byCount.remove(old);
        }
        if (now > 0) {
            count.put(w, now);
            byCount.computeIfAbsent(now, k -> new TreeSet<>()).add(w);
        } else count.remove(w);
    }
    String top() { return byCount.isEmpty() ? null : byCount.lastEntry().getValue().first(); }
}`),
      text("Each change costs O(log n) word comparisons, and `top` as well. This pair of structures, one by key and one by value, solves many tasks with \"at any time\"."),
      heading("All endings of a text"),
      text("Now turn things round: one long text, many questions about its pieces. Here is the key idea: every piece of a text is the beginning of some ending. In `banana`, the piece `nan` is the beginning of the ending `nana`."),
      text("So put all endings into a tree and join each chain without a fork into one edge. This is a suffix tree. Let us build it for `abab`. Add a sign `$` that marks the end, so that no ending is hidden inside another one."),
      steps(
        "The endings are `abab$`, `bab$`, `ab$`, `b$` and `$`.",
        "Group them by the first letter: `abab$, ab$` and `bab$, b$` and `$`.",
        "In the first group, the common beginning is `ab`. This is an edge. Behind it remain `ab$` and `$`, two leaves.",
        "In the second group, the common beginning is `b`. Behind it remain `ab$` and `$`.",
        "The last group is a leaf of its own.",
      ),
      text("There are five leaves, one for each ending. The time of this simple way is up to O(n²). There are methods with O(n), but they are long, and hardly anybody writes them in an interview."),
      text("What can you read from the tree? A word occurs in the text if you can walk it from the root. The number of leaves below tells how often. And a fork means that something occurs at least twice. So the longest repeated piece is the deepest fork, here `ab`."),
      text("For a small text, sorted endings do the same job. Two equal beginnings stand next to each other after sorting."),
      code("LongestRepeated.java", `
static String longestRepeated(String s) {         // the two places may overlap
    String[] ends = new String[s.length()];
    for (int i = 0; i < ends.length; i++) ends[i] = s.substring(i);
    Arrays.sort(ends);
    String best = "";
    for (int i = 1; i < ends.length; i++) {
        int k = 0, max = Math.min(ends[i - 1].length(), ends[i].length());
        while (k < max && ends[i - 1].charAt(k) == ends[i].charAt(k)) k++;
        if (k > best.length()) best = ends[i].substring(0, k);
    }
    return best;
}`),
      text("For `banana`, the answer is `ana`. The slow way compares all pairs of starting places, which is O(n³) in the worst case. This version stores all endings, so it needs O(n²) memory. For long texts, store only the starting places."),
      note("A common trap: the longest mirrored piece of a text is not simply the longest piece that the text shares with its reverse. Take `abcxba` and its reverse `abxcba`. Both contain `ab`, but `ab` is not mirrored. The two places must belong together, too."),
    ],
    check: {
      question: "You need fast lookups, all words with a given beginning, and little memory for a million words. What fits best?",
      options: ["A hash set, because it is the fastest for everything", "A trie with 26 pointers in each node", "A ternary search tree, because each node has only three pointers and the order of the letters is kept", "An unsorted list"],
      answer: 2,
      why: "A hash set cannot find beginnings without reading all words. The simple trie can, but most of its pointers are empty.",
    },
  },
  {
    slug: "small-tasks-with-letters",
    title: "Small tasks with letters, solved cleanly",
    summary: "Cancel equal neighbours, keep two orders at once, shorten a text in place, mix two words, and find a word in a letter grid.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("These tasks look harmless. They are asked because a half-right solution is written quickly. For each one, watch the small detail that breaks it."),
      heading("Equal neighbours cancel"),
      text("\"Two equal letters side by side vanish. Do this until nothing vanishes any more. What is left of `caabbad`?\" First `aa` vanishes, then `bb`, and `cad` remains."),
      text("The slow way walks through the text again and again: up to n/2 rounds of n steps. Think of a stack: put each letter on top. If it is equal to the top, both go. The front of the array can be this stack, because it is never longer than what was read."),
      code("Cancel.java", `
static String cancel(String s) {
    char[] a = s.toCharArray();
    int top = 0;                                  // a[0..top) is what is left so far
    for (char c : a)
        if (top > 0 && a[top - 1] == c) top--; else a[top++] = c;
    return new String(a, 0, top);
}`),
      text("One walk, O(n). Ask what should happen to `aaa`. Here only pairs vanish, so one `a` stays. Another version of the task removes the whole run. Then store a count with each letter on the stack."),
      heading("Two orders at the same time"),
      text("\"Move all spaces of a text to the front, and keep the order of the letters.\" Spaces are all the same, so one walk with a write position is enough. But it must go from the end to the front: copy each letter to the last free place, and then fill the rest with spaces."),
      text("\"Move all negative numbers to the front, and keep the order of both groups.\" Now the simple swap is wrong. For `-5 3 2 -1`, swapping gives `-5 -1 2 3`: the order of 3 and 2 is lost. Two solutions are right."),
      list(
        "With a second array: first copy the negative ones, then the others. O(n) time, O(n) memory.",
        "In place: halve the array and solve both halves. Then the middle looks like \"others, negative ones\". Exchange these two blocks with three reversals.",
      ),
      code("NegativesFirst.java", `
static int negativesFirst(int[] a, int from, int to) {     // returns the end of the negative part
    if (to - from < 2) return from < to && a[from] < 0 ? to : from;
    int mid = (from + to) >>> 1;
    int left = negativesFirst(a, from, mid);      // [neg | others] mid [neg | others]
    int right = negativesFirst(a, mid, to);
    reverse(a, left, mid);
    reverse(a, mid, right);
    reverse(a, left, right);
    return left + right - mid;
}
static void reverse(int[] a, int from, int to) {
    for (to--; from < to; from++, to--) { int t = a[from]; a[from] = a[to]; a[to] = t; }
}`),
      text("This costs O(n log n) time and O(log n) memory for the recursion. An order that keeps equal things in their old order is called stable. \"Stable, in place and O(n)\" together is very hard, so ask which of the three may go."),
      heading("Shorten a text in place"),
      text("\"Write each run of equal letters as the letter and its length. A run of one gets no number. Change the array and return the new length.\" So `aaabccdd` becomes `a3bc2d2`."),
      code("Runs.java", `
static int shorten(char[] a) {
    int write = 0;
    for (int i = 0; i < a.length; ) {
        int j = i;
        while (j < a.length && a[j] == a[i]) j++;
        a[write++] = a[i];
        if (j - i > 1) for (char d : String.valueOf(j - i).toCharArray()) a[write++] = d;
        i = j;
    }
    return write;
}`),
      text("Is there always room? A run of 2 needs two places, a run of 12 needs three. The result is never longer, so `write` never overtakes `i`. But if a single letter also gets its 1, `abc` grows to `a1b1c1`. Then the work in place is not safe. In that case, compute the new length first, and keep the old text if it is not longer."),
      text("Two traps: a run of 10 or more has several digits, and the last run must not be forgotten. Here the inner loop handles the last run like all others."),
      heading("Mix two words"),
      text("\"Print all mixtures of `ab` and `xy` in which the letters of each word keep their order.\" At each step, take the next letter from the first word or from the second."),
      code("Mixtures.java", `
static void mixtures(String a, String b, String done, List<String> out) {
    if (a.isEmpty() && b.isEmpty()) out.add(done);
    if (!a.isEmpty()) mixtures(a.substring(1), b, done + a.charAt(0), out);
    if (!b.isEmpty()) mixtures(a, b.substring(1), done + b.charAt(0), out);
}
static boolean isMixture(String a, String b, String c) {
    if (a.length() + b.length() != c.length()) return false;
    boolean[] ok = new boolean[b.length() + 1];   // ok[j]: i letters of a and j of b fit
    for (int i = 0; i <= a.length(); i++)
        for (int j = 0; j <= b.length(); j++) {
            boolean fromA = i > 0 && ok[j] && a.charAt(i - 1) == c.charAt(i + j - 1);
            boolean fromB = j > 0 && ok[j - 1] && b.charAt(j - 1) == c.charAt(i + j - 1);
            ok[j] = i + j == 0 || fromA || fromB;
        }
    return ok[b.length()];
}`),
      text("The result has 6 texts: `abxy, axby, axyb, xaby, xayb, xyab`. For lengths m and n, choose which m of the m + n places belong to the first word. For two words of 10 letters, that is 184,756. If both words share letters, some texts appear twice, so use a set."),
      text("The second method answers a different question: \"is c such a mixture?\" Do not print all of them for that. And a simple walk that always takes from the first word if it fits is wrong: for `ab`, `ac` and `acab`, the first `a` must come from the second word. The table tries both and costs only O(m * n)."),
      heading("A word in a letter grid"),
      text("\"Is the word in the grid? From each letter you may go to any of the eight neighbours, but use each cell only once.\" Try each cell as a beginning. Mark the cell, search the rest, and remove the mark."),
      code("InGrid.java", `
static boolean inGrid(char[][] g, String word) {  // word is not empty
    for (int r = 0; r < g.length; r++)
        for (int c = 0; c < g[0].length; c++) if (from(g, r, c, word, 0)) return true;
    return false;
}
static boolean from(char[][] g, int r, int c, String word, int i) {
    if (i == word.length()) return true;
    if (r < 0 || c < 0 || r == g.length || c == g[0].length) return false;
    if (g[r][c] != word.charAt(i)) return false;
    g[r][c] = 0;                                  // used: fits no letter
    boolean found = false;
    for (int dr = -1; dr <= 1 && !found; dr++)
        for (int dc = -1; dc <= 1 && !found; dc++)
            found = from(g, r + dr, c + dc, word, i + 1);
    g[r][c] = word.charAt(i);                     // take the mark back
    return found;
}`),
      text("Two mistakes are typical. One is to give up when the first possible beginning leads nowhere. The other is to forget to remove the mark. In the worst case, the time grows like O(cells * 8^L) for a word of L letters, but most ways end at once. A cheap test before the search helps: does the grid contain enough of each letter?"),
      heading("Rows that equal columns"),
      text("\"In a grid of n times n numbers, find all rows that have the same content as a column.\" Comparing each row with each column costs O(n³). Instead, make each row a key in a map, then ask for each column."),
      code("RowsAndColumns.java", `
static int equalRowsAndColumns(int[][] g) {       // number of pairs (row, column)
    Map<List<Integer>, Integer> rows = new HashMap<>();
    for (int[] row : g) rows.merge(Arrays.stream(row).boxed().toList(), 1, Integer::sum);
    int pairs = 0;
    for (int c = 0; c < g.length; c++) {
        final int col = c;
        pairs += rows.getOrDefault(Arrays.stream(g).map(row -> row[col]).toList(), 0);
    }
    return pairs;
}`),
      text("Use a list as the key, not the array itself. In Java, two arrays with equal content are not `equals`. The time is O(n²) on average."),
      text("The same idea works for a file with millions of very long lines, of which two are equal. Read each line in pieces and compute a long fingerprint, for example SHA-256, as you go. Store only the fingerprint and the position. If two agree, read both lines again and compare them piece by piece. You never need a whole line in memory."),
      note("For every task about letters, ask: upper and lower case, blanks, empty text, and signs outside of English. An array of 256 counters is too small for Java's `char`."),
    ],
    check: {
      question: "Why must the text `abc` not be changed to `a1b1c1` in place?",
      options: ["Digits need more memory than letters", "The order of the letters would change", "The result is longer than the input, so writing would destroy letters that were not read yet", "In-place work is only possible with numbers"],
      answer: 2,
      why: "With the rule \"no number for a single letter\", the result is never longer, and the write position stays behind the read position.",
    },
  },
  {
    slug: "how-many-graphs",
    title: "Counting graphs, edges and colours",
    summary: "Answer quick questions about the size of graphs, count all plans and trees, and decide whether a net can be drawn flat or coloured.",
    level: "advanced",
    minutes: 11,
    body: [
      text("Some interviewers ask short questions about graphs without any code. How many edges can there be at most? Can this plan be drawn without crossings? A few small counting ideas answer nearly all of them. They also help you to estimate memory and time."),
      heading("How many edges at most?"),
      text("Ten people meet, and each shakes hands with each other one. Everybody shakes 9 hands. That makes 90, but each handshake was counted twice, so 45. In a graph with n nodes and undirected edges, there are at most `n * (n - 1) / 2` edges."),
      list(
        "With arrows, each pair can have two of them: `n * (n - 1)`.",
        "With arrows and without a circle, again `n * (n - 1) / 2`. Put the nodes in an order in which all arrows point forwards. Then each pair has at most one arrow.",
        "With two groups and edges only between the groups, a and b nodes give `a * b` edges. Two equal halves are best, so at most `n * n / 4`, rounded down.",
        "With no circle and no arrows, at most n - 1. That is a tree.",
      ),
      text("A follow-up: \"Which nodes can cut the graph into pieces when they disappear?\" Such nodes are called cut nodes. In a connected graph with n nodes, there are at most n - 2 of them. Take any tree inside the graph that joins all nodes. It has at least two leaves, and a leaf can always go. A simple chain reaches the limit."),
      heading("How many different plans?"),
      text("There are `n * (n - 1) / 2` pairs, and each has an edge or not. So for n nodes with names, there are 2 to the power `n * (n - 1) / 2` graphs. For 4 nodes that is 64, for 7 nodes already 2,097,152."),
      text("If the names do not matter, many of them are the same picture. For 3 nodes, there are 8 graphs with names, but only 4 pictures: no edge, one, two or three. Two graphs that differ only in the names are called isomorphic."),
      text("How do you test this? Compare simple facts first: the number of nodes, the number of edges, the sorted list of degrees. The degree of a node is the number of its edges. If a fact differs, the answer is no. If all agree, it is still open: a circle of 6 nodes and two triangles both have six nodes of degree 2. In the worst case, you must try to assign the nodes to each other."),
      code("SamePicture.java", `
static boolean samePicture(boolean[][] g, boolean[][] h) {
    return g.length == h.length && assign(g, h, new int[g.length], new boolean[g.length], 0);
}
static boolean assign(boolean[][] g, boolean[][] h, int[] to, boolean[] used, int v) {
    if (v == g.length) return true;
    for (int w = 0; w < h.length; w++) {
        boolean fits = !used[w];
        for (int u = 0; u < v && fits; u++) fits = g[u][v] == h[to[u]][w];
        if (!fits) continue;
        used[w] = true;
        to[v] = w;
        if (assign(g, h, to, used, v + 1)) return true;
        used[w] = false;
    }
    return false;
}`),
      text("The test inside the loop cuts wrong assignments early. The worst case still grows very fast. Nobody knows a method with polynomial time for all graphs."),
      heading("How many trees?"),
      text("\"Six villages shall be joined by five roads, so that everybody can reach everybody. How many plans are there?\" The answer is `n` to the power `n - 2`, here 6 * 6 * 6 * 6 = 1,296."),
      text("The reason is a beautiful code. Write each tree as a list of n - 2 numbers: take the leaf with the smallest number, write down its only neighbour, and remove the leaf. Repeat until two nodes are left. Each list belongs to exactly one tree, and each place of the list has n choices."),
      code("TreeCode.java", `
static int[] encode(List<Set<Integer>> tree) {    // neighbours of 0..n-1; the sets become empty
    int[] code = new int[tree.size() - 2];
    for (int i = 0; i < code.length; i++) {
        int leaf = 0;
        while (tree.get(leaf).size() != 1) leaf++;
        code[i] = tree.get(leaf).iterator().next();
        tree.get(leaf).clear();
        tree.get(code[i]).remove(leaf);
    }
    return code;
}
static List<int[]> decode(int[] code) {           // the edges of the tree
    int n = code.length + 2;
    int[] left = new int[n];                      // how many edges of each node are still open
    Arrays.fill(left, 1);
    for (int v : code) left[v]++;
    List<int[]> edges = new ArrayList<>();
    for (int v : code) {
        int leaf = 0;
        while (left[leaf] != 1) leaf++;
        edges.add(new int[] { leaf, v });
        left[leaf]--;
        left[v]--;
    }
    int a = 0;
    while (left[a] != 1) a++;
    int b = a + 1;
    while (left[b] != 1) b++;
    edges.add(new int[] { a, b });
    return edges;
}`),
      text("This also gives you a fair random tree for tests: choose n - 2 random numbers and decode them. The formula counts all trees on n nodes, when every road is possible. If some roads are not allowed, there are fewer, and the formula does not apply."),
      heading("Can it be drawn flat?"),
      text("A graph is called planar if you can draw it without crossings. For a connected flat drawing, count the nodes V, the edges E and the areas F. The outside counts as an area, too. Then always `V - E + F = 2`. This is Euler's formula. A square with one diagonal has 4 nodes, 5 edges and 3 areas: 4 - 5 + 3 = 2."),
      text("From this follows a quick test. With 3 nodes or more and no double edges, each area has at least 3 edges around it, and each edge touches two sides. So `E` is at most `3 * V - 6`. If the graph has no triangles, then `E` is at most `2 * V - 4`."),
      list(
        "Five nodes, all joined: 10 edges, but at most 9 are allowed. It cannot be drawn flat.",
        "Three houses, each joined with water, gas and power: 6 nodes and 9 edges. The first rule allows 12 and says nothing. But there are no triangles, so at most 8 are allowed. Impossible.",
      ),
      text("The test works in one direction only. Too many edges mean \"not flat\". Few edges prove nothing: add a long tail to the five joined nodes, and the count looks harmless. The full rule: a graph is flat exactly if neither of these two examples hides inside it, also with extra nodes on the edges."),
      heading("How many colours?"),
      text("\"Exams that share a student must not be at the same time. How few time slots are enough?\" The exams are nodes, a shared student is an edge, and the slots are colours. Neighbours need different colours. The smallest number is hard to find in general: already \"are three enough?\" has no known fast method."),
      text("A simple way often helps: take the nodes in any order, and give each one the smallest colour that no neighbour has."),
      code("Slots.java", `
static int[] slots(List<List<Integer>> g, int[] order) {
    int[] colour = new int[g.size()];
    Arrays.fill(colour, -1);
    for (int v : order) {
        boolean[] taken = new boolean[g.get(v).size() + 1];
        for (int w : g.get(v)) {
            int c = colour[w];
            if (c >= 0 && c < taken.length) taken[c] = true;
        }
        while (taken[++colour[v]]) { }
    }
    return colour;
}`),
      text("A node with d neighbours can find at most d colours taken. So if no node has more than d neighbours, d + 1 colours are always enough. But the order matters. Take the chain 0 - 1 - 2 - 3. In this order, two colours are enough. In the order 0, 3, 1, 2, node 0 and node 3 both get the first colour, 1 gets the second, and 2 needs a third."),
      text("For maps, where each country is one connected piece, four colours are always enough. Countries that touch only in one point may have the same colour. This was proved in 1976 with the help of a computer."),
    ],
    check: {
      question: "A connected graph without double edges has 10 nodes and 25 edges. Can it be drawn without crossings?",
      options: ["Yes, because 25 is less than 45", "Yes, if you try long enough", "No, because at most 3 * 10 - 6 = 24 edges are possible", "You need the exact plan to say this"],
      answer: 2,
      why: "More than `3 * V - 6` edges are never flat. With 24 or fewer, you would have to look at the plan itself.",
    },
  },
  {
    slug: "one-way-plans",
    title: "One-way plans: routes, orders and terms",
    summary: "Count routes and valid orders in graphs without circles, plan courses into terms, and find where two histories meet.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A graph with arrows and without circles is called a DAG, a directed acyclic graph. Course plans, builds, and the history in Git are DAGs. Many questions that are hard in general become easy here. You already know the topological order, in which all arrows point forwards. This lesson asks what else you can get out of it."),
      heading("In how many ways from A to B?"),
      text("\"Count all routes from s to t.\" In a general graph, a route must not visit a node twice, or it could go round for ever. There you have to walk every route, with a mark on the present way."),
      code("AllRoutes.java", `
static long routesAnyGraph(List<List<Integer>> g, int here, int t, boolean[] onWay) {
    if (here == t) return 1;
    onWay[here] = true;
    long sum = 0;
    for (int next : g.get(here)) if (!onWay[next]) sum += routesAnyGraph(g, next, t, onWay);
    onWay[here] = false;                          // other routes may use this node
    return sum;
}
static long routesNoCircle(List<List<Integer>> g, int here, int t, long[] memo) {
    if (here == t) return 1;
    if (memo[here] >= 0) return memo[here];       // memo starts with -1 everywhere
    long sum = 0;
    for (int next : g.get(here)) sum += routesNoCircle(g, next, t, memo);
    return memo[here] = sum;
}`),
      text("The first method can need exponential time. For 20 nodes that are all joined, the number of routes has 17 digits. No quick method for the general case is known."),
      text("Without circles, the second method is enough. The number of routes from a node depends only on this node, and not on the way we came. So store it. Each arrow is used once: O(nodes + arrows). Even here, the number itself can be huge. A chain of n diamonds has 2 to the power n routes."),
      text("Do not mix these up. If you use the memo in a graph with circles, the result is wrong, because then the marked nodes are part of the question."),
      heading("Is the order forced?"),
      text("\"You get rules such as: A before B. Is there exactly one valid order?\""),
      text("Run the method with the queue of free tasks. If two tasks are free at the same moment, either may come first, so there are at least two orders. If the queue never holds more than one task, the order is forced."),
      code("ForcedOrder.java", `
static boolean forced(List<List<Integer>> g) {    // exactly one valid order?
    int n = g.size(), done = 0;
    int[] open = new int[n];
    for (List<Integer> next : g) for (int w : next) open[w]++;
    Deque<Integer> free = new ArrayDeque<>();
    for (int v = 0; v < n; v++) if (open[v] == 0) free.add(v);
    while (free.size() == 1) {
        int v = free.remove();
        done++;
        for (int w : g.get(v)) if (--open[w] == 0) free.add(w);
    }
    return done == n;                             // false also if there is a circle
}`),
      text("Another way to see it: compute any valid order, and check each pair of neighbours in it. If two neighbours have no arrow between them, they can be swapped. So the order is forced exactly if all neighbours are joined. Then there is a way that visits every node once. In general graphs, finding such a way is one of the famous hard problems. Without circles, one topological sort answers it."),
      heading("How many valid orders?"),
      text("\"Eight tasks, some rules. In how many orders can you do them?\" Listing all orders costs up to n! steps. Think of the last moment instead. After some tasks are done, only the set of finished tasks matters, not their order."),
      code("CountOrders.java", `
static long countOrders(List<List<Integer>> g) {  // up to about 20 nodes
    int n = g.size();
    int[] before = new int[n];                    // the set of tasks that must come first
    for (int v = 0; v < n; v++) for (int w : g.get(v)) before[w] |= 1 << v;
    long[] ways = new long[1 << n];               // ways[set]: orders that finish exactly this set
    ways[0] = 1;
    for (int set = 0; set < 1 << n; set++)
        for (int v = 0; v < n; v++)
            if ((set >> v & 1) == 0 && (before[v] & ~set) == 0) ways[set | 1 << v] += ways[set];
    return ways[(1 << n) - 1];
}`),
      text("Each set is one number, bit v stands for task v. The condition with `~set` says: nothing that must come first is still missing. The time is O(n * 2^n) in place of n!. For 20 tasks, that is 20 million steps and not 2 * 10^18. If the graph has a circle, the result is 0. More than 20 independent tasks would overflow even a `long`."),
      text("Often you can count by hand. Say the plan has three stages, one after the other, and in each stage two tasks are free in any order. Then there are 2 * 2 * 2 = 8 orders."),
      heading("How many terms?"),
      text("\"Some courses need other courses first. How many terms do you need at least?\""),
      list(
        "One course per term: n terms, if there is no circle.",
        "As many courses per term as you like: take all free courses at once, again and again. The number of rounds is the longest chain of courses. Fewer is impossible, because the courses of a chain need different terms.",
        "At most k courses per term: now the choice matters. Taking the free courses with the longest chain behind them first is a good rule, but it is not always best. In general, this problem is hard. For up to about 15 courses, use a table over sets, as above.",
      ),
      code("Terms.java", `
static int terms(List<List<Integer>> g) {         // any number per term; -1: circle
    int n = g.size(), done = 0, terms = 0;
    int[] open = new int[n];
    for (List<Integer> next : g) for (int w : next) open[w]++;
    List<Integer> free = new ArrayList<>();
    for (int v = 0; v < n; v++) if (open[v] == 0) free.add(v);
    for (; !free.isEmpty(); terms++) {
        List<Integer> later = new ArrayList<>();
        done += free.size();
        for (int v : free) for (int w : g.get(v)) if (--open[w] == 0) later.add(w);
        free = later;
    }
    return done == n ? terms : -1;
}`),
      text("The number of rounds is also called the depth of the DAG. If the question is \"how many machines can work at the same time in this way\", the size of the largest round gives a first answer."),
      heading("Where do two histories meet?"),
      text("In Git, each commit knows its parents, and a merge has two of them. To merge two branches, Git needs a common ancestor. In a tree, there is exactly one lowest common ancestor. In a DAG, there can be several candidates, and two different questions."),
      text("The first: which common ancestor is nearest, if you add up the steps from both sides? Walk in width from both nodes to the parents, and take the smallest sum."),
      code("NearestMeeting.java", `
static int nearestMeeting(List<List<Integer>> parents, int a, int b) {    // node, or -1
    int[] da = distances(parents, a), db = distances(parents, b);
    int best = -1;
    for (int v = 0; v < da.length; v++)
        if (da[v] >= 0 && db[v] >= 0)
            if (best < 0 || da[v] + db[v] < da[best] + db[best]) best = v;
    return best;
}
static int[] distances(List<List<Integer>> parents, int start) {
    int[] d = new int[parents.size()];
    Arrays.fill(d, -1);
    d[start] = 0;
    Deque<Integer> queue = new ArrayDeque<>(List.of(start));
    while (!queue.isEmpty()) {
        int v = queue.remove();
        for (int p : parents.get(v)) if (d[p] < 0) { d[p] = d[v] + 1; queue.add(p); }
    }
    return d;
}`),
      text("Mark a node as seen when you put it into the queue, not when you take it out. Otherwise the same node can be stored many times."),
      text("The second question: which common ancestor is lowest, so that no other common ancestor lies below it? That is what Git wants, since it contains the most shared work. It can be a different node."),
      code("When the two answers differ (arrows point to the parents)", `
a -> m -> r
b -> x -> y -> m
a -> r
b -> r`),
      text("The node r is reached in one step from both, so its sum is 2. The node m has the sum 1 + 3 = 4. But r is a parent of m, so m is lower. To find it, collect all common ancestors, and remove each one that is an ancestor of another. What remains are the lowest ones. There can be more than one. Git's command `git merge-base --all` shows them all."),
    ],
    check: {
      question: "You stored \"number of routes to t\" for each node. Why is this wrong if the graph has circles?",
      options: ["The numbers become too large for a `long`", "Which routes are allowed then depends on the nodes that were already visited, and not only on the present node", "Graphs with circles have no routes", "The memo would need more memory"],
      answer: 1,
      why: "The memo is right only if the same question always has the same answer. With circles, the visited nodes belong to the question.",
    },
  },
  {
    slug: "every-street-every-town",
    title: "Every street once, every town once",
    summary: "Plan a walk that uses each street exactly once, find the cheapest tour through all towns with a table, and judge which question is hard.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Two questions sound nearly the same. \"Can I walk through every street exactly once?\" and \"Can I visit every town exactly once?\" The first has a fast answer. For the second, nobody knows a fast method. This lesson solves both as well as possible."),
      heading("Every street once: when does it work?"),
      text("A van must clean every street of a small town once and return to its garage. Every time the van enters a crossing, it must leave it by another street. So each crossing uses up its streets in pairs. If a crossing has an odd number of streets, the round trip is impossible."),
      list(
        "Round trip: every crossing has an even number of streets, and all streets belong to one connected part.",
        "A walk with different ends: exactly two crossings have an odd number. The walk begins at one of them and ends at the other.",
        "With one-way streets, round trip: at each crossing, as many streets lead in as out, and all streets belong to one connected part.",
      ),
      text("Such a round trip is called an Euler circuit. A crossing without any street does not matter."),
      text("Why is this also enough? Start anywhere and walk along unused streets. You can only get stuck at the start, because at every other crossing you used one street more to enter than to leave, so one is left. If streets remain, begin a second round trip at a crossing of the first, and insert it there."),
      heading("The walk in code"),
      text("The slow way tries all orders of streets and goes back when it gets stuck. The insertion of round trips can be done with one stack, in linear time."),
      code("EveryStreet.java", `
static List<Integer> everyStreet(int crossings, int[][] streets) {     // {} if impossible
    List<Deque<Integer>> at = new ArrayList<>();
    for (int v = 0; v < crossings; v++) at.add(new ArrayDeque<>());
    for (int s = 0; s < streets.length; s++)
        for (int end : streets[s]) at.get(end).add(s);
    int start = streets.length == 0 ? 0 : streets[0][0], odd = 0;
    for (int v = 0; v < crossings; v++) if (at.get(v).size() % 2 == 1) { odd++; start = v; }
    if (odd > 2) return List.of();
    boolean[] used = new boolean[streets.length];
    List<Integer> way = new ArrayList<>();
    Deque<Integer> stack = new ArrayDeque<>(List.of(start));
    while (!stack.isEmpty()) {
        int v = stack.peek();
        while (!at.get(v).isEmpty() && used[at.get(v).peek()]) at.get(v).remove();
        if (at.get(v).isEmpty()) way.add(stack.pop());      // stuck: this crossing is final
        else {
            int s = at.get(v).remove();
            used[s] = true;
            stack.push(streets[s][0] + streets[s][1] - v);  // the other end
        }
    }
    return way.size() == streets.length + 1 ? way : List.of();
}`),
      text("Look at the trick: a crossing is written into the result only when no street is left there. So a side trip is finished before the walk goes on, and it lands at the right place. The result is built from the end to the beginning. For undirected streets, both directions are fine. For one-way streets, turn the list round."),
      text("The last line is the test for the connected part. If some streets could not be reached, the way is too short."),
      text("Each street appears in two lists, so it needs a number and a mark. Then two streets between the same crossings are no problem either. A street from a crossing to itself is stored twice there and counts as two. That is right."),
      heading("Every town once"),
      text("Now a seller wants to visit each of n towns once and return home, as cheaply as possible. Trying all orders costs (n - 1)! steps. For 15 towns, that is 87 billion."),
      text("Which orders are the same question? Say you have visited the towns {0, 2, 5, 7}, and you are now in 5. For the rest of the trip, it does not matter whether you came by 2 and 7 or by 7 and 2. Only the set and the present town count. For each such pair, keep the cheapest way."),
      code("CheapestTour.java", `
static int cheapestTour(int[][] cost) {           // n >= 2, home is town 0
    int n = cost.length, all = (1 << n) - 1, far = Integer.MAX_VALUE / 2;
    int[][] best = new int[1 << n][n];            // best[set][last]
    for (int[] row : best) Arrays.fill(row, far);
    best[1][0] = 0;
    for (int set = 1; set <= all; set += 2)       // every set contains town 0
        for (int last = 0; last < n; last++) {
            if (best[set][last] >= far) continue;
            for (int next = 1; next < n; next++) {
                if ((set >> next & 1) == 1) continue;
                int s = set | 1 << next;
                best[s][next] = Math.min(best[s][next], best[set][last] + cost[last][next]);
            }
        }
    int answer = far;
    for (int last = 1; last < n; last++) answer = Math.min(answer, best[all][last] + cost[last][0]);
    return answer;
}`),
      text("There are 2^n sets, n last towns and n next towns: O(2^n * n²) time and O(2^n * n) memory. For 15 towns, that is about 7 million steps. For 20 towns, 420 million steps and 20 million numbers. For 40 towns, it is hopeless."),
      text("\"Is there any tour at all?\" is the same table with yes and no. Put cost 0 where a road exists and a very large cost where it does not."),
      text("There are special cases with quick answers:"),
      list(
        "Without circles, \"a way through all nodes\" means that all neighbours in the topological order are joined.",
        "If every town has a direct road to at least half of all n towns, and n is 3 or more, then a tour always exists. This is a theorem of Dirac. The opposite is not true: a simple ring of 10 towns has a tour, although each town has only two roads.",
      ),
      heading("Is this question hard?"),
      text("A question is in P if there is a method with polynomial time. It is in NP if a yes can be checked quickly when somebody shows you the solution. NP-hard means: at least as hard as everything in NP. NP-complete means both, in NP and NP-hard. Try these short questions. They are favourites in exams."),
      list(
        "\"Are there 3 people who all know each other?\" In P. There are only about n³ / 6 groups of three. For any fixed number k, checking all groups is polynomial. The question becomes hard only when k belongs to the input.",
        "\"Is a formula true for every choice of its variables?\" A no is easy to show: one choice that makes it false. So this is in co-NP, the class of questions with short proofs for no. It is not known to be in NP.",
        "\"A problem is in NP. So it needs exponential time?\" No. Everything in P is in NP, too. NP does not mean \"not polynomial\".",
        "\"S is NP-complete, and S can be translated into R in polynomial time. What do we know about R?\" R is NP-hard. To be NP-complete, R must also be in NP. The direction matters: translating R into S says nothing bad about R.",
        "\"Somebody finds a polynomial method for one NP-complete problem.\" Then P = NP, because all others can be translated into it.",
        "\"Hamilton tours, but only in graphs whose number of nodes is divisible by 3.\" Still hard. You can add a few nodes to any graph without changing the answer. See the exercise.",
      ),
      text("And do not say that a hard problem only waits for faster computers. If the time doubles with each new town, a computer that is a thousand times faster handles about 10 towns more."),
      note("Euler is about streets, Hamilton about towns. In an interview, say which one you have. The first is a question of counting, the second needs a table over sets, or a good estimate."),
    ],
    check: {
      question: "A town has 6 crossings. Four of them have 3 streets, two have 2 streets. Is there a walk that uses each street exactly once?",
      options: ["Yes, a round trip", "Yes, but only with two different ends", "No, because more than two crossings have an odd number of streets", "That is an NP-hard question"],
      answer: 2,
      why: "In the middle of a walk, a crossing uses its streets in pairs. Only the start and the end may be odd, so at most two crossings.",
    },
  },
  {
    slug: "cheap-merges-and-good-halves",
    title: "Cheap merges and useful halves",
    summary: "Merge files in the cheapest order, place masts and fuel stops, plan paid jobs with a heap, and combine reports from two halves.",
    level: "advanced",
    minutes: 12,
    body: [
      text("Two ways of thinking meet in this lesson. Greedy: take the best next step and prove that it is safe. Divide and conquer: solve two halves and combine them. For both, the important part is not the code but one good sentence about why it works."),
      heading("Which files first?"),
      text("\"Six sorted files have 8, 3, 60, 12, 25 and 7 pages. Merging two files costs as many steps as both have pages together. In which order do you merge them into one?\""),
      text("Trying all orders explodes. Look at what a page costs: it is copied once in every merge it takes part in. So large files should take part in few merges, and small files should go first."),
      code("MergeCost.java", `
static long mergeCost(int[] sizes) {
    PriorityQueue<Long> heap = new PriorityQueue<>();
    for (int s : sizes) heap.add((long) s);
    long cost = 0;
    while (heap.size() > 1) {
        long joined = heap.remove() + heap.remove();        // the two smallest
        cost += joined;
        heap.add(joined);
    }
    return cost;
}`),
      code("By hand", `
3 + 7 = 10       files: 8 10 12 25 60
8 + 10 = 18      files: 12 18 25 60
12 + 18 = 30     files: 25 30 60
25 + 30 = 55     files: 55 60
55 + 60 = 115    total 10 + 18 + 30 + 55 + 115 = 228`),
      text("From left to right it costs 11 + 71 + 83 + 108 + 115 = 388. Merging neighbours in pairs, again and again, costs 11 + 72 + 32 + 83 + 115 = 313."),
      text("If you know Huffman codes, you have seen this before. It is the same tree: a page count is a frequency, and the number of merges is the length of the code. So the proof is the same, too. The time is O(n log n)."),
      text("A frequent mistake is to sort once and then always merge from left to right. After the first merge, the new file has a new size and must find its place again. That is why we need the heap."),
      heading("Masts along a road"),
      text("\"Houses stand along a road, at given kilometres. A mast covers 7 km in both directions. How few masts are enough?\" Think of the first house. Some mast must cover it. The mast that stands as far right as possible helps the others most: 7 km behind the house."),
      code("Masts.java", `
static List<Integer> masts(int[] houses, int reach) {
    int[] h = houses.clone();
    Arrays.sort(h);
    List<Integer> out = new ArrayList<>();
    for (int x : h)
        if (out.isEmpty() || x > out.getLast() + reach) out.add(x + reach);
    return out;
}`),
      text("For houses at 2, 9, 15, 17, 40, the masts stand at 9, 24 and 47. The rule \"stay ahead\" proves it: after each mast, no other plan with as many masts has covered more from the left."),
      text("A drive with a full tank works in the same way. From where you stand, drive to the last station you can still reach, and fill up there. Stopping at every station works, but it makes too many stops. If a gap is longer than the tank allows, the drive is impossible, so the program has to test this."),
      code("Stops.java", `
static int stops(int[] stations, int goal, int range) {     // sorted stations; -1: impossible
    int stops = 0, from = 0, i = 0;
    while (from + range < goal) {
        int next = from;
        for (; i < stations.length && stations[i] <= from + range; i++)
            next = Math.max(next, stations[i]);
        if (next == from) return -1;
        from = next;
        stops++;
    }
    return stops;
}`),
      heading("Order on a tape"),
      text("\"Songs lie one after the other on a tape. To play a song, the tape must run through all songs before it and the song itself. Each song is wanted equally often. Which order is best?\" Short songs first. You know the proof: swap two neighbours in the wrong order."),
      text("Now the follow-up: song i is wanted `f` times a day and has the length `l`. Compare two neighbours a and b. With a first, b must wait for a, which costs `f(b) * l(a)`. With b first, it costs `f(a) * l(b)`. So a goes first if `l(a) / f(a)` is smaller. Sort by length divided by frequency. In code, multiply crosswise, and do not divide, so that nothing is rounded."),
      heading("Paid jobs with a last day"),
      text("\"Each job takes one day and pays only if it is done on day d or before. Which jobs do you take?\" A known way: begin with the best paid job, and give it the latest free day. Looking for the free day can cost O(n) for each job."),
      text("A second way walks backwards through the days. On the last day, only jobs with the latest deadlines are possible. On the day before, some more join. On each day, do the best paid job that is possible and not done yet."),
      code("PaidJobs.java", `
static long bestPay(int[][] jobs) {               // {pay, last day}, days count from 1
    int[][] byDay = jobs.clone();
    Arrays.sort(byDay, (a, b) -> Integer.compare(b[1], a[1]));
    PriorityQueue<Integer> pays = new PriorityQueue<>(Comparator.reverseOrder());
    long total = 0;
    int i = 0;
    for (int day = Math.min(jobs.length, byDay.length == 0 ? 0 : byDay[0][1]); day > 0; day--) {
        while (i < byDay.length && byDay[i][1] >= day) pays.add(byDay[i++][0]);
        if (!pays.isEmpty()) total += pays.remove();
    }
    return total;
}`),
      text("The time is O(n log n), even if the deadlines are far away. We never need more than n days, so the walk begins at day n at the latest. Why not forwards? On day 1, all jobs are possible, and you do not know which of them can wait."),
      heading("Rooms: the order of the question matters"),
      text("\"Lessons have fixed times. Use as few rooms as possible.\" One idea: put as many lessons as possible into the first room, then as many as possible of the rest into the second, and so on. It sounds good, since \"as many as possible for one room\" has a correct greedy method. But it is wrong here."),
      code("Lessons that break the idea", `
A 2-3    B 2-4    C 3-8    D 4-7
room 1: A, D     room 2: B     room 3: C      three rooms
better: A, C and B, D                         two rooms`),
      text("For one room, the method takes the lesson that ends first, and then the next one that fits: A and D. Now B and C are left. They overlap between 3 and 4, so each needs a room of its own. The first room was filled well, but the rest does not fit together any more."),
      text("The right way goes through the lessons by their start. Take any free room, or else open a new one. A new room is opened only when all others are in use at this moment, so every plan needs that many."),
      heading("Halves that report enough"),
      text("\"Find the best sum of a stretch in an array.\" You know the walk with one variable. Halves give another answer, and it has a special advantage. A stretch lies in the left half, or in the right half, or it crosses the middle. For the third case, the halves must report more than their best stretch."),
      code("BestStretchByHalves.java", `
record Part(long sum, long fromLeft, long toRight, long best) {
    Part then(Part b) {                           // this part, followed by b
        return new Part(sum + b.sum,
            Math.max(fromLeft, sum + b.fromLeft),
            Math.max(b.toRight, b.sum + toRight),
            Math.max(Math.max(best, b.best), toRight + b.fromLeft));
    }
}
static Part stretch(int[] a, int lo, int hi) {    // at least one value, hi is not included
    if (hi - lo == 1) return new Part(a[lo], a[lo], a[lo], a[lo]);
    int mid = (lo + hi) >>> 1;
    return stretch(a, lo, mid).then(stretch(a, mid, hi));
}`),
      text("Each part reports four numbers: the whole sum, the best sum that begins at its left end, the best that ends at its right end, and the best anywhere. Combining costs O(1), so everything costs O(n). A common version scans both halves again to find the crossing stretch. That makes it O(n log n)."),
      text("And the advantage? The parts can be computed on many machines. And if one value changes, only log n parts must be combined again. The best trade \"buy first, sell later\" works in the same way: each half reports its smallest price, its largest price and its best profit. The crossing case is the largest of the right minus the smallest of the left."),
      note("When you design halves, ask: \"what would I have to know about each half, so that I never look into it again?\" The answer is the record that they return."),
    ],
    check: {
      question: "Why does it not suffice to sort the files once by size and then merge from left to right?",
      options: ["Sorting costs more than merging", "The files must stay in their old order", "The result of a merge can be larger than files that are still waiting, so it must not always be used next", "Two files of the same size would be lost"],
      answer: 2,
      why: "For 2, 2, 3, 3, the chain costs 4 + 7 + 10 = 21. With a heap, 2 + 2 and 3 + 3 are merged first, and it costs 4 + 6 + 10 = 20.",
    },
  },
  {
    slug: "rows-with-rules",
    title: "Tables for rows with a rule",
    summary: "Choose from a row with a rest rule, speed up a formula, stack boxes, pay with square numbers, and split a load fairly.",
    level: "advanced",
    minutes: 11,
    body: [
      text("For most tables over a row, one sentence decides everything: what does cell i mean? This lesson trains the sentence with five tasks. Each one changes a pattern that you know by one small rule."),
      heading("Never three in a row"),
      text("\"Each day offers a training with some points. You may train on two days in a row, but never on three. What is the best total?\" The slow way tries all 2^n choices."),
      text("You know the rule \"never two neighbours\": take the day, or leave it. Now there is one more case. Let `best[i]` be the best total for the first i days. Look at the end of the row."),
      list(
        "Day i is free: `best[i - 1]`.",
        "Day i is used and the day before is free: `best[i - 2]` plus the points of day i.",
        "Days i and i - 1 are used, so day i - 2 is free: `best[i - 3]` plus both.",
      ),
      code("NeverThree.java", `
static int neverThree(int[] p) {                  // points are 0 or more
    int n = p.length;
    int[] best = new int[n + 1];                  // best[i]: for the first i days
    for (int i = 1; i <= n; i++) {
        best[i] = Math.max(best[i - 1], p[i - 1] + (i >= 2 ? best[i - 2] : 0));
        if (i < 2) continue;
        int both = p[i - 1] + p[i - 2];
        best[i] = Math.max(best[i], both + (i >= 3 ? best[i - 3] : 0));
    }
    return best[n];
}`),
      text("For `5 9 6 1 8`, the answer is 23: 9, 6 and 8, with day 1 and day 4 free. The time is O(n). Only the last three cells are needed, so the memory can be O(1). For \"never k in a row\", there are k cases, and it costs O(n * k)."),
      heading("Look at the formula twice"),
      text("A formula sometimes hides the same work many times. Take this one: `t(0) = t(1) = 2`, and `t(n)` is the sum of `2 * t(i) * t(i - 1)` for all i from 1 to n - 1."),
      steps(
        "Written as plain recursion, it needs exponential time, because each call asks for all smaller ones twice.",
        "With a table, each cell is computed once, but with a loop inside: O(n²).",
        "Compare two cells. The sum for `t(n)` is the sum for `t(n - 1)` and one more term. So for n of 3 or more, `t(n) = t(n - 1) + 2 * t(n - 1) * t(n - 2)`. This is O(n).",
      ),
      text("The third step is worth a try every time a cell contains a sum or a maximum over a range. Write cell i and cell i - 1 below each other, and take one away from the other. Prefix sums, the best stretch and coins with repetition all became fast in this way."),
      heading("A tower of boxes"),
      text("\"There are boxes of several kinds, as many of each as you like. You may turn them. A box may stand on another only if its base is smaller in both directions. How high can the tower be?\""),
      text("Each kind has three possible heights, so each kind gives three flat rectangles with a height. \"As many as you like\" sounds dangerous, but it changes nothing: the same box in the same position never fits on itself, since the base must be strictly smaller."),
      text("What is the order? Sort by the area of the base, largest first. A box can only stand on one with a larger area. So after sorting, everything below a box stands before it in the list. From here it is the longest growing row, with heights in place of lengths."),
      code("Tower.java", `
static int tower(int[][] kinds) {                 // {a, b, c}
    List<int[]> boxes = new ArrayList<>();        // {small side, large side, height}
    for (int[] k : kinds)
        for (int h = 0; h < 3; h++) {
            int x = k[(h + 1) % 3], y = k[(h + 2) % 3];
            boxes.add(new int[] { Math.min(x, y), Math.max(x, y), k[h] });
        }
    boxes.sort(Comparator.comparingLong(b -> -(long) b[0] * b[1]));
    int[] high = new int[boxes.size()];           // high[i]: best tower with box i on top
    int best = 0;
    for (int i = 0; i < high.length; i++) {
        int[] b = boxes.get(i);
        for (int j = 0; j < i; j++) {
            int[] below = boxes.get(j);
            boolean fits = below[0] > b[0] && below[1] > b[1];
            if (fits) high[i] = Math.max(high[i], high[j]);
        }
        best = Math.max(best, high[i] += b[2]);
    }
    return best;
}`),
      text("Storing the smaller side first saves a second comparison: a base turned by 90 degrees is the same base. The time is O(n²)."),
      text("The same picture hides in many stories. Bridges across a river that must not cross: sort by the place on one bank, and find the longest growing row on the other bank. There, equal places need care."),
      heading("Pay with square numbers"),
      text("\"Write n as a sum of as few square numbers as possible.\" So 12 = 4 + 4 + 4 needs three. Taking the largest square first gives 9 + 1 + 1 + 1, which is four. So greedy is wrong. It is the coin problem with the coins 1, 4, 9, 16 and so on."),
      code("FewestSquares.java", `
static int fewestSquares(int n) {
    int[] best = new int[n + 1];
    for (int i = 1; i <= n; i++) {
        best[i] = i;                              // only ones
        for (int r = 1; r * r <= i; r++) best[i] = Math.min(best[i], best[i - r * r] + 1);
    }
    return best[n];
}`),
      text("The time is O(n * √n). A nice test for your code: the answer is never larger than 4. Lagrange proved this in 1770."),
      heading("Two loads, as equal as possible"),
      text("\"Divide parcels between two cars so that the difference of the weights is as small as possible. Say who carries what.\" Trying all divisions costs 2^n."),
      text("If one car carries s, the other carries the rest. So find the sum nearest to one half that can be reached. This is the bag with yes and no. For the second part of the question, note at each sum which parcel reached it first."),
      code("TwoLoads.java", `
static List<Integer> firstCar(int[] weight) {     // places of the parcels; weights are 1 or more
    int sum = Arrays.stream(weight).sum(), half = sum / 2;
    int[] by = new int[half + 1];                 // the parcel that first reached this sum
    Arrays.fill(by, -1);
    by[0] = weight.length;                        // 0 is reached without a parcel
    int top = 0;                                  // the largest sum so far
    for (int i = 0; i < weight.length; i++) {
        for (int s = Math.min(half, top + weight[i]); s >= weight[i]; s--)
            if (by[s] < 0 && by[s - weight[i]] >= 0) by[s] = i;
        top = Math.min(half, top + weight[i]);
    }
    while (by[top] < 0) top--;
    List<Integer> car = new ArrayList<>();
    for (int s = top; s > 0; s -= weight[by[s]]) car.add(by[s]);
    return car;
}`),
      text("Walking back is safe: the parcel that first reached s came to a sum that was reached earlier, so by parcels with smaller numbers. No parcel is used twice. If you overwrite old entries, this argument breaks."),
      text("The variable `top` limits the inner loop to sums that can exist. The worst case is still O(n * sum). This is not a polynomial method, although it looks like one: with weights of a billion, the table has a billion cells, and the input is still short."),
      note("First write the sentence for the cell. Then list the cases by looking at the last thing. If two cases overlap, that is fine for a maximum, but it is wrong for counting."),
    ],
    check: {
      question: "In the tower, why may a kind of box be used \"as often as you like\" without an extra loop?",
      options: ["Because there are only three kinds", "The loop over j already counts each box many times", "In the same position it never fits on itself, so each position appears at most once in a tower", "Because sorting removes equal boxes"],
      answer: 2,
      why: "The base must be strictly smaller in both directions. Another position of the same kind is a separate entry in the list.",
    },
  },
  {
    slug: "spans-and-pictures",
    title: "Tables for spans, words and pictures",
    summary: "Count brackets that make a formula true, find mirrored and hidden words, and cut the largest full rectangle out of a grid.",
    level: "advanced",
    minutes: 12,
    body: [
      text("The last lesson used one index. Here the cell needs two: the begin and the end of a span, or a place in each of two words, or a row and a column. The new question is the order in which you fill the table. A cell may only use cells that are already finished."),
      heading("Brackets that make it true"),
      text("\"A formula such as `T | F & T ^ T` has values and signs: `&` is and, `|` is or, `^` is exactly one of both. In how many ways can you set the brackets so that the result is true?\" No rule about the priority of signs applies, the brackets decide everything."),
      text("The number of all bracketings grows nearly fourfold with each new sign. So we need a table. Ask which sign is used last. It cuts the span into a left and a right part, and these two are independent."),
      text("For each span, count two things: in how many ways it becomes true, and in how many ways it becomes false. Why also false? Because \"true xor something\" needs the false cases of the other side."),
      list(
        "And: true if both are true.",
        "Or: everything, minus the cases in which both are false.",
        "Xor: true and false, or false and true.",
      ),
      code("TrueWays.java", `
static long trueWays(String f) {                  // values at even places, signs at odd ones
    int n = (f.length() + 1) / 2;
    long[][] yes = new long[n][n], no = new long[n][n];
    for (int i = n - 1; i >= 0; i--) {
        if (f.charAt(2 * i) == 'T') yes[i][i] = 1; else no[i][i] = 1;
        for (int j = i + 1; j < n; j++)
            for (int cut = i; cut < j; cut++) {   // the sign behind value cut is used last
                long a = yes[i][cut], b = no[i][cut], c = yes[cut + 1][j], d = no[cut + 1][j];
                long all = (a + b) * (c + d);
                long good = switch (f.charAt(2 * cut + 1)) {
                    case '&' -> a * c;
                    case '|' -> all - b * d;
                    default -> a * d + b * c;
                };
                yes[i][j] += good;
                no[i][j] += all - good;
            }
    }
    return yes[0][n - 1];
}`),
      text("The formula above has 5 bracketings, and the program finds how many are true: 2. By hand, `T | (F & (T ^ T))` and `T | ((F & T) ^ T)` are true. In the other three, such as `(T | F) & (T ^ T)`, the result is false."),
      text("Look at the order of the loops. The begin i goes from right to left, and the end j from left to right. So the shorter spans `i..cut` and `cut+1..j` are ready. The time is O(n³). And note the plus: this is counting, so you add over all cuts. For a cheapest cut, you would take the minimum."),
      heading("The longest mirrored word inside"),
      text("\"Cross out letters so that the rest reads the same from both sides. How long can it stay?\" For `character`, one answer is `carac`, with 5 letters."),
      text("Look at both ends of the span. If they are equal, both belong to a best solution, and the span inside remains. If they differ, at least one of them goes."),
      code("Mirrored.java", `
static int mirrored(String s) {                   // letters may be left out
    int n = s.length();
    int[] best = new int[n + 1];                  // best[j]: for the span i..j-1, i goes down
    for (int i = n - 1; i >= 0; i--) {
        int inside = 0;                           // the value for i+1..j-2 of the round before
        for (int j = i + 1; j <= n; j++) {
            int old = best[j];
            if (j == i + 1) best[j] = 1;
            else if (s.charAt(i) == s.charAt(j - 1)) best[j] = inside + 2;
            else best[j] = Math.max(best[j], best[j - 1]);
            inside = old;
        }
    }
    return n == 0 ? 0 : best[n];
}`),
      text("With a full table, it would be O(n²) memory. Here one row is enough, because row i needs only row i + 1. Before the write, `best[j]` still holds the value for i + 1. The value from the diagonal is saved in `inside`. This small trick works for all tables that look only at the left, lower and diagonal neighbour."),
      text("Do not mix this up with the longest mirrored piece without gaps. There, the letters must stand together, and growing from each centre is simpler."),
      heading("How often is a word hidden?"),
      text("\"In how many ways can you cross out letters of `banana` so that `ana` remains?\" The order must stay, but the letters need not stand together."),
      text("Let `ways[j]` be the number of ways to get the first j letters of the word from the text read so far. A new letter of the text can be left out. Or, if it equals letter j, it can be the last one of the word."),
      code("Hidden.java", `
static long hidden(String word, String text) {
    long[] ways = new long[word.length() + 1];
    ways[0] = 1;                                  // the empty word: cross out everything
    for (char c : text.toCharArray())
        for (int j = word.length(); j > 0; j--)   // backwards: use this letter once
            if (word.charAt(j - 1) == c) ways[j] += ways[j - 1];
    return ways[word.length()];
}`),
      code("The row for \"ana\" while reading banana", `
start   1 0 0 0
b       1 0 0 0
a       1 1 0 0
n       1 1 1 0
a       1 2 1 1
n       1 2 3 1
a       1 3 3 4`),
      text("The answer is 4. The loop runs backwards for the same reason as with things that exist only once in a bag. Otherwise, one letter of the text could serve as two letters of the word, for example for `aa`."),
      text("The time is O(n * m), the memory O(m)."),
      heading("Apples, with one more direction"),
      text("\"You walk from the upper left to the lower right corner and collect apples. You may go right, down, or diagonally.\" You know the table with two directions. With three, the cell takes the best of three neighbours and adds its own apples. If no field holds a negative number, the diagonal never helps, since the way around it never collects less. With negative fields, it can help. Then be careful at the edge: a neighbour outside of the grid is \"impossible\", and not 0."),
      heading("The largest full rectangle"),
      text("\"A floor plan shows 1 for a good tile and 0 for a broken one. Find the largest rectangle that has only good tiles.\" The slow way tries all rectangles: O(rows² * columns²), even if each test costs O(1)."),
      text("For squares, there is a small formula with three neighbours. For rectangles it does not work, because one number per cell cannot describe all shapes. So use something that you already have: the largest rectangle under a row of bars."),
      text("Go down row by row. For each column, count how many good tiles stand above each other up to this row. That is a row of bars. The best rectangle whose lower edge lies in this row is the largest rectangle under these bars."),
      code("FullRectangle.java", `
static int fullRectangle(int[][] g) {
    int best = 0, cols = g[0].length;
    int[] bar = new int[cols + 1];                // the last bar stays 0 and empties the stack
    for (int[] row : g) {
        for (int c = 0; c < cols; c++) bar[c] = row[c] == 0 ? 0 : bar[c] + 1;
        Deque<Integer> open = new ArrayDeque<>(); // places of rising bars
        for (int c = 0; c <= cols; c++) {
            while (!open.isEmpty() && bar[open.peek()] >= bar[c]) {
                int height = bar[open.pop()];
                int left = open.isEmpty() ? 0 : open.peek() + 1;
                best = Math.max(best, height * (c - left));
            }
            open.push(c);
        }
    }
    return best;
}`),
      code("Bars after each row", `
1 0 1 1      1 0 1 1    best so far 2
1 1 1 1      2 1 2 2    best so far 4
0 1 1 1      0 2 3 3    best so far 6`),
      text("In the last row, the bars 2, 3, 3 give a rectangle of height 2 and width 3. Each column goes on the stack once per row and leaves it once. So the time is O(rows * columns), and you cannot do better, because every tile must be read."),
      note("Three orders fill nearly all tables with two indexes: by growing length of the span, with the begin from right to left, or row by row. Draw one cell with arrows to the cells it needs. Then you see which order is allowed."),
    ],
    check: {
      question: "Why does `trueWays` also count the ways that make a span false?",
      options: ["To check the result at the end", "Because false formulas are more frequent", "With \"or\" and \"xor\", the whole can be true although one side is false", "Because the brackets of a false span do not count"],
      answer: 2,
      why: "For \"xor\", exactly one side must be true. So you need the number of false ways of the other side.",
    },
  },
];
