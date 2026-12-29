import type { ExerciseSet } from "../types";

export const dsaProblemNotebook: ExerciseSet = {
  "loops-that-hide-their-cost": [
    {
      task: "`for (i = n/2; i <= n; i++) for (j = 1; j <= n; j *= 2) for (k = 1; k <= n; k *= 2) work++;` What does it cost?",
      answer: "The outer loop has about n/2 rounds. Each of the other two has about `lg n` rounds, always equally many. So the product is right here: `n * (log n)²`. Starting at n/2 instead of 1 changes only a factor.",
    },
    {
      task: "`for (i = 1; i < n; i *= 2) for (j = n; j > 0; j /= 2) work++;` What does it cost?",
      answer: "Both loops are logarithmic, and the inner one always has the same length. So it is `(log n)²`. For a million that is about 400 steps.",
    },
    {
      task: "How often does the inner line run in `for (i = 1; i <= n/3; i++) for (j = 1; j <= n; j += 4) work++;`, and what is the order?",
      answer: "n/3 rounds times n/4 rounds, about n²/12. The order is `Θ(n²)`. A fixed step and a fixed fraction never change the order.",
    },
  ],
  "recursions-that-shrink-slowly": [
    {
      task: "A program makes one call for n - 1 and has two nested loops over n in each call. What does it cost?",
      answer: "`T(n) = T(n-1) + n²`, so 1 + 4 + 9 + ... + n², about n³/3. One new call that is smaller by a fixed amount always gives one power more.",
    },
    {
      task: "Eight calls with n/2 and then a loop with n³ rounds. What is the total?",
      answer: "The children together do 8 * (n/2)³ = n³, exactly as much as the parent. Every level costs n³, and there are `lg n` levels: `Θ(n³ log n)`.",
    },
    {
      task: "Is `3` to the power `n^0.75` in `O(3^n)`? And is `n * 3^n` in `O(3^n)`?",
      answer: "The first one is, because `n^0.75` is at most n for every n from 1 on. The second one is not: the quotient is n, and it grows past every fixed number.",
    },
  ],
  "circles-and-counting-out": [
    {
      task: "Two circular lists are given by their last nodes. Join them to one circle in O(1).",
      answer: "Swap the two links that lead to the first nodes. The order is: all of the first, then all of the second, and `lastB` is the last node of the result.",
      code: `
static Node join(Node lastA, Node lastB) {
    if (lastA == null) return lastB;
    if (lastB == null) return lastA;
    Node firstA = lastA.next;
    lastA.next = lastB.next;
    lastB.next = firstA;
    return lastB;
}`,
    },
    {
      task: "Who wins with 10 children and every second child?",
      answer: "The place runs through 0, 0, 2, 0, 2, 4, 6, 0, 2, 4. Place 4 is child 5. For k = 2 there is a short rule: subtract the largest power of two, here 8, double the rest and add 1. That is 2 * 2 + 1 = 5.",
    },
    {
      task: "A list has a way of 0 nodes and a circle of 4. Runners start together with speeds 1 and 3. Where do they meet, and what goes wrong after that?",
      answer: "After 2 rounds the slow one is at node 2 and the fast one has gone 6 steps, so it is at node 2, too. Now one goes back to node 0 and both take single steps. They stay 2 apart forever.",
    },
  ],
  "one-walk-over-a-list": [
    {
      task: "Write down when the second pointer moves if you need place n/2, rounded down, starting with \"no node\" for n = 1.",
      answer: "At n = 2, 4, 6 and so on. The first move leads to node 1. In code: count from 1 and move when `count % 2 == 0`.",
    },
    {
      task: "\"Give me O(1) access to the i-th node with a hash map from place to node.\" What is the weak point?",
      answer: "It works as long as the list does not change. Insert one node at the front, and all places in the map are wrong. If you need places, an array list is the better tool.",
    },
  ],
  "lists-with-clever-nodes": [
    {
      task: "A skip list has 1,000,000 keys. How many lanes contain at least one node, roughly, and how many nodes does the third lane have?",
      answer: "The number of nodes halves with each lane, so after about 20 lanes only one or two nodes are left. The third lane has about 250,000.",
    },
    {
      task: "Someone builds the exact pattern, with every second node in lane 2 and every fourth in lane 3. What goes wrong with the first insertion?",
      answer: "The new node shifts all following places. Every later node would need another height, which costs O(n). The coin avoids this, because the height of a node does not depend on its neighbours.",
    },
  ],
  "orders-from-a-stack": [
    {
      task: "How does the check of the plan change if a fixed stack has only three places?",
      answer: "Add one test: the counter may never be larger than 3.",
    },
    {
      task: "Check whether a text such as `abcXcba` has the same letters backwards behind the X. You read one letter at a time.",
      answer: "Push all letters up to X. For each letter behind it, take one from the stack and compare. At the end the stack must be empty, and it may not become empty too early. If you had the whole text, two pointers from both ends would do it without a stack.",
    },
    {
      task: "An array shall hold m stacks. How can every push be O(1) and use every free place, without moving anything?",
      answer: "Do not cut the array into parts. Let each place know the place below it in its stack, and chain all free places in a list of their own. A push takes the first free place, a pop gives it back.",
    },
  ],
  "queues-bent-and-folded": [
    {
      task: "A ring has 10 places, front is 7 and rear is 7, and the count is stored. What are the two possible contents?",
      answer: "Count 0: empty. Count 10: full, from place 7 over 9 and 0 up to place 6. No other count fits.",
    },
    {
      task: "Build a queue with two ends from linked nodes, with all four actions in O(1). Which links do you need?",
      answer: "Links in both directions, in a ring with one helper node that is always there. The node behind the helper is the first one, the node before it is the last one. Adding is then always \"put a node between two others\", also in the empty queue, where both others are the helper.",
    },
    {
      task: "A program keeps only priorities and no order of arrival. How do you make a stack or a queue from a priority queue that gives out the smallest number first?",
      answer: "Give each item a running number as its priority. For a queue, count up. For a stack, count down, so that the newest has the smallest number. Do not use the clock: two items can get the same time. Each action costs O(log n), so this is a thought experiment and not a tool.",
    },
  ],
  "trees-floor-by-floor": [
    {
      task: "List all ways from the root to a leaf.",
      answer: "Go down recursively and carry the values of the way with you. At a leaf, note a copy of the way. When you leave a node, take its value out again. The time is O(n) plus the length of the output, which can be much larger than n in a tilted tree.",
    },
    {
      task: "List all ancestors of a node in a tree without parent links, the closest one first.",
      answer: "Let a method answer \"is the node below me?\". It returns true if the node is one of the children or if one of the two calls returns true. In this case it notes its own value before it returns. The notes come while the calls return, so the closest ancestor is first. The node is not its own ancestor.",
      code: `
static boolean ancestors(Node n, Node wanted, List<Integer> out) {
    if (n == null) return false;
    if (n.left == wanted || n.right == wanted
            || ancestors(n.left, wanted, out) || ancestors(n.right, wanted, out)) {
        out.add(n.value);
        return true;
    }
    return false;                              // call it only with a node that is not null
}`,
    },
  ],
  "same-tree-or-not": [
    {
      task: "In a complete tree, every floor is full except perhaps the last one, which is filled from the left. Is the preorder alone enough for it, if each node has up to k children?",
      answer: "Yes. The number of nodes fixes the shape. Then you fill the values in by walking through this shape in preorder. If you store such a tree floor by floor in an array from place 0, the children of place i are at `k * i + 1` to `k * i + k`. This numbering belongs to the order by floors, not to the preorder.",
    },
    {
      task: "Change `turned` so that the values must fit, too.",
      answer: "Add `a.value == b.value` to the test after the first line. In the fast version, put the value into the key: `List.of(value, min, max)`.",
    },
    {
      task: "How many shapes exist with 5 nodes if each node has 0 or 2 children?",
      answer: "5 nodes mean 2 inner nodes and 3 leaves. Remove the leaves, and a free binary tree with 2 nodes is left. There are 2 of them: `IILLL` and `ILILL`.",
    },
  ],
  "trees-in-other-clothes": [
    {
      task: "What does the postfix `8 3 2 - -` give, and how is it written with few brackets?",
      answer: "3 - 2 is 1, and 8 - 1 is 7. The writing is `8 - (3 - 2)`. Without the brackets it would be 3.",
    },
    {
      task: "You get an array of parents and need the children of every node quickly. What do you do?",
      answer: "One walk builds the \"first child, next sibling\" form with two arrays: for each i with parent p, set `next[i] = child[p]` and then `child[p] = i`. That is O(n) time and memory, and no lists are needed.",
    },
  ],
  "search-tree-questions": [
    {
      task: "The ceiling of x: change `floor`.",
      answer: "If the key is larger than x, note it and go left. If it is smaller, go right.",
    },
    {
      task: "Turn a search tree into a sorted ring of nodes with links in both directions, without new nodes. `left` shall mean \"before\" and `right` \"after\".",
      answer: "Walk through the tree in order and link each node with the one visited last. At the end, join the last with the first. The nodes are used again, so the only extra memory is O(h) for the open calls.",
      code: `
static Node toRing(Node root) {                // returns the node with the smallest key
    Node[] ends = new Node[2];                 // first and last node so far
    link(root, ends);
    if (ends[0] != null) { ends[0].left = ends[1]; ends[1].right = ends[0]; }
    return ends[0];
}
static void link(Node n, Node[] ends) {
    if (n == null) return;
    Node right = n.right;                      // remember it before the link changes
    link(n.left, ends);
    if (ends[1] == null) ends[0] = n;
    else { ends[1].right = n; n.left = ends[1]; }
    ends[1] = n;
    link(right, ends);
}`,
    },
    {
      task: "Someone says: \"A balanced tree is better than a complete one stored in an array, because it needs less memory.\" Correct the sentence.",
      answer: "The array needs less memory, since it has no links. The reason for the balanced search tree is changing: inserting and removing cost O(log n), while keeping the complete shape with ordered keys can force you to move nearly all of them.",
    },
  ],
  "threads-through-a-tree": [
    {
      task: "How do you find the height of a threaded tree with the usual recursion?",
      answer: "Go into the right link only if `isThread` is false. Every method written for normal trees needs this test at each use of `right`.",
    },
    {
      task: "In which order do you visit the nodes if you also have left threads and want the keys from large to small?",
      answer: "Start at the rightmost node. The one before a node is its left link if that is a thread, otherwise the rightmost node in the left part. It is the mirror image of `next`.",
    },
    {
      task: "Some descriptions put a helper node above the root that has the whole tree as its left part. What is it good for?",
      answer: "The first and the last thread then point to the helper and not to `null`. The walk starts at the helper and ends when it comes back to it. An empty tree needs no special case, because then the helper is its own neighbour.",
    },
  ],
  "heap-questions": [
    {
      task: "Can the inorder of a min-heap with seven different values be sorted? And the preorder?",
      answer: "Inorder: no. The root is the smallest value but is visited after its whole left side. Preorder: yes, for example `1, 2, 5, 3, 4, 6, 7` in the array gives 1 to 7. The postorder of a min-heap can be falling, and that of a max-heap can be rising, since the root comes last.",
    },
    {
      task: "Give the places of parent and children in a heap with d children per node, for an array from place 0 and one from place 1.",
      answer: "From 0: the children of i are `d*i + 1` to `d*i + d`, the parent is `(i - 1) / d`. From 1: the children are `d*(i - 1) + 2` to `d*(i - 1) + d + 1`, the parent is `(i + d - 2) / d`. Always round down. Test with d = 2 against the formulas you know.",
    },
    {
      task: "A max-heap with three children per node holds `20, 12, 17, 9, 4, 11`. Insert 19. What is the array afterwards?",
      answer: "19 goes to place 6, its parent is (6 - 1) / 3 = 1, and there stands 12. Swap. The next parent is place 0 with 20, so stop: `20, 19, 17, 9, 4, 11, 12`.",
    },
    {
      task: "Join two heaps with n and m values. Compare three ways.",
      answer: "Insert the values of the smaller heap one by one: O(m log(n + m)), good if m is tiny. Put both arrays together and build a heap: O(n + m). If you must join often, use a structure made for it, such as a binomial heap, which joins in O(log n).",
    },
  ],
  "groups-by-hand": [
    {
      task: "Start with 6 things. Join 0 and 1, then 2 and 3, then 1 and 3, then 4 and 0, with the code above. What is in the array?",
      answer: "After the first two: `-2, 0, -2, 2, -1, -1`. Joining 1 and 3 joins the roots 0 and 2: `-4, 0, 0, 2, -1, -1`. For 4 and 0, the group of 0 is larger, so 4 hangs below 0: `-5, 0, 0, 2, 0, -1`.",
    },
    {
      task: "Why does hanging the smaller group below the larger one keep all ways short, even without shortening?",
      answer: "A thing moves one step away from the root only when its group is the smaller one. Its new group is then at least twice as large. That can happen at most `lg n` times.",
    },
    {
      task: "Things are given as lines \"a and b belong together\", and later lines say \"a and b are no longer connected\". Can union-find do this?",
      answer: "Not directly, because it forgets which joins caused a group. If all lines are known from the start, read them backwards: then every cut becomes a join.",
    },
    {
      task: "The picture is too large for the memory and comes row by row. What do you need to keep?",
      answer: "Only the last row with the group number of each of its cells, and a union-find for the groups that touch this row. A group that does not reach the new row is finished, and its size can be compared with the best.",
    },
  ],
  "marks-inside-the-array": [
    {
      task: "A list has 8 numbers from 1 to 6. Each appears once, but two of them appear twice. How do you find the two with O(1) extra memory?",
      answer: "XOR the list and also 1 to 6. The two wanted numbers appear three times, the others twice, so `x ^ y` remains. Take one bit in which they differ, `both & -both`, and split all values into two groups. Each group gives one of the two.",
    },
    {
      task: "What does `mostVotes` return if two answers have equally many votes?",
      answer: "The smaller one. `best` changes only for a larger count, and the loop goes from small to large. If the task wants all winners, collect them in a list.",
    },
    {
      task: "In a list, every number appears an even number of times, but one appears three times. Which method finds it?",
      answer: "Plain XOR over the list. Three is odd, all others are even. The exact number three plays no role.",
    },
    {
      task: "Test `onesUpTo` for n = 5 by hand.",
      answer: "There are 6 numbers, 0 to 5. Column 0: 3 periods with one 1 each, so 3. Column 1: one period with 2 ones, the rest has 2 numbers, `2 - 2 = 0`, so 2. Column 2: no complete period, the rest has 6 numbers, `6 - 4 = 2`. Together 7. Check: 1, 10, 11, 100, 101 have 1 + 1 + 2 + 1 + 2 = 7 ones.",
    },
  ],
  "pairs-that-nearly-fit": [
    {
      task: "Two sorted lists, one of 1,000 prices for shoes and one of 1,000 prices for coats. Find a shoe and a coat that cost exactly 180 together, without extra memory.",
      answer: "One finger on the cheapest shoe, one on the dearest coat. If the sum is too small, take the next shoe. If it is too large, take the next cheaper coat. That is O(n + m). If only one list is sorted, use binary search in it for each value of the other one.",
    },
    {
      task: "Three lists instead of two: shoes, coats and hats, together 200. What does it cost?",
      answer: "Take each hat, and look for the rest in the two sorted lists with two fingers. That is O(n²) for three lists of length n.",
    },
    {
      task: "Why does `thereAndBack` not report 3-8 twice for the rides 3-8, 8-3, 8-3?",
      answer: "At the first 8-3, the mirror 3-8 was seen, so 8-3 is reported and stored in `told`. At the second 8-3, `told.add` returns false.",
    },
  ],
  "valleys-peaks-and-far-pairs": [
    {
      task: "Heights rise and then fall, and two neighbours at the very top may be equal, such as `2 6 6 1`. Does the search for the top still work?",
      answer: "Yes. At equal neighbours, `h[mid] < h[mid + 1]` is false, so the search keeps `mid`, and `mid` is a top. It only fails when equal neighbours can stand somewhere on the slope.",
    },
    {
      task: "An array has first negative and then positive values, such as `-8 -3 -1 4 6`. Find the first positive one.",
      answer: "The question \"is it positive?\" is first no and then yes. So use the normal search for a border: if `a[mid] > 0`, keep the left half with `mid`, otherwise go to the right of it. At the end, check that there is a positive value at all.",
    },
    {
      task: "Change `fullestShelf` so that it finds the shelf with the most empty places.",
      answer: "Start `col` at the number of columns. For each row, as long as `col > 0` and `g[r][col - 1] == 0`, note the row and make `col` smaller. Again `col` moves in one direction only.",
    },
    {
      task: "In `longestRise`, why is the test `j > i` needed?",
      answer: "`high[j]` also contains days after j, and `low[i]` contains days before i. While `j` is not behind `i`, the pair is not valid, but `j` must still move on.",
    },
  ],
  "orders-between-sorted-and-not": [
    {
      task: "Bring each pair of neighbours into order, so that `a0 <= a1`, `a2 <= a3` and so on. What does it cost, and how is it different from a wave?",
      answer: "Go in steps of two and swap if needed: O(n). Between the pairs nothing is promised, while in a wave every neighbour counts.",
    },
    {
      task: "You want the 20 values that follow the median in sorted order, out of 10 million values. Do you sort everything?",
      answer: "No. Quickselect brings the median to the middle, with all larger values on its right: O(n) on average. In this right part, use quickselect for the 20 smallest and sort only these 20.",
    },
    {
      task: "Insertion sort looks for the right place with a loop. Somebody replaces this loop with binary search. Does the worst case become O(n log n)?",
      answer: "No. Only the number of comparisons falls to O(n log n). The values must still be moved to make room, and that stays O(n²).",
    },
    {
      task: "How many swaps does `fewestSwaps` give for `2 3 4 5 1`, and how many swaps of neighbours are needed?",
      answer: "All five places form one circle, so 4 swaps. The 1 stands behind four larger values, so there are 4 wrong pairs and 4 neighbour swaps. Here both are equal, by accident.",
    },
  ],
  "words-in-a-three-way-tree": [
    {
      task: "Add `cab` to the tree from the picture. Where does the new node hang?",
      answer: "c is equal, a is lower than u, a is equal, then b is lower than p. So a node b, marked as an end, hangs at the low side of p.",
    },
    {
      task: "What does `contains(\"cu\")` return in this tree, and why?",
      answer: "False. The search reaches the node u, but this node is not marked as an end. `startingWith(\"cu\")` would give `cup` and `cups`.",
    },
    {
      task: "How do you find the longest piece that two texts share, with sorted endings?",
      answer: "Sort the endings of both texts together and remember for each one where it comes from. Compare neighbours that come from different texts. The longest common beginning of such a pair is the answer.",
    },
  ],
  "small-tasks-with-letters": [
    {
      task: "Remove from a text all letters that occur in a second text, in one walk.",
      answer: "Put the letters of the second text into a set or a boolean table. Then walk through the first text with a read and a write position and copy only letters that are not in the set. O(n + m).",
    },
    {
      task: "What does `cancel` give for `abccba`, and for `abab`?",
      answer: "For `abccba`, first `cc` goes, then `bb`, then `aa`: the empty text. For `abab`, no neighbours are equal, so nothing changes.",
    },
    {
      task: "How many mixtures of `aa` and `a` does `mixtures` print, and how many different ones are there?",
      answer: "It prints 3, because one of three places belongs to the second word. All of them are `aaa`, so there is only one different text.",
    },
  ],
  "how-many-graphs": [
    {
      task: "How many edges can a graph with 9 nodes have at most, if it can be divided into two groups without inner edges?",
      answer: "The best division is 4 and 5: 4 * 5 = 20. And 9 * 9 / 4 is 20.25, rounded down 20.",
    },
    {
      task: "Every node of a graph with two groups has the same degree d, and d is at least 1. Why are both groups equally large?",
      answer: "Count the edges from each side. The first group gives `a * d`, the second `b * d`. Each edge has one end in each group, so both numbers are equal, and a = b.",
    },
    {
      task: "In a matrix, `m[i][j]` says that i and j are joined. How many different matrices belong to one picture with 3 nodes and one edge? And how many different neighbour lists can store one fixed graph?",
      answer: "Three matrices, because the edge can join any of the three pairs. Neighbour lists: each node with degree d can store its neighbours in d! orders, so it is the product of all d!.",
    },
  ],
  "one-way-plans": [
    {
      task: "A plan has the rules A before B, A before C, B before D, C before D. How many orders are there, and how many terms without a limit?",
      answer: "Two orders, because only B and C can change places. Three terms: A, then B and C, then D.",
    },
    {
      task: "How can you use the code for terms to find a longest chain of courses, and not only its length?",
      answer: "Store for each course the last one that had to be finished before it became free. Begin with a course of the last term, and follow these notes back.",
    },
    {
      task: "Two rules say that D needs B and D needs C, and both B and C need A. A friend says: \"D is reached twice from A, so there is a circle.\" Is it true?",
      answer: "No. A circle would lead back to a node on the present way. Here two ways only meet. In a search in depth, D is already finished when it is met again, not open.",
    },
  ],
  "every-street-every-town": [
    {
      task: "Can you draw a house with a roof and both diagonals without lifting the pen? The corners of the square have the degrees 3, 3 at the bottom and 4, 4 at the top, and the tip of the roof has 2.",
      answer: "Yes. Exactly two corners are odd, the two at the bottom. Begin at one of them, and you end at the other.",
    },
    {
      task: "The table for the tour gives only the price. How do you get the order of the towns?",
      answer: "Store for each pair of set and last town which town came before. Or walk back: in the full set with the best last town, look for the previous town whose value plus road gives exactly this value. Then remove the last town from the set and repeat.",
    },
    {
      task: "Add two nodes to a graph with at least 3 nodes so that the new graph has a Hamilton tour exactly if the old one has.",
      answer: "Choose a node v. Add a copy w with the same neighbours as v, and a node p that is joined only to v and w. Because p has only two edges, every tour contains v, p, w in a row. Seen as one node, this is a tour of the old graph, and the other way round. With more nodes in place of p, you can add 3, 4 or more, so every rest modulo 3 can be reached.",
    },
  ],
  "cheap-merges-and-good-halves": [
    {
      task: "A method splits a problem into five parts of half the size and needs n steps to combine them. A second one splits into two parts of size n - 1 with one step. A third splits into nine parts of a third of the size with n² steps. Which costs do they have?",
      answer: "The first: n to the power log2(5), about n^2.32. The second: 2^n. The third: each level costs n², and there are log n levels, so n² log n.",
    },
    {
      task: "Somebody writes for binary search T(n) = 2 T(n/2) + 1. What is wrong?",
      answer: "Binary search goes on in one half only, so it is T(n) = T(n/2) + 1, which is O(log n). With the 2, it would be O(n), as if you looked into both halves.",
    },
    {
      task: "Two outlines of house groups are given as lists of (x, new height), sorted by x. How do you combine them into one outline in linear time?",
      answer: "Walk through both lists by x, as in merge sort. Remember the present height of each side. At each x, the new height is the larger of both. Write a point only if this value has changed. Take both points at once if they have the same x.",
    },
    {
      task: "When does the drive with `stops` need no stop at all?",
      answer: "When the goal is within the first range. Then the outer loop never runs, and the result is 0, also without any station.",
    },
  ],
  "rows-with-rules": [
    {
      task: "In how many ways can you cover a strip of 2 times n squares with dominoes of 1 times 2? Find the sentence for the last column.",
      answer: "The last domino stands upright, then n - 1 columns remain. Or two lie flat, then n - 2 remain. So `f(n) = f(n - 1) + f(n - 2)` with f(1) = 1 and f(2) = 2: 1, 2, 3, 5, 8.",
    },
    {
      task: "Somebody finds the longest growing row like this: sort a copy, and compute the longest common subsequence of the array and the copy. Is it right?",
      answer: "Yes, if you remove repeated values from the sorted copy. Otherwise, 5 5 would count as a growing row. It costs O(n²), like the simple table.",
    },
    {
      task: "Parcels of 10, 7, 6 and 5 kg shall go into two cars. What does the method find?",
      answer: "The sum is 28, half is 14. The sums that can be reached up to 14 are 5, 6, 7, 10, 11, 12, 13. So one car gets 13, the other 15, and the difference is 2.",
    },
    {
      task: "Change `neverThree` so that points can be negative, and the empty choice is allowed.",
      answer: "Nothing has to be changed. The case \"day i is free\" is always possible, and it never adds a negative value.",
    },
  ],
  "spans-and-pictures": [
    {
      task: "How many ways make `T ^ T ^ T` true?",
      answer: "Both bracketings: `(T ^ T) ^ T` is F ^ T, which is true, and `T ^ (T ^ T)` also. So 2.",
    },
    {
      task: "Fill the row for `hidden(\"aa\", \"aaa\")`. What is the answer, and which formula gives it, too?",
      answer: "Start 1 0 0, then 1 1 0, then 1 2 1, then 1 3 3. The answer is 3: choose 2 of 3 places.",
    },
    {
      task: "How do you find the fewest letters that must be added to a word so that it reads the same from both sides?",
      answer: "Length minus `mirrored(word)`. Each letter that does not belong to the longest mirrored word needs a partner. For `character`, that is 9 - 5 = 4.",
    },
    {
      task: "In a file name pattern, `?` stands for exactly one letter and `*` for any number of letters, also zero. Which table answers \"does the pattern fit the whole name\"?",
      answer: "Let `ok[i][j]` say that the first i signs of the pattern fit the first j letters. For a letter or `?`: `ok[i - 1][j - 1]`, if the letter fits. For `*`: `ok[i - 1][j]`, it stands for nothing, or `ok[i][j - 1]`, it takes one letter more. Trying both ways without a table can need exponential time.",
    },
    {
      task: "Explain with the grid of the example why the square formula cannot find the answer 6.",
      answer: "The square formula stores for each cell only the side of the largest square that ends there. The best square has side 2, so it reports 4 tiles. A cell does not remember that the full area to the left is wider than it is high.",
    },
  ],
};
