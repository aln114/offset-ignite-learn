import type { ExerciseSet } from "../types";

export const interviewProblems: ExerciseSet = {
  "from-first-idea-to-proof": [
    {
      task: "The pocket holds 1, 1, 3, 6 and 20. Find the answer by hand.",
      answer: "The reach goes 1, 2, 5, 11. The next coin is 20, larger than 12. So 12 is the first amount that cannot be paid.",
    },
    {
      task: "There are 25 runners, five tracks and no clock. In one race you only see the order of five runners. How many races do you need to find the three fastest?",
      answer: "Seven. First run five races with five runners each. Race six is for the five winners. Its winner is the fastest of all. Only five others can still be second or third: the second and third of the group of the fastest, the first and second of the next group, and the winner of the third group. Race seven decides between them. This is thinking by excluding: ask who cannot be in the result any more.",
    },
    {
      task: "Your interviewer says: \"Interesting. And if the list were already sorted?\" What does this tell you?",
      answer: "It is a hint. Either sorting first is part of the better solution, or your solution does not use an order that is already there. Say what changes: the sorting step is gone, so the time is O(n).",
    },
    {
      task: "Six tasks take 2, 3, 4, 6, 7 and 9 hours. Each of three people gets exactly two tasks, and all begin at the same time. How do you pair them, so that the last person is finished as early as possible?",
      answer: "Try small cases, and an idea appears: the longest task needs the shortest partner. So sort and pair from both ends: 2 + 9, 3 + 7 and 4 + 6. The last one ends after 11 hours. It cannot be better, because the 9 needs a partner, and 2 is the shortest one there is.",
    },
  ],
  "numbers-made-of-bits": [
    {
      task: "Find the greatest common divisor of 84 and 36 without dividing by anything but 2. Which three facts do you need?",
      answer: "If both are even, take out a 2 and remember it. If only one is even, its 2 cannot be common, so drop it. If both are odd, replace the larger one by the difference. 84, 36 become 21, 9 with 4 remembered. Then 12, 9, then 3, 9, then 3, 6, then 3, 3. The result is 3 * 4 = 12.",
    },
    {
      task: "Turn around all 64 bits of a number, very often. How do you do it with a table?",
      answer: "Store the turned form of all 65,536 groups of 16 bits. Cut the number into four groups, look up each one, and put them together in the opposite order: the last group becomes the first. In real Java code, call `Long.reverse`.",
    },
    {
      task: "Two rectangles with sides along the axes are given by left, bottom, width and height. Do they overlap? Which question is easier?",
      answer: "Ask when they do not overlap: one lies completely to the left of the other, or completely below it. If none of the four cases holds, they overlap. The common part begins at the larger left side and at the larger bottom, and it ends at the smaller right side and the smaller top. Agree first whether a common border counts.",
    },
    {
      task: "Your coin is not fair. Heads comes with an unknown chance p. How do you make a fair coin from it?",
      answer: "Throw twice. Heads then tails has the chance p(1 - p). Tails then heads has the same chance. Call the first 0 and the second 1. For two equal throws, start again.",
    },
  ],
  "moving-things-in-place": [
    {
      task: "Apply `keepAtMost` with m = 1 to `3 3 4 4 4 8`. What is in the array afterwards, and what is returned?",
      answer: "3 is returned, and the first three places hold `3 4 8`. Behind them, old values remain. The caller must ignore them.",
    },
    {
      task: "The array `to` holds goals. You need the opposite: an array `from` with `from[to[i]] = i`. How do you compute it, and what is it good for?",
      answer: "One loop with exactly this assignment fills it. With `from`, a new array is filled from left to right: `out[i] = a[from[i]]`. That reads at random places, but it writes in order.",
    },
    {
      task: "\"Move all true values to the end, and keep the order of the true ones.\" Only two kinds exist, but the order counts for one of them. How?",
      answer: "Walk from the back with a write position that starts at the end. Each true object that you read is swapped to the write position, which then moves one to the left. The true ones keep their order. The false ones may be mixed.",
    },
  ],
  "orders-and-random-picks": [
    {
      task: "Find the next order after `2 5 5 3 1` by hand.",
      answer: "The falling tail is `5 5 3 1`. The card before it is 2. The smallest larger card in the tail is 3. After the exchange: `3 5 5 2 1`. Turn the tail around: `3 1 2 5 5`.",
    },
    {
      task: "Find the order directly before `4 2 1 5 6`.",
      answer: "Turn all comparisons around. The rising tail from the right is `1 5 6`. The card before it is 2. The largest smaller card in the tail is 1. After the exchange: `4 1 2 5 6`. Turn the tail around: `4 1 6 5 2`. This is where the lesson began.",
    },
    {
      task: "You know the order `3 2 1 4`. Which number does it have? Describe the way back.",
      answer: "Take each card and count the smaller cards that stand behind it. For 3 there are 2, for 2 there is 1, for 1 there are 0. Multiply by the block sizes: 2 * 6 + 1 * 2 + 0 * 1 = 14.",
    },
    {
      task: "You have a fair random number x from 0 to 1. Make waiting times that follow a curve, when you know the function F(t) = \"chance to wait at most t\".",
      answer: "It is the same dart on a line, with infinitely many tiny fields. Search the t with F(t) = x. For random events with a rate r per second, F(t) = 1 - e^(-rt), so t = -ln(1 - x) / r.",
    },
  ],
  "two-walks-over-an-array": [
    {
      task: "\"Longest run of measurements whose average is at most 20.\" Turn it into a problem of this lesson.",
      answer: "Subtract 20 from every measurement. An average of at most 20 becomes a sum of at most 0. Then use the last method with the limit 0.",
    },
    {
      task: "Find the longest strictly rising stretch. How can you skip numbers without looking at them?",
      answer: "Suppose the best length so far is 5, and you want a longer one that begins at i. It needs six rising numbers, so look first at place i + 5 and compare backwards. If a pair near the end does not rise, no longer stretch can contain this pair. Begin again behind it. In good cases most numbers are never read, but the worst case stays O(n).",
    },
    {
      task: "Water stands between columns of the heights `4 1 0 3 2 5`. How much? Use two walks.",
      answer: "Water above a column reaches the smaller one of \"highest to the left\" and \"highest to the right\". From the left: 4 4 4 4 4 5. From the right: 5 5 5 5 5 5. The smaller ones minus the heights: 0 + 3 + 4 + 1 + 2 + 0 = 10.",
    },
    {
      task: "Remove as few numbers as possible, so that the rest first rises and then falls. What do two walks compute for `3 9 4 12 7 8 2`?",
      answer: "From the left: for each place, the longest rising selection that ends there. From the right, the same. The place is the top, so add both and subtract 1. The best result is 5, for example `3 4 7 8 2`. With the simple table for rising selections, the time is O(n²).",
    },
  ],
  "texts-with-odd-rules": [
    {
      task: "Write `INTERVIEWS` as a wave over three rows: the first letter in the middle row, the next in the top row, then middle, bottom, middle, top and so on. Read the rows one after the other. What comes out, and is a grid needed?",
      answer: "The top row gets the places 1, 5, 9, the middle row all even places, the bottom row 3 and 7: `NVS`, `ITRIW`, `EE`. Three loops with the steps 4, 2 and 4 append the signs directly. No grid is needed.",
    },
    {
      task: "A text stands in a long array with free cells behind it. Delete every `x`, and replace each `&` by `and`, all in place. Why does one walk not work, and what do two walks do?",
      answer: "Deleting is safe from front to back, and growing is safe from back to front. So first walk forward, delete every `x`, and count the `&` signs. Now you know the final length: the present length plus 2 for each `&`. Then copy from the back, and the write position never overtakes the read position.",
    },
    {
      task: "Reverse the order of the words in an array of signs, without a second array: `red big car` becomes `car big red`.",
      answer: "Reverse everything: `rac gib der`. Then reverse each word by itself: `car big red`. Two walks, O(n) time and O(1) memory.",
    },
    {
      task: "Multiply two numbers that are given as arrays of digits with n and m places. How long can the result be, and where does digit i times digit j go?",
      answer: "At most n + m digits. With places counted from the left, the product of `a[i]` and `b[j]` is added at place i + j + 1, and the carry goes to place i + j. In the end, skip leading zeros. The time is O(n * m).",
    },
  ],
  "rewiring-lists": [
    {
      task: "Move the last k nodes of a list to the front, for any k. Which picture makes it simple?",
      answer: "Close the list into a ring by linking the last node to the head. With n nodes, walk n - k % n steps from the old last node, and cut the ring behind the node you reach. Then k can also be larger than n.",
    },
    {
      task: "Bring the nodes at the places 0, 2, 4 and so on to the front, and the others behind them, both in their old order.",
      answer: "Build two lists with two helper nodes and append the nodes in turn. In the end, close the second list with null and append it to the first. If you forget the null, you can get a ring.",
    },
    {
      task: "Bring all nodes with a value below 50 to the front, then those equal to 50, then the larger ones. Inside each group the old order stays.",
      answer: "Build three lists with three helper nodes, and append each node to its list. Close the third list with null. Then link from the back: first the end of the second list to the begin of the third, then the end of the first to the begin of the second. In this order, an empty list in the middle is no special case.",
    },
    {
      task: "In a list with jump links, visit the jump link first and the next link after it, each node once. Which structure do you need, and in which order do you push?",
      answer: "A stack. Take a node. If it has no number yet, give it the next number, then push `next` first and `jump` second, so that `jump` is on top and comes out first. This is depth-first search on a graph with two edges for each node.",
    },
  ],
  "stacks-that-look-back": [
    {
      task: "Build a queue in an array that grows when it is full. What must you do with the elements when you copy them into the larger array?",
      answer: "The queue may begin in the middle and continue at the front of the array. Copy the elements in the order of the queue, so that the first one lands at place 0: `more[i] = cells[(head + i) % cells.length]`. Then set the head to 0. If you copy the array as it is, a hole appears in the middle of the queue.",
    },
    {
      task: "A stack shall tell its largest element at any time. Many equal numbers arrive in a row. How do you save memory?",
      answer: "Keep a second stack with pairs: a maximum and how often it was pushed. A new larger number adds a pair, an equal one only increases the count, and a smaller one changes nothing. When a value equal to the maximum is removed, decrease the count, and remove the pair at 0.",
    },
    {
      task: "Use the method `add` of the peak class with a span of 5: (time 1, load 7), (2, 3), (4, 5), (6, 2). What is returned each time?",
      answer: "7, 7, 7, and then 5. At time 6, the report of time 1 is 5 seconds old and leaves the queue. Load 3 was already removed when 5 came. So 5 is at the front.",
    },
    {
      task: "Can you put the columns of `rain` on the stack with their heights only, without the places?",
      answer: "No. The width of a layer needs the places of the wall on the left and of the new column. Equal or lower columns in between are gone from the stack, so you could not count them any more.",
    },
  ],
  "trees-without-a-stack": [
    {
      task: "Two nodes of a tree know their parents. Find their lowest common ancestor with O(1) memory. The root is far away, but the two nodes are close together. What changes?",
      answer: "Measure both depths, lift the deeper node to the same depth, then go up together until they meet: O(h). If both are close, that wastes time. Then climb in turn, one step from each side, and remember visited nodes in a hash set. The first node that is seen twice is the answer. This costs only the two distances to it, but needs memory.",
    },
    {
      task: "List the outline of a tree: from the root down the left side, then all leaves from left to right, then up the right side. Which nodes are easily listed twice?",
      answer: "Leaves that also lie on the left or right side, and the root. Divide clearly: the left way without its leaf, all leaves, the right way without its leaf and backwards. The way on the left side goes to the right child where there is no left one.",
    },
    {
      task: "A list in preorder with a dot for each missing child is `A B . . C D . . .`. Draw the tree.",
      answer: "A is the root. Its left child is B, a leaf. Its right child is C. C has the left child D, a leaf, and no right child.",
    },
    {
      task: "Merge two search trees with n and m nodes into one balanced tree. Inserting the nodes one by one into the other tree costs O(m log(n + m)) or more. What is linear?",
      answer: "Three known steps. Turn each tree into a sorted list with an inorder walk. Merge the two lists. Build a tree from the sorted list by making the middle the root, and do the same on both sides. If you link the old nodes again, `left` and `right` can serve as the links of the list, and no new node is needed.",
    },
  ],
  "heaps-in-unusual-places": [
    {
      task: "You get millions of points one after the other. Keep the ten that are nearest to your shop. Which heap, and do you need a square root?",
      answer: "A heap of ten points with the farthest on top. A new point that is nearer than the top replaces it. Compare the squares of the distances: the order is the same, so no root is needed. Use `long` for the squares.",
    },
    {
      task: "Build a stack from a heap. What do you store, and what is the disadvantage?",
      answer: "Store each element with a running number, and order the heap so that the highest number is on top. The last element added comes out first. With the lowest number on top it is a queue. Each step costs O(log n) and not O(1), so it is only an exercise. The idea is useful in practice, though: priority first, then the running number for equal priorities.",
    },
    {
      task: "Sort `2 1 4 3 6 5` with k = 1 by hand. What is in the heap?",
      answer: "2, then 2 and 1: write 1. Then 2 and 4: write 2. Then 4 and 3: write 3. Then 4 and 6: write 4. Then 6 and 5: write 5. At the end 6 remains and is written.",
    },
    {
      task: "Find the k-th largest number of a long stream in O(n) on average, and with O(k) memory. The heap needs O(n log k). What can you do with a larger buffer?",
      answer: "Collect numbers in a buffer with 2k - 1 places. When it is full, use quickselect to bring the k largest to the front, and forget the others. This costs O(k) on average, but happens only once for about k new numbers. So each number costs O(1) on average.",
    },
  ],
  "searching-beyond-sorted-lists": [
    {
      task: "In an array, direct neighbours are always different. Find any place whose value is smaller than its neighbours, in O(log n). The array is not sorted!",
      answer: "Compare `a[mid]` with `a[mid + 1]`. If it goes up to the right, a valley must lie at mid or to the left, because walking left you either go down until the border or find a turning point. Otherwise it lies to the right. Continue in that half.",
    },
    {
      task: "Find the smallest and the largest of n numbers with fewer than 2n comparisons.",
      answer: "Take the numbers in pairs. Compare the two with each other, then the smaller one with the minimum and the larger one with the maximum. That is 3 comparisons for 2 numbers, about 1.5 n.",
    },
    {
      task: "Compute 1 divided by 7 with only adding, multiplying and comparing. How?",
      answer: "Search the number q between 0 and 1 with the question \"is q * 7 at most 1?\". Halve the interval until you have enough places.",
    },
    {
      task: "One number occurs once, and all others occur exactly three times. XOR does not remove three equal numbers. What does?",
      answer: "Count for each of the 32 bits how many numbers have it. The numbers that occur three times add a multiple of 3. If the rest after a division by 3 is 1, the single number has this bit. The time is O(32 n), and the memory is constant.",
    },
  ],
  "maps-that-remember-places": [
    {
      task: "Can the letters of a word be reordered so that it reads the same from both sides? Give a rule and test it with `rotator` and `banana`.",
      answer: "At most one letter may occur an odd number of times. `rotator`: r 2, o 2, t 2, a 1: yes. `banana`: b 1, a 3, n 2: two odd counts, so no. A set is enough: add a letter, or remove it if it is there. At the end, at most one letter remains.",
    },
    {
      task: "\"Begin with n. Halve an even number, and turn an odd one into 3n + 1.\" It is believed that this always ends at 1. Check it for all numbers up to a limit without following each way to the end.",
      answer: "Go upwards. As soon as a number falls below its start, it was checked before. Even starts fall at once. The way can become much larger than the start, so use `long` and exact arithmetic. The program can only confirm. If a way grew for ever, the arithmetic would stop with an error, and a ring that lies above the start would keep it busy for ever.",
      code: `
static boolean allReachOne(int limit) {
    for (long i = 3; i <= limit; i += 2) {   // even numbers fall below themselves at once
        long n = i;
        do {
            n = n % 2 == 0 ? n / 2 : Math.addExact(Math.multiplyExact(3L, n), 1L);
            if (n == i) return false;        // a ring that never reaches 1
        } while (n > i);                     // below i, everything is checked already
    }
    return true;
}`,
    },
    {
      task: "Each student has several marks. You want the average of the three best marks of each student, and there are very many lines. What do you store?",
      answer: "A map from the student to a heap with at most three marks, the smallest on top. A better mark replaces the top. The memory is three marks for each student. Agree on what happens with students who have fewer than three marks.",
    },
    {
      task: "For a list of names, find the shortest beginning of a new name that is not the beginning of any name in the list. Which structure helps?",
      answer: "A tree of letters, or a map from each beginning to the number of names that have it. Walk along the letters of the new name until you reach a beginning that nobody has. If the whole name is the beginning of another one, there is no answer.",
    },
  ],
  "sort-first-then-think": [
    {
      task: "Four people wish 10, 10, 50 and 60, and there are 100 coins. Find the limit.",
      answer: "100 / 4 = 25 covers 10. Then 90 / 3 = 30 covers 10. Then 80 / 2 = 40, which is less than 50. The limit is 40, and 10 + 10 + 40 + 40 = 100.",
    },
    {
      task: "A guest list in an array has repeated names. Remove the repeats with almost no extra memory. What do you gain and lose compared with a hash set?",
      answer: "Sort, so that equal names stand together. Then walk with a write position and keep a name only if it differs from the last one that was kept. You save the memory of the set, but pay O(n log n) time, and the order in which the guests came is lost.",
    },
    {
      task: "You want the common values of a sorted list with 100 values and one with ten million values. Two pointers read everything. What is better?",
      answer: "Search each of the 100 values with binary search in the long list, about 24 steps each. That is 2,400 steps and not ten million. If both lists have a similar length, two pointers are better.",
    },
    {
      task: "An array is sorted by size without the sign: `-2 3 -5 7 -9 11`. Do two numbers have the sum 2? Do it in O(n) and with O(1) memory.",
      answer: "If you read only the negative numbers from the back and then the others from the front, you see a rising order: -9, -5, -2, 3, 7, 11. So the two pointers for a sorted array work, with a small step method that looks for the next number with the right sign. -9 + 11 = 2, so the answer is yes.",
    },
  ],
  "ordered-trees-at-work": [
    {
      task: "How many keys lie between 100 and 200? You need the answer often and in O(h). What do you store in the nodes?",
      answer: "The number of nodes in each subtree. Then you can count the keys below a border on one way down: each time you go right, add the size of the left side plus one. The answer is the count for 200 inclusive minus the count for keys below 100. Every insert and delete must update the sizes on its way.",
    },
    {
      task: "Three nodes of a search tree are given, without parent links. Is the middle one on the way between the other two? The tree is deep, but the nodes are close together.",
      answer: "The top one of the outer two is not known, so search the middle one from both at the same time, one step each. When one search finds it, search the other outer node from the middle. Because both walk in turn, you never go much farther than the real distance.",
    },
    {
      task: "The most visited pages shall be shown at any time, with a count for each page. Which two structures, and what happens at a visit?",
      answer: "A map from page to count, and a `TreeSet` of pairs (count, page). At a visit, remove the old pair, increase the count, and add the new pair. Never change the count inside a pair that lies in the set. The k most visited pages are read from the end in O(k).",
    },
    {
      task: "Show the k most visited pages of the last hour, not of all time. Which third structure do you need?",
      answer: "A queue with all visits in order of time. Before each answer, take the visits that are too old from the front, and decrease their counts in the map and in the tree. Each visit enters once and leaves once.",
    },
  ],
  "recursion-that-builds": [
    {
      task: "One person in a tree of helpers knows some news. Each helper can call one direct helper below per minute. In which order must they call, so that all know it as early as possible?",
      answer: "First compute for each branch how long it needs by itself. Call the slowest branch first, since it can then work during the other calls. This is an exchange argument again.",
      code: `
static int rounds(Village v) {                   // each person calls one other per minute
    List<Integer> below = new ArrayList<>();
    for (Road r : v.roads()) below.add(rounds(r.to()));
    below.sort(Comparator.reverseOrder());       // the slowest branch is called first
    int end = 0;
    for (int i = 0; i < below.size(); i++) end = Math.max(end, i + 1 + below.get(i));
    return end;
}`,
    },
    {
      task: "Move a tower of n discs from peg 0 to peg 2. Never lay a larger disc on a smaller one. New rule: every move must use the middle peg. How many moves?",
      answer: "The smaller discs go to the target, the largest to the middle, the smaller ones back, the largest to the target, and the smaller ones once more. So T(n) = 3 T(n - 1) + 2, which is 3^n - 1. For 3 discs that is 26.",
    },
    {
      task: "List all texts of three bits so that neighbours differ in only one bit. How do you build the list for n bits?",
      answer: "Take the list for n - 1 bits with a 0 in front. Then take the same list backwards with a 1 in front: 000 001 011 010 110 111 101 100. At the seam, only the first bit changes. Entry number i is also `i ^ (i >> 1)`.",
    },
    {
      task: "Build a tree from an array: the largest number is the root, and the parts to its left and right become its subtrees in the same way. Recursion that searches the maximum each time can cost O(n²). What is faster?",
      answer: "Go from left to right with a stack of falling numbers. A new number removes all smaller ones. The last one removed becomes its left child, and the number itself becomes the right child of what is now on top. Each number enters and leaves once: O(n).",
    },
  ],
  "counting-scores-and-ways": [
    {
      task: "The number of ways to choose 30 of 60 is 118,264,581,564,861,424. It fits into a `long`, but the products in the formula with factorials do not. How do you compute it?",
      answer: "Add only. Either the last element is chosen or not: C(n, k) = C(n - 1, k - 1) + C(n - 1, k). One row is enough if you fill it from right to left.",
      code: `
static long choose(int n, int k) {                   // C(n, k) without large numbers in between
    long[] row = new long[k + 1];
    row[0] = 1;
    for (int i = 1; i <= n; i++)
        for (int j = Math.min(i, k); j > 0; j--) row[j] += row[j - 1];
    return row[k];
}`,
    },
    {
      task: "Find the longest part of a list, in order but not necessarily side by side, that goes up, down, up and so on. Which two values do you carry along?",
      answer: "`up`: the best length whose last step went up, and `down`: the same for down. Begin with 1 and 1. If the next number is larger than the one before, `up = down + 1`. If it is smaller, `down = up + 1`. O(n) time and O(1) memory.",
    },
    {
      task: "Somebody walks through a grid, only to the right and down, and collects the value in each cell. Some values are negative. The walk may start and end anywhere. What changes in the table?",
      answer: "The best way that ends in a cell is the value of the cell plus the larger one of 0, the best from above, and the best from the left. The 0 means \"start here\". The answer is the largest cell, not the last one.",
    },
    {
      task: "Two heirs divide things with different values. The difference shall be as small as possible. What does the table hold?",
      answer: "For each sum: can some selection reach it? Fill it thing by thing, as for a backpack. Then take the reachable sum that is nearest to half of the total. The time is O(n * total).",
    },
  ],
  "tables-with-a-twist": [
    {
      task: "Nine children stand in a circle, numbered 0 to 8. Every fourth child leaves, beginning with number 3. Who is left? Find a rule that goes from size to size.",
      answer: "In a circle of size 1 the winner stands at place 0. When a circle of size m loses its first child, the count goes on k places farther. So the place in size m is (place in size m - 1 + k) modulo m. For 9 and k = 4 this gives 0.",
      code: `
static int lastLeft(int n, int k) {              // places 0..n-1, every k-th one leaves
    int place = 0;
    for (int size = 2; size <= n; size++) place = (place + k) % size;
    return place;
}`,
    },
    {
      task: "Two worn jugs hold between 120 and 130 ml and between 200 and 220 ml. Can you surely measure between 640 and 700 ml? What is the state of the search?",
      answer: "Yes: two of each give 240 to 260 plus 400 to 440, together 640 to 700. The uncertain amounts add up. The state is the pair of remaining limits: after using a jug, subtract its lower value from the lower limit and its upper value from the upper limit. Remember pairs that failed.",
    },
    {
      task: "Put `+`, `*` or nothing between the digits `4 1 2 5 3` so that the result is 63. How do you search, and what must a call know because `*` binds stronger?",
      answer: "`4*12+5*3` gives 48 + 15 = 63. A call gets the place in the digits, the sum of all finished terms, and the product that is still open. A plus closes the product and adds it. With n digits there are 3^(n-1) texts. If all numbers are positive, you may stop as soon as the sum is too large.",
    },
    {
      task: "You may trade as often as you like, but after each sale you must rest for one day. Which states does a day have?",
      answer: "Three: I hold something, I have just sold, or I am free. Holding comes from holding or from free by buying. Sold comes from holding by selling. Free comes from free or from sold. Three variables are enough, so O(n) time and O(1) memory. For the prices `4 7 9 3 8` the best profit is 8: from 4 to 7, one day of rest, then from 3 to 8.",
    },
  ],
  "greedy-and-its-proof": [
    {
      task: "Customers wait at one counter. Each needs a known time. In which order is the total waiting time smallest, and why?",
      answer: "The shortest first. If somebody with a longer time stands directly before somebody with a shorter one, exchange them. The others wait as before, and these two together wait less.",
    },
    {
      task: "Four people must cross a dark bridge with one lamp. At most two walk together, at the speed of the slower one. They need 1, 3, 8 and 9 minutes. Is it best that the fastest one accompanies everybody?",
      answer: "That gives 9 + 1 + 8 + 1 + 3 = 22. Better: 1 and 3 go (3), 1 returns (1), 8 and 9 go together (9), 3 returns (3), 1 and 3 go (3): 19 minutes. The slow ones should share one crossing. Greedy fails here.",
    },
    {
      task: "Bring numbers into an order that goes up, down, up, down, in O(n) and without sorting.",
      answer: "Walk once from left to right. At each place, check only whether it fits its neighbour on the left, and swap the two if not. The swap does not break the pair before: there, the new value goes even further in the right direction.",
    },
    {
      task: "Is there a triple of numbers with a given sum, if a number may be used more than once? What time do you need?",
      answer: "Sort. For each first number, let one pointer start at the left and one at the right, and move them towards each other. That is O(n²). The condition `i <= j` allows the same number twice.",
    },
  ],
  "graphs-in-disguise": [
    {
      task: "Does an undirected graph contain a circle? And does it stay connected if any single edge is removed? Compare the two questions.",
      answer: "First: walk with depth-first search. If you meet a visited node that is not the one you came from, there is a circle. O(nodes) is enough, because with n edges or more there must be one. Second: every edge must lie on some circle. An edge without a circle is called a bridge, and one walk can find all bridges by noting how far up each subtree can reach.",
    },
    {
      task: "A picture consists of white and black cells. All white areas that do not touch the border shall become black. How do you avoid asking each area \"do you touch the border?\"",
      answer: "Turn it around. Start a search from every white cell on the border, and mark what you reach. All white cells without a mark become black.",
    },
    {
      task: "Results of a league are given as \"team X has beaten team Y\". Can you show by a chain of results that team A is stronger than team B? Which graph and which search?",
      answer: "Teams are nodes, and each result is an arrow from the winner to the loser. Any search from A that reaches B gives the chain. Breadth-first gives the shortest one. There may also be a chain from B to A, so such a proof is only a joke among fans.",
    },
  ],
  "roads-with-two-prices": [
    {
      task: "In Dijkstra's method with pairs, two entries come out for the same town: (12 km, 3 roads) and later (12 km, 5 roads). What happens with the second?",
      answer: "The town is already done, so the entry is skipped. The first one had the better pair.",
    },
    {
      task: "A network of computers: each line delivers a message with a certain chance. Find the way with the best chance.",
      answer: "The chances along a way are multiplied. Take the lengths -log(chance). All chances are at most 1, so all lengths are 0 or more, and Dijkstra's method works.",
    },
    {
      task: "Every road takes some time and also costs a toll. You want the fastest way with a total toll of at most 20. Is a pair (time, toll) enough?",
      answer: "No. A slower but cheaper way to a town may be the only one that can be continued. The state must be (town, toll so far), with the best time for each. That gives 21 states for each town, if tolls are whole numbers.",
    },
    {
      task: "Houses stand along one straight road, with different numbers of people. Where should the post box stand, so that all people together walk as little as possible?",
      answer: "Not at the average place. Go along the road and add up the people until you have half of them. This house is the best place, a weighted median. If you moved the box one step, at least as many people would walk farther as nearer. Sorting by place costs O(n log n), and with quickselect it is O(n) on average.",
    },
  ],
  "sweeping-over-the-plane": [
    {
      task: "Runners start at different places on a long road, each with an own constant speed, and all go in the same direction for ever. How many times does one overtake another?",
      answer: "Sort by the starting place. A pair meets once if the one behind is faster. So count the pairs in which the speed order is opposite to the place order. These are inversions, and a changed merge sort counts them in O(n log n).",
    },
    {
      task: "A picture consists of black and white cells. Find the largest black rectangle. Which known problem is inside?",
      answer: "Go through the rows from top to bottom. For each column, note how many black cells stand directly above each other, ending in this row. Each row then is a row of columns with heights, and you look for the largest rectangle under them, with a stack in O(columns). All together O(cells).",
    },
    {
      task: "How do you test whether a horizontal and a vertical line cross somewhere among thousands of both kinds?",
      answer: "Sweep from left to right with three events: a horizontal line begins, it ends, and a vertical line is reached. Keep the heights of the open horizontal lines in a `TreeSet`. At a vertical line from y1 to y2, ask with `ceiling(y1)` whether the next height is at most y2.",
    },
    {
      task: "Two rectangles may be turned by any angle. How do you find out whether they overlap?",
      answer: "Two such shapes are apart exactly when a straight line fits between them, and it is enough to test lines parallel to their sides. So take the four different side directions. Project all corners onto the direction across each of them. If the two intervals are apart for one direction, there is no overlap.",
    },
  ],
  "threads-that-share": [
    {
      task: "Two transfers run at the same time: from account 1 to 2 and from 2 to 1. Each locks its first account and then the second. What can happen, and what is the usual repair?",
      answer: "Each may hold one lock and wait for the other for ever, a deadlock. Always lock the account with the smaller number first, in both directions.",
    },
    {
      task: "Two threads try to avoid each other: each gives up its lock when the other one wants it, and tries again at once. They are never blocked, but nothing gets done. What is this called, and what helps?",
      answer: "A livelock. As two people in a corridor who always step to the same side. A random waiting time before the next try, or a fixed order, helps.",
    },
    {
      task: "What changes in the prime program if only one of the blocks throws an exception?",
      answer: "`invokeAll` waits for all, and then `f.get()` of this thread throws an `ExecutionException` that contains the original one. The program does not return a wrong number silently. This is a reason to always call `get`.",
    },
  ],
  "drawing-large-systems": [
    {
      task: "A large picture shall be built from 100,000 small photos. For each tile you need the photo with the nearest average colour. How do you avoid comparing with all photos?",
      answer: "Reduce each photo to a few numbers, for example average red, green and blue. That is a point in space. Put these points into a tree that divides the space, and search the nearest neighbour. To avoid the same photo next to itself, take the best few and choose among them.",
    },
    {
      task: "Find copied essays among a million. Whole texts are never equal, only parts are. What do you store?",
      answer: "Bring the text into a simple form: small letters, no punctuation. Compute a rolling hash for every run of, say, 50 letters, and store only the hashes that end with a few zero bits, so that the same places are chosen in every text. Two texts that share several stored hashes are compared exactly.",
    },
    {
      task: "A crawler runs on 200 machines and may load only one page per second from each site. How do you keep this rule without asking a central server for each page?",
      answer: "Give each site to exactly one machine by a hash of its name. This machine alone keeps the time of the last visit. Found links are sent to the machine that owns the site.",
    },
  ],
  "questions-about-java-and-tools": [
    {
      task: "You combine a first name and a last name into one text as a key of a map: `first + \",\" + last`. When is this wrong, and what is better?",
      answer: "If a part can contain a comma, two different pairs may give the same key. Use a record with two fields as the key. It brings `equals` and `hashCode`.",
    },
    {
      task: "Where should checks run: in a hook on the computer of each developer or on the server?",
      answer: "Hooks on the own computer give fast feedback, but anybody can skip them. Rules that must hold belong to the server, for example as a required check before a merge. Use both, with the quick ones at home.",
    },
    {
      task: "Can Java programs lose memory although there is a garbage collector? Give two ways.",
      answer: "Yes, if something still points to objects that nobody needs. Examples are a static map that only grows, listeners that are never removed, and values in a `ThreadLocal` of a thread pool. Look at a heap dump to see who holds them.",
    },
  ],
};
