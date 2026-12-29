import type { ExerciseSet } from "../types";

export const algorithmsWithProof: ExerciseSet = {
  "loops-you-can-trust": [
    {
      task: "Selection sort looks for the smallest value of the rest and swaps it to the front of the rest. Write its sentence. Why is it enough to do this `n - 1` times and not `n` times?",
      answer: "Before round `i`, counted from 0, the first `i` places hold the `i` smallest values in order, and all places together hold the old values. After `n - 1` rounds, the `n - 1` smallest stand in front. The one value that is left cannot be smaller than them, so it already stands in the right place.",
    },
    {
      task: "A loop walks through a list and keeps `best`, the largest value so far. A beginner starts with `best = 0`. Which of the three questions finds the mistake?",
      answer: "The first one. The sentence is \"best is the largest of the first `i` values\". With `best = 0` it is false for a list of negative numbers. Start with the first value of the list and `i = 1`.",
    },
    {
      task: "Two numbers are given as lists of binary digits, last digit first, and are added digit by digit with a carry. Write the sentence for the loop.",
      answer: "Before round `i`, the digits written so far together with the carry, which has the worth of place `i`, are the sum of the two numbers made from the first `i` digits. At the end, the carry becomes the last digit. This is why the result may need one place more.",
    },
  ],
  "count-every-line": [
    {
      task: "Which order of 5 values has the most inversions, and how many?",
      answer: "The falling order `5 4 3 2 1`. Every pair is an inversion, and there are `5 * 4 / 2 = 10` pairs.",
    },
    {
      task: "A list is sorted, but then the first and the last of its `n` values are swapped. How many moves does insertion sort need?",
      answer: "`2 * n - 3`. The large value now stands in front of the `n - 1` others, which is `n - 1` inversions. The small value at the end stands behind the `n - 2` in the middle, too. Together `(n - 1) + (n - 2)`. For 5 values that is 7.",
    },
    {
      task: "Selection sort always looks through the whole rest. How many comparisons does it make for `n` values, and what is its best case?",
      answer: "`(n - 1) + (n - 2) + ... + 1`, which is `n * (n - 1) / 2`. It is the same for every list, so the best case is as slow as the worst. But it swaps at most `n - 1` times. This is good if moving a value is expensive.",
    },
  ],
  "growth-with-constants": [
    {
      task: "Name `c` and `s` for `7n + 100 = O(n)`.",
      answer: "With `c = 8` you need `100 <= n`, so `s = 100`. With `c = 107` the start is `s = 1`. Both are right.",
    },
    {
      task: "Is `(n + 50)² = Θ(n²)`?",
      answer: "Yes. From below, `(n + 50)² >= n²`, so `c = 1`. From above, for `n >= 50` we have `n + 50 <= 2n`, so the square is at most `4n²`. Take `c = 4` and `s = 50`.",
    },
    {
      task: "Put in order of growth: `n * lg n`, `n²`, `lg n`, `2^n`, `n`, `4^(lg n)`. Two of them grow equally fast. Which?",
      answer: "`lg n`, `n`, `n * lg n`, then `n²` and `4^(lg n)` together, then `2^n`. The surprise: `4^(lg n)` is `2^(2 * lg n)`, and `2^(lg n)` is `n`, so it is `n²`.",
    },
  ],
  "guess-and-prove": [
    {
      task: "Solve `T(n) = T(n - 1) + n` with `T(0) = 0`.",
      answer: "Every call has one smaller call. The own work is `n`, `n - 1`, and so on down to 1. The sum is `n * (n + 1) / 2`. Proof of the step: `(n - 1) * n / 2 + n = n * (n + 1) / 2`.",
    },
    {
      task: "Draw the levels of `T(n) = 3 * T(n/4) + n`. What is the total at most?",
      answer: "The levels cost `n`, `3n/4`, `9n/16`, and so on. The factor is `r = 3/4`, so the sum stays below `n / (1 - 3/4) = 4n`. Check: `3 * 4 * n/4 + n = 4n`.",
    },
    {
      task: "Solve `T(n) = 2 * T(√n) + lg n` with the trick of the new name.",
      answer: "With `m = lg n` the rule becomes `S(m) = 2 * S(m/2) + m`. That is merge sort, so `S(m)` is `m * lg m`. Put `m` back: `lg n * lg(lg n)`.",
    },
  ],
  "master-method-proved": [
    {
      task: "`T(n) = 4 * T(n/2) + n`. Who wins, and what is the result?",
      answer: "`r = 4 / 2 = 2`, so the leaves win. There are `n^(log_2 4) = n²` of them. The result is `Θ(n²)`.",
    },
    {
      task: "A program calls itself once with 90 percent of the size and does `n` own work. Can you use the method?",
      answer: "Yes. `a = 1`, `b = 10/9`, `d = 1`, so `r = 0.9`. The top wins, and the total is at most `n / (1 - 0.9) = 10n`. So `Θ(n)`. This shows that `b` need not be a whole number.",
    },
    {
      task: "Why can the method not be used for `T(n) = 2 * T(n - 1) + 1`?",
      answer: "The size is not divided, it only loses 1. Draw the tree: it has `n` levels, and each has twice as many calls as the one above. The total is about `2^n`.",
    },
  ],
  "counting-with-yes-and-no": [
    {
      task: "You throw a die `n` times. How often do you expect that a throw shows the same number as the one before it?",
      answer: "Take one indicator for each of the `n - 1` neighbouring pairs. Each has the probability 1/6. So `(n - 1) / 6`.",
    },
    {
      task: "How many inversions does a random list have on average? Use indicators.",
      answer: "One indicator for each pair of places: is the earlier value larger? The probability is 1/2. There are `n * (n - 1) / 2` pairs. So `n * (n - 1) / 4`, the same as with the mirror argument.",
    },
    {
      task: "You have a coin that shows heads with an unknown probability `p`, which is neither 0 nor 1. How do you make a fair decision with it?",
      answer: "Throw twice. Heads and then tails means A, tails and then heads means B. Both have the probability `p * (1 - p)`. If both throws are equal, start again. On average this takes `1 / (2 * p * (1 - p))` rounds, so 2 rounds for a fair coin and about 5.6 rounds for `p = 0.1`.",
    },
  ],
  "heaps-counted": [
    {
      task: "Is every sorted array a heap? Is every heap a sorted array?",
      answer: "The first is true: the parent stands before its children, so it is not larger. The second is false: `1 3 2` is a heap.",
    },
    {
      task: "You have `k` sorted lists with `n` values in total and want one sorted list. How many heap operations do you need, and how large is the heap?",
      answer: "The heap holds one value from each list, so `k` values. Every one of the `n` values is put in once and taken out once. So the cost is `O(n * log k)`.",
    },
    {
      task: "Could there be a heap that adds and removes in a constant number of comparisons, whatever its size?",
      answer: "No. With it, you could sort `n` values with about `n` comparisons: put all in, take all out. A later lesson proves that sorting needs about `n * lg n` comparisons.",
    },
  ],
  "quicksort-by-pairs": [
    {
      task: "For three different values, calculate the expected number of comparisons with the pairs.",
      answer: "The pairs (1, 2) and (2, 3) are always compared, that is 1 each. The pair (1, 3) is compared with probability 2/3. Together 8/3. Check with the formula: `H = 11/6`, and `2 * 4 * 11/6 - 12 = 8/3`.",
    },
    {
      task: "Somebody stops quicksort at parts with at most 10 values and at the end runs insertion sort once over the whole list. Why is this last run not `n²`?",
      answer: "Each value is already inside its small part. So it has to pass at most 9 others. The run makes at most `9n` moves.",
    },
    {
      task: "A box holds screws and nuts of `n` different sizes. You can only try a screw with a nut and see \"too large\", \"too small\" or \"fits\". You cannot compare two screws. How do you find all pairs quickly?",
      answer: "Take a random nut and try all screws: they form two groups and one that fits. With this screw, sort the nuts into two groups. Now both sides are partitioned with the same pivot. Go on in both parts. The proof above still counts, with about twice the comparisons: fewer than `4 * n * ln n` on average.",
    },
  ],
  "limits-by-questions": [
    {
      task: "Nine coins look the same, and one is lighter. A balance scale has three answers: left, right or equal. How many weighings are needed at least, and is it enough?",
      answer: "Each weighing has 3 answers, so two of them have 9 ends. One weighing has only 3 ends, which is too few. Two are enough: weigh 3 against 3. Then you know the group of three. Weigh 1 against 1 of this group.",
    },
    {
      task: "A list of `n` values consists of blocks with `k` values each. All values of a block are smaller than all of the next block. Only inside the blocks is the order unknown. What is the limit?",
      answer: "There are `n/k` blocks, and each has `k!` orders. All combinations can occur, so there are `(k!)^(n/k)` ends. The logarithm is `n/k * lg(k!)`, which is `Θ(n * lg k)`. You reach it by sorting each block.",
    },
    {
      task: "How many comparisons do you need for the smallest and the largest of 10 values?",
      answer: "5 pairs, so 5 comparisons inside. The first pair gives the first two candidates. The 4 other pairs cost 2 more each. Together `5 + 8 = 13`, instead of 18.",
    },
  ],
  "sorting-with-knowledge": [
    {
      task: "You have `n` words of different length, with `s` letters in total. Can you sort them alphabetically in time `Θ(s)`, for a fixed alphabet?",
      answer: "Yes. Sort by the first letter with counting sort, then sort each group by the next letter. A word that has ended goes to the front of its group and is not touched again. A word with `m` letters takes part in at most `m + 1` rounds. So the sum is about `s` plus `n` steps, and the counters are fixed in number for each group.",
    },
    {
      task: "After counting sort has added up its counters, answer this in one step: how many values have a key from `x` to `y`?",
      answer: "`end[y] - end[x - 1]`, or only `end[y]` for `x = 0`. This is asked before the values are placed, because the last loop changes the counters. The preparation costs `n + k`, each question costs one step.",
    },
    {
      task: "Every number has 9 decimal digits and `n` is 1,000. Compare radix sort with one digit per round and with three digits per round.",
      answer: "One digit: 9 rounds of `1000 + 10`, together 9,090. Three digits: 3 rounds of `1000 + 1000`, together 6,000. Two digits would need 5 rounds of 1,100, together 5,500, which is the best of the three.",
    },
  ],
  "the-middle-for-sure": [
    {
      task: "Quicksort uses the careful median as pivot in every round. What is its worst case now?",
      answer: "Finding the pivot costs `c * n`, and both parts have at most half of the values. `T(n) = 2 * T(n/2) + c * n`, so `Θ(n * lg n)` for every input. But the factor is large, so nobody does it by default.",
    },
    {
      task: "You need the 10 largest of a million values, in order. Compare: sort all, use a heap, select and then sort.",
      answer: "Sort all: about `n * lg n`, 20 million comparisons. Heap: build it with at most about `2n` comparisons, take out 10 times with up to about 40 comparisons each. Select the tenth largest: a few times `n`, then sort 10 values. The last two are both linear here.",
    },
    {
      task: "Two sorted lists with `n` values each are given. Find the lower median of all `2n` values in about `lg n` steps.",
      answer: "Compare the two middle values, each at place `(n + 1) // 2` counted from 1. If they are equal, this is the answer. Otherwise, everything before the smaller middle is too small to be the answer, and everything after the larger middle is too large. If `n` is even, the smaller middle itself is too small as well. So you may remove the same number of values from both lists, about half of each. After about `lg n` rounds one value per list is left, and the smaller one is the lower median.",
    },
  ],
  "hashing-with-promises": [
    {
      task: "How many pairs of keys do you expect to collide, if `n` keys are spread at random over `m` places?",
      answer: "There are `n * (n - 1) / 2` pairs, each with probability `1/m`. So `n * (n - 1) / (2 * m)`. For 1,000 keys and 1,000,000 places it is about 0.5. A collision is likely long before a table is full.",
    },
    {
      task: "The place is `k mod m` with `m = 2^p - 1`, and texts are read as numbers with the base `2^p`. Why do `LISTEN` and `SILENT` collide?",
      answer: "`2^p` has the rest 1 when divided by `2^p - 1`. So every power of the base has the rest 1, too, and the place depends only on the sum of the letters. All texts with the same letters in another order collide.",
    },
    {
      task: "You need a very large array where all places count as empty at the start, but you have no time to clear it. Any old numbers may stand in it. How?",
      answer: "Keep a second list `used` of all places written so far. If you write place `x` for the first time, append `x` to `used` and store its position in the big array. Place `x` is valid only if its stored position lies inside `used` and `used` holds `x` there. An old number may point into the list, but there it finds another place.",
    },
  ],
  "how-high-can-a-tree-be": [
    {
      task: "Give an order for the keys 1 to 7 so that a simple search tree gets the smallest height. How many steps deep is it?",
      answer: "The middle first, then the middles of the halves: `4 2 6 1 3 5 7`. The deepest keys are 2 steps below the root.",
    },
    {
      task: "In a simple search tree, you want to keep all old versions. An insertion shall not change any old node. How many new nodes are needed for one insertion?",
      answer: "Copy only the nodes on the way from the root to the new place, and let the copies point to the old side trees. That is one new node per step, plus the new key. In a balanced tree this is about `lg n`, and the old root still shows the old version.",
    },
    {
      task: "A B-tree has `t = 3`. How many keys does a tree with height 2 have at least and at most?",
      answer: "At least `2 * 3^2 - 1 = 17`. At most, each node has 5 keys and 6 children: `1 + 6 + 36 = 43` nodes, so 215 keys.",
    },
  ],
  "extra-facts-in-a-tree": [
    {
      task: "`n` people sit in a circle. Every m-th one leaves until nobody is left. How do you get the order of leaving in about `n * lg n` steps, even for large `m`?",
      answer: "Put the numbers 1 to `n` into a tree with sizes. If `s` people are left and the last one had place `r`, counted from 0, the next place is `(r + m - 1) mod s`. For the first one, start with `r = 0`. Take out the key at this place and continue at the same place. Each round costs `lg n` steps.",
    },
    {
      task: "Count the inversions of a list with the tree of sizes.",
      answer: "Insert the values from left to right. Before each insertion, find out how many values in the tree are larger. That is the size minus the number of values that are not larger. The sum of these counts is the number of inversions.",
    },
    {
      task: "How do you find the overlapping booking with the earliest start, still with one walk?",
      answer: "Go left whenever the left part has a `last` of at least `lo`. If there is an overlap on the left, it starts earlier than all others. If there is none, case 2 shows that there is none at all. If you cannot go left, check the node itself, and only then go right.",
    },
  ],
  "tables-with-proof": [
    {
      task: "A company has a tree of bosses. Each person has a number for how much fun they bring to a party. Nobody comes together with their direct boss. Which smaller problems lead to the best guest list?",
      answer: "Two for each person: the best sum for the part of the tree below them if they come, and if they do not come. \"Comes\" is their own number plus \"does not come\" of all children. \"Does not come\" is the sum over the children of the larger one of both. The time is linear.",
    },
    {
      task: "Count the smaller problems and choices: `n` words shall be broken into lines, and the cost of a line depends only on its words.",
      answer: "One smaller problem for each beginning, so `n`. The last decision is where the last line begins, at most `n` choices. So `n^2`, or `n * w` if at most `w` words fit in a line.",
    },
    {
      task: "A chess piece shall walk through a table from the lowest row to the top, always one row up, straight or one column to the side. Each step has a gain. What does a cell mean, and what is the cost?",
      answer: "`best[r][c]` is the largest gain of a walk that ends in row `r`, column `c`. The last step came from one of at most three cells of the row below. For `n` rows and `n` columns, `n^2` cells with 3 choices, so `Θ(n^2)`.",
    },
  ],
  "greedy-with-proof": [
    {
      task: "Points lie on a line. Cover them all with as few strips of length 1 as possible. Give a rule and the exchange.",
      answer: "Put a strip so that it begins at the leftmost point. In any best solution, some strip covers this point. It begins at the point or to the left of it. Move it to the right until it begins there. It loses nothing, because there are no points further left. Then go on with the points that are not covered.",
    },
    {
      task: "Two lists with `n` numbers, each at least 1. Pair them so that the product of all `a` to the power `b` becomes as large as possible.",
      answer: "Sort both and pair the largest with the largest. Take `a1 >= a2` and `b1 >= b2`. The pairing in the same order divided by the other one is `(a1 / a2)^(b1 - b2)`. This is at least 1. So swapping a crossed pair never makes it worse.",
    },
    {
      task: "Every byte value occurs almost equally often in a file: the most frequent one is less than twice as frequent as the rarest. What does Huffman save?",
      answer: "Nothing. The sum of any two frequencies is larger than each single one. So all 256 values are joined in pairs first. In the next rounds the same is true again. The result is a full tree with 8 levels, and each code has 8 bits.",
    },
  ],
  "when-greedy-must-work": [
    {
      task: "You want the lightest set that cannot be made larger, not the heaviest. How can you use the same program?",
      answer: "Take a number `w0` larger than all weights and use `w0 - w` as the new weight. All sets that cannot grow have the same number of things, so the heaviest by the new weights is the lightest by the old ones. In practice: sort from light to heavy.",
    },
    {
      task: "Things are divided into colours, and a set is allowed if it has at most 2 of each colour. Is it a matroid?",
      answer: "Yes. Rule 1 is clear. Rule 2: if `B` has more things than `A`, then `B` has more of at least one colour. Of this colour, `A` has at most 1, so one more from `B` fits.",
    },
    {
      task: "In a directed graph, a set of edges is allowed if it has no directed circle. Is this a matroid?",
      answer: "No. Take the nodes 1, 2, 3. `A` has the edges `1 to 2` and `2 to 3`. `B` has `2 to 1`, `3 to 2` and `3 to 1`. Both have no directed circle, and `B` is larger. But each edge of `B` closes a circle with `A`.",
    },
  ],
  "cost-over-time-proved": [
    {
      task: "A counter can add 1 and take 1 away. Is the amortised cost still constant?",
      answer: "No. Go from `0111` to `1000` and back, again and again. Each step changes all `k` bits. So `n` steps can cost `n * k`.",
    },
    {
      task: "A queue is made from two stacks. New values go on the first. If the second is empty, the whole first one is turned over into it. Prove a constant cost with coins.",
      answer: "Each new value pays 4 coins: 1 for going on the first stack, 1 for leaving it, 1 for going on the second and 1 for leaving that. No value moves more often. So all removals are already paid.",
    },
    {
      task: "You keep sorted blocks whose sizes are different powers of 2, like the ones in a binary number. A new value is a block of size 1. As long as there are two blocks of the same size, merge them. What do an insertion and a search cost?",
      answer: "A value is only merged into a block of double size, so at most `lg n` times. Each insertion therefore pays `lg n` coins, and that is its amortised cost. A search looks into up to `lg n` blocks by halving, together about `(lg n)^2 / 2` steps.",
    },
  ],
  "lazy-heaps-counted": [
    {
      task: "Which trees does a binomial heap with 44 values have? What happens if you add a heap with 4 values?",
      answer: "44 is `32 + 8 + 4`. Adding the tree with 4 nodes: the two fours make an eight, the two eights make a 16. So there are trees with 32 and 16 nodes.",
    },
    {
      task: "Someone lets a node lose any number of children and never cuts parents. Which part of the proof breaks?",
      answer: "The sentence \"child number `i` has at least `i - 2` children\". It could have none. A node with `k` children might then have only `k + 1` nodes, so the degree could be close to `n`, and tidying up could cost `n` each time.",
    },
    {
      task: "How many nodes of a binomial tree of order `k` lie at depth 1 and at depth 2?",
      answer: "Depth 1: `k`. For depth 2, use the rule that a tree of order `k` is two trees of order `k - 1`, one of them a step lower. So the number at depth 2 is the old number plus `k - 1`. Together `1 + 2 + ... + (k - 1) = k * (k - 1) / 2`.",
    },
  ],
  "joining-groups-proved": [
    {
      task: "Give an order of joins for 8 things so that a tree with rank 3 appears.",
      answer: "Join always two trees of equal rank: 1-2, 3-4, 5-6, 7-8. Then the two pairs of pairs. Then the two groups of four. Each round raises the rank by one: 1, 2, 3. This needs `2^3 = 8` things.",
    },
    {
      task: "How large is `lg*` of 100? And of a billion?",
      answer: "100 gives 6.6, then 2.7, then 1.4, then 0.5: four steps, so 4. A billion gives 29.9, then 4.9, 2.3, 1.2, 0.3: five steps, so 5.",
    },
    {
      task: "Events: 4, 8, take, 3, take, 9, 2, 6, take. Which values are taken?",
      answer: "4, 3, 2. Check with the method: the sections are `4 8`, then `3`, then `9 2 6`. The value 2 goes to the third request, 3 to the second, 4 to the first. The values 6, 8 and 9 find no free request and stay.",
    },
  ],
  "graph-walks-proved": [
    {
      task: "A network has no circle and is connected, so it is a tree. Find the two nodes with the greatest distance by two searches in width.",
      answer: "Search from any node, take the farthest node `x`, and search again from `x`. The farthest node now is the other end. The reason: every longest way of a tree shares a middle, and from any start the way to a farthest node leads over this middle and then to one of the ends.",
    },
    {
      task: "Divide the nodes of an undirected graph into two teams so that every edge joins different teams. When is it possible?",
      answer: "Search in width and put even distances in one team and odd ones in the other. No edge skips a level, so a bad edge joins two nodes with the same distance. With the two ways back to where they meet, it forms a circle with an odd number of edges. And on such a circle, no division can work.",
    },
    {
      task: "Count all different ways from `a` to `b` in a graph without circles, in linear time.",
      answer: "Set `ways(b) = 1`. For every other node, `ways(u)` is the sum of `ways(v)` over all edges from `u` to `v`. Go through the nodes in reversed topological order, so that every `ways(v)` is ready before it is needed.",
    },
  ],
  "cheapest-net-proved": [
    {
      task: "You add 100 to the cost of every edge. Does the cheapest net change? Does the shortest way between two villages change?",
      answer: "The net does not change, because every net has exactly `n - 1` edges, so each total grows by the same amount. The shortest way can change, since ways have different numbers of edges.",
    },
    {
      task: "After the net is built, one of its cables becomes more expensive. How do you repair the net without starting again?",
      answer: "Take the cable out. The net falls into two sides. Look at all edges between them, and take the cheapest one, which may be the old cable. By the fact about borders, this is right. The cost is linear.",
    },
    {
      task: "All costs are whole numbers from 1 to 50. How does this speed up Kruskal?",
      answer: "Sort with counting sort in linear time. The rest is union-find with an almost constant cost for each edge. So the total is nearly linear in the number of edges.",
    },
  ],
};
