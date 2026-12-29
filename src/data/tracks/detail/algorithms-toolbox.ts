import { code, heading, list, note, steps, text } from "../../blocks";
import type { Lesson } from "../../types";

export const algorithmsToolboxLessons: Lesson[] = [
  {
    slug: "sorting-with-gaps",
    title: "Shellsort: a simple sort with long jumps",
    summary: "Turn the slowest simple sort into a quick one by adding a single loop, and measure the difference.",
    level: "beginner",
    minutes: 10,
    body: [
      text("This course is a box of classic methods. Each lesson takes one or two of them, plays them by hand on a small example, shows tested Java 21 code, and says what the method costs and where it works today."),
      text("We begin with sorting. An algorithm is a list of exact steps that always ends. Sorting means: put things in order, for example numbers from small to large."),
      heading("Start with insertion sort"),
      text("You sort playing cards in your hand like this: take the next card, move it to the left past all larger cards, and drop it there. Written as a program, this is insertion sort."),
      code("Insertion sort: one step at a time", `
static void insertionSort(int[] a) {
  for (int i = 1; i < a.length; i++) {
    int v = a[i], j = i;
    while (j > 0 && a[j - 1] > v) { a[j] = a[j - 1]; j--; }
    a[j] = v;
  }
}`),
      text("It is short, and it is very quick on data that is almost sorted. Its weakness is small steps. A small number at the far right must pass every other number, one place at a time."),
      text("On random data with `n` numbers, that makes about `n * n / 4` moves. For ten times more numbers, you wait about a hundred times longer."),
      heading("The idea: jump first, walk later"),
      text("Shellsort first compares numbers that are far apart. The distance is called the gap. With gap 4, the places 0, 4, 8 form one small list, the places 1, 5, 9 the next, and so on. Each of these lists gets its own insertion sort."),
      text("After that, no list of numbers at distance 4 is out of order. Then the gap becomes smaller. The last round has gap 1, which is the ordinary insertion sort, but now almost everything is near its place."),
      heading("Ten numbers by hand"),
      text("Start with `62 15 48 9 71 33 80 26 54 3`."),
      steps(
        "Gap 4, places 0, 4 and 8 hold 62, 71, 54. Sorted, they become 54, 62, 71.",
        "Gap 4, places 1, 5 and 9 hold 15, 33, 3. They become 3, 15, 33.",
        "Gap 4, places 2 and 6 hold 48 and 80, places 3 and 7 hold 9 and 26. Both are fine already.",
        "Now the row is `54 3 48 9 62 15 80 26 71 33`. This took 4 moves.",
        "Gap 1 needs 17 more moves and gives `3 9 15 26 33 48 54 62 71 80`.",
      ),
      text("Together that is 21 moves. Plain insertion sort needs 25. With ten numbers you win little. With many numbers you win a lot, as you will see."),
      heading("The program"),
      code("Shellsort with the gaps 1, 4, 13, 40 ...", `
static void shellSort(int[] a) {
  int h = 1;
  while (h < a.length / 3) h = 3 * h + 1;       // 1, 4, 13, 40, 121 ...
  for (; h > 0; h /= 3) {
    for (int i = h; i < a.length; i++) {
      int v = a[i], j = i;
      while (j >= h && a[j - h] > v) { a[j] = a[j - h]; j -= h; }
      a[j] = v;
    }
  }
}`),
      text("Compare the inner loop with the one above. Each `1` became an `h`. That is the whole trick."),
      text("The first lines look for a good first gap: 1, 4, 13, 40, 121 and so on, always three times the last one plus one. The division `h /= 3` walks back through exactly these numbers."),
      note("The last gap must be 1. Without that round, the result is only partly sorted."),
      heading("What did it bring?"),
      text("I counted the moves for random numbers with both programs."),
      code("Moves, counted on random numbers", `
numbers    insertion sort    shellsort
  1000           252,203        9,365
 10000        24,712,256      181,226
100000     2,497,722,713    2,881,970`),
      text("For 100,000 numbers, the small change saves more than 99.8 % of the moves."),
      text("How fast is it exactly? For these gaps, one can prove that the work never grows faster than `n` to the power 1.5. The real average is still not known. This is unusual: a program of ten lines that nobody can fully explain."),
      text("The choice of gaps matters. Halving, such as 64, 32, 16, 8, is a bad idea: places with an even number meet places with an odd number only in the very last round."),
      heading("Where it is good, and where not"),
      list(
        "It needs no second array and no recursion, only a few lines. That fits small devices and very small libraries.",
        "It works for any size, from ten things to some ten thousand.",
        "It is not stable. Stable means that equal things keep their old order. The long jumps can carry one of two equal things past the other.",
      ),
      text("In daily Java work you call `Arrays.sort` or `List.sort`. Shellsort is the one to remember when you have no library."),
    ],
    check: {
      question: "What would happen if the last round used gap 2 instead of gap 1?",
      options: ["The result would be sorted, only more slowly", "The program would never end", "Places with even and with odd numbers would never be compared with each other", "Equal numbers would be lost"],
      answer: 2,
      why: "With gap 2, there are two separate lists. Each one is sorted, but nothing puts them together.",
    },
  },
  {
    slug: "heaps-inside-an-array",
    title: "Heapsort, and a heap that can change its mind",
    summary: "Sort inside the array with a guaranteed time, and build a heap whose priorities can change later.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("You need a rough idea of a heap for this lesson: a row of things where the most urgent one can always be taken quickly. We repeat the rest."),
      heading("A tree hidden in an array"),
      text("Think of a tree in which each parent is at least as large as its two children. Then the largest value is at the top, called the root."),
      text("No links are needed. Write the tree level by level into an array. The children of place `k` are at `2 * k + 1` and `2 * k + 2`, and the parent of `k` is at `(k - 1) / 2`."),
      text("In `58 33 40 14 21 7 12`, the root is 58. Its children are 33 and 40. The children of 33 are 14 and 21."),
      heading("The one repair step"),
      text("Suppose that the value at one place is too small, but everything below it is fine. Let it sink:"),
      steps(
        "Look at its two children and take the larger one.",
        "If this child is larger than the value, move the child up one place.",
        "Go on from the child's old place. Stop when no child is larger, or when there is no child.",
      ),
      text("The way down is never longer than the height of the tree. For a million values, that is 19 steps."),
      heading("Heapsort"),
      text("Heapsort has two parts. First build the heap: let the values sink one after the other, from the last parent back to the root. Then take the largest value again and again and put it at the end of the array."),
      code("Heapsort in place", `
static void sink(int[] a, int k, int n) {        // a[0..n-1] is the heap
  int v = a[k];
  while (2 * k + 1 < n) {
    int c = 2 * k + 1;                           // left child
    if (c + 1 < n && a[c + 1] > a[c]) c++;       // the larger child
    if (v >= a[c]) break;
    a[k] = a[c];                                 // child moves up
    k = c;
  }
  a[k] = v;
}
static void heapSort(int[] a) {
  int n = a.length;
  for (int k = n / 2 - 1; k >= 0; k--) sink(a, k, n);   // build
  while (n > 1) {
    int max = a[0]; a[0] = a[--n]; a[n] = max;          // largest to the end
    sink(a, 0, n);
  }
}`),
      text("Follow it with `14 33 7 58 21 40 12`."),
      code("The array after each step", `
start               14 33  7 58 21 40 12
7 sinks             14 33 40 58 21  7 12
33 sinks            14 58 40 33 21  7 12
14 sinks            58 33 40 14 21  7 12     the heap is ready
58 to the end       40 33 12 14 21  7 | 58
40 to the end       33 21 12 14  7 | 40 58
33 to the end       21 14 12  7 | 33 40 58
and so on            7 12 14 21 33 40 58`),
      text("The part after the line is finished. The part before it is a heap that becomes smaller."),
      text("Building costs only about `n` steps, because most values are near the bottom and cannot sink far. The second part costs about `n log n`. There is no bad input: it is the same for sorted, random and evil data."),
      heading("Why it is still in use"),
      text("Heapsort needs no extra memory and has no slow case. The Linux kernel uses it for its general `sort` function for exactly these reasons: its source says that the slow case of quicksort could be exploited by an attacker."),
      text("Java uses it as a safety net. `Arrays.sort` for `int` values starts with a kind of quicksort and changes to heapsort if the work goes too deep."),
      text("Alone, it is often slower than quicksort on random data. It jumps through the whole array, so the processor finds less of the data in its fast memory. It is not stable either."),
      heading("When the urgency changes"),
      text("A `PriorityQueue` in Java can add and take. But it cannot find a certain thing inside and make it more urgent, except by searching through all of it."),
      text("Many programs need that. A route planner finds a shorter way to a town that already waits in the queue. The answer is an indexed heap: a heap of numbers, called ids, plus a second array that knows where each id is."),
      code("A heap with changeable priorities", `
static final class IndexHeap {                   // smallest priority first
  final double[] prio; final int[] heap, where; int n;
  IndexHeap(int max) {
    prio = new double[max]; heap = new int[max]; where = new int[max];
    Arrays.fill(where, -1);                      // -1 = not in the heap
  }
  boolean isEmpty() { return n == 0; }
  void addOrLower(int id, double p) {
    if (where[id] < 0) { heap[n] = id; where[id] = n++; }
    else if (p >= prio[id]) return;              // not better: ignore
    prio[id] = p; up(where[id]);
  }
  int removeFirst() {
    int id = heap[0]; swap(0, --n); where[id] = -1; down(0);
    return id;
  }
  private void up(int k) {
    while (k > 0 && less(k, (k - 1) / 2)) { swap(k, (k - 1) / 2); k = (k - 1) / 2; }
  }
  private void down(int k) {
    for (int c; (c = 2 * k + 1) < n; k = c) {
      if (c + 1 < n && less(c + 1, c)) c++;
      if (!less(c, k)) return;
      swap(c, k);
    }
  }
  private boolean less(int i, int j) { return prio[heap[i]] < prio[heap[j]]; }
  private void swap(int i, int j) {
    int t = heap[i]; heap[i] = heap[j]; heap[j] = t;
    where[heap[i]] = i; where[heap[j]] = j;
  }
}`),
      text("Three arrays work together:"),
      list(
        "`prio[id]` is the urgency of an id. Small means urgent here.",
        "`heap[k]` says which id is at place `k` of the heap.",
        "`where[id]` is the opposite: at which place this id is, or -1.",
      ),
      text("Whenever two places are exchanged, `where` must be updated for both. This happens in one method, `swap`, so nobody can forget it."),
      text("Try it: add id 0 with 9, id 1 with 5, id 2 with 7. Then `addOrLower(0, 2)` lets id 0 climb to the top, and `addOrLower(1, 8)` does nothing, because 5 is already better than 8. Taking all gives 0, 1, 2."),
      note("Without the array `where`, a heap must look at every place to find an id. With it, the change costs only the way up."),
      text("In Java you will often see another way: add the id a second time with the new priority, and ignore old entries when they come out. That is less code, but the queue grows."),
    ],
    check: {
      question: "In an indexed heap, two places of the heap are exchanged. What must happen to the array `where`?",
      options: ["Nothing, because the ids do not change", "Both ids that moved must get their new place", "It must be sorted again", "Only the id that moved up must be updated"],
      answer: 1,
      why: "`where` is the way back from an id to its place. After an exchange, two ids have new places.",
    },
  },
  {
    slug: "quicksort-made-safe",
    title: "Quicksort the way libraries write it",
    summary: "Add three small repairs to quicksort so that sorted data, tiny parts and deep recursion do no harm.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Quicksort in short: choose one value, the pivot. Put smaller values to its left and larger ones to its right. Then do the same with both sides. The short version of this method has three weak points. We repair each one."),
      heading("What goes wrong with the short version"),
      list(
        "Always taking the last value as the pivot is a disaster for sorted data. Nothing is larger, so one side is empty. A test with 5,000 sorted numbers made my short version go 5,000 calls deep.",
        "Each open call needs memory on the stack. The stack is the small memory area for calls that are not finished. If it is full, Java stops with `StackOverflowError`.",
        "Most calls handle tiny parts of two, three or five values. The effort of the call is larger than the sorting.",
      ),
      text("Sorted input is not rare. Somebody sorts a file that was sorted yesterday, with a few new lines at the end."),
      heading("Repair 1: ask three values"),
      text("Look at the first, the middle and the last value, and take the one in the middle of these three. This is called the median of three. For sorted data, it is the perfect pivot."),
      text("There is a second gain. After sorting these three, the first value is not larger than the pivot, and the last one is not smaller. So they act as guards: the two inner loops must stop there. No check for the end of the array is needed. Such a guard is called a sentinel."),
      heading("Repair 2: stop early"),
      text("Leave parts with 11 or fewer values alone. At the end, one single insertion sort runs over the whole array. Every value is then at most 10 places away from its goal, and for this, insertion sort is excellent."),
      heading("Repair 3: remember the larger side"),
      text("Instead of calling itself, the program keeps a list of parts that still wait. It writes down the larger side and goes on with the smaller one."),
      text("Why this way round? The part in work is at most half of the part before. So after 20 such steps, a million values have shrunk to one, and there are never more than about 20 waiting parts."),
      heading("The program"),
      code("Quicksort with all three repairs", `
static void quickSort(int[] a) {
  int[] stack = new int[64];                     // left and right ends of waiting parts
  int top = 0, l = 0, r = a.length - 1;
  while (true) {
    while (r - l > 10) {                         // small parts are left for later
      int m = (l + r) >>> 1;
      if (a[m] < a[l]) swap(a, m, l);            // sort the three samples
      if (a[r] < a[l]) swap(a, r, l);
      if (a[r] < a[m]) swap(a, r, m);
      swap(a, m, r - 1);                         // the middle one is the pivot
      int v = a[r - 1], i = l, j = r - 1;
      while (true) {
        while (a[++i] < v) { }
        while (a[--j] > v) { }
        if (i >= j) break;
        swap(a, i, j);
      }
      swap(a, i, r - 1);                         // pivot to its final place
      if (i - l > r - i) {                       // put the LARGER part away
        stack[top++] = l; stack[top++] = i - 1; l = i + 1;
      } else {
        stack[top++] = i + 1; stack[top++] = r; r = i - 1;
      }
    }
    if (top == 0) break;
    r = stack[--top]; l = stack[--top];
  }
  insertionSort(a);                              // one pass finishes all small parts
}`),
      text("The method `swap` exchanges two values, and `insertionSort` is the one from the lesson about shellsort."),
      heading("One round by hand"),
      text("Take `52 18 77 6 40 93 25 61 34 88 11 70`."),
      steps(
        "The three samples are 52, 93 and 70. After sorting them, the row is `52 18 77 6 40 70 25 61 34 88 11 93`. The pivot is 70.",
        "Put the pivot aside, just before the last place: `52 18 77 6 40 11 25 61 34 88 70 93`.",
        "From the left, look for a value that is not smaller than 70: this is 77. From the right, look for one that is not larger: this is 34. Exchange them.",
        "The two searches go on and pass each other. The left one stops at 88.",
        "Exchange 88 with the pivot: `52 18 34 6 40 11 25 61 70 88 77 93`. Now 70 is at its final place for ever.",
      ),
      heading("Why stop at equal values?"),
      text("Both inner loops also stop at a value that is equal to the pivot. This looks wasteful, since equal values are exchanged for nothing. But imagine a million equal numbers. If one loop ran over all of them, one side would be empty again. With the stop, both searches meet in the middle."),
      text("I measured the list of waiting parts for a million numbers. It held at most 12 parts for random data, and 17 for sorted and for all-equal data."),
      heading("What Java really does"),
      text("`Arrays.sort` for numbers is a dual-pivot quicksort: two pivots, three sides. In the source of recent versions you find the same family of repairs:"),
      list(
        "small parts, up to a few dozen values, go to insertion sort;",
        "five samples are taken instead of three;",
        "if the depth gets suspicious, heapsort takes over, so the time stays at `n log n`;",
        "for `byte`, and for large arrays of `short` and `char`, it counts instead of comparing.",
      ),
      text("For objects, `List.sort` and `Arrays.sort` use a merge sort called Timsort. The reason is stability: equal objects must keep their order. For plain numbers, nobody can see the difference between two equal values."),
      note("The median of three does not make quicksort safe against an enemy. Somebody who knows the program can still build a slow input. The change to heapsort, or random pivots, closes this hole."),
    ],
    check: {
      question: "Why does the program write down the larger side and continue with the smaller one?",
      options: ["The smaller side contains the smaller values", "The larger side is already sorted", "The list of waiting parts then stays very short", "It makes the sort stable"],
      answer: 2,
      why: "The part in work at least halves each time, so only about log n parts can wait.",
    },
  },
  {
    slug: "sorting-by-digits",
    title: "Sorting numbers by their digits and bits",
    summary: "Sort without comparing two values: go through the digits from the right, or split by bits from the left.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("Imagine a pile of letters with post codes. You do not compare codes with each other. You look at one digit and throw the letter into one of ten boxes. Sorting by digits is called radix sort. Radix is the number of different digits, for example 10 or 256."),
      heading("From the last digit to the first"),
      text("Take the numbers 42, 17, 32, 12, 47. Always go through the pile from front to back, and collect the boxes in order."),
      steps(
        "Boxes for the last digit: 42, 32, 12 have a 2, then 17 and 47 have a 7. The row is `42 32 12 17 47`.",
        "Boxes for the first digit: `12 17`, then `32`, then `42 47`. Finished.",
      ),
      text("Why does it start at the wrong end? Look at 12 and 17. The second round sees two equal first digits, and it keeps them in the order in which they come. That order is right because of the first round. So each round must be stable: equal digits stay in their old order."),
      text("This version is called LSD, for least significant digit first."),
      heading("In the computer: bytes instead of digits"),
      text("An `int` has 32 bits. Take 8 bits as one digit: there are 256 boxes and only 4 rounds."),
      text("Real boxes are not needed. First count how often each digit occurs. Then calculate where each box begins in the result. Then copy every number to the next free place of its box."),
      code("LSD radix sort for int, four rounds", `
static void lsdSort(int[] a) {
  int[] from = a, to = new int[a.length];
  for (int shift = 0; shift < 32; shift += 8) {
    int flip = shift == 24 ? 0x80 : 0;           // negative numbers come first
    int[] start = new int[257];
    for (int v : from) start[((v >>> shift & 255) ^ flip) + 1]++;
    for (int d = 0; d < 256; d++) start[d + 1] += start[d];
    for (int v : from) to[start[(v >>> shift & 255) ^ flip]++] = v;
    int[] t = from; from = to; to = t;
  }                                              // 4 rounds: the result is back in a
}`),
      text("Two details need care."),
      list(
        "`v >>> shift & 255` cuts out one byte. For `shift` 8, it is the second byte from the right.",
        "Negative numbers have a 1 as their highest bit, so they would come after the positive ones. In the last round, `^ 0x80` turns this bit around.",
      ),
      heading("What it costs"),
      text("Four rounds over all numbers, whatever they look like: the time grows like `n`, not like `n log n`. This does not break any law. The famous limit of `n log n` is only for sorts that compare."),
      code("Five million random ints on my test machine, one thread, second run", `
radix sort     135 ms
Arrays.sort    425 ms`),
      text("Take the numbers as an example, not as a promise. The price is a second array of the same size, and the code works for one type of key. For a few thousand values, the 256 counters are more trouble than help."),
      heading("From the first bit to the last"),
      text("The other direction works like quicksort. Look at the highest bit. All numbers with 0 go to the left, all with 1 to the right. Then sort both sides by the next bit."),
      code("Radix exchange sort: split by one bit", `
static void bitSort(int[] a, int l, int r, int bit) {    // values must not be negative
  if (l >= r || bit < 0) return;
  int i = l, j = r;
  while (i <= j) {
    if ((a[i] >>> bit & 1) == 0) i++;                    // 0 belongs to the left
    else { int t = a[i]; a[i] = a[j]; a[j--] = t; }      // 1 goes to the right
  }
  bitSort(a, l, j, bit - 1);
  bitSort(a, i, r, bit - 1);
}`),
      text("Example with 4 bits: `13 6 9 2 11 4` is `1101 0110 1001 0010 1011 0100`. The bit for 8 is set in 13, 9 and 11. After the first split, the row is `4 6 2 | 11 9 13`. The left side goes on with the bit for 4, and so does the right side."),
      text("It needs no second array. It is good when the first bits already separate the numbers. It is bad when all numbers begin with the same bits, such as small numbers in a big type: then many rounds do nothing. It is not stable."),
      heading("Where you meet it today"),
      list(
        "Database systems sort integer keys this way. PostgreSQL 19 brought a radix sort for integer-like keys in memory, and goes back to quicksort for other keys.",
        "Graphics cards sort with it, because counting works well with many small processors.",
        "For text, the same idea starts at the first letter. Keys can have different lengths there, so a shorter word needs an extra box \"word is finished\".",
      ),
      note("Radix sort needs keys whose order follows from their bits. For a `double` or a name with accents, you first need a translation into such bits."),
    ],
    check: {
      question: "Why must every round of the LSD version be stable?",
      options: ["Otherwise numbers are lost", "Otherwise a later round destroys the order that earlier rounds made", "Otherwise it needs more boxes", "Otherwise negative numbers come last"],
      answer: 1,
      why: "In a later round, numbers with the same digit must stay as the earlier, less important digits ordered them.",
    },
  },
  {
    slug: "sorting-more-than-fits",
    title: "Sorting more data than your memory holds",
    summary: "Cut a huge file into sorted runs, merge them with a small heap, and make the first runs twice as long.",
    level: "intermediate",
    minutes: 11,
    body: [
      text("A file has 200 gigabytes, your program may use 1 gigabyte. Sorting inside an array is impossible. But the plan is easy: sort pieces, write them to disk, and merge the pieces. This is external sorting. A sorted piece is called a run."),
      heading("Merge many runs at once"),
      text("Merging two sorted runs is simple: compare the two first values, take the smaller one, go on. With many runs, a heap finds the smallest of all first values."),
      code("Merge any number of runs", `
static List<Integer> merge(List<List<Integer>> runs) {
  record Head(int key, Iterator<Integer> rest) { }
  var heads = new PriorityQueue<Head>(Comparator.comparingInt(Head::key));
  for (var run : runs) {
    var it = run.iterator();
    if (it.hasNext()) heads.add(new Head(it.next(), it));
  }
  var out = new ArrayList<Integer>();
  while (!heads.isEmpty()) {
    Head h = heads.poll();
    out.add(h.key());
    if (h.rest().hasNext()) heads.add(new Head(h.rest().next(), h.rest()));
  }
  return out;
}`),
      text("In the real program, each iterator reads a file. Only a small block of each file is in memory, the buffer. That is the point: 200 runs need 200 buffers, not 200 gigabytes."),
      text("Example: the runs `4 9 20`, `7 8` and `5 30`. The heap holds 4, 7 and 5. Take 4 and add 9 from the same run. Take 5 and add 30. Take 7, add 8. And so on."),
      heading("Count passes, not comparisons"),
      text("A pass means: read all data once and write it once. Reading a disk is much slower than comparing, so the number of passes decides the time."),
      text("With 1 gigabyte of memory you get 200 runs of 1 gigabyte. If one merge can handle all 200, two passes are enough: one that makes the runs, one that merges."),
      text("Suppose each buffer has 4 megabytes. One gigabyte holds 256 buffers, so one merge pass can handle about 250 runs. This is why nearly all sorting on disk today finishes with a single merge."),
      note("More buffers mean smaller buffers. If they become tiny, the disk spends its time on many short reads. Merging 200 runs in one pass is good. Merging 100,000 runs in one pass is not."),
      heading("Longer runs with the same memory"),
      text("There is a beautiful trick. It is called replacement selection. Do not fill the memory, sort it and empty it. Let the data flow through a heap instead."),
      steps(
        "Fill the heap with as many values as the memory holds.",
        "Take the smallest value out and write it to the current run.",
        "Read the next value from the input into the free place.",
        "If it is smaller than the value just written, it is too late for this run. Mark it for the next run.",
        "When only marked values are left, the next run begins.",
      ),
      code("Runs that are longer than the memory", `
static List<List<Integer>> makeRuns(Iterator<Integer> in, int memory) {
  record Entry(int run, int key) { }
  var heap = new PriorityQueue<Entry>(
      Comparator.comparingInt(Entry::run).thenComparingInt(Entry::key));
  while (heap.size() < memory && in.hasNext()) heap.add(new Entry(0, in.next()));
  var runs = new ArrayList<List<Integer>>();
  while (!heap.isEmpty()) {
    Entry e = heap.poll();
    if (e.run() == runs.size()) runs.add(new ArrayList<>());   // a new run begins
    runs.get(e.run()).add(e.key());                            // "write to disk"
    if (in.hasNext()) {
      int next = in.next();                      // smaller than the last output? next run
      heap.add(new Entry(next < e.key() ? e.run() + 1 : e.run(), next));
    }
  }
  return runs;
}`),
      text("Here is a trace with memory for 3 values and the input `41 17 60 8 52 23 75 30 12 66 5 49`."),
      code("What happens in the heap", `
write 17   read  8   too small, next run
write 41   read 52   still fits
write 52   read 23   next run
write 60   read 75   still fits
write 75   read 30   next run; now all three are marked`),
      text("The first run is `17 41 52 60 75`: five values, although the memory holds only three. The next runs are `8 12 23 30 49 66` and `5`."),
      text("How long are the runs on average? For random data, twice the memory. I tried one million random numbers with memory for 1,000: the program made 501 runs of about 1,996 numbers."),
      text("If the data is nearly sorted already, one single run may take everything. If it is sorted the wrong way round, every run is only as long as the memory."),
      heading("Is the trick still used?"),
      text("Its great time was the time of tapes and tiny memories, when half as many runs could save a whole pass. Today memory is large, so one merge pass is enough anyway. And a heap jumps through memory, which modern processors do not like."),
      text("PostgreSQL shows this change. It used replacement selection for many years and later removed it. Now it sorts each piece of memory with a normal fast sort, writes the run and merges. The trick remains worth knowing: a heap with a mark for \"next round\" solves many streaming problems."),
      heading("Read ahead"),
      text("While the merge uses a buffer, the next block of the same run can already be loaded. Then the program does not wait for the disk. This is double buffering."),
      text("Which run will need its next block first? You do not have to guess. It is the run whose current block has the smallest last value. That block will be empty first."),
      heading("Where you meet this"),
      list(
        "Databases, for `ORDER BY` and for building an index, when the data is larger than the memory limit for sorting. In a PostgreSQL plan you then read `external merge`.",
        "The Unix command `sort`, which writes runs to a temporary folder.",
        "Big data systems, which sort by key before they bring equal keys together.",
      ),
    ],
    check: {
      question: "You have 60 runs, and the memory has room for 20 buffers. One buffer is needed for writing. How many merge passes do you need?",
      options: ["1", "2", "3", "60"],
      answer: 1,
      why: "One pass merges at most 19 runs. After the first pass, 60 runs become 4. The second pass merges these 4.",
    },
  },
  {
    slug: "searching-with-a-good-guess",
    title: "Searching with a good guess, and hashing in one array",
    summary: "Guess where a value should be, and store keys in a single array where collisions move one place on.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A binary search always looks at the middle. People are smarter. To find a name with B in a paper dictionary, you open it near the front. This lesson makes two such guesses: one for sorted data, one that chooses the place itself."),
      heading("Interpolation search"),
      text("Suppose a sorted array begins with 10 and ends with 110, and you look for 72. That is 62 % of the way, so look at about 62 % of the array. This is called interpolation: to calculate a value between two known ones."),
      code("Look where the value should be", `
static int interpolationSearch(int[] a, int v) {         // a is sorted
  int l = 0, r = a.length - 1;
  while (l <= r && v >= a[l] && v <= a[r]) {
    if (a[l] == a[r]) return a[l] == v ? l : -1;
    int m = l + (int) ((long) (v - a[l]) * (r - l) / (a[r] - a[l]));
    if (a[m] == v) return m;
    if (a[m] < v) l = m + 1; else r = m - 1;
  }
  return -1;
}`),
      text("Try it with `10 24 31 45 58 66 72 89 95 110` and 72. The first guess is place `9 * 62 / 100 = 5`, with the value 66. That is too small. Now the left end is place 6, and there is 72. Two looks were enough."),
      text("The numbers can be large, so the product is calculated as `long`."),
      text("In a million random numbers, spread evenly, I counted 4.3 looks per search. Binary search needs about 19. In theory it is about `log log n`, which hardly grows at all."),
      text("But look at the bad side. Take the numbers 1 to 999, and at the end a single 1,000,000,000. A search for 900 needed 900 looks. The one large value makes every guess far too small."),
      note("Use this method only if the values are spread evenly, such as time stamps that arrive steadily, and if a look is expensive. Limit the number of guesses, and then go on with binary search."),
      heading("A list that learns"),
      text("For a short list that is searched all the time, another trick is useful. When you find something, move it to the front. Things that are often wanted stay near the front, all by themselves. Nothing has to be counted."),
      text("A list of a few dozen open files or recent customers works well this way. For long lists, take a hash table."),
      heading("Hashing without lists"),
      text("A hash function turns a key into a place of an array. Two keys can get the same place. This is a collision. Java's `HashMap` puts such keys into a small list or tree beside the array."),
      text("The other way is called open addressing. All keys live in the array itself. If a place is taken, try the next one, and the next one, until you find a free place. This is linear probing. At the end of the array, go on at the start."),
      text("Example with 8 places, where the home of a key is its last three bits, so the rest after a division by 8:"),
      code("Keys 9, 17, 26, 12 and 1 arrive in this order", `
place   0    1    2    3    4    5    6    7
             9                                9: home 1
             9   17                          17: home 1 is taken, takes 2
             9   17   26                     26: home 2 is taken, takes 3
             9   17   26   12                12: home 4 is free
             9   17   26   12    1            1: home 1, walks to 5`),
      text("To search for 1, begin at place 1 and walk until you see it. To search for 25, whose home is 1 too, walk to place 6. It is empty, so 25 is not in the table."),
      heading("Never full"),
      text("The filled places form long blocks, and a long block grows faster, because it catches more keys. So keep the table loose. The part that is filled is called the load."),
      code("Average number of looks, measured with 100,003 places", `
load     key is there    key is not there
0.50         1.5              2.5
0.75         2.5              8.9
0.90         5.2             44.6`),
      text("Growing at half load is a safe and simple rule. When the table grows, every key gets a new home. A real program also mixes the bits of the key first, as `home` in the code below does with one multiplication."),
      text("There is also double hashing: a second hash function decides the size of the step, so keys with the same home take different ways. At load 0.9, a missing key then needed 10 looks instead of 45. But these looks jump around in memory. With linear probing, the next place is usually in the fast memory of the processor already. That is why simple steps are popular today."),
      heading("The hard part is removing"),
      text("You cannot just empty a place. In the example, remove 17 by emptying place 2. Now search for 1: begin at place 1, go to place 2, find it empty, and give up. But 1 is there!"),
      text("One answer is a mark \"something was here\". Searches walk over it, new keys may use it. With many removals, the marks fill the table."),
      text("The better answer for linear probing: close the hole. Walk on to the end of the block. Each key that is allowed to stand in the hole moves back, and leaves a new hole."),
      code("A set of positive numbers with linear probing", `
static final class OpenSet {                     // positive int keys, 0 = empty place
  int[] t = new int[8]; int size;
  private int home(int key) { return (key * 0x9E3779B9) >>> (32 - bits()); }
  private int bits() { return Integer.numberOfTrailingZeros(t.length); }
  private int find(int key) {                    // place of the key, or first empty place
    int i = home(key);
    while (t[i] != 0 && t[i] != key) i = (i + 1) & (t.length - 1);
    return i;
  }
  boolean contains(int key) { return t[find(key)] == key; }
  void add(int key) {
    if (2 * (size + 1) > t.length) grow();       // never more than half full
    int i = find(key);
    if (t[i] == 0) { t[i] = key; size++; }
  }
  void remove(int key) {
    int hole = find(key), i = hole;
    if (t[hole] == 0) return;
    size--;
    while (true) {
      i = (i + 1) & (t.length - 1);
      if (t[i] == 0) break;
      int walked = (i - home(t[i])) & (t.length - 1);    // steps from its home
      int gap = (i - hole) & (t.length - 1);             // steps from the hole
      if (walked >= gap) { t[hole] = t[i]; hole = i; }   // may move back
    }
    t[hole] = 0;
  }
  private void grow() {
    int[] old = t; t = new int[2 * old.length]; size = 0;
    for (int key : old) if (key != 0) add(key);
  }
}`),
      text("When may a key move back? If the hole is not before its home. The code compares two distances: how far the key has walked from its home, and how far it is from the hole. If it has walked at least as far as the hole is away, it may move there."),
      heading("Today"),
      list(
        "`IdentityHashMap` and `ThreadLocal` in Java use linear probing.",
        "The built-in maps of Rust, and those of Go since version 1.24, use open addressing in groups: many places are checked with one instruction. This design is called Swiss table.",
        "Primitive collections, such as a set of `int` without objects, save a lot of memory this way.",
      ),
    ],
    check: {
      question: "A table with linear probing contains no marks. You remove a key and simply set its place to empty. What can go wrong?",
      options: ["The table must grow", "The hash function gives other values", "A key later in the same block cannot be found any more", "The key can never be added again"],
      answer: 2,
      why: "A search ends at the first empty place. The new hole cuts off everything that had to walk past it.",
    },
  },
  {
    slug: "trees-with-red-links",
    title: "Balanced trees: from 2-3-4 nodes to red links",
    summary: "Understand red-black trees as wide nodes in disguise, and insert into one with about 30 lines of code.",
    level: "advanced",
    minutes: 12,
    body: [
      text("In a binary search tree, smaller keys are on the left and larger keys on the right. If keys arrive in order, the tree becomes one long chain. A balanced tree repairs itself while it grows."),
      text("Red-black trees have a bad name: too many cases to learn. The way out is to start with a different tree that is easy to understand."),
      heading("Trees with wide nodes"),
      text("A 2-3-4 tree has three kinds of nodes:"),
      list(
        "a node with one key and 2 ways down;",
        "a node with two keys and 3 ways down;",
        "a node with three keys and 4 ways down.",
      ),
      text("Add 10, 20 and 30. All three fit in one node. Now 40 arrives, but the node is full. Split it first: the middle key 20 goes up, 10 and 30 become two small nodes. Then 40 joins 30."),
      text("The rule for the way down is: if you meet a full node, split it at once. Its middle key goes to the parent. The parent has room for sure, because you would have split it before. When you arrive at the bottom, there is always a free place."),
      text("This tree grows at the top. Only when the root splits, there is one more level, and it is one more for all leaves at the same time. So all leaves have the same depth, always. Nothing has to be balanced later."),
      heading("The disguise"),
      text("Nodes of three sizes are a pain to program. So write a wide node as a few normal nodes that belong together. The links inside such a group are called red. All other links are black."),
      list(
        "One key: a normal node.",
        "Two keys: two nodes with a red link between them.",
        "Three keys: the middle key on top, and two red links to the other two.",
      ),
      text("Now all rules about colours are clear at once:"),
      list(
        "Two red links in a row are not allowed. A group is at most one level high below its top.",
        "Each way from the root to the bottom has the same number of black links, because all leaves of the wide tree have the same depth.",
      ),
      text("So the longest way is at most twice as long as the shortest: black and red in turn, against only black."),
      heading("Splitting is only changing colours"),
      text("A full node is a key with two red links. To split it, make both links black and make the link to the parent red. The middle key now belongs to the group of the parent. No key moves."),
      text("After that, two red links may stand in a row. Then a turn, called a rotation, puts them right. It changes three links and keeps the order from left to right."),
      heading("The program"),
      text("Here one more agreement makes it shorter: in a group of two keys, the red link always goes to the left. This form is called left-leaning. Each node stores the colour of the link above it."),
      code("A left-leaning red-black set, only adding", `
static final class RedBlackSet {
  private static final class Node {
    int key; Node left, right; boolean red = true;       // a new node is always red
    Node(int key) { this.key = key; }
  }
  private Node root;

  void add(int key) { root = add(root, key); root.red = false; }

  private static Node add(Node t, int key) {
    if (t == null) return new Node(key);
    if (red(t.left) && red(t.right)) flip(t);            // split a 4-node on the way down
    if (key < t.key) t.left = add(t.left, key);
    else if (key > t.key) t.right = add(t.right, key);
    if (red(t.right) && !red(t.left)) t = rotateLeft(t);        // red must lean left
    if (red(t.left) && red(t.left.left)) t = rotateRight(t);    // two reds in a row
    return t;
  }
  private static boolean red(Node t) { return t != null && t.red; }
  private static void flip(Node t) {
    t.red = true; t.left.red = false; t.right.red = false;
  }
  private static Node rotateLeft(Node t) {
    Node x = t.right; t.right = x.left; x.left = t;
    x.red = t.red; t.red = true;
    return x;
  }
  private static Node rotateRight(Node t) {
    Node x = t.left; t.left = x.right; x.right = t;
    x.red = t.red; t.red = true;
    return x;
  }
}`),
      text("Read `add` from top to bottom:"),
      steps(
        "An empty place gets a new red node. So the new key joins the group above it.",
        "Two red children mean a full node: split it by changing colours.",
        "Go down to the left or to the right, as in every search tree.",
        "On the way back up, repair. If red leans to the right, turn left. If two red links follow each other, turn right.",
      ),
      heading("Watch it work"),
      text("I added 10, 20, 30 and so on, in the worst possible order. The letter r marks a red node."),
      code("The tree after each key", `
10, 20     20 with 10r on the left
30         20 with 10r and 30r: a full node
40         split, then 40 joins 30:   20 with 10 and (40 with 30r)
50         20 with 10 and (40 with 30r and 50r)
60         split of 30 40 50: 40 goes up
           40 with (20r with 10 and 30) and (60 with 50r)`),
      text("With a normal search tree, 60 would be at depth 6. Here the tree has three levels."),
      text("A million sorted keys gave a height of 21, a million random keys gave 27. The limit is about twice the logarithm, so 40."),
      note("Do not write your own balanced tree for real work. Removing keys is much harder than adding, and libraries have solved it. Learn it to know what the library does."),
      heading("Where they live"),
      text("Java's `TreeMap` and `TreeSet` are red-black trees. `HashMap` uses them too: when many keys fall into the same place, the list becomes a small red-black tree. On disk, the wide form wins: the B-tree of the next lessons is a 2-3-4 tree with hundreds of keys in a node."),
    ],
    check: {
      question: "What does a node with two red links to its children stand for?",
      options: ["An error that must be repaired at once", "A node without keys", "A wide node with three keys", "A leaf of the tree"],
      answer: 2,
      why: "The middle key is on top, and its two red neighbours belong to the same wide node.",
    },
  },
  {
    slug: "trees-that-read-bits",
    title: "Trees that read the bits of a key",
    summary: "Search long keys by looking at single bits, and build a compact tree that compares the whole key only once.",
    level: "advanced",
    minutes: 11,
    body: [
      text("A search tree compares whole keys at each step. If keys are long, such as network addresses, file paths or 200 letters of text, most of this work is wasted. The first few bits often decide."),
      heading("Three ideas in a row"),
      text("The first idea: keep a normal binary tree with a key in each node, but let the bits decide the way. At the top, look at the first bit: 0 goes left, 1 goes right. One level down, use the second bit. This is a digital search tree. No order of arrival can make it deeper than the number of bits. But each step still compares the whole key."),
      text("The second idea: put keys only at the ends, the leaves. Inner nodes hold no key, only two ways. This is a trie. You follow the bits and compare once, at the leaf. The problem is keys like `10010001` and `10010000`. They share seven bits, so there is a chain of seven nodes with only one way each."),
      text("The third idea: throw away every node with only one way. Each node that stays writes down which bit it asks about. This tree has several names: Patricia, crit-bit tree, or compact radix tree."),
      heading("An example by hand"),
      text("Take the 5-bit keys 18, 5, 24, 20 and 7:"),
      code("The keys in bits; the bit on the right has the number 0", `
 5 = 00101
 7 = 00111
18 = 10010
20 = 10100
24 = 11000`),
      text("The first bit that separates anything is bit 4: 5 and 7 have a 0, the others a 1. Between 5 and 7, the first difference is bit 1. In the other group, bit 3 separates 24 from 18 and 20. Bit 2 separates these two."),
      text("So five keys need exactly four questions. Every tree of this kind with `n` keys has `n - 1` inner nodes. Memory does not depend on the length of the keys."),
      heading("Search: walk first, compare last"),
      text("To look for 21, which is `10101`, ask bit 4: 1. Ask bit 3: 0. Ask bit 2: 1. We arrive at 20. Now compare: 20 is not 21, so 21 is missing."),
      text("On the way, some bits were never asked. That is why the last comparison is needed. But one is enough: if the key is in the tree, it can only be at this leaf."),
      heading("Adding a key"),
      steps(
        "Walk down with the new key as in a search. The leaf that you reach shares as many first bits with it as any key in the tree does.",
        "Find the highest bit in which the two differ. The `^` operation, called XOR, gives a 1 exactly where two numbers differ.",
        "Walk from the top again, but only while the questions are about higher bits.",
        "Put a new node there. One side is the new key, the other side is everything that was there before.",
      ),
      code("A crit-bit set for int keys", `
static final class CritBitSet {                  // non-negative int keys
  private static final class Node { int bit, key; Node zero, one; }   // leaf: bit = -1
  private Node root;

  private Node nearest(int key) {                // follow the bits, compare nothing
    Node t = root;
    while (t.bit >= 0) t = (key >>> t.bit & 1) == 0 ? t.zero : t.one;
    return t;
  }
  boolean contains(int key) { return root != null && nearest(key).key == key; }

  void add(int key) {
    Node leaf = new Node(); leaf.bit = -1; leaf.key = key;
    if (root == null) { root = leaf; return; }
    int diff = nearest(key).key ^ key;           // 1 bits mark the differences
    if (diff == 0) return;                       // already there
    int bit = 31 - Integer.numberOfLeadingZeros(diff);   // the highest difference
    Node parent = null, t = root;
    while (t.bit > bit) { parent = t; t = (key >>> t.bit & 1) == 0 ? t.zero : t.one; }
    Node fork = new Node(); fork.bit = bit;
    if ((key >>> bit & 1) == 0) { fork.zero = leaf; fork.one = t; }
    else { fork.zero = t; fork.one = leaf; }
    if (parent == null) root = fork;
    else if (parent.zero == t) parent.zero = fork;
    else parent.one = fork;
  }
}`),
      text("Adding 7 to a tree with 5, 18, 20 and 24 goes like this. The walk ends at 5. `5 ^ 7` is 2, so bit 1 is the difference. The question about bit 4 is higher, so go past it. Then comes the leaf 5. A new node for bit 1 is put above it, with 5 on the 0 side and 7 on the 1 side."),
      text("A useful gift: if you visit the 0 side before the 1 side, all keys come out in sorted order. So this tree can also answer \"the next larger key\" and \"all keys that begin with these bits\". A hash table can do neither."),
      heading("More than one bit at a time"),
      text("Two ways per node make a tall tree, and each step may wait for the memory. So real systems take several bits at once. With 8 bits, a node has 256 ways, and a key of 8 bytes needs at most 8 steps. Most of the 256 ways are empty, though. The adaptive radix tree solves this with nodes of four sizes: a node with few ways is small and grows when needed."),
      heading("Where they work"),
      list(
        "Routers and the Linux kernel store network routes in a compact trie. The question is: which stored address begins like this one, for as many bits as possible?",
        "Some databases, for example DuckDB, use the adaptive radix tree for their indexes in memory.",
        "Some blockchains store their state in a Patricia tree with hashes in the nodes.",
      ),
      note("With text as keys, take care that no key is the beginning of another one, such as `car` and `cart`. Add an end mark to each key, or let inner nodes hold a value too."),
    ],
    check: {
      question: "You search in a crit-bit tree and arrive at a leaf. Why must you still compare the whole key?",
      options: ["Because the tree may be out of balance", "Because bits that no node asked about can be different", "Because two keys can share a leaf", "Because the leaf may be empty"],
      answer: 1,
      why: "The tree only stores questions that separate its own keys. A foreign key can give the same answers and still differ elsewhere.",
    },
  },
  {
    slug: "finding-a-page-on-disk",
    title: "Finding one record on disk: B-tree and growing hash table",
    summary: "Write the split of a B-tree and the doubling of a hash directory, and see why two or three reads are enough.",
    level: "advanced",
    minutes: 13,
    body: [
      text("A disk does not deliver single bytes. It delivers blocks, called pages, of 4 to 16 kilobytes. Reading one page from a solid-state drive takes about as long as many thousand simple steps of the processor. So for data on disk, count only one thing: how many pages do you read?"),
      heading("A B-tree is a very wide search tree"),
      text("Each node fills one page and holds hundreds of keys. Between and beside the keys are the numbers of the pages below. With 300 ways per page, three levels reach 27 million keys, and four levels reach 8 billion. The top page, and mostly the second level too, stay in memory. So one search costs one or two real reads."),
      text("Our small version has at most 4 keys in a page. That is enough to see everything."),
      heading("Adding with splits"),
      steps(
        "Search for the right page at the bottom and put the key there, in order.",
        "If the page now has 5 keys, split it. The middle key goes up to the parent, with a link to the new right page.",
        "The parent may now be too full as well. Split it in the same way.",
        "If the root is split, a new root is made above it. Only then the tree becomes higher.",
      ),
      code("Adding 20, 40, 10, 30, then 50, 60, 70, 80", `
[10 20 30 40]                      one page, full
[30]  over  [10 20] [40 50]        50 came: 30 goes up
[30]  over  [10 20] [40 50 60 70]
[30 60]  over  [10 20] [40 50] [70 80]     80 came: 60 goes up`),
      code("A B-tree with 4 keys per page, only adding", `
static final class BTree {
  static final int MAX = 4;                      // keys per page; real pages hold hundreds
  static final class Page {
    final List<Integer> keys = new ArrayList<>();
    final List<Page> kids = new ArrayList<>();   // empty in the lowest pages
  }
  Page root = new Page();

  void add(int key) {
    Page right = add(root, key);
    if (right == null) return;
    Page top = new Page();                       // the root was split: one level more
    top.keys.add(splitKey); top.kids.add(root); top.kids.add(right);
    root = top;
  }
  private int splitKey;                          // key that goes up after a split

  private Page add(Page p, int key) {            // returns the new right page, or null
    int i = Collections.binarySearch(p.keys, key);
    if (i >= 0) return null;                     // already there
    i = -i - 1;                                  // place where the key belongs
    if (p.kids.isEmpty()) p.keys.add(i, key);
    else {
      Page right = add(p.kids.get(i), key);
      if (right == null) return null;
      p.keys.add(i, splitKey); p.kids.add(i + 1, right);
    }
    return p.keys.size() > MAX ? split(p) : null;
  }
  private Page split(Page p) {
    int mid = p.keys.size() / 2;
    Page right = new Page();
    splitKey = p.keys.get(mid);
    right.keys.addAll(p.keys.subList(mid + 1, p.keys.size()));
    p.keys.subList(mid, p.keys.size()).clear();
    if (!p.kids.isEmpty()) {
      right.kids.addAll(p.kids.subList(mid + 1, p.kids.size()));
      p.kids.subList(mid + 1, p.kids.size()).clear();
    }
    return right;
  }
}`),
      text("Except for the root, each page is at least half full. In practice pages are about two thirds full. If keys arrive in rising order, like a counter or a time, a good database splits at the end instead of in the middle, so that the pages stay full."),
      text("Real databases use the B+ tree: all rows, or the pointers to rows, are in the lowest level, and the pages above contain only copies of keys. The lowest pages are linked with each other. Then \"all orders from May\" means: find the first one, and walk to the right."),
      heading("A hash table that grows page by page"),
      text("If you only ask for exact keys, hashing can do it with one read. But a normal hash table must be built again when it is full. For a large file that is a terrible moment."),
      text("Extendible hashing avoids it. There are pages with keys, and a small directory with links to pages. Take the last bits of the hash value as the place in the directory."),
      list(
        "The directory knows how many bits it uses: with 4 places, it uses 2 bits.",
        "Each page also knows a number of bits, its depth. All keys in a page agree in these last bits.",
        "Several places of the directory may lead to the same page.",
      ),
      text("When a page is full, only this one page is split, by one more bit. If the directory is too small to show the difference, it is written twice, one copy behind the other. That is quick, since it holds only links. No other page is touched."),
      code("Extendible hashing, pages with room for 2 keys", `
static final class ExtendibleHash {
  static final int ROOM = 2;                     // keys per page
  static final class Page { int depth; List<Integer> keys = new ArrayList<>(); }
  Page[] directory = { new Page() };             // length is always a power of two
  private int slot(int key) { return key & (directory.length - 1); }   // the last bits

  boolean contains(int key) { return directory[slot(key)].keys.contains(key); }

  void add(int key) {
    if (contains(key)) return;
    Page p = directory[slot(key)];
    if (p.keys.size() < ROOM) { p.keys.add(key); return; }
    if (1 << p.depth == directory.length) {      // directory too coarse: write it twice
      int n = directory.length;
      directory = Arrays.copyOf(directory, 2 * n);
      System.arraycopy(directory, 0, directory, n, n);
    }
    Page q = new Page();
    q.depth = ++p.depth;                         // both pages now look at one more bit
    int bit = 1 << (p.depth - 1);
    for (int i = 0; i < directory.length; i++)
      if (directory[i] == p && (i & bit) != 0) directory[i] = q;
    var old = p.keys; p.keys = new ArrayList<>();
    for (int k : old) add(k);
    add(key);
  }
}`),
      text("This small version uses the key itself as its hash value. With a real key, first mix the bits with a good hash function."),
      text("Add 4, 7, 10, 13 and 6:"),
      code("The directory after each step; the last bits are the place", `
4, 7     0 bits:   (4 7)
10       1 bit:    0 -> (4 10)     1 -> (7)
13       1 bit:    0 -> (4 10)     1 -> (7 13)
6        2 bits:  00 -> (4)       10 -> (10 6)
                  01 -> (7 13)    11 -> (7 13)    the same page`),
      text("With 6, the page for 0 was too full. The directory was doubled. The keys 4 (`100`), 10 (`1010`) and 6 (`110`) were divided by their last two bits. The page with 7 and 13 did not notice anything."),
      note("Equal hash values can never be separated by more bits. If more keys with the same hash value arrive than fit in one page, this method would double the directory for ever. Real systems then chain an extra page."),
      heading("Which one?"),
      list(
        "The B-tree can do ranges, sorted output and \"begins with\". It is the normal index in nearly every database.",
        "A hash index can only do \"equal to\". It is worth it when that is the only question, and it is asked very often.",
      ),
      text("The cluster file system GFS2 in Linux uses extendible hashing for large directories, so a file name is found quickly among a million files. The directories of ext4 use a tree of hash values."),
    ],
    check: {
      question: "In extendible hashing, a page is full, and only one place of the directory leads to it. What must happen?",
      options: ["All pages are written again", "The page gets twice as large", "The directory is doubled, and this one page is split", "The oldest key is removed"],
      answer: 2,
      why: "One place cannot lead to two pages. With one more bit there are two places, one for each half. All other pages stay as they are.",
    },
  },
  {
    slug: "skipping-through-text",
    title: "Searching text by skipping most of it",
    summary: "Find a word while reading only a small part of the text, then find a small block in a large table of letters.",
    level: "intermediate",
    minutes: 10,
    body: [
      text("You look for `kennel` in a long text. Must you read each letter? Surprisingly, no. The trick is to compare from the right end of the word."),
      heading("Look at the last letter first"),
      text("Put the word under the beginning of the text. Look at the text letter that stands above the last letter of the word. Suppose it is a `z`. There is no `z` in `kennel`. So the word cannot cover this `z` in any position. Move it six places at once, and five letters were never read."),
      text("If the letter does occur in the word, move only so far that its last occurrence stands under it."),
      text("This idea is called Boyer-Moore. The simple form that we use here looks only at the letter above the end of the word. It is often called Horspool."),
      heading("The shift table"),
      text("Before the search, write down for every possible letter how far you may move:"),
      list(
        "letters that are not in the word: the whole length, 6;",
        "letters in the word: the distance from their last occurrence to the end of the word. The last letter itself does not count, otherwise the distance would be 0.",
      ),
      text("For `kennel`, this gives k 5, e 1, n 2, l 6, and 6 for all others. The letter e stands at places 1 and 4, and the later one decides. The same is true for n."),
      code("Search from the right end of the word", `
static int indexOf(byte[] text, byte[] pat) {
  int m = pat.length;
  int[] shift = new int[256];
  Arrays.fill(shift, m);                         // bytes that are not in the pattern
  for (int j = 0; j < m - 1; j++) shift[pat[j] & 255] = m - 1 - j;
  for (int i = 0; i + m <= text.length; i += shift[text[i + m - 1] & 255]) {
    int j = m - 1;
    while (j >= 0 && text[i + j] == pat[j]) j--;    // from right to left
    if (j < 0) return i;
  }
  return -1;
}`),
      text("The method works on bytes. For UTF-8 text this is fine: turn both the text and the word into UTF-8 bytes first. A match is then always a match of whole characters."),
      heading("Follow one search"),
      text("The text is `we packed the red kettle near the old kennel`, 44 letters long."),
      code("The letter above the end of the word, and the jump", `
word at  0    above its end: c        not in the word, move 6
word at  6    h                       move 6
word at 12    a space                 move 6
word at 18    e                       move 1
word at 19    a space                 move 6
word at 25    t                       move 6
word at 31    d                       move 6
word at 37    e                       move 1
word at 38    l                       all six letters are equal: found`),
      text("The program looked at 14 letters in total to find a word at place 38."),
      text("For a random text with a million letters and a word with ten letters that did not occur, it looked at only 125,913 letters. Longer words are found faster. That feels strange the first time."),
      heading("When it is bad"),
      text("The jumps are long if the alphabet is large and the word uses few of its letters. In a text with only two different signs, nearly every sign is in the word, and the jumps are short."),
      text("There is a really bad case. The word is one `b` followed by 49 times `a`, and the text is 100,000 times `a`. Then each position compares 49 good letters, fails at the `b`, and moves one place. My test counted about 5 million looks."),
      text("The complete Boyer-Moore method has a second table. It uses the letters that did match. This helps in such cases, and the program moves by the larger of the two jumps. Other methods, such as KMP, never look back at all."),
      note("If strangers choose both text and word, use a method with a guaranteed time, or limit the length."),
      heading("A block in a grid"),
      text("Now the text is a table of letters, and you look for a small block. This happens in pictures, too: where is this icon on the screen?"),
      text("The tool is a rolling hash. A hash turns a group of signs into one number. Rolling means: if the group moves by one place, the new number follows from the old one in a few steps."),
      steps(
        "Calculate one number for each column of the table, for as many rows as the block is high.",
        "Treat the row of these numbers like a text. A second rolling hash goes along it, as wide as the block.",
        "If the number is equal to the number of the block, compare the real signs, because different blocks can have the same number.",
        "Move everything down by one row. Each column number is updated in one step.",
      ),
      code("Find a block of letters in a table", `
static List<int[]> findBlock(char[][] text, char[][] pat) {      // all places of pat
  int m = pat.length, w = pat[0].length, n = text.length, c = text[0].length;
  final long B1 = 257, B2 = 1_000_003, P = 2_147_483_647;
  long[] col = new long[c];
  long want = 0, topB1 = 1, topB2 = 1;
  for (int i = 1; i < m; i++) topB1 = topB1 * B1 % P;
  for (int j = 1; j < w; j++) topB2 = topB2 * B2 % P;
  for (int j = 0; j < w; j++) {
    long h = 0;
    for (int i = 0; i < m; i++) h = (h * B1 + pat[i][j]) % P;
    want = (want * B2 + h) % P;
  }
  var found = new ArrayList<int[]>();
  for (int i = 0; i < n; i++) {
    for (int j = 0; j < c; j++) {                          // roll each column down
      if (i >= m) col[j] = (col[j] + P - text[i - m][j] * topB1 % P) % P;
      col[j] = (col[j] * B1 + text[i][j]) % P;
    }
    if (i < m - 1) continue;
    long h = 0;
    for (int j = 0; j < c; j++) {                          // roll along the row
      if (j >= w) h = (h + P - col[j - w] * topB2 % P) % P;
      h = (h * B2 + col[j]) % P;
      if (j >= w - 1 && h == want && same(text, pat, i - m + 1, j - w + 1))
        found.add(new int[] {i - m + 1, j - w + 1});
    }
  }
  return found;
}
static boolean same(char[][] text, char[][] pat, int r, int c) {
  for (int i = 0; i < pat.length; i++)
    for (int j = 0; j < pat[0].length; j++)
      if (text[r + i][c + j] != pat[i][j]) return false;
  return true;
}`),
      text("So each sign of the table is used only a few times, whatever the size of the block."),
      text("The part `+ P - ...` before the remainder keeps the numbers positive. In Java, the remainder of a negative number is negative, and then two equal blocks could get different numbers."),
      heading("Where it is used"),
      list(
        "The Unix program `grep` uses Boyer-Moore for a single fixed word, if possible. For several words at once, it uses a method called Aho-Corasick.",
        "Editors, virus scanners and databases search this way for fixed text.",
        "Java's `String.indexOf` uses a simpler plan, but the processor compares many letters with a single instruction.",
      ),
    ],
    check: {
      question: "You search for `lemon`. The word stands somewhere, and the text letter above its end is `m`. How far may it move?",
      options: ["5", "1", "2", "3"],
      answer: 2,
      why: "The `m` is at place 2 of the word and the end is at place 4. Moving by 2 puts the `m` under the `m`.",
    },
  },
  {
    slug: "a-machine-for-patterns",
    title: "Build your own pattern machine",
    summary: "Turn a pattern like a(b|c)*d into a small machine and run it in a time that can never explode.",
    level: "advanced",
    minutes: 14,
    body: [
      text("A pattern describes many texts at once. In `a(b|c)*d`, the sign `|` means \"or\", and `*` means \"as often as you like, also zero times\". So `ad`, `abd` and `abccbd` fit, `abc` does not. Such patterns are called regular expressions, or regex."),
      text("We write a complete regex engine in about 90 lines: a parser that reads the pattern, and a machine that reads the text."),
      heading("Three parts are enough"),
      text("All patterns of our small language are made in three ways:"),
      list(
        "one thing after the other: `ab`",
        "one or the other: `a|b`",
        "again and again: `a*`",
      ),
      text("Brackets show what belongs together. Everything else, such as `+` or `[0-9]`, can be written with these three."),
      heading("The machine"),
      text("The machine is a set of states. Think of a board game with fields and arrows. There are two kinds of fields:"),
      list(
        "A letter field. You may leave it only by reading exactly this letter.",
        "A fork. You read nothing and choose one of at most two arrows.",
      ),
      text("A text fits if there is some way from the start to the end that reads the whole text."),
      text("Such a machine is called nondeterministic: at a fork, it does not say which way is right. The usual short name is NFA. A person would guess and go back after a mistake. We do something better, below."),
      heading("From pattern to machine"),
      text("The parser follows a small grammar. A grammar says how a text is built from parts:"),
      list(
        "An expression is a term, or a term, a `|` and another expression.",
        "A term is one factor after the other.",
        "A factor is a letter or an expression in brackets, and there may be a `*` behind it.",
      ),
      text("Each rule becomes one method. A method reads its part of the pattern, builds a small machine for it, and returns two numbers: the first state and the last state. The caller joins these small machines. This style is called recursive descent."),
      code("Parser and machine builder", `
static final class Machine {
  static final char FORK = 1;                    // state that reads nothing, two exits
  final List<Character> ch = new ArrayList<>();
  final List<int[]> next = new ArrayList<>();
  final int start, end;
  private final String p; private int i;         // the pattern and our place in it

  Machine(String pattern) {
    p = pattern;
    int[] m = expression();
    if (i < p.length()) throw new IllegalArgumentException("unexpected at " + i);
    start = m[0]; end = state(FORK);
    join(m[1], end);
  }
  private int state(char c) { ch.add(c); next.add(new int[] {-1, -1}); return ch.size() - 1; }
  private void join(int from, int to) {
    int[] e = next.get(from);
    if (e[0] < 0) e[0] = to; else e[1] = to;
  }
  private boolean at(char c) { return i < p.length() && p.charAt(i) == c; }

  private int[] expression() {                   // term ( '|' expression )?
    int[] a = term();
    if (!at('|')) return a;
    i++;
    int[] b = expression();
    int in = state(FORK), out = state(FORK);
    join(in, a[0]); join(in, b[0]); join(a[1], out); join(b[1], out);
    return new int[] {in, out};
  }
  private int[] term() {                         // factor factor factor ...
    int[] a = factor();
    while (i < p.length() && !at('|') && !at(')')) {
      int[] b = factor();
      join(a[1], b[0]);
      a = new int[] {a[0], b[1]};
    }
    return a;
  }
  private int[] factor() {                       // ( expression ) or a letter, then maybe *
    int[] a;
    if (at('(')) {
      i++; a = expression();
      if (!at(')')) throw new IllegalArgumentException("missing ) at " + i);
      i++;
    } else {
      if (i == p.length() || at('*') || at('|') || at(')'))
        throw new IllegalArgumentException("letter expected at " + i);
      int s = state(p.charAt(i++)), out = state(FORK);
      join(s, out); a = new int[] {s, out};
    }
    if (!at('*')) return a;
    i++;
    int in = state(FORK), out = state(FORK);
    join(in, a[0]); join(in, out); join(a[1], in);     // round again, or leave
    return new int[] {in, out};
  }
}`),
      text("Look at the end of `factor`. For a `*`, there is a new fork `in`. One arrow goes into the inner machine, the other one leaves. The end of the inner machine leads back to `in`. That is the loop."),
      text("Error messages come almost for free. `a(` gives \"letter expected at 2\", and `a)` gives \"unexpected at 1\". The place in the pattern is always known."),
      note("A grammar rule must not begin with itself. \"An expression is an expression, then a term\" would make the method call itself at once, for ever, without reading a sign."),
      heading("Run all ways at the same time"),
      text("Put a playing piece on each field that you can reach. For every letter of the text:"),
      steps(
        "Keep only the pieces on a field with this letter. Move them along their arrow.",
        "From there, spread over all forks to every field that can be reached without reading.",
        "If two pieces meet on one field, one is enough.",
      ),
      code("Run the machine: a set of states, not one", `
static boolean matches(Machine m, String text) {
  var now = new BitSet();
  reach(m, m.start, now);
  for (char c : text.toCharArray()) {
    var then = new BitSet();
    for (int s = now.nextSetBit(0); s >= 0; s = now.nextSetBit(s + 1))
      if (m.ch.get(s) == c) reach(m, m.next.get(s)[0], then);
    now = then;                                  // all places after this letter
  }
  return now.get(m.end);
}
static void reach(Machine m, int s, BitSet set) {      // s and all it reaches for free
  if (s < 0 || set.get(s)) return;               // seen: this also stops empty circles
  set.set(s);
  if (m.ch.get(s) == Machine.FORK)
    for (int t : m.next.get(s)) reach(m, t, set);
}`),
      text("For `a(b|c)*d`, the text `abcd` gives: before `b`, there are pieces on the fields for b, c and d. After `d`, a piece stands on the end field. The text fits."),
      text("The set never has more pieces than there are fields. So the time is at most the length of the text times the size of the machine. Nothing can explode."),
      text("The test `set.get(s)` has a second use. A pattern such as `(a*)*` contains a circle of forks. Without the test, `reach` would run around it for ever."),
      heading("Why this matters: slow patterns"),
      text("Many libraries, among them those of Java, Python and JavaScript, work differently. They try one way, and go back if it fails. This is backtracking. It allows more features, but some patterns take a terrible time."),
      text("I measured the pattern `(a+)+b` in Python 3 on a text of `a` letters with a `c` at the end:"),
      code("Time to say \"no\"", `
18 letters     0.01 s
22 letters     0.16 s
26 letters     2.4 s`),
      text("Four more letters take about 15 times as long. A stranger who may send such a text can stop a server with one short line. This attack is called ReDoS."),
      text("How to prevent it:"),
      list(
        "Do not put a repeat inside a repeat over the same letters.",
        "Limit the length of the input before the check.",
        "Never run a pattern that a stranger wrote in a backtracking engine.",
        "Use an engine that works like ours, such as RE2, or RE2/J for Java. They guarantee a time that grows only with the length of the text.",
      ),
      text("The price is that such engines cannot do back references. A back reference like `\\1` means \"the same text as before\", and no machine with a fixed number of states can remember any text."),
      heading("The same parser makes a program"),
      text("The three methods are more than a regex trick. With `+` and `*` for numbers, the same shape turns `a+b*(c+d)` into instructions for a stack machine: `PUSH a`, `PUSH b`, `PUSH c`, `PUSH d`, `ADD`, `MUL`, `ADD`. Each factor pushes a value, and each operation takes two values and puts back one. Java's compiler makes byte code of exactly this kind."),
    ],
    check: {
      question: "Why can our machine never take exponential time?",
      options: ["Because it always guesses the right way", "Because it stops after the first mistake", "Because it keeps a set of states, and each state is in it only once", "Because the pattern has no brackets"],
      answer: 2,
      why: "However many ways lead to a state, one piece on it is enough. Each letter costs at most one look at each state.",
    },
  },
  {
    slug: "squeezing-data",
    title: "Squeezing data: runs, short codes and copies",
    summary: "Build three compressors by hand: count repeats, give common letters short codes, and point back to old text.",
    level: "intermediate",
    minutes: 14,
    body: [
      text("Compression writes the same data with fewer bits. All methods here are lossless: you get back exactly what you had. First, one fact. No method can make every file smaller. There are fewer short files than long ones, so two files would have to share one short form. A compressor wins on data with a pattern, and loses a little on data without one."),
      heading("Runs: count instead of repeat"),
      text("A run is the same byte many times in a row. Write \"count and byte\" instead of the run. The problem is to tell a count from normal data. A special byte helps, the escape byte. It says: a count and a byte follow."),
      text("Here the escape byte is `~`. Three rules make it safe:"),
      list(
        "Only runs of 4 or more are written as `~`, count, byte. For 3 equal bytes, there is nothing to win.",
        "A `~` in the data itself is always written as a run, even if it stands alone.",
        "A count has one byte, so a run ends at 255, and the next one begins.",
      ),
      code("Run-length coding with an escape byte", `
static byte[] pack(byte[] in) {
  var out = new java.io.ByteArrayOutputStream();
  for (int i = 0; i < in.length; ) {
    int n = 1;
    while (i + n < in.length && in[i + n] == in[i] && n < 255) n++;
    if (n >= 4 || in[i] == ESC) { out.write(ESC); out.write(n); out.write(in[i]); }
    else for (int k = 0; k < n; k++) out.write(in[i]);
    i += n;
  }
  return out.toByteArray();
}
static byte[] unpack(byte[] in) {
  var out = new java.io.ByteArrayOutputStream();
  for (int i = 0; i < in.length; i++)
    if (in[i] != ESC) out.write(in[i]);
    else { for (int k = in[i + 1] & 255; k > 0; k--) out.write(in[i + 2]); i += 2; }
  return out.toByteArray();
}`),
      text("600 zero bytes become 9 bytes: three runs of 255, 255 and 90. Normal text has hardly any runs. Simple pictures and empty parts of files have many."),
      heading("Short codes for common letters"),
      text("In a normal text file, each letter costs 8 bits. Huffman coding gives frequent letters short codes and rare letters long ones. No code may be the beginning of another one. Then no separators are needed."),
      text("You find the lengths like this: put all letters with their counts in a heap. Take the two smallest groups, and join them to one group with the sum of the counts. All letters in this group get one bit more. Go on until one group is left."),
      text("The receiver must know the codes. You could send a drawing of the tree. There is a better way: send only the lengths, and let both sides make the codes with the same rule:"),
      steps(
        "Short codes come before long ones.",
        "Among codes of the same length, the order is the alphabet.",
        "Each new code is the last one plus 1. When the length grows, add a 0 at the end.",
      ),
      text("These are called canonical codes."),
      code("Lengths by Huffman, codes by a fixed rule", `
static int[] codeLengths(int[] count) {          // Huffman: only the lengths matter
  record Node(long weight, List<Integer> letters) { }
  var heap = new PriorityQueue<Node>(Comparator.comparingLong(Node::weight));
  for (int s = 0; s < count.length; s++)
    if (count[s] > 0) heap.add(new Node(count[s], List.of(s)));
  int[] len = new int[count.length];
  if (heap.size() == 1) len[heap.peek().letters().get(0)] = 1;
  while (heap.size() > 1) {
    Node a = heap.poll(), b = heap.poll();
    var both = new ArrayList<>(a.letters()); both.addAll(b.letters());
    for (int s : both) len[s]++;                 // one level deeper
    heap.add(new Node(a.weight() + b.weight(), both));
  }
  return len;
}
static int[] canonicalCodes(int[] len) {
  int[] code = new int[len.length];
  int next = 0;
  for (int l = 1; l <= 31; l++) {                // short codes first
    for (int s = 0; s < len.length; s++) if (len[s] == l) code[s] = next++;
    next <<= 1;                                  // one bit longer
  }
  return code;
}`),
      text("For `see the bees sleep`, the counts are e 7, space 3, s 3, and one each for b, h, l, p and t."),
      code("Lengths and canonical codes", `
e          1 bit     0
space      3 bits    100
s          3 bits    101
l          4 bits    1100
p          4 bits    1101
t          4 bits    1110
b          5 bits    11110
h          5 bits    11111`),
      text("The text needs 47 bits instead of 144. The list of lengths comes on top. For such a tiny text it would eat the gain, for a large file it is nothing."),
      heading("Decoding without a tree"),
      text("Canonical codes have a gift for the reader. All codes of one length are neighbours. So read bit by bit, and ask after each bit: is this number still among the codes of this length?"),
      code("Decode with counts only", `
static String decode(String bits, int[] len) {
  int[] perLen = new int[32];
  var sorted = new ArrayList<Integer>();         // letters by length, then by alphabet
  for (int l = 1; l < 32; l++)
    for (int s = 0; s < len.length; s++) if (len[s] == l) { sorted.add(s); perLen[l]++; }
  var out = new StringBuilder();
  int code = 0, first = 0, index = 0, l = 0;
  for (char b : bits.toCharArray()) {
    code = 2 * code + (b - '0'); l++;
    first *= 2;                                  // first code with this length
    if (code - first < perLen[l]) {
      out.append((char) (int) sorted.get(index + code - first));
      code = first = index = l = 0;
    } else { index += perLen[l]; first += perLen[l]; }
  }
  return out.toString();
}`),
      text("Try `1101`. With one bit, there is one code, 0, and we have 1. With two bits, no code exists. With three bits, the first code is 100, there are two of them, and 110 is too large. With four bits, the first code is 1100, there are three, and 1101 is the second. That is the letter p."),
      text("Real programs look up 8 or more bits at once in a table."),
      heading("Copies: point back"),
      text("Huffman does not see that a whole word comes again. The method LZ77 does. It writes: go back so many letters, copy so many, then add this new letter."),
      code("LZ77, the simple slow version", `
record Token(int back, int length, char next) { }

static List<Token> lz(String s, int window) {
  var out = new ArrayList<Token>();
  for (int i = 0; i < s.length(); ) {
    int best = 0, from = 0;
    for (int j = Math.max(0, i - window); j < i; j++) {
      int n = 0;
      while (i + n < s.length() - 1 && s.charAt(j + n) == s.charAt(i + n)) n++;
      if (n > best) { best = n; from = i - j; }
    }
    out.add(new Token(from, best, s.charAt(i + best)));
    i += best + 1;
  }
  return out;
}
static String unLz(List<Token> tokens) {
  var out = new StringBuilder();
  for (Token t : tokens) {
    for (int k = 0; k < t.length(); k++) out.append(out.charAt(out.length() - t.back()));
    out.append(t.next());
  }
  return out.toString();
}`),
      text("`tick tick tick tock` has 19 letters. It becomes only 7 items:"),
      code("Items: back, length, next letter", `
0 0 t     0 0 i     0 0 c     0 0 k     0 0 space
5 11 o    15 1 k`),
      text("Look at the sixth item. Go back 5 letters and copy 11? Only 5 letters are there! But the copy reads letters that it has just written itself. So a copy may be longer than its distance, and a run is only a special case: \"back 1, copy 100\"."),
      text("The slow part is the search for the longest copy. Real programs use a hash table with the places of all groups of 3 or 4 letters."),
      heading("Put together"),
      text("The DEFLATE format, in ZIP and gzip files and in PNG pictures, does both: first copies from the last 32 kilobytes, with lengths from 3 to 258, and then canonical Huffman codes for letters, lengths and distances. Its file contains only the code lengths, as described here. Newer formats such as Zstandard and Brotli follow the same plan with larger windows and better number codes."),
      note("Compress first and encrypt afterwards. Encrypted data has no pattern left. But do not compress secrets together with text that a stranger can choose: the size of the result can betray the secret. The CRIME attack on web connections used this."),
      note("Never trust a compressed file from outside. A tiny file can unpack to many gigabytes. Count the bytes while you unpack, and stop at a limit."),
    ],
    check: {
      question: "A sender transmits only the lengths of the Huffman codes. Why is that enough?",
      options: ["Because all codes have the same length", "Because both sides give out the codes in the same fixed order", "Because the receiver counts the letters again", "Because the codes are always the same for English text"],
      answer: 1,
      why: "The rule \"short first, then by alphabet, each one plus 1\" gives exactly one set of codes for a list of lengths.",
    },
  },
  {
    slug: "random-numbers-put-to-the-test",
    title: "Random numbers: make them, test them, never trust them with secrets",
    summary: "Write a small generator, test it with a chi-square check, and see why its numbers must never protect a secret.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("A computer follows rules. So how can it throw a dice? Mostly it does not. It calculates a row of numbers that looks random. Such numbers are called pseudo-random. The same start value, the seed, gives the same row again. For tests and simulations, this is a gift: you can repeat a run exactly."),
      heading("A generator in one line"),
      text("The oldest good idea: multiply the last number, add something, and keep only the remainder."),
      text("With `x = (5 * x + 3) mod 16` and the start 1, the row is `1 8 11 10 5 12 15 14 9 0` and so on. After 16 numbers it begins again, because there are only 16 different values. The rule is called a linear congruential generator, LCG for short."),
      text("Real ones use large numbers. With 64 bits, the remainder costs nothing: a `long` in Java simply drops everything above 64 bits."),
      code("A small generator, for learning", `
static final class Lcg {                         // for learning, not for secrets
  long state;
  Lcg(long seed) { state = seed; }
  int next(int bound) {
    state = state * 6364136223846793005L + 1442695040888963407L;   // mod 2^64 for free
    return (int) (((state >>> 32) * bound) >>> 32);                // use the HIGH bits
  }
}`),
      text("The multiplier is not a matter of taste. Most values give rows with visible patterns. Take one that experts have tested."),
      heading("The trap with the last bits"),
      text("The lowest bits of such a generator are poor. I printed the last two bits of twelve numbers in a row:"),
      code("The last two bits", `
1 0 3 2 1 0 3 2 1 0 3 2`),
      text("That is no dice, that is a clock. The reason: the last two bits depend only on the last two bits before. So never write `state % 6` with such a generator. The code above takes the upper half and multiplies it with `bound`, which uses the good bits."),
      heading("Is it fair? The chi-square test"),
      text("Throw a dice 600 times. Each side should come about 100 times. But exactly 100 times each would be suspicious, too. How much difference is normal?"),
      steps(
        "For each side, take the difference between the count and the expected count.",
        "Square it, and divide by the expected count.",
        "Add all these values.",
      ),
      code("Chi-square: how far from even?", `
static double chiSquare(int[] values, int kinds) {       // values from 0 to kinds - 1
  int[] seen = new int[kinds];
  for (int v : values) seen[v]++;
  double expected = (double) values.length / kinds, sum = 0;
  for (int s : seen) sum += (s - expected) * (s - expected) / expected;
  return sum;
}`),
      text("With `r` different values, a fair generator gives a result near `r - 1`. Usually it is not farther away than `2 * sqrt(2 * (r - 1))`. For 100 values, this means about 71 to 127."),
      text("My generator gave 116.1 for 10,000 numbers. In 2,000 repeats with different seeds, 100 results were outside the range. That is 5 %, just what a fair generator should do."),
      text("And a plain counter 0, 1, 2 to 99, again and again? Its result is 0.0. That is far too even. The test catches a bad row on both sides."),
      note("One failed test proves nothing, since 5 % of the good ones fail as well. One passed test proves little, because it looks only at the counts, not at the order. Test with several seeds and several kinds of tests."),
      heading("A shift register"),
      text("Another kind works with single bits. All bits move one place to the right. The bit that enters on the left is the XOR of some of the old bits. XOR of two bits is 1 if they are different."),
      code("Four bits that visit 15 values", `
static int step(int s) {                         // 4 bits, never 0
  int fresh = (s ^ s >>> 1) & 1;                 // XOR of the two lowest bits
  return s >>> 1 | fresh << 3;
}`),
      text("Start with 1, and you get `1 8 4 2 9 12 6 11 5 10 13 14 15 7 3` and then 1 again. All values except 0 appear. From 0 it would never get away."),
      text("In hardware this is only a row of memory cells and one or two gates. So you find it in checksums, radio signals and chip tests."),
      heading("Which one in Java today"),
      list(
        "`RandomGenerator.of(\"L64X128MixRandom\")` is a good choice for general use since Java 17. It combines an LCG with a shift-type generator.",
        "`ThreadLocalRandom.current()` is simple and quick if many threads need numbers.",
        "`java.util.Random` is an old LCG with 48 bits. It is fine for games and small tests.",
        "`SecureRandom` is the only one for passwords, keys, session numbers and reset links.",
      ),
      heading("Why secrets need more"),
      text("From a few numbers of an LCG, one can calculate its state, and with it all numbers that follow. The same is true for a shift register. They were made to be fast and even, not to resist an enemy. If a reset link contains such a number, a stranger can predict the next link."),
      text("There is a related mistake. A stream cipher hides a text by XOR with a secret row of bytes. This is safe only if the row is really unpredictable and is used once. Look what happens if two texts are hidden with the same row:"),
      code("XOR with a key: only to see the mistake", `
static byte[] xor(byte[] data, byte[] key) {
  byte[] out = new byte[data.length];
  for (int i = 0; i < data.length; i++) out[i] = (byte) (data[i] ^ key[i % key.length]);
  return out;
}`),
      text("Hide `PAY 100 TO ANN` and `PAY 900 TO BOB` with the same key, then XOR the two results with each other. The key is gone! The output is 0 wherever both texts have the same letter: `0 0 0 0 8 0 0 0 0 0 0 3 1 12`. Anybody can see that only the amount and the name differ."),
      text("And one more: whoever flips a bit in the hidden text flips the same bit in the message. Nobody notices."),
      text("So never build your own cipher. In Java, take `AES/GCM/NoPadding` with a new random start value, the nonce, for each message. It also detects changes: I flipped a single bit, and decryption stopped with `AEADBadTagException`."),
      text("For the exchange of keys, RSA and elliptic curves are common. The American standards office NIST has planned their end: in its rules, the usual key sizes count as outdated after 2030, and all sizes are forbidden after 2035, because a large quantum computer could break them. The new method is ML-KEM. Modern TLS libraries can use it already, and so can Java itself since version 27. Keep your libraries fresh, and do not write such code yourself."),
    ],
    check: {
      question: "A test counts 6,000 throws of a dice, and each side comes exactly 1,000 times. What do you think?",
      options: ["The dice is perfect", "The row is suspiciously even and may not be random", "The test was wrong, because 0 is not allowed", "Nothing can be said about dice"],
      answer: 1,
      why: "Real chance has small differences. The expected chi-square value is about 5, not 0.",
    },
  },
  {
    slug: "multiplying-the-clever-way",
    title: "Multiplying long things: from school to Fourier",
    summary: "Multiply long polynomials with three products instead of four, and then with the fast Fourier transform.",
    level: "advanced",
    minutes: 13,
    body: [
      text("At school you learned to multiply long numbers: each digit with each digit. For numbers with a million digits, that is a million times a million steps. This lesson shows two better ways."),
      heading("Polynomials are numbers without carry"),
      text("A polynomial is a sum such as `2 + 3x + x^2`. We store the numbers in front, the coefficients, in an array: `[2, 3, 1]`. The number 132 is the same thing with x = 10. So a quick way to multiply polynomials is also a quick way to multiply large numbers. You only have to do the carries at the end."),
      text("To multiply, each coefficient of one meets each of the other: `r[i + j] += p[i] * q[j]`. For two arrays of length `n`, these are `n * n` products."),
      heading("When most coefficients are zero"),
      text("For `1 + 3x^1000`, an array with 1,001 places is a waste. Store only pairs of exponent and coefficient, in a map."),
      code("Sparse polynomials: only what is not zero", `
static TreeMap<Integer, Long> times(Map<Integer, Long> p, Map<Integer, Long> q) {
  var r = new TreeMap<Integer, Long>();
  p.forEach((e, c) -> q.forEach((f, d) -> r.merge(e + f, c * d, Long::sum)));
  r.values().removeIf(c -> c == 0);
  return r;
}`),
      text("Multiplying `1 + 3x^1000` by `2 + x - 6x^1000` takes six products and gives `2 + x + 3x^1001 - 18x^2000`. The term with `x^1000` got 6 and -6, so it disappeared. The last line of the code removes such zeros."),
      heading("Three products instead of four"),
      text("Cut both polynomials in the middle into a low half and a high half. The result needs four products of halves: low times low, high times high, and two mixed ones. But only the sum of the two mixed ones is needed. And that sum is hidden in one product:"),
      text("`(low1 + high1) * (low2 + high2) - low1 * low2 - high1 * high2`"),
      text("Check it with small numbers: for 12 * 34, the low parts are 2 and 4, the high parts 1 and 3. The products are 8 and 3, and (2 + 1) * (4 + 3) = 21. The mixed part is 21 - 8 - 3 = 10. The result is 300 + 100 + 8 = 408."),
      text("Three products instead of four sounds like little. But each of the three is cut in the same way, again and again. The work grows like `n` to the power 1.59 instead of `n` to the power 2. The method has the name of its inventor, Karatsuba."),
      code("Karatsuba for two arrays of equal length", `
static long[] karatsuba(long[] p, long[] q) {    // same length, a power of two
  int n = p.length;
  long[] r = new long[2 * n];
  if (n <= 32) {                                 // small: the school method is faster
    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) r[i + j] += p[i] * q[j];
    return r;
  }
  int h = n / 2;
  long[] pl = Arrays.copyOfRange(p, 0, h), ph = Arrays.copyOfRange(p, h, n);
  long[] ql = Arrays.copyOfRange(q, 0, h), qh = Arrays.copyOfRange(q, h, n);
  long[] low = karatsuba(pl, ql), high = karatsuba(ph, qh);
  for (int i = 0; i < h; i++) { pl[i] += ph[i]; ql[i] += qh[i]; }
  long[] mid = karatsuba(pl, ql);                // (low + high parts) multiplied
  for (int i = 0; i < n; i++) {
    r[i] += low[i];
    r[i + h] += mid[i] - low[i] - high[i];       // the two mixed products in one
    r[i + n] += high[i];
  }
  return r;
}`),
      text("For short arrays, the additions cost more than they save. So below 33 the program goes back to school."),
      heading("A completely different way: points"),
      text("Two points fix a straight line. Three points fix a curve with `x^2`. In general, `n` points fix a polynomial with `n` coefficients."),
      text("If you know the values of two polynomials at the same points, multiplying is trivial: value times value. So the plan is:"),
      steps(
        "Calculate the values of both polynomials at enough points.",
        "Multiply the values point by point.",
        "Find the polynomial that goes through the results.",
      ),
      text("Steps 1 and 3 look expensive. The trick is to choose very special points."),
      heading("Points on a circle"),
      text("Split a polynomial into its even and its odd places: `p(x) = even(x*x) + x * odd(x*x)`."),
      text("For the point `-x`, the square is the same. So `p(-x) = even(x*x) - x * odd(x*x)`. The two small results serve two points. That is half of the work for free."),
      text("To repeat this trick, the squares must again come in pairs of plus and minus. With ordinary numbers this is impossible, because squares are never negative. With complex numbers it works. Think of them as points in the plane. Take `n` points on a circle with radius 1, all at the same distance from each other. Multiplying means adding angles, so squaring doubles the angle. After squaring, only every second point of the circle is left, and again each point has an opposite one."),
      text("These points are called the roots of unity. The method is the fast Fourier transform, FFT."),
      code("FFT and multiplication", `
static void fft(double[] re, double[] im, boolean back) {    // length = power of two
  int n = re.length;
  if (n == 1) return;
  int h = n / 2;
  double[] er = new double[h], ei = new double[h], or = new double[h], oi = new double[h];
  for (int i = 0; i < h; i++) {
    er[i] = re[2 * i]; ei[i] = im[2 * i];              // even places
    or[i] = re[2 * i + 1]; oi[i] = im[2 * i + 1];      // odd places
  }
  fft(er, ei, back); fft(or, oi, back);
  for (int k = 0; k < h; k++) {
    double angle = 2 * Math.PI * k / n * (back ? -1 : 1);
    double wr = Math.cos(angle), wi = Math.sin(angle);
    double tr = wr * or[k] - wi * oi[k], ti = wr * oi[k] + wi * or[k];
    re[k] = er[k] + tr; im[k] = ei[k] + ti;
    re[k + h] = er[k] - tr; im[k + h] = ei[k] - ti;    // the opposite point
  }
}
static long[] multiply(long[] p, long[] q) {
  int n = Integer.highestOneBit(p.length + q.length - 1) * 2;
  double[] a = new double[n], ai = new double[n], b = new double[n], bi = new double[n];
  for (int i = 0; i < p.length; i++) a[i] = p[i];
  for (int i = 0; i < q.length; i++) b[i] = q[i];
  fft(a, ai, false); fft(b, bi, false);
  for (int i = 0; i < n; i++) {
    double re = a[i] * b[i] - ai[i] * bi[i];
    ai[i] = a[i] * bi[i] + ai[i] * b[i];
    a[i] = re;
  }
  fft(a, ai, true);
  long[] r = new long[p.length + q.length - 1];
  for (int i = 0; i < r.length; i++) r[i] = Math.round(a[i] / n);
  return r;
}`),
      text("Each level of halving costs about `n` steps, and there are `log n` levels. The way back from values to coefficients is the same program with angles in the other direction. At the end, divide by `n`."),
      text("An example with 4 values: `3 1 4 2` becomes 10, `-1 - i`, 4, and `-1 + i`. The first one is simply the sum, because the first point is 1."),
      heading("How much faster?"),
      code("Two polynomials with 32,768 coefficients, one thread, my test machine", `
school        about 660 ms
Karatsuba     about 95 ms
FFT           about 60 ms`),
      text("The FFT program above is still a simple one. It makes new arrays at each level and calculates each sine again. Good libraries are many times faster."),
      note("FFT with `double` makes small rounding errors. `Math.round` repairs them as long as the results are not too large. With many large coefficients, the last digits become wrong. For exact work with huge numbers, one uses the same idea with remainders instead of complex numbers."),
      heading("Where it is used"),
      list(
        "`BigInteger` in Java chooses by size: school method, then Karatsuba from 80 blocks of 32 bits, then a similar method with three parts, Toom-Cook, from 240 blocks.",
        "The FFT shows which tones are in a sound. The same operation, or a close relative, works in music and picture formats, in mobile radio and in medical pictures.",
        "Post-quantum key exchange multiplies polynomials with the version for remainders.",
      ),
    ],
    check: {
      question: "Why does the FFT use points on a circle and not the points 1, 2, 3, 4?",
      options: ["Because sine and cosine are fast", "Because the coefficients are complex numbers", "Because squaring them gives again pairs of opposite points, at each level", "Because rounding errors cancel out on a circle"],
      answer: 2,
      why: "One small result serves both x and -x. On the circle this still works after squaring, so the saving repeats at every level.",
    },
  },
  {
    slug: "curves-through-numbers",
    title: "Curves through numbers: join, fit and measure",
    summary: "Draw a smooth curve through points, fit a rule to noisy measurements, and calculate areas without wasted steps.",
    level: "advanced",
    minutes: 13,
    body: [
      text("You have a few numbers and want more: a value between two measurements, a rule behind a cloud of points, or the area under a curve. Three small programs do it."),
      heading("Through every point: the spline"),
      text("Some points are given, and a smooth line must go through all of them. One polynomial through 20 points is a bad idea: between the points, it swings wildly up and down."),
      text("The better way is to use a short piece for each gap, and to join the pieces so well that nobody sees the joints. Each piece has the form `a + bx + cx^2 + dx^3`. At a joint, height, slope and bend must agree. This curve is called a cubic spline. The word comes from a thin strip of wood that ship builders bent around nails."),
      text("How much the curve bends at each point is unknown. Each inner point gives one equation, and it contains only three unknowns: the bend at this point and at its two neighbours."),
      code("The system for 5 points, three inner ones", `
d1  u1   0   | w1
u1  d2  u2   | w2
 0  u2  d3   | w3`),
      text("This is called tridiagonal: only three diagonals are not zero. The usual elimination then needs only one step per line, so 100,000 points are no problem. Solving a full table of that size would be hopeless."),
      code("A natural cubic spline", `
static double[] bends(double[] x, double[] y) {          // second derivatives / 6
  int n = x.length - 1;
  double[] d = new double[n + 1], w = new double[n + 1], p = new double[n + 1];
  for (int i = 1; i < n; i++) {
    d[i] = 2 * (x[i + 1] - x[i - 1]);
    w[i] = (y[i + 1] - y[i]) / (x[i + 1] - x[i]) - (y[i] - y[i - 1]) / (x[i] - x[i - 1]);
  }
  for (int i = 2; i < n; i++) {                          // forward, one line per point
    double u = (x[i] - x[i - 1]) / d[i - 1];
    d[i] -= u * (x[i] - x[i - 1]);
    w[i] -= u * w[i - 1];
  }
  for (int i = n - 1; i > 0; i--) p[i] = (w[i] - (x[i + 1] - x[i]) * p[i + 1]) / d[i];
  return p;                                              // p[0] = p[n] = 0: straight ends
}
static double valueAt(double[] x, double[] y, double[] p, double v) {
  int i = 0;
  while (i < x.length - 2 && v > x[i + 1]) i++;          // the piece that holds v
  double h = x[i + 1] - x[i], t = (v - x[i]) / h, s = 1 - t;
  return t * y[i + 1] + s * y[i]
      + h * h * ((t * t * t - t) * p[i + 1] + (s * s * s - s) * p[i]);
}`),
      text("For the points (0, 0), (1, 2), (3, 1) and (4, 3), the curve has the height 1.2344 at 0.5 and 1.5 at 2. Exactly at the given points it returns the given heights. I also compared the slopes just left and right of the joints: 0.75 on both sides."),
      text("You find such curves in drawing programs, in the shapes of letters and in animations, mostly in the related form of Bezier curves. There you pull at control points."),
      note("A spline is for exact points. If your points contain errors of measurement, a curve through all of them also draws the errors."),
      heading("Near the points: least squares"),
      text("Now the points are noisy, and you believe in a simple rule, for example `y = a + b * x`. No line hits all points. Take the line for which the sum of the squared errors is smallest. Squares, so that errors up and down cannot cancel, and large errors count much."),
      text("It works for every sum of known functions with unknown factors. For each pair of functions, add up their products over all points. This gives a small system of equations, one line per unknown factor."),
      code("Fit any sum of functions", `
static double[] fit(double[] x, double[] y, List<DoubleUnaryOperator> f) {
  int m = f.size();
  double[][] a = new double[m][m + 1];
  for (int k = 0; k < x.length; k++)
    for (int i = 0; i < m; i++) {
      double fi = f.get(i).applyAsDouble(x[k]);
      for (int j = 0; j < m; j++) a[i][j] += fi * f.get(j).applyAsDouble(x[k]);
      a[i][m] += fi * y[k];
    }
  return solve(a);                               // Gaussian elimination with pivots
}`),
      text("The method `solve` is Gaussian elimination with pivots. It is explained in the mathematics course."),
      text("A small example: the points (1, 3), (2, 5), (3, 6), (4, 10) and the functions `1` and `x`. The result is 0.5 and 2.2, so `y = 0.5 + 2.2 * x`."),
      text("Here is a use that every programmer has. A program takes this time:"),
      code("Numbers and milliseconds", `
 1000    14.1
 2000    30.0
 4000    64.2
 8000   137.0
16000   290.9`),
      text("You guess that the time is `a * n * log n + b * n`. Fit it with n in thousands. The answer is a = 1.525 and b = 3.419, and the rule gives 14.0, 30.0, 64.3, 137.0 and 290.9. The guess was good. For 100,000 numbers, the rule expects about 2.1 seconds."),
      note("Be careful with predictions far outside the measured numbers. At some size the data no longer fits in the fast memory, and the rule changes."),
      text("For many functions that look alike, this simple system becomes inaccurate. Libraries then use a method called QR. The idea stays the same."),
      heading("The area under a curve"),
      text("Cut the area into strips and add them. With flat tops the result is rough. Simpson's rule puts a small parabola on each strip. It needs three heights: left, middle, right, with the weights 1, 4 and 1."),
      text("How many strips? A flat part needs few, a steep part needs many. Let the program find out itself. Calculate a strip once as a whole and once as two halves. If both answers agree, be content. If not, do the same with each half."),
      code("Adaptive area with Simpson's rule", `
static double simpson(DoubleUnaryOperator f, double a, double b) {
  double m = (a + b) / 2;
  return (b - a) / 6 * (f.applyAsDouble(a) + 4 * f.applyAsDouble(m) + f.applyAsDouble(b));
}
static double area(DoubleUnaryOperator f, double a, double b, double tolerance, int depth) {
  double m = (a + b) / 2;
  double whole = simpson(f, a, b), halves = simpson(f, a, m) + simpson(f, m, b);
  if (Math.abs(whole - halves) < 15 * tolerance) return halves + (halves - whole) / 15;
  if (depth == 0) throw new ArithmeticException("no good answer near " + m);
  return area(f, a, m, tolerance / 2, depth - 1) + area(f, m, b, tolerance / 2, depth - 1);
}`),
      text("The number 15 is not magic. For half the width, the error of this rule becomes about 16 times smaller. So the difference between the two answers is about 15 times the error that is left."),
      text("The square root is steep near 0 and flat afterwards. For the area from 0 to 1, the exact answer is 2/3. The program needed 1,413 calls of the function, and its error was below 0.00000000003. With 700 equal strips, so about as many calls, the error was 0.0000015."),
      heading("How to fool it"),
      text("The program knows only the points that it asks. Take a wave that is exactly 0 at 0, 1/4, 1/2, 3/4 and 1, but high in between. All five heights are 0, both answers are 0, and the program says: area 0. The true answer was one half. My test really showed this."),
      text("So never start with the whole range at once. Cut it into some uneven pieces first. Look at a drawing of the curve."),
    ],
    check: {
      question: "Your measurements of temperature have small random errors. You want the general trend. What do you choose?",
      options: ["A spline through all points", "Least squares with a simple rule", "A polynomial of a high degree", "Simpson's rule"],
      answer: 1,
      why: "The trend should pass near the points and not copy each error. Least squares does this with few unknown factors.",
    },
  },
  {
    slug: "left-turn-or-right-turn",
    title: "Geometry with one question: left or right?",
    summary: "Answer most questions about lines and polygons with a single test, and get the awkward cases right.",
    level: "intermediate",
    minutes: 12,
    body: [
      text("Programs for maps, games, robots and drawings ask questions about points and lines. Do these two roads cross? Is the click inside this shape? Schoolbook formulas use slopes and angles. They divide by zero for upright lines, and they round. There is a better tool."),
      heading("The only test you need"),
      text("You walk from A to B and then on to C. Do you turn left, turn right, or go straight on?"),
      text("`(bx - ax) * (cy - ay) - (by - ay) * (cx - ax)`"),
      text("If the result is positive, you turn left. Negative means right, and 0 means that the three points are on one line. This expects that y grows upwards. On a screen, y grows downwards, so left and right change places."),
      text("There is no division and no rounding. With whole numbers, the answer is exact. The number itself is twice the area of the triangle ABC."),
      text("Example: A (1, 1), B (7, 4), C (2, 5). The result is `6 * 4 - 3 * 1 = 21`: a left turn."),
      note("Use `long`. With coordinates near a million, the products are near a million millions, and an `int` ends at about 2 thousand millions. The error would be silent."),
      heading("Do two segments cross?"),
      text("A segment is a straight piece from one point to another. Two segments AB and CD cross if C and D lie on different sides of AB, and A and B lie on different sides of CD. That is four turn tests."),
      code("Turn test and segment test", `
record Point(long x, long y) { }

static int turn(Point a, Point b, Point c) {     // 1 left, -1 right, 0 straight
  return Long.signum((b.x() - a.x()) * (c.y() - a.y()) - (b.y() - a.y()) * (c.x() - a.x()));
}
static boolean inBox(Point a, Point b, Point p) {
  return Math.min(a.x(), b.x()) <= p.x() && p.x() <= Math.max(a.x(), b.x())
      && Math.min(a.y(), b.y()) <= p.y() && p.y() <= Math.max(a.y(), b.y());
}
static boolean cross(Point a, Point b, Point c, Point d) {     // do ab and cd touch?
  int abc = turn(a, b, c), abd = turn(a, b, d), cda = turn(c, d, a), cdb = turn(c, d, b);
  if (abc != abd && cda != cdb) return true;
  return abc == 0 && inBox(a, b, c) || abd == 0 && inBox(a, b, d)
      || cda == 0 && inBox(c, d, a) || cdb == 0 && inBox(c, d, b);
}`),
      text("Why is there a second part? Think of the segments from 0 to 2 and from 5 to 9 on the same line. All four tests give 0. They say nothing about whether the pieces touch. For such cases, look at the box around the segment: is the point inside? The method `inBox` does this. It is only correct for points on the line, and it is only asked for those."),
      text("In geometry, the main idea is often quick to write. The special cases are the work. Collect them in a list and test each one: touching ends, one line, equal points, a segment without length."),
      heading("A round trip without crossings"),
      text("Given some points, find a closed path that visits all of them and never crosses itself. Any such path will do."),
      steps(
        "Take the lowest point as the start. If there are several, take the leftmost of them.",
        "Sort all other points by their direction, seen from the start, against the clock.",
        "Connect them in this order, and go back to the start.",
      ),
      text("Seen from the lowest point, all others are above or at the same height. So the directions fill only a half circle, and the turn test can compare them. No angles are needed."),
      code("Sort points around the lowest one", `
static List<Point> closedPath(List<Point> points) {
  Point start = Collections.min(points,
      Comparator.comparingLong(Point::y).thenComparingLong(Point::x));   // lowest, then left
  var rest = new ArrayList<>(points);
  rest.remove(start);
  rest.sort((p, q) -> {
    int t = turn(start, p, q);
    return t != 0 ? -t : Long.compare(dist(start, p), dist(start, q));   // near before far
  });
  rest.add(0, start);
  return rest;
}
static long dist(Point a, Point b) {             // the square of the distance
  long dx = a.x() - b.x(), dy = a.y() - b.y();
  return dx * dx + dy * dy;
}`),
      text("Our nine points are A (5, 1), B (9, 2), C (8, 5), D (11, 7), E (6, 8), F (5, 4), G (2, 6), H (1, 3) and I (3, 3). A is the lowest. The path is A, B, D, C, E, F, G, I, H, and back to A. Draw it on squared paper."),
      text("Look at E and F. Both stand nearly above A. F is exactly above it, E a little to the right, so E comes first."),
      text("If several points have the same direction, the nearer one comes first here. For the last direction this can be wrong: if several points are on the last line back to the start, the far one must come first. A path that shall be perfect for such points needs this extra rule."),
      heading("Is the point inside?"),
      text("Draw a ray from the point to the right, and count how often it crosses the edge of the polygon. An odd number means inside, an even number means outside. Each crossing changes between inside and outside."),
      text("What if the ray passes exactly through a corner? Two edges meet there. Do they count once, twice or not at all? A clean rule solves it: an edge counts if one end is above the ray, and the other end is on it or below it. Then"),
      list(
        "a corner where the border goes from below to above counts once;",
        "a peak that only touches the ray counts twice or not at all;",
        "an edge that lies on the ray does not count.",
      ),
      code("Point in polygon, for any shape without crossings", `
static boolean inside(List<Point> polygon, Point p) {
  boolean in = false;
  for (int i = 0, j = polygon.size() - 1; i < polygon.size(); j = i++) {
    Point a = polygon.get(j), b = polygon.get(i);
    if (turn(a, b, p) == 0 && inBox(a, b, p)) return true;     // on the edge counts
    if ((a.y() > p.y()) != (b.y() > p.y())) {                  // edge passes p's height
      Point low = a.y() < b.y() ? a : b, high = low == a ? b : a;
      if (turn(low, high, p) > 0) in = !in;                    // and lies right of p
    }
  }
  return in;
}`),
      text("The program first asks if the point is on the edge itself. Then \"inside\" is the answer here. Decide this in your own program, and write it down."),
      text("For our path, (6, 3) and (7, 3) are inside, (0, 3) and (4, 6) are outside, and the corner C counts as inside."),
      text("The test looks at each edge once. With 1,000 edges and a million clicks, that is a lot. So first compare with the box around the shape. Most points are out already."),
      heading("Where you find this"),
      text("Every map program tests clicks this way. Delivery services ask if an address is in a zone. A printed circuit is checked for lines that cross. For the globe itself, use a library: the earth is not flat, and a line across the date line at 180 degrees surprises simple code."),
    ],
    check: {
      question: "Two segments lie on the same line, but there is a gap between them. What do the four turn tests give?",
      options: ["Four different values", "1 for all of them", "0 for all of them", "They throw an exception"],
      answer: 2,
      why: "All points are on one line, so nothing is left or right. Only the box test can say whether the segments touch.",
    },
  },
  {
    slug: "rubber-bands-and-nearest-pairs",
    title: "The rubber band and the closest pair",
    summary: "Find the outline of a cloud of points in three ways, and find its two closest points without comparing all pairs.",
    level: "advanced",
    minutes: 13,
    body: [
      text("Put nails in a board and stretch a rubber band around all of them. Let it go. The band now touches the outer nails only. This outline is called the convex hull. Convex means: without dents. We use the nine points and the `turn` test of the lesson before."),
      heading("Way 1: wrap it"),
      text("Start at the lowest point. Look for the point that has all others to its left, so the one farthest to the right. Go there. Repeat until you are back."),
      code("Wrapping, also called gift wrapping", `
static List<Point> wrap(List<Point> points) {
  Point start = Collections.min(points,
      Comparator.comparingLong(Point::y).thenComparingLong(Point::x));
  var h = new ArrayList<Point>();
  Point at = start;
  do {
    h.add(at);
    Point next = null;
    for (Point p : points) {
      if (p.equals(at)) continue;
      int t = next == null ? -1 : turn(at, next, p);
      if (t < 0 || t == 0 && dist(at, p) > dist(at, next)) next = p;     // more to the right
    }
    at = next;
  } while (at != null && !at.equals(start));
  return h;
}`),
      text("For each corner of the outline, the program looks at all points. With `h` corners, these are `n * h` steps. That is excellent for few corners and terrible if all points are on a circle."),
      heading("Way 2: walk and correct"),
      text("Take the closed path of the lesson before. Walk along it. At an outline without dents, against the clock, you always turn left. So whenever the last three points make a right turn or go straight, the middle one cannot belong to the outline. Remove it, and look again at the last three."),
      code("Walk along the path and remove dents", `
static List<Point> hull(List<Point> points) {
  var path = closedPath(points);
  var h = new ArrayList<Point>();
  for (Point p : path) {
    while (h.size() > 1 && turn(h.get(h.size() - 2), h.getLast(), p) <= 0) h.removeLast();
    h.add(p);
  }
  return h;
}`),
      text("For our points, the path is A B D C E F G I H. This is what happens:"),
      code("Plus means added, minus means removed", `
+A +B +D +C      -C  +E       C was a dent between D and E
+F               -F  +G       F was a dent between E and G
+I               -I  +H       I was a dent between G and H`),
      text("The outline is A, B, D, E, G, H. Is the turn from H back to A fine? Yes, the sort order guarantees it."),
      text("There is a loop inside a loop, but each point is added once and removed at most once. So the walk takes only about `2 * n` steps. The sorting before it, with `n log n`, is the main cost. This method is called the Graham scan."),
      heading("Way 3: throw away first"),
      text("In a large cloud, nearly all points are far inside. Find four points that are surely outside: the ones with the smallest and the largest `x + y` and `x - y`. Everything inside this four-sided shape can go."),
      text("In my test with 200,000 random points in a square, only 1,403 were left after this step. Then use way 2 for the rest."),
      code("200,000 random points in a square, 30 corners, one run", `
wrapping        28 ms
Graham scan    112 ms`),
      text("Here the wrapping wins, since 30 corners are few. For 20,000 points on a circle, where nearly all are corners, it needed 1,736 ms and the Graham scan 17 ms. So the Graham scan is the safe choice."),
      note("Can there be a method that is always faster than sorting? No. Put numbers `x` on the curve `y = x * x` as points. All of them are corners, and the outline gives them in sorted order. So a very fast hull would be a very fast sort."),
      heading("The closest pair"),
      text("Now a different question: which two points are nearest to each other? Comparing all pairs of 200,000 points means 20 thousand million distances. We can do better with \"divide and conquer\": cut the problem in halves, solve them, and join the answers."),
      steps(
        "Sort the points by x, and cut them in the middle.",
        "Find the smallest distance in the left half and in the right half. Call the smaller one `d`.",
        "A closer pair could still have one point on each side of the cut. Both must be nearer than `d` to the cutting line. So look only at this narrow strip.",
        "Go through the strip from bottom to top. Compare each point only with the points below it that are less than `d` lower.",
      ),
      text("Why is the last step quick? In each half, all points are at least `d` apart. So in a box of width `2 * d` and height `d`, there is room for only 8 points. Each point meets at most 7 others, however many are in the strip."),
      text("The strip must be sorted by y. Sorting it at each level would cost extra. But the recursion has the shape of merge sort. So let it sort by y on the way, as a by-product."),
      code("Closest pair, with merge sort inside", `
static double closest(List<Point> points) {
  var byX = points.toArray(new Point[0]);
  Arrays.sort(byX, Comparator.comparingLong(Point::x));
  return Math.sqrt(closest(byX, new Point[byX.length], 0, byX.length));
}
static double closest(Point[] a, Point[] spare, int l, int r) {    // square of the distance
  if (r - l < 2) return Double.MAX_VALUE;
  int m = (l + r) >>> 1;
  long middle = a[m].x();
  double best = Math.min(closest(a, spare, l, m), closest(a, spare, m, r));
  for (int i = l, j = m, k = l; k < r; k++)                        // merge by y
    spare[k] = j == r || i < m && a[i].y() <= a[j].y() ? a[i++] : a[j++];
  System.arraycopy(spare, l, a, l, r - l);
  int strip = l;                                                   // reuse spare as the strip
  for (int i = l; i < r; i++) {
    double dx = a[i].x() - middle;
    if (dx * dx >= best) continue;
    for (int j = strip - 1; j >= l; j--) {
      double dy = a[i].y() - spare[j].y();
      if (dy * dy >= best) break;                                  // too far below
      best = Math.min(best, dist(a[i], spare[j]));
    }
    spare[strip++] = a[i];
  }
  return best;
}`),
      text("The squares of the distances are compared. The root is only calculated once at the end. For 200,000 points this took about 0.2 seconds."),
      text("For our nine points, the answer is 2: the pair H and I."),
      heading("The map of nearest shops"),
      text("Think of all points as shops. Colour the land: each place gets the colour of its nearest shop. The borders form a pattern of cells, the Voronoi diagram. Connect two shops if their cells share a border, and you get a net of triangles, the Delaunay triangulation."),
      text("This net is small: it has fewer than `3 * n` lines. But it contains the closest pair, the nearest neighbour of each point, the outline of the cloud, and the cheapest net that connects all points. So for many questions about distance, build this net first and look only at its lines. Use a library for it, because the special cases are nasty. In Java, the JTS library has both."),
    ],
    check: {
      question: "In the walk along the path, the last two points and the new one make a right turn. What is removed?",
      options: ["The new point", "The middle one of the three", "The first point of the path", "All three"],
      answer: 1,
      why: "The middle point lies in a dent. A rubber band would jump over it. After removing it, look at the new last three points again.",
    },
  },
  {
    slug: "finding-things-near-you",
    title: "Finding things near you: grid, k-d tree and sweep line",
    summary: "Answer questions about places quickly: all points in a rectangle, the nearest point, and all lines that cross.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A map shows a million restaurants. You want those in the visible rectangle, or the nearest one. Sorting by x alone helps only half: a thin strip from north to south still holds thousands of points. We need an order in two directions."),
      heading("The grid: drawers of equal size"),
      text("Lay squares over the map. Each square has a drawer with its points. For a question, open only the drawers that touch the rectangle."),
      code("A grid with drawers in a hash map", `
static final class Grid {
  final int side; final Map<Long, List<Point>> cells = new HashMap<>();
  Grid(int side) { this.side = side; }
  private static long cell(int cx, int cy) { return (long) cx << 32 | cy & 0xffffffffL; }

  void add(Point p) {
    cells.computeIfAbsent(cell(Math.floorDiv(p.x(), side), Math.floorDiv(p.y(), side)),
        k -> new ArrayList<>()).add(p);
  }
  List<Point> range(int x1, int y1, int x2, int y2) {
    var out = new ArrayList<Point>();
    for (int cx = Math.floorDiv(x1, side); cx <= Math.floorDiv(x2, side); cx++)
      for (int cy = Math.floorDiv(y1, side); cy <= Math.floorDiv(y2, side); cy++)
        for (Point p : cells.getOrDefault(cell(cx, cy), List.of()))
          if (x1 <= p.x() && p.x() <= x2 && y1 <= p.y() && p.y() <= y2) out.add(p);
    return out;
  }
}`),
      text("In this lesson, a `Point` has two `int` values, x and y."),
      text("`Math.floorDiv` rounds down also for negative numbers, so -1 goes to drawer -1 and not to drawer 0."),
      text("How large should a square be? If it is too large, you look at many wrong points. If it is too small, you open many empty drawers. A good start: as many squares as points, or a few points per square."),
      text("The grid is simple and hard to beat if the points are spread evenly. But people live in towns. Then one drawer holds half of the points, and most are empty."),
      heading("The k-d tree: cuts that follow the points"),
      text("A k-d tree is a binary search tree that changes its question on each level. The first level asks for x, the second for y, the third for x again. Each point cuts its area into two parts. Where there are many points, there are many small areas. The letter k stands for the number of directions."),
      text("Example: add (7, 2), (3, 6), (9, 5), (4, 1)."),
      steps(
        "(7, 2) is the root and cuts by x.",
        "(3, 6) has a smaller x, so it goes to the low side. It cuts by y.",
        "(9, 5) goes to the high side and cuts by y.",
        "(4, 1): x is smaller than 7, so low. There, y 1 is smaller than 6, so low again.",
      ),
      code("A k-d tree with a nearest-point search", `
static final class KdTree {
  private static final class Node {
    final Point p; Node low, high;
    Node(Point p) { this.p = p; }
  }
  private Node root;

  void add(Point p) { root = add(root, p, true); }
  private static Node add(Node t, Point p, boolean useX) {
    if (t == null) return new Node(p);
    boolean lower = useX ? p.x() < t.p.x() : p.y() < t.p.y();
    if (lower) t.low = add(t.low, p, !useX); else t.high = add(t.high, p, !useX);
    return t;
  }
  Point nearest(int x, int y) { return nearest(root, x, y, true, null); }
  private static Point nearest(Node t, int x, int y, boolean useX, Point best) {
    if (t == null) return best;
    if (best == null || dist(t.p, x, y) < dist(best, x, y)) best = t.p;
    long gap = useX ? (long) x - t.p.x() : (long) y - t.p.y();     // signed, to the cut
    Node near = gap < 0 ? t.low : t.high, far = gap < 0 ? t.high : t.low;
    best = nearest(near, x, y, !useX, best);
    if (gap * gap < dist(best, x, y)) best = nearest(far, x, y, !useX, best);
    return best;
  }
  private static long dist(Point p, int x, int y) {
    long dx = p.x() - x, dy = p.y() - y;
    return dx * dx + dy * dy;
  }
}`),
      heading("The search for the nearest point"),
      text("Walk down as if you wanted to add your own place. You reach a good candidate early. On the way back, ask at each node: could there be something better on the other side of the cut? Only if the distance to the cut is smaller than the distance to the best point so far."),
      text("Imagine a circle around you through the best point. If the circle does not touch the cut, the whole other side can be skipped."),
      text("With a million random points, a search visited 38 nodes on average. A list would need a million."),
      text("The limits:"),
      list(
        "If the points arrive in sorted order, the tree is a chain. Shuffle them first, or build the tree from the middle.",
        "With many directions, for example 50, almost every circle touches almost every cut. Then the search is no better than a list. For such data, such as the number lists that describe texts in an AI search, one uses methods that find almost the nearest ones.",
      ),
      heading("All crossings at once: the sweep line"),
      text("A board has a million straight lines, some flat, some upright. Which of them cross? Comparing all pairs is too slow."),
      text("Move an imaginary flat line from the bottom to the top. It is called the sweep line. Only three things can happen:"),
      steps(
        "An upright segment begins: write down its x in a sorted tree.",
        "A flat segment is reached: all x in the tree between its ends are crossings.",
        "An upright segment ends: remove its x.",
      ),
      text("So a question about two directions became a row of questions about one direction. The events are only the ends of the segments, sorted by height."),
      code("All crossings of flat and upright segments", `
record Segment(int x1, int y1, int x2, int y2) {               // x1 <= x2, y1 <= y2
  boolean flat() { return y1 == y2; }
}
static List<String> crossings(List<Segment> all) {
  record Event(int y, int kind, int id) { }                    // 0 begin, 1 ask, 2 end
  var events = new ArrayList<Event>();
  for (int i = 0; i < all.size(); i++) {
    Segment s = all.get(i);
    if (s.flat()) events.add(new Event(s.y1(), 1, i));
    else { events.add(new Event(s.y1(), 0, i)); events.add(new Event(s.y2(), 2, i)); }
  }
  events.sort(Comparator.comparingInt(Event::y).thenComparingInt(Event::kind));
  var standing = new TreeMap<Integer, Set<Integer>>();         // x -> upright segments
  var found = new ArrayList<String>();
  for (Event e : events) {
    Segment s = all.get(e.id());
    if (e.kind() == 0) standing.computeIfAbsent(s.x1(), k -> new TreeSet<>()).add(e.id());
    else if (e.kind() == 2) standing.get(s.x1()).remove(e.id());
    else for (var ids : standing.subMap(s.x1(), true, s.x2(), true).values())
      for (int id : ids) found.add(e.id() + "x" + id);
  }
  return found;
}`),
      text("What if several events have the same height? Then the order decides whether touching counts as crossing. Here it does, so the order is: begin, ask, end. The program only looks for flat against upright. Two flat lines that lie on each other are not reported."),
      text("The cost is `n log n` plus one step for each crossing found. You cannot do better, since each crossing must be written down."),
      text("Slanted lines need the same idea with more care. The tree then holds the segments in their order from left to right, at the height of the sweep line. Before two segments cross, they must be neighbours. So test only neighbours, each time the tree changes. After a crossing, the two change places."),
      note("The sweep is a way of thinking that helps in many tasks: sort by one direction, and keep a small structure for the other one. \"How many meetings run at the same time?\" is the simplest case."),
      heading("Today"),
      list(
        "PostGIS, the map extension of PostgreSQL, uses an R-tree as its normal index. It groups boxes into larger boxes, so it also works for streets and areas, not only for points.",
        "Lucene, the search library in Elasticsearch and OpenSearch, stores numbers and places in a k-d tree that is made of blocks for the disk.",
        "Games use grids to find objects that may touch each other.",
      ),
    ],
    check: {
      question: "The best point so far is 5 away. The cut of a node is 8 away from you. What do you do with the other side of the cut?",
      options: ["Skip it completely", "Search it first", "Look only at its root", "Search it, but only half of it"],
      answer: 0,
      why: "Everything on the other side is at least 8 away. It cannot be better than 5.",
    },
  },
  {
    slug: "one-search-many-answers",
    title: "One graph search that becomes five algorithms",
    summary: "Write a single search whose priority rule turns it into five famous methods, then find weak points in a network.",
    level: "advanced",
    minutes: 12,
    body: [
      text("A graph is a set of things, called nodes, with connections, called edges: towns and roads, computers and cables. You may know many graph methods by name. This lesson shows that most of them are one program."),
      heading("Three kinds of nodes"),
      text("While you explore a graph, each node is in one of three groups:"),
      list(
        "done: you have been there;",
        "seen: a done node has an edge to it, but you have not been there yet;",
        "unknown: you have not heard of it.",
      ),
      text("Each step takes one node from \"seen\" to \"done\". Then its neighbours are seen, too. The only free choice is: which of the seen nodes comes next? Give each a number, its priority, and take the smallest."),
      code("One search for a table of edges", `
interface Rule { double priority(int from, int to, double weight, double[] value, int seen); }

record Result(int[] parent, double[] value, List<Integer> order) { }

static Result search(double[][] w, int start, Rule rule) {     // w[a][b] = 0: no edge
  int n = w.length, seen = 0;
  double[] value = new double[n];                // best priority known so far
  Arrays.fill(value, Double.POSITIVE_INFINITY);
  int[] parent = new int[n];
  Arrays.fill(parent, -1);
  boolean[] done = new boolean[n];
  var order = new ArrayList<Integer>();
  value[start] = 0;
  while (true) {
    int v = -1;
    for (int i = 0; i < n; i++)                  // the edge of the known world
      if (!done[i] && value[i] < Double.POSITIVE_INFINITY && (v < 0 || value[i] < value[v]))
        v = i;
    if (v < 0) return new Result(parent, value, order);
    done[v] = true; order.add(v);
    for (int t = 0; t < n; t++) {
      if (w[v][t] == 0 || done[t]) continue;
      double p = rule.priority(v, t, w[v][t], value, ++seen);
      if (p < value[t]) { value[t] = p; parent[t] = v; }
    }
  }
}`),
      text("Whenever a node gets a better priority, it also remembers from whom. These `parent` links form a tree. From any node, follow them back to the start."),
      heading("Five rules"),
      code("Only the rule changes", `
static final Rule WIDTH = (from, to, w, value, seen) -> seen;           // oldest first
static final Rule DEPTH = (from, to, w, value, seen) -> -seen;          // newest first
static final Rule CHEAP_NET = (from, to, w, value, seen) -> w;          // spanning tree
static final Rule SHORT_WAY = (from, to, w, value, seen) -> value[from] + w;`),
      list(
        "`WIDTH`: who was seen first goes first. This is breadth-first search. It finds ways with the fewest edges.",
        "`DEPTH`: who was seen last goes first. This is depth-first search.",
        "`CHEAP_NET`: the priority is the length of the edge. Always take the node that can be connected most cheaply. The result is the minimum spanning tree: the cheapest set of edges that connects all nodes. The method is known by the name Prim.",
        "`SHORT_WAY`: the priority is the whole way from the start. This is the method of Dijkstra for shortest ways.",
      ),
      text("The fifth rule is for maps. Add to `SHORT_WAY` the straight distance from the node to the goal. Then the search prefers nodes in the right direction, and stops when the goal is done. This is called A star. In that form the priority contains the guess, so you must keep the real length in a second array."),
      heading("Try them"),
      text("Six towns: A-B 4, A-C 2, B-C 1, B-D 5, C-D 8, C-E 10, D-E 2, D-F 6, E-F 3. Start at A."),
      code("Order of the visits, and from whom", `
WIDTH       A  B<A  C<A  D<B  E<C  F<D
DEPTH       A  C<A  E<C  F<E  D<F  B<D
CHEAP_NET   A  C<A  B<C  D<B  E<D  F<E     edges 2 + 1 + 5 + 2 + 3 = 13
SHORT_WAY   A  C<A  B<C  D<B  E<D  F<E     distances 0 2 3 8 10 13`),
      text("In this graph the last two give the same tree. That is luck. With a road A-F of length 9, the shortest way to F would use it, but the cheapest net would not."),
      note("`SHORT_WAY` is only right if no edge has a negative length. A node that is done will never be looked at again."),
      heading("Which queue?"),
      text("This program looks through all nodes to find the smallest priority. That costs `n * n` steps in total. If nearly every pair has an edge, the table is that large anyway, and nothing is better. If each node has few edges, as on road maps, use lists of neighbours and the indexed heap from the lesson about heaps. Then the cost is about `(nodes + edges) * log(nodes)`."),
      heading("Weak points"),
      text("Which node, if it fails, cuts the network into pieces? Such a node is called an articulation point. You could remove each node once and search again. One single depth-first search is enough."),
      text("Number the nodes in the order of the visits. The search builds a tree. If you meet an edge to a node that was visited before, it always connects two nodes on the same branch: one is an ancestor of the other. For each node, find the highest place that its part of the tree can reach with such an edge. If a child's part cannot get above node `v`, then everything there hangs only on `v`."),
      code("All articulation points in one search", `
static Set<Integer> cutPoints(List<List<Integer>> g) {
  int[] number = new int[g.size()];              // 0 = not visited yet
  var cut = new TreeSet<Integer>();
  int[] count = {0};
  for (int v = 0; v < g.size(); v++) if (number[v] == 0) visit(g, v, -1, number, count, cut);
  return cut;
}
static int visit(List<List<Integer>> g, int v, int parent, int[] number, int[] count,
                 Set<Integer> cut) {
  int highest = number[v] = ++count[0], children = 0;
  for (int t : g.get(v)) {
    if (t == parent) continue;
    if (number[t] != 0) highest = Math.min(highest, number[t]);    // a second way up
    else {
      children++;
      int reach = visit(g, t, v, number, count, cut);
      if (parent >= 0 && reach >= number[v]) cut.add(v);     // t's part cannot pass above v
      highest = Math.min(highest, reach);
    }
  }
  if (parent < 0 && children > 1) cut.add(v);                // rule for the start
  return highest;
}`),
      text("The start node is special, since nothing is above it. It is a weak point if it has two or more children in the tree."),
      text("Example: the triangle 0, 1, 2, then an edge 2-3, then the triangle 3, 4, 5, and an edge 5-6. The weak points are 2, 3 and 5."),
      heading("Who can reach whom?"),
      text("Now edges have a direction, as in \"module a uses module b\". You want to know all indirect uses, too. The complete list is called the transitive closure."),
      text("The idea fits in one sentence: if a reaches `via`, then a also reaches everything that `via` reaches. Do this for each node as `via`, one after the other. The method has the name Warshall."),
      code("Closure with one bit per answer", `
static BitSet[] closure(BitSet[] direct) {       // direct[a] holds b: edge from a to b
  int n = direct.length;
  var r = new BitSet[n];
  for (int i = 0; i < n; i++) r[i] = (BitSet) direct[i].clone();
  for (int via = 0; via < n; via++)
    for (int a = 0; a < n; a++)
      if (r[a].get(via)) r[a].or(r[via]);        // 64 answers in one step
  return r;
}`),
      text("A `BitSet` stores 64 answers in one machine word, and `or` handles them together. For 2,000 nodes, this took 95 ms. The order of the loops matters: `via` must be the outer one."),
    ],
    check: {
      question: "You change the rule from `value[from] + w` to `w`. What does the search find now?",
      options: ["The shortest ways from the start", "The cheapest set of edges that connects all nodes", "The ways with the fewest edges", "All weak points"],
      answer: 1,
      why: "With the edge length alone, each step connects the cheapest neighbour. The way back to the start no longer matters.",
    },
  },
  {
    slug: "pairs-that-fit",
    title: "Making pairs: most pairs, and pairs that last",
    summary: "Give as many people as possible a task they can do, and build pairs that nobody wants to leave.",
    level: "advanced",
    minutes: 10,
    body: [
      text("Two groups must be paired: people and tasks, trainees and places, taxis and guests. There are two different goals. Sometimes you want as many pairs as possible. Sometimes everybody has a list of wishes, and the pairs must last."),
      heading("Goal 1: as many pairs as possible"),
      text("Each person can do some of the tasks. Each person takes at most one, and each task needs only one person."),
      text("Going from person to person and taking the first free task is not good enough. Say that Ina can do 0 and 1, Bela only 0, and Cem 1 and 2. Ina takes 0. Then there is nothing for Bela."),
      text("But Ina could move to 1. So Bela asks for 0, Ina gives it up and takes 1. In general, a new person may push somebody out if that person finds something else, who may push out a third one, and so on. Such a chain is called an augmenting path, because it makes the number of pairs larger by one."),
      code("As many pairs as possible", `
static int[] assign(List<List<Integer>> can, int tasks) {      // can.get(person) = tasks
  int[] person = new int[tasks];                 // who has the task, -1 = nobody
  Arrays.fill(person, -1);
  for (int p = 0; p < can.size(); p++) place(can, p, person, new boolean[tasks]);
  return person;
}
static boolean place(List<List<Integer>> can, int p, int[] person, boolean[] tried) {
  for (int t : can.get(p)) {
    if (tried[t]) continue;
    tried[t] = true;
    if (person[t] < 0 || place(can, person[t], person, tried)) {   // free, or can be freed
      person[t] = p;
      return true;
    }
  }
  return false;
}`),
      steps(
        "For each person, try all tasks of this person.",
        "If the task is free, take it.",
        "If not, ask its owner to move, with the same method.",
        "The list `tried` makes sure that each task is asked only once per search.",
      ),
      text("For our three people, the result is: task 0 goes to Bela, 1 to Ina, 2 to Cem."),
      text("Can it be that no chain exists, but a better solution does? No. That is the beautiful fact behind this method: if the number of pairs is not the largest possible, there is always such a chain. I also compared the program with a search through all possibilities for thousands of small random cases."),
      text("The cost is at most the number of people times the number of \"can do\" entries. For very large cases, a method called Hopcroft-Karp searches many chains at once."),
      text("The same problem can be written as a flow: water runs from a source to each person, from there to the tasks, and to a drain. Each pipe has room for one unit. That is good to know when the rules get harder, for example if a person can do two tasks."),
      heading("Goal 2: pairs that last"),
      text("Now there are three trainees and three places. Everybody has ranked all of the other side."),
      code("Wishes, best first", `
trainee 0:  places 0 1 2       place 0:  trainees 1 2 0
trainee 1:  places 0 2 1       place 1:  trainees 0 2 1
trainee 2:  places 1 0 2       place 2:  trainees 2 0 1`),
      text("A solution is called stable if there are no two that would both rather have each other than what they got. If such a pair exists, they will make a private deal, and the plan falls apart."),
      text("Trying to repair unstable pairs one by one may run in circles. A method with offers always works. It is known by the names Gale and Shapley."),
      steps(
        "A trainee without a place asks the best place on the list that was not asked yet.",
        "A free place says \"maybe\".",
        "A place that already has somebody keeps the better one of the two, and sends the other away.",
        "Whoever was sent away asks the next place on the list.",
      ),
      code("Stable pairs with offers", `
static int[] stable(int[][] wish, int[][] rank) {   // wish[a] = places, best first
  int n = wish.length;                              // rank[b][a] = 0 is b's favourite
  int[] next = new int[n], holder = new int[n];     // holder[b] = applicant kept by b
  Arrays.fill(holder, -1);
  for (int first = 0; first < n; first++) {
    int a = first;
    while (a >= 0) {
      int b = wish[a][next[a]++];                   // best place not asked yet
      if (holder[b] < 0 || rank[b][a] < rank[b][holder[b]]) {
        int sentAway = holder[b];
        holder[b] = a;
        a = sentAway;                               // -1: nobody is left over
      }
    }
  }
  return holder;
}`),
      text("The table `rank` answers at once which of two trainees a place likes more. It is made once from the lists: `rank[place][trainee]` is the position on the list."),
      text("Follow it:"),
      code("Six questions", `
0 asks 0: maybe
1 asks 0: place 0 likes 1 more, so 0 is sent away
0 asks 1: maybe
2 asks 1: place 1 likes 0 more, so 2 is sent away
2 asks 0: place 0 likes 1 more, so 2 is sent away
2 asks 2: maybe           no one is left`),
      text("The result: 0 has place 1, 1 has place 0, and 2 has place 2."),
      heading("Why it works"),
      list(
        "It ends: nobody asks a place twice, so there are at most `n * n` questions. For 1,000 on each side with random lists, I counted about 7,400 on average.",
        "It is stable: suppose that a trainee likes another place more. Then this place was asked and said no, now or later. So it has somebody it likes more. From question to question, a place only gets better.",
      ),
      text("This program checks a finished plan:"),
      code("Is a plan stable?", `
static boolean isStable(int[][] wish, int[][] rank, int[] holder) {
  for (int b = 0; b < holder.length; b++)
    for (int other : wish[holder[b]]) {             // places that this applicant likes more
      if (other == b) break;
      if (rank[other][holder[b]] < rank[other][holder[other]]) return false;
    }
  return true;
}`),
      heading("Who asks has the advantage"),
      text("Take lists that go in a ring: trainee 0 wants 0, 1, 2, trainee 1 wants 1, 2, 0, trainee 2 wants 2, 0, 1. The places like it exactly the other way: each one ranks last the trainee who likes it most."),
      text("If the trainees ask, each gets the first wish, and each place gets its last one. If the places ask, it is the other way round. Both plans are stable. In general, the side that asks gets the best result that is possible in any stable plan, and the other side the worst."),
      note("So \"a fair algorithm\" is not enough as an answer. Ask who makes the offers."),
      text("The yearly placement of young doctors in the USA works on this principle, with the applicants asking. It had to be extended for couples and for hospitals with several places."),
    ],
    check: {
      question: "A place has said \"maybe\" to a trainee. What can happen later?",
      options: ["Nothing, the pair is fixed", "It can send the trainee away if one comes that it likes more", "The trainee can ask another place for something better", "The place can ask a trainee"],
      answer: 1,
      why: "\"Maybe\" is only fixed when nobody is left who still asks. Trainees move down their lists, places move up.",
    },
  },
  {
    slug: "algorithms-without-a-program",
    title: "Algorithms made of wires: networks and beating hearts",
    summary: "Sort with a fixed pattern of small boxes, test it with zeros and ones, and multiply a matrix in a row of cells.",
    level: "advanced",
    minutes: 11,
    body: [
      text("A normal program looks at the data and decides what to do next. A circuit cannot do that. Its wires are fixed. The same is true for a graphics card with thousands of small processors: they are fast only if all do the same steps. So we need algorithms whose steps do not depend on the data."),
      heading("The compare box"),
      text("The only part is a box with two wires going in and two going out. The smaller number leaves on the upper wire, the larger one on the lower wire. A plan of such boxes that sorts every input is called a sorting network."),
      text("For four numbers on the wires 0 to 3, five boxes are enough:"),
      code("Boxes, written as pairs of wires", `
step 1:  (0, 1)  (2, 3)
step 2:  (0, 2)  (1, 3)
step 3:  (1, 2)`),
      text("Try `8 3 5 1`. Step 1 gives `3 8 1 5`. Step 2 compares 3 with 1 and 8 with 5: `1 5 3 8`. Step 3 compares 5 with 3: `1 3 5 8`."),
      text("Boxes in the same step share no wire, so they can work at the same moment. So the time depends on the number of steps, not on the number of boxes."),
      heading("How to be sure"),
      text("Four numbers have 24 orders. Sixteen numbers have 20 million millions. Nobody can test all of them. There is a wonderful shortcut: if a network sorts every input that contains only zeros and ones, it sorts everything. This is the zero-one principle."),
      text("Why? Suppose that some input comes out wrong, with a larger number above a smaller one. Replace every number by 1 if it is at least as large as the larger of the two, and by 0 otherwise. The boxes work the same way on these zeros and ones, and there is a 1 above a 0 at the end. So a wrong network always fails for some zeros and ones."),
      code("A network for any power of two, and its test", `
static List<int[]> oddEvenMergeSort(int n) {     // the list of boxes, n = power of two
  var boxes = new ArrayList<int[]>();
  for (int p = 1; p < n; p *= 2)
    for (int k = p; k > 0; k /= 2)
      for (int j = k % p; j + k < n; j += 2 * k)
        for (int i = 0; i < Math.min(k, n - j - k); i++)
          if ((i + j) / (2 * p) == (i + j + k) / (2 * p))
            boxes.add(new int[] {i + j, i + j + k});
  return boxes;
}
static boolean sortsEverything(int n, List<int[]> boxes) {     // test only 0s and 1s
  for (int bits = 0; bits < 1 << n; bits++) {
    int v = bits;
    for (int[] b : boxes)                        // a 1 above a 0 changes places
      if ((v >> b[0] & 1) == 1 && (v >> b[1] & 1) == 0) v ^= 1 << b[0] | 1 << b[1];
    int ones = Integer.bitCount(v);
    if (v != ((1 << ones) - 1) << (n - ones)) return false;
  }
  return true;
}`),
      text("The first method makes the plan. Its idea is merge sort: sort both halves, then merge them with a fixed pattern. For 4, 8 and 16 wires it needs 5, 19 and 63 boxes. The second method tests all patterns of zeros and ones. I removed the last box each time, and the test found the mistake."),
      heading("Bitonic sort"),
      text("A second pattern is more regular. A row is called bitonic if it goes up and then down, for example `2 4 9 7`. If you cut such a row and exchange the two pieces, as in `9 7 2 4`, it still counts as bitonic. Compare the first half with the second half, place by place. Then both halves are bitonic again, and everything on the left is not larger than anything on the right. Repeat this in the halves."),
      code("Bitonic sort: always the same steps", `
static void bitonicSort(int[] a) {               // length must be a power of two
  int n = a.length;
  for (int part = 2; part <= n; part *= 2)       // sorted parts of this length
    for (int gap = part / 2; gap > 0; gap /= 2) {
      for (int i = 0; i < n; i++) {              // all these boxes may work at once
        if ((i & gap) != 0) continue;            // i is the upper wire of a box
        boolean up = (i & part) == 0;            // every second part is sorted downwards
        if ((a[i] > a[i + gap]) == up) { int t = a[i]; a[i] = a[i + gap]; a[i + gap] = t; }
      }
    }
}`),
      code("7 2 9 4 1 8 3 6, step by step", `
2 7 9 4 1 8 6 3      pairs, up and down in turn
2 4 9 7 6 8 1 3
2 4 7 9 8 6 3 1      four up, four down: this is bitonic
2 4 3 1 8 6 7 9      compared at distance 4
2 1 3 4 7 6 8 9      at distance 2
1 2 3 4 6 7 8 9      at distance 1`),
      text("For 1,024 numbers there are 55 steps with 512 boxes each. That is more work in total than a normal sort. But with 512 workers, only the 55 steps count."),
      text("Such sorts are used on graphics cards, and in libraries for the last few numbers of a part, because no jump depends on the data. For the same reason they appear in security code: the time does not betray anything about the values."),
      heading("The perfect shuffle"),
      text("Cut a row of cards in the middle and mix the halves, always one from each side: `0 1 2 3 4 5 6 7` becomes `0 4 1 5 2 6 3 7`. After three shuffles, the eight cards are back at their places. With 2 to the power `k` cards, it takes `k` shuffles."),
      text("A single fixed wiring of this kind, used again and again, brings all the pairs together that a merge or a Fourier transform needs. The price is long wires that cross each other."),
      heading("Cells that only talk to their neighbours"),
      text("Long wires are slow. In a systolic array, each cell is connected only to the cells beside it. The name comes from the heartbeat: with each beat, data moves one cell further."),
      text("Here is the product of a matrix and a vector. The vector moves to the right through a row of cells. The sums move to the left. The numbers of the matrix come from above, each at exactly the right moment."),
      text("In each beat, a cell does only this: take the sum from the right, add \"number from above times number from the left\", and give the sum to the left."),
      code("A simulation of the cells", `
static int[] systolic(int[][] m, int[] v) {      // m times v in 4n - 3 steps
  int n = v.length, cells = 2 * n - 1;
  int[] x = new int[cells], sum = new int[cells], out = new int[n];
  for (int step = 0; step < 4 * n - 3; step++) {
    for (int c = cells - 1; c > 0; c--) x[c] = x[c - 1];         // vector moves right
    x[0] = step % 2 == 0 && step / 2 < n ? v[step / 2] : 0;
    for (int c = 0; c < cells - 1; c++) sum[c] = sum[c + 1];     // sums move left
    sum[cells - 1] = 0;
    for (int c = 0; c < cells; c++) {                            // each cell: one product
      int j = (step - c) / 2, i = c + j - (n - 1);
      if (step < c || (step - c) % 2 != 0 || j >= n || i < 0 || i >= n) continue;
      sum[c] += m[i][j] * x[c];                                  // m[i][j] comes from above
    }
    if (step % 2 == 0 && step >= 2 * n - 2) out[step / 2 - (n - 1)] = sum[0];
  }
  return out;
}`),
      text("For a matrix of size `n`, there are `2 * n - 1` cells and `4 * n - 3` beats. A normal program needs `n * n` multiplications one after the other. For the rows `2 0 1`, `1 3 -1`, `0 4 2` and the vector `5 2 3`, the results 13, 8 and 14 come out of the left cell, one in every second beat."),
      text("The clever part is the timetable, not the cell. Today this old idea earns money: the matrix unit of Google's TPU chips is a systolic array, with 128 by 128 or 256 by 256 cells, depending on the generation. Each number is read once from the slow memory and then used many times on its way."),
      note("More workers do not help if they wait for data. When you plan parallel work, draw first who needs which number and when."),
    ],
    check: {
      question: "A network with 8 wires sorts all 256 inputs of zeros and ones. What do you know?",
      options: ["It sorts most inputs", "It sorts every input", "It sorts only small numbers", "It is the fastest network"],
      answer: 1,
      why: "That is the zero-one principle. It says nothing about whether fewer boxes would also do.",
    },
  },
  {
    slug: "the-best-mix",
    title: "The best mix under limits: the simplex method",
    summary: "Describe a planning question with lines and limits, walk from corner to corner, and read what each limit is worth.",
    level: "advanced",
    minutes: 10,
    body: [
      text("A small bakery makes bread and cakes. How many of each bring the most money today? Such questions have a common form: some amounts to choose, limits that are sums of them, and one sum that shall be as large as possible. This is called linear programming. The word programming means planning here. \"Linear\" means that twice as much costs twice as much, with no products such as bread times cakes."),
      heading("Write the question down"),
      text("One batch of bread earns 5, one batch of cakes earns 4. Let x be the batches of bread and y the batches of cakes."),
      code("The plan of the bakery", `
largest  5x + 4y
oven:    x +  y <= 8       hours
flour:   3x +  y <= 18     kilos
sugar:         y <= 6      batches of cakes at most
x and y are not negative`),
      heading("Look at the picture first"),
      text("Each limit is a straight line that cuts off a part of the plane. What is left is an area with straight sides and corners. In our case the corners are (0, 0), (6, 0), (5, 3), (2, 6) and (0, 6)."),
      text("All plans that earn the same lie on a slanted line. Push this line outwards until it touches the area for the last time. It touches at a corner, or along a whole side that has two corners. So the best plan is always at a corner, and we only need to look at corners."),
      code("Money at the corners", `
(0, 0)   0
(6, 0)  30
(5, 3)  37     the best
(2, 6)  34
(0, 6)  24`),
      text("With 50 amounts and 100 limits, there may be more corners than anybody can count. The simplex method does not visit all of them. It walks from a corner to a neighbour that is not worse. The area has no hollows, so if no neighbour is better, the corner is the best of all."),
      heading("The table"),
      text("A computer needs no picture. First, turn each limit into an equation with a new amount: what is left over. For the oven: `x + y + r1 = 8`. This rest is called a slack. At a corner, some amounts are zero. We start with x = 0 and y = 0, so the rests are 8, 18 and 6."),
      text("Each step does this:"),
      steps(
        "Find an amount that is zero now but would bring money. In the table, it is a column with a negative number in row 0.",
        "Raise it. Each row says how far you can go: right side divided by the number in this column. The smallest answer wins, because that limit stops us first.",
        "Exchange the two: the raised amount gets this row, and the rest of that limit becomes zero. This is a pivot. Subtract the row from all others so that the column is empty there.",
        "Stop when no number in row 0 is negative.",
      ),
      code("The whole simplex method", `
/** Largest c*x with A*x <= b and x >= 0; all b must be >= 0. Returns x and the value. */
static double[] maximise(double[][] A, double[] b, double[] c) {
  int m = b.length, n = c.length, last = n + m;
  double[][] t = new double[m + 1][last + 1];    // row 0 is the goal
  int[] basis = new int[m + 1];                  // which variable each row stands for
  for (int j = 0; j < n; j++) t[0][j] = -c[j];
  for (int i = 1; i <= m; i++) {
    System.arraycopy(A[i - 1], 0, t[i], 0, n);
    t[i][n + i - 1] = 1;                         // the slack of this rule
    t[i][last] = b[i - 1];
    basis[i] = n + i - 1;
  }
  while (true) {
    int q = 0;
    while (q < last && t[0][q] > -1e-9) q++;     // first column that still helps
    if (q == last) break;                        // none: this is the best corner
    int p = 0;
    for (int i = 1; i <= m; i++) {               // the row that stops us first
      if (t[i][q] < 1e-9) continue;
      double d = p == 0 ? -1 : t[i][last] / t[i][q] - t[p][last] / t[p][q];
      if (d < -1e-12 || d <= 1e-12 && basis[i] < basis[p]) p = i;
    }
    if (p == 0) throw new ArithmeticException("no limit: the value can grow forever");
    pivot(t, p, q);
    basis[p] = q;
  }
  double[] x = new double[n + 1];
  for (int i = 1; i <= m; i++) if (basis[i] < n) x[basis[i]] = t[i][last];
  x[n] = t[0][last];
  return x;
}
static void pivot(double[][] t, int p, int q) {
  double v = t[p][q];
  for (int k = 0; k < t[p].length; k++) t[p][k] /= v;
  for (int i = 0; i < t.length; i++) {
    if (i == p) continue;
    double u = t[i][q];
    for (int k = 0; k < t[i].length; k++) t[i][k] -= u * t[p][k];
  }
}`),
      text("Follow it for the bakery. First, x may rise: the oven allows 8 / 1 = 8, the flour allows 18 / 3 = 6. Flour stops us at x = 6, with 30 earned. Now y may rise, while x falls a little, because both need flour. The oven stops us at y = 3, and x is 5. The value is 37, and row 0 has no negative number left."),
      code("Row 0 after each step: x, y, three rests, value", `
-5     -4      0      0      0  |   0
 0     -2.33   0      1.67   0  |  30
 0      0      3.50   0.50   0  |  37`),
      heading("What a limit is worth"),
      text("The numbers in the last row 0 are a present. Under the rest of the oven stands 3.5: one more hour in the oven would bring 3.5 more. One more kilo of flour would bring 0.5. More sugar brings nothing, since it is not used up. These are called shadow prices. They are valid only for small changes, until another limit gets in the way."),
      note("If somebody offers you an extra hour of oven for 3, take it. For 4, do not."),
      heading("Traps"),
      list(
        "No limit: if no row stops the rise, the money could grow forever. In real life, that means a limit was forgotten. The program says so.",
        "Running in a circle: sometimes a step changes the table but not the corner. With an unlucky choice, the method returns to an old table. The rule of Bland prevents this: if several columns or rows are possible, always take the one whose amount has the smallest number. The program does it for both.",
        "Start: our program needs limits with a right side of at least 0, so that (0, 0) is allowed. Otherwise, a first run must search for some allowed corner.",
        "Whole numbers: if the answer is 5.4 trucks, rounding can be wrong or not allowed. Whole-number planning is much harder. Solvers combine this method with the search tree from the last lesson of this course.",
      ),
      text("There are artificial examples in which the walk visits a huge number of corners. In practice, the number of steps usually stays near the number of limits. A second family, interior point methods, goes through the middle of the area instead."),
      heading("Today"),
      text("Do not use your own simplex for real plans: rounding errors and large tables with mostly zeros need care. HiGHS is a free solver, and SciPy in Python uses it for `linprog`. OR-Tools has several solvers and can be used from Java. Your work is the model: which amounts, which limits, which goal. Routes, shifts, mixtures and energy plans are solved this way."),
    ],
    check: {
      question: "All numbers in row 0 are zero or positive. What does this mean?",
      options: ["The question has no solution", "The value can grow forever", "This corner is the best one", "The method runs in a circle"],
      answer: 2,
      why: "No amount that is zero now would bring more money. So no neighbour corner is better, and then no other point is either.",
    },
  },
  {
    slug: "the-best-order",
    title: "The best order: brackets, search trees and packing",
    summary: "Fill a table from small parts to large ones to find the cheapest order, the best tree, and the best way to pack.",
    level: "advanced",
    minutes: 10,
    body: [
      text("Some problems have a huge number of solutions, but these are built from few different parts. Then solve each part once, write the answer into a table, and build larger parts from it. This is called dynamic programming. Here are three useful cases with one thing in common: the program also remembers how it got the answer."),
      heading("Where to put the brackets"),
      text("A matrix is a table of numbers. To multiply one with 10 rows and 40 columns by one with 40 rows and 5 columns, you need 10 * 40 * 5 = 2,000 multiplications of numbers. For a chain A * B * C * D, you may choose which product comes first. The result is the same, but the work is not."),
      text("Say A is 10 by 40, B is 40 by 5, C is 5 by 30, and D is 30 by 6."),
      list(
        "From left to right: 2,000 + 1,500 + 1,800 = 5,300.",
        "From right to left: 900 + 1,200 + 2,400 = 4,500.",
        "The middle last, (AB)(CD): 2,000 + 900 + 300 = 3,200.",
      ),
      text("How to find the best one without trying all? Think about the last multiplication. It joins a left part and a right part. Whatever the cut is, both parts must be done in their own best way. So first compute the best for all pairs, then for all groups of three, then for four."),
      code("The table for our example", `
pairs:   AB 2000    BC 6000    CD 900
threes:  ABC = min(0 + 6000 + 12000, 2000 + 0 + 1500) = 3500
         BCD = min(0 + 900 + 1200,   6000 + 0 + 7200) = 2100
all:     min(A|BCD 2100 + 2400,  AB|CD 2900 + 300,  ABC|D 3500 + 1800) = 3200`),
      code("Cheapest order, and the brackets", `
static int[][] cheapest(int[] size, int[][] split) {     // matrix i: size[i] x size[i + 1]
  int n = size.length - 1;
  int[][] cost = new int[n][n];                  // cost[i][j]: matrices i to j together
  for (int len = 2; len <= n; len++)
    for (int i = 0; i + len <= n; i++) {
      int j = i + len - 1;
      cost[i][j] = Integer.MAX_VALUE;
      for (int k = i; k < j; k++) {              // last step: (i..k) times (k+1..j)
        int c = cost[i][k] + cost[k + 1][j] + size[i] * size[k + 1] * size[j + 1];
        if (c < cost[i][j]) { cost[i][j] = c; split[i][j] = k; }
      }
    }
  return cost;
}
static String brackets(int[][] split, int i, int j) {
  if (i == j) return String.valueOf((char) ('A' + i));
  int k = split[i][j];
  return "(" + brackets(split, i, k) + brackets(split, k + 1, j) + ")";
}`),
      text("The table `split` stores the best cut. With it, `brackets` writes the answer `((AB)(CD))`. For `n` matrices, the table has about `n * n / 2` cells, and each needs up to `n` steps. So the cost grows with the cube of `n`. The number of possible brackets grows much faster: for 20 matrices it is more than a thousand million."),
      text("Databases have the same question: in which order shall five tables be joined? PostgreSQL, for example, fills such a table of best partial plans as long as the number of tables is small."),
      heading("The best search tree when you know the questions"),
      text("A balanced tree is fair to all keys. But if half of all searches ask for the same word, that word should be on top. Suppose you know how often each key is asked:"),
      code("Searches per minute", `
bus 6    car 1    jet 2    tram 5    van 3`),
      text("For each key, multiply \"how often\" by its level. The root has level 1. The sum over all keys is the cost of the tree. The keys must keep their alphabetical order, so you cannot simply put the most frequent key on top."),
      text("Think about the root this time. If `tram` is the root, the keys before it form the best left tree, and the keys after it the best right tree. All searches in this group pass the root, so add the sum of all numbers once."),
      code("The cost of the best tree", `
static int bestTree(int[] often, int[][] root) {         // often[i]: searches for key i
  int n = often.length;
  int[][] cost = new int[n + 2][n + 1];                  // cost[i][j]: keys i to j - 1
  for (int len = 1; len <= n; len++)
    for (int i = 0; i + len <= n; i++) {
      int j = i + len, all = 0;
      for (int k = i; k < j; k++) all += often[k];       // every search passes the root
      cost[i][j] = Integer.MAX_VALUE;
      for (int k = i; k < j; k++) {
        int c = cost[i][k] + cost[k + 1][j] + all;
        if (c < cost[i][j]) { cost[i][j] = c; root[i][j] = k; }
      }
    }
  return cost[0][n];
}`),
      code("The best tree, cost 33", `
tram                    5 * 1
  bus                   6 * 2
    (right) jet         2 * 3
      (left) car        1 * 4
  van                   3 * 2`),
      text("The most frequent key is not the root here. It has been proven that the best root of a group always lies between the best roots of its two neighbours in the table. With this fact, the cost sinks from `n * n * n` to `n * n`."),
      text("In practice, you rarely know the numbers before, and they change. Then a hash map or a normal balanced tree is better. But the same table is useful for fixed lists, such as the words of a language in a small device."),
      heading("Packing with a list of what is inside"),
      text("A box has room for 13. You have as many as you like of three things: mugs (size 3, value 4), lamps (size 5, value 8) and vases (size 7, value 11). What do you put in?"),
      text("Fill a row: for each room from 0 to 13, the best value. When you allow a new kind, ask for each room: is it better to put in one of these, and fill the rest in the best way known so far?"),
      code("Packing, with the list", `
static List<String> pack(int room, String[] name, int[] size, int[] value) {
  int[] best = new int[room + 1], last = new int[room + 1];
  Arrays.fill(last, -1);
  for (int j = 0; j < size.length; j++)
    for (int r = size[j]; r <= room; r++)                // upwards: a kind may repeat
      if (best[r - size[j]] + value[j] > best[r]) {
        best[r] = best[r - size[j]] + value[j]; last[r] = j;
      }
  var taken = new ArrayList<String>();
  for (int r = room; last[r] >= 0; r -= size[last[r]]) taken.add(name[last[r]]);
  taken.add("value " + best[room]);
  return taken;
}`),
      text("The array `last` stores which thing went in last. To get the list, start with the full room, take out that thing, look at the smaller room, and go on. The answer is lamp, lamp, mug with the value 20."),
      text("One detail changes the meaning. The inner loop goes upwards, so a thing may be used again. If there is only one of each kind, the loop must go downwards. Then `best[r - size[j]]` is still the value from before this kind was allowed. But in that case, one `last` for each room is not enough to get the list: keep a table with one row for each kind."),
      text("Would it not be simpler to always take the thing with the most value for its size? For room 12, this takes two lamps with value 16. A lamp and a vase bring 19."),
      note("The cost is kinds times room. For room 13 that is nothing. For a room of ten thousand million bytes, the row does not fit into memory. The size of the numbers counts here, not only how many there are."),
      heading("How to find such tables yourself"),
      steps(
        "Look at a finished solution and ask about its last decision: the last multiplication, the root, the last thing in the box.",
        "Name the smaller questions that are left after it.",
        "Check that these do not disturb each other.",
        "Fill the table from small to large, and store each decision.",
      ),
    ],
    check: {
      question: "Why does `cheapest` first compute all short groups and then the longer ones?",
      options: ["Short groups are cheaper to multiply", "The cost of a long group is made from the costs of shorter groups inside it", "The brackets must be printed from left to right", "It needs less memory"],
      answer: 1,
      why: "When a group of four is computed, the best costs of all its parts must already be in the table.",
    },
  },
  {
    slug: "round-trips-and-hard-questions",
    title: "Round trips: search with a brake, and good enough",
    summary: "Try all orders, cut off hopeless branches with a bound, improve a tour quickly, and know when to stop looking.",
    level: "advanced",
    minutes: 10,
    body: [
      text("A delivery van must visit 20 customers and come back. Which order is the shortest? This is the travelling salesperson problem. It sounds harmless. But nobody knows a method that is always exact and always fast, and most experts believe that there is none."),
      heading("All orders"),
      text("Start with the simplest method. An order of things is called a permutation. To make all of them: put each thing in the first place once, and make all orders of the rest behind it."),
      code("All orders of a list", `
static void permutations(int[] a, int k, java.util.function.Consumer<int[]> use) {
  if (k == a.length) { use.accept(a); return; }
  for (int i = k; i < a.length; i++) {
    swap(a, k, i);
    permutations(a, k + 1, use);
    swap(a, k, i);
  }
}`),
      text("`swap` exchanges two places of the array. The second `swap` brings the array back, so that the next round starts from the same state. This principle, \"change, go deeper, undo\", is called backtracking. For the list `0 1 2`, the program gives 012, 021, 102, 120, 210, 201."),
      text("For a round trip, the first town can stay fixed. With 20 towns, there remain 19! orders, which is more than 100,000 million million. Even with a thousand million orders per second, it would take almost four years."),
      heading("Cut off what cannot win"),
      text("While you build a tour town by town, you know the length so far. Suppose the best complete tour until now has length 90, and your half-finished one has 95 already. Then stop here. All its thousands of endings are worse, too."),
      text("Better: also ask what the rest costs at least. If \"so far\" plus \"at least for the rest\" is not below the best, stop. Such a number is called a lower bound, and the whole method is called branch and bound."),
      code("Search with a brake", `
static final class Best { double length = Double.POSITIVE_INFINITY; int[] tour; }

static void go(double[][] d, int[] tour, int done, double soFar, Best best) {
  int n = tour.length, at = tour[done - 1];
  if (done == n) {
    double all = soFar + d[at][tour[0]];
    if (all < best.length) { best.length = all; best.tour = tour.clone(); }
    return;
  }
  if (soFar + rest(d, tour, done) >= best.length) return;      // cannot win any more
  var left = new ArrayList<Integer>();
  for (int i = done; i < n; i++) left.add(tour[i]);
  left.sort(Comparator.comparingDouble(t -> d[at][t]));        // near towns first
  for (int t : left) {
    int i = done; while (tour[i] != t) i++;
    swap(tour, done, i);
    go(d, tour, done + 1, soFar + d[at][t], best);
    swap(tour, done, i);                                       // leave all as it was
  }
}`),
      text("Two things make it fast:"),
      list(
        "A good first solution. The program tries near towns first, so it soon has a decent tour to compare with.",
        "A bound that is close to the truth. If the bound is too low, little is cut. If it is too high, it is wrong, and the best tour could be lost.",
      ),
      text("What is a good bound? The rest of the tour goes from the last town through all open towns to the first one. So it connects all of them. The cheapest set of edges that connects them is the minimum spanning tree, and it can never be longer than the rest of the tour."),
      code("The cheapest net as a bound", `
static double rest(double[][] d, int[] tour, int done) {
  // cheapest net over: the last town, all open towns, the first town
  int n = tour.length;
  double[] near = new double[n + 1];
  Arrays.fill(near, Double.POSITIVE_INFINITY);
  boolean[] in = new boolean[n + 1];
  near[done - 1] = 0;
  double sum = 0;
  for (int round = done - 1; round <= n; round++) {            // Prim, places done-1 to n
    int v = -1;
    for (int i = done - 1; i <= n; i++) if (!in[i] && (v < 0 || near[i] < near[v])) v = i;
    in[v] = true; sum += near[v];
    for (int i = done - 1; i <= n; i++)
      if (!in[i]) near[i] = Math.min(near[i], d[tour[v % n]][tour[i % n]]);
  }
  return sum;
}`),
      text("On random points, I counted the calls of `go`, as an average of five tries:"),
      code("Measured with random towns", `
towns     calls
10        3,868
12        5,309
15       14,809
20      661,258      about 0.7 seconds`),
      text("So 20 towns are no problem now. But the growth remains: each few towns more multiply the time. The bound moves the wall, it does not remove it."),
      text("This principle also solves other hard questions: whole-number planning, timetables, packing. One of the largest tours that were ever proven to be the shortest has 85,900 points of a computer chip. That was in 2006. It used linear programming for very sharp bounds."),
      heading("Good enough, and fast"),
      text("Often nobody needs the very best. Take any tour and improve it. If two edges cross, take both out and connect the four ends in the other way. The tour gets shorter, because the direct ways of a crossing are always shorter than the two diagonals."),
      text("In the array, this means turning a part of the tour around. The method is called 2-opt."),
      code("Turn parts around until nothing helps", `
static void untangle(double[][] d, int[] t) {
  int n = t.length;
  for (boolean better = true; better; ) {
    better = false;
    for (int i = 0; i < n - 1; i++)
      for (int j = i + 2; j < n; j++) {
        int a = t[i], b = t[i + 1], c = t[j], e = t[(j + 1) % n];
        if (a == e) continue;
        if (d[a][c] + d[b][e] < d[a][b] + d[c][e] - 1e-9) {    // two other edges are shorter
          for (int l = i + 1, r = j; l < r; l++, r--) swap(t, l, r);
          better = true;
        }
      }
  }
}`),
      text("The four towns are `a`, `b`, `c` and `e`. The old edges are a-b and c-e, the new ones a-c and b-e. The part from b to c is run through backwards. The program does not look for crossings. It only asks if the new edges are shorter, so it finds other improvements as well."),
      text("In 200 tests with 12 towns, the starting order was on average 2.05 times as long as the best tour. After 2-opt, it was 1.011 times as long. That is one percent more, for almost no work."),
      text("The end result is only a local best: no single exchange helps any more, but another tour may still be better. You can start several times from different orders and keep the best."),
      heading("A guarantee"),
      text("2-opt promises nothing. There is a simple method that does, if the direct way is never longer than a detour:"),
      steps(
        "Build the cheapest net that connects all towns.",
        "Walk around it like around a tree on paper. Each edge is used twice.",
        "Skip towns that you have visited already.",
      ),
      text("The best tour without one of its edges is also a net that connects all towns. So the cheapest net is shorter than the best tour, and our walk is at most twice as long as the best."),
      heading("What \"hard\" means"),
      text("There are thousands of problems with the same nature: a proposed solution is easy to check, but the search seems to need a growing mountain of tries. They are linked: a fast exact method for one of them would give fast methods for all. They are called NP-complete."),
      text("The links are made by translation. Example: is there a round trip in a network that visits each node exactly once? Make a map with distance 1 for each edge and 2 for each missing edge. If the shortest tour through `n` towns has length `n`, the answer is yes. So whoever solves the van problem fast also solves this one."),
      text("If your problem looks like that, do not search for a miracle:"),
      list(
        "Is your case small? Then branch and bound is exact and fast enough.",
        "Is it a special case? On a line or in a tree, it may be easy.",
        "Is nearly the best good enough? Then start with a simple solution and improve it.",
        "Is there a ready solver? OR-Tools, for example, has a part for routes with vans, loads and opening hours.",
      ),
    ],
    check: {
      question: "The bound function says \"at least 40 for the rest\", but there is an ending with 35. What can happen?",
      options: ["The program becomes slower, but the result is right", "The program can cut off the best tour and give a wrong result", "Nothing, the bound is only a hint", "The program runs forever"],
      answer: 1,
      why: "A bound must never be too high. A bound that is too low only costs time. One that is too high costs correctness.",
    },
  },
];
