import type { ExerciseSet } from "../types";

export const algorithmsToolbox: ExerciseSet = {
  "sorting-with-gaps": [
    {
      task: "Sort `9 7 5 3 1` with the gaps 4 and 1. Write the row after the first round and count the moves of the second round.",
      answer: "With gap 4, only the places 0 and 4 meet: 9 and 1. The row becomes `1 7 5 3 9`. In the round with gap 1, 5 moves past 7 and 3 moves past 7 and 5. That is 3 moves.",
    },
    {
      task: "Which gaps does the program use for 1,000 numbers?",
      answer: "The loop goes 1, 4, 13, 40, 121, 364. 121 is still less than 1000 / 3, so 364 is the first gap. Then follow 121, 40, 13, 4 and 1.",
    },
    {
      task: "Five people are sorted by age, and three of them have the same age. Why may shellsort change the order of these three?",
      answer: "In a round with a large gap, one of them can jump over another one of the same age, because the two are in different small lists. No later round puts them back, since equal ages are never exchanged.",
    },
  ],
  "heaps-inside-an-array": [
    {
      task: "Is `50 30 45 10 35 20` a heap with the largest value first?",
      answer: "No. The parent of place 4 is place 1. There, 30 is smaller than its child 35. All other pairs are fine.",
    },
    {
      task: "Why does the building loop start at `n / 2 - 1` and not at the last place?",
      answer: "All places after it have no children. A value without children cannot sink, so there is nothing to do.",
    },
    {
      task: "You need the 10 largest of a billion numbers that arrive one by one. How can a heap help, and how large is it?",
      answer: "Keep a heap of only 10 numbers with the smallest at the top. For each new number, compare it with the top. If the new one is larger, replace the top and let it sink. Memory is 10 numbers, and most numbers cost a single comparison.",
    },
  ],
  "quicksort-made-safe": [
    {
      task: "What does the median of three choose for the values 8 (first), 3 (middle) and 5 (last)?",
      answer: "5. In order they are 3, 5, 8, and 5 is in the middle.",
    },
    {
      task: "Why may the last insertion sort run once over the whole array, and not once for each small part?",
      answer: "Every small part already contains the right values, and everything to its left is not larger. So no value leaves its part. One pass does the same work with less code.",
    },
    {
      task: "Somebody changes `a[++i] < v` to `a[++i] <= v`. What can happen with an array of equal numbers?",
      answer: "The left search does not stop at equal values. It runs over the pivot and the guard and leaves the array, so Java throws `ArrayIndexOutOfBoundsException`. The guards only work when equal values stop the search.",
    },
  ],
  "sorting-by-digits": [
    {
      task: "Sort 305, 41, 350, 45, 301 by hand with LSD and ten boxes. Write the row after each round.",
      answer: "Last digit: `350 41 301 305 45`. Middle digit: `301 305 41 45 350`. First digit, where 41 and 45 have a 0: `41 45 301 305 350`.",
    },
    {
      task: "How many rounds does the program need for `long` values with 8 bits per digit? What must be different at the end?",
      answer: "A `long` has 64 bits, so 8 rounds. This is again an even number, so the result is back in the first array. The turned bit belongs to the round with `shift` 56.",
    },
    {
      task: "You choose 16 bits per digit for 1,000 numbers. That needs only 2 rounds. Why is it still a bad idea?",
      answer: "There are 65,536 counters. Setting them to zero and adding them up in each round costs much more than looking at 1,000 numbers.",
    },
  ],
  "sorting-more-than-fits": [
    {
      task: "Memory holds 2 values. Make the runs of `6 3 8 1 9 2` with replacement selection.",
      answer: "Start with 6 and 3. Write 3, read 8. Write 6, read 1 (next run). Write 8, read 9. Write 9, read 2 (next run). The first run is `3 6 8 9`, the second `1 2`.",
    },
    {
      task: "Why does the heap in `merge` hold the iterator together with the value?",
      answer: "After a value is taken, the next value must come from the same run. Without the iterator, the program would not know which run that is.",
    },
    {
      task: "Two rows with the same key must keep their order from the input. What must the merge do when two first values are equal?",
      answer: "It must take the value from the earlier run first. So the runs need a number, and the comparison uses this number when the keys are equal.",
    },
  ],
  "searching-with-a-good-guess": [
    {
      task: "Use the table of the example. Remove 9 and close the hole. What is in the places 1 to 5?",
      answer: "17 has home 1 and may move to place 1. The hole is now 2. 26 has home 2 and moves to place 2. The hole is 3. 12 has home 4, which is after the hole, so it stays. 1 moves to place 3. The result is 17, 26, 1, 12, empty.",
    },
    {
      task: "Why does the class `OpenSet` allow only positive keys?",
      answer: "It uses 0 for an empty place. So 0 cannot be a key. Negative numbers would work, but the rule \"positive only\" is easier to remember. A general table needs a second array or a special mark.",
    },
    {
      task: "You look for a name in a sorted list of names. How could you use interpolation?",
      answer: "Turn the first letters into a number, for example the first four letters as digits with base 27. Guess with these numbers. Since names are not spread evenly, make one or two guesses and then use binary search.",
    },
  ],
  "trees-with-red-links": [
    {
      task: "Add 5, 3 and 8 to an empty 2-3-4 tree, and then 9. What does the tree look like?",
      answer: "First there is one node with 3, 5, 8. It is full, so 5 goes up. 3 is alone on the left. 9 joins 8 on the right: `5` above `3` and `8 9`.",
    },
    {
      task: "Why do all leaves of a 2-3-4 tree have the same depth?",
      answer: "A split of an inner node puts two nodes on the same level and changes no depth. Only a split of the root adds a level, and it adds it for all leaves at the same time.",
    },
    {
      task: "The shortest way from the root to the bottom of a red-black tree passes 4 nodes, all black. How many nodes can the longest way have?",
      answer: "8. Every way has the same number of black nodes, so 4. The root is black, and after each black node there may be one red node at most.",
    },
  ],
  "trees-that-read-bits": [
    {
      task: "Which leaf do you reach in the example tree when you search for 6, which is `00110`? What is the result?",
      answer: "Bit 4 is 0, then bit 1 is 1. You reach 7. 7 is not 6, so 6 is not in the tree.",
    },
    {
      task: "Add 19, which is `10011`, to the example tree. Which bit gets a new question, and where?",
      answer: "The walk: bit 4 is 1, bit 3 is 0, bit 2 is 0. It ends at 18. `18 ^ 19` is 1, so bit 0. The new node stands where the leaf 18 was, with 18 on the 0 side and 19 on the 1 side.",
    },
    {
      task: "One million keys with 100 bytes each are in such a tree. How many inner nodes are there?",
      answer: "999,999. The number depends only on how many keys there are, not on their length.",
    },
  ],
  "finding-a-page-on-disk": [
    {
      task: "Add 90, 100 and 110 to the last tree of the example, `[30 60]` over `[10 20] [40 50] [70 80]`. What does it look like then?",
      answer: "90 and 100 fill the last page: 70, 80, 90, 100. With 110 there are five keys, and the middle one, 90, goes up. The root is `[30 60 90]`, over `[10 20] [40 50] [70 80] [100 110]`.",
    },
    {
      task: "A page has room for 200 links. How many levels do you need for 5 million keys, if every page is full? And if pages are half full?",
      answer: "Full: 200 * 200 = 40,000 is too few, and 200 * 200 * 200 = 8 million is enough, so 3 levels. Half full: 100 * 100 * 100 = 1 million is too few, so 4 levels.",
    },
    {
      task: "Why does extendible hashing use the last bits and not the size of the table with the remainder of a division?",
      answer: "With one more bit, a key either stays at its place or goes to exactly one new place. With another remainder, nearly every key would get a new place, and all pages would have to be written again.",
    },
  ],
  "skipping-through-text": [
    {
      task: "Write the shift table for `banana`.",
      answer: "b 5, a 2, n 1, all others 6. The last `a` does not count, so the `a` at place 3 decides: 5 - 3 = 2. The later `n` is at place 4: 5 - 4 = 1.",
    },
    {
      task: "Why is it a mistake to give the last letter of the word the shift 0?",
      answer: "If the last letter fits, but another letter does not, the word would move by 0 places. The program would hang for ever.",
    },
    {
      task: "Somebody wants to find words of one letter with this method. Is there any gain?",
      answer: "No. The longest jump is 1, so every letter is read. A plain loop is simpler and faster.",
    },
  ],
  "a-machine-for-patterns": [
    {
      task: "Which strings of up to 3 letters fit the pattern `(ab|a)*`?",
      answer: "The empty string, `a`, `aa`, `ab`, `aaa`, `aab` and `aba`. A `b` can only stand directly after an `a`.",
    },
    {
      task: "How would you add `x+` (once or more) to the class?",
      answer: "`x+` is the same as `x`, and then `x*`. Build the machine for x, then a fork at its end: one arrow back to the start of x, the other one out. There is no way around x.",
    },
    {
      task: "Write the stack instructions for `(a+b)*c`.",
      answer: "`PUSH a`, `PUSH b`, `ADD`, `PUSH c`, `MUL`. The brackets themselves leave no trace. Only the order of the instructions shows them.",
    },
    {
      task: "What does our parser say for `a||b`, and why?",
      answer: "\"letter expected at 2\". After the first `|`, it wants an expression, so a term, so a factor. The next sign is another `|`, and a factor cannot begin with it.",
    },
  ],
  "squeezing-data": [
    {
      task: "Decode `101 0 0` with the codes above. Then write `the` as bits.",
      answer: "101 is s, 0 is e, 0 is e: `see`. The word `the` is 1110, 11111, 0, together `1110111110`.",
    },
    {
      task: "The lengths are A 2, B 1, C 3, D 3. Which canonical codes do you get?",
      answer: "B comes first with 0. A gets 10. C gets 110 and D gets 111.",
    },
    {
      task: "Write the LZ77 items for `aaaaaa`.",
      answer: "First `0 0 a`. Then \"back 1, copy 4, next letter a\". Two items for six letters.",
    },
    {
      task: "What does the run-length program make of `~~`?",
      answer: "Escape, count 2, `~`. So 2 bytes become 3. A text full of single `~` signs would become three times as long. Choose an escape byte that is rare in your data.",
    },
  ],
  "random-numbers-put-to-the-test": [
    {
      task: "Calculate the first five values of `x = (3 * x + 1) mod 8`, starting with 0. When does the row repeat?",
      answer: "0, 1, 4, 5, 0. It repeats after 4 values, although 8 are possible. The multiplier is a bad choice.",
    },
    {
      task: "A dice with 6 sides is thrown 60 times. The counts are 8, 12, 9, 11, 13, 7. What is the chi-square value, and is it normal?",
      answer: "The differences from 10 are -2, 2, -1, 1, 3, -3. The squares add up to 4 + 4 + 1 + 1 + 9 + 9 = 28. Divided by 10, that is 2.8. The expected value is 5, so this is fine.",
    },
    {
      task: "A colleague creates session numbers with `new Random(System.currentTimeMillis())`. Name two problems.",
      answer: "The seed can be guessed, since the time of the login is roughly known, so only some thousand seeds must be tried. And the numbers of `Random` can be calculated from earlier ones. `SecureRandom` solves both.",
    },
  ],
  "multiplying-the-clever-way": [
    {
      task: "Multiply 23 * 41 with three products.",
      answer: "Low: 3 * 1 = 3. High: 2 * 4 = 8. Sums: (2 + 3) * (4 + 1) = 25. Mixed: 25 - 3 - 8 = 14. The result is 800 + 140 + 3 = 943.",
    },
    {
      task: "Two polynomials have 100 and 30 coefficients. How many does the product have, and which length does `multiply` choose?",
      answer: "100 + 30 - 1 = 129 coefficients. The next power of two above 128 is 256, so the arrays have length 256.",
    },
    {
      task: "Would you use the FFT for `1 + x^50000` times `1 - x^50000`?",
      answer: "No. In a map, these are four products, and the result is `1 - x^100000`. The FFT would work with arrays of 131,072 numbers.",
    },
  ],
  "curves-through-numbers": [
    {
      task: "Why has the first and the last value of `bends` the number 0?",
      answer: "That is the agreement for a natural spline: at both ends the curve does not bend any more, like a strip of wood behind the last nail. Without such an agreement, there would be two equations too few.",
    },
    {
      task: "Calculate the area under `x * x` from 0 to 2 with one Simpson strip. Compare it with the exact 8/3.",
      answer: "The heights are 0, 1 and 4. The area is 2/6 * (0 + 4 * 1 + 4) = 16/6 = 8/3. It is exact, since the curve is a parabola.",
    },
    {
      task: "You want to fit `y = c * 2^(k * x)`. Our method needs a sum of known functions. What can you do?",
      answer: "Take the logarithm: log y = log c + k * x * log 2. This is a straight line in x. Fit it, and calculate c and k from the two factors. Note that small values of y now have more weight than before.",
    },
  ],
  "left-turn-or-right-turn": [
    {
      task: "In which direction do you turn at B for A (0, 0), B (4, 2), C (8, 3)?",
      answer: "`4 * 3 - 2 * 8 = 12 - 16 = -4`. Negative, so you turn right.",
    },
    {
      task: "How can you find out if two segments are parallel, without dividing?",
      answer: "Take the two directions (dx1, dy1) and (dx2, dy2). They are parallel if `dx1 * dy2 - dy1 * dx2` is 0.",
    },
    {
      task: "Somebody uses an arbitrary point in the middle of all others as the start for the round trip. What must change?",
      answer: "The directions now fill the whole circle, so the turn test alone cannot sort them. First divide the points into the upper and the lower half around the start, then use the turn test in each half. The start itself is then not a corner of the path. Also, two points with the same direction need a rule, and all gaps between directions must be smaller than half a circle.",
    },
    {
      task: "How do you calculate the area of a polygon with the turn formula?",
      answer: "Fix one corner, and add up the values of the formula for each edge together with this corner. Do not remove the signs. Half of the sum, without its sign, is the area. This also works for shapes with dents.",
    },
  ],
  "rubber-bands-and-nearest-pairs": [
    {
      task: "Find the outline of (0, 0), (4, 0), (4, 4), (0, 4), (2, 1) and (2, 0).",
      answer: "(0, 0), (4, 0), (4, 4), (0, 4). The point (2, 1) is inside. (2, 0) is on the edge, and our program removes points on a straight line, too.",
    },
    {
      task: "How can you use the hull to find the two points that are farthest from each other?",
      answer: "They are always corners of the outline. So calculate the hull, and compare only the pairs of its corners. With 30 corners, these are 435 distances.",
    },
    {
      task: "What does the closest-pair program do if two points are equal?",
      answer: "They have the distance 0. If both are in one half, `best` becomes 0 there. If the cut is between them, both are in the strip as long as `best` is larger than 0, and the distance 0 is found.",
    },
  ],
  "finding-things-near-you": [
    {
      task: "Where does (8, 9) go in the example tree, and which question does its node ask?",
      answer: "x 8 is not smaller than 7, so the high side. There is (9, 5), which asks for y: 9 is not smaller than 5, so the high side again. The new node is on the third level, so it cuts by x.",
    },
    {
      task: "A map covers 1,000 by 1,000 kilometres and has 10,000 points, spread evenly. How wide should a square of the grid be for about one point each?",
      answer: "10,000 squares are 100 in each direction. So each square is 10 kilometres wide.",
    },
    {
      task: "Name the events for the flat segment from (1, 3) to (9, 3) and the upright ones at x = 2 from 1 to 5 and at x = 5 from 4 to 8. What is found?",
      answer: "Height 1: 2 begins. Height 3: ask for 1 to 9, only 2 is standing, so one crossing. Height 4: 5 begins. Height 5: 2 ends. Height 8: 5 ends.",
    },
    {
      task: "How do you use the grid to search for all points within 5 kilometres?",
      answer: "Ask for the square of 10 by 10 kilometres around you, and then keep only the points whose real distance is at most 5.",
    },
  ],
  "one-search-many-answers": [
    {
      task: "Use the six towns. Add a road A-F with length 9. What is the shortest way from A to E now?",
      answer: "Through A, C, B, D, E it is still 10. Over F it would be 9 + 3 = 12. Only F itself becomes nearer: 9 instead of 13.",
    },
    {
      task: "How many edges does the cheapest net for 50 connected nodes have?",
      answer: "49. With fewer, something is not connected. With more, there is a circle, and one edge of it could be removed.",
    },
    {
      task: "In a computer network, the only router between two offices fails. How would `cutPoints` have warned you?",
      answer: "The router is an articulation point, because every way between the offices goes through it. A second router with cables to both sides removes it from the list.",
    },
    {
      task: "Why is the test `t == parent` in `visit` wrong if there are two cables between the same two nodes, and you look for weak cables?",
      answer: "The second cable is a real other way up, but the test ignores it. For weak nodes this does not matter. For weak cables, skip only the one edge that you came along, by its number.",
    },
  ],
  "pairs-that-fit": [
    {
      task: "Three people can do these tasks: P 0, Q 0 and 1, R 1. How many pairs are possible?",
      answer: "Two. There are only two tasks, 0 and 1. For example, P gets 0 and Q gets 1. R asks for 1, Q would have to move to 0, P has nothing else. So no chain exists.",
    },
    {
      task: "All trainees have the same list, and all places have the same list. What is the result?",
      answer: "The best trainee gets the best place, the second one the second place, and so on. This is the only stable plan.",
    },
    {
      task: "Can two trainees both end up with their last wish when the trainees ask?",
      answer: "No. Whoever asks the last place on the list was sent away by all others, so all other places are taken. When the first trainee does this, only one place is free, it is accepted, and the whole process ends.",
    },
  ],
  "algorithms-without-a-program": [
    {
      task: "Does the network (0, 1), (1, 2) sort three numbers? Find a counterexample with zeros and ones.",
      answer: "No. Take `1 1 0`. The first box changes nothing, the second gives `1 0 1`. A third box (0, 1) would repair it.",
    },
    {
      task: "You have 1,000 separate lists to sort and 8 processor cores. Do you need a parallel sort?",
      answer: "No. Give each core its own lists and use a normal sort. This is simple and wastes nothing. Parallel sorts are for one large list.",
    },
    {
      task: "How many beats does the row of cells need for a matrix of size 100, and how many cells?",
      answer: "199 cells and 397 beats.",
    },
  ],
  "the-best-mix": [
    {
      task: "The bakery gets a ninth hour of oven. What is the best value now? Use the shadow price, then check it with x = 4.5 and y = 4.5.",
      answer: "37 + 3.5 = 40.5. The check: 5 * 4.5 + 4 * 4.5 = 40.5. Oven 9, flour 13.5 + 4.5 = 18, so both limits are used up.",
    },
    {
      task: "Write as a limit: \"There must be at least twice as many batches of bread as of cakes.\"",
      answer: "x >= 2y. In the form with \"at most\": -x + 2y <= 0.",
    },
    {
      task: "Why can you not write the rule \"if you make cakes at all, make at least 3\" as such a limit?",
      answer: "The allowed points would be y = 0 or y >= 3, with a hole between them. Straight limits never leave a hole. It needs a yes-or-no amount, which is whole-number planning.",
    },
  ],
  "the-best-order": [
    {
      task: "Compute the cost of the balanced tree with `jet` on top, `bus` and `tram` below it, `car` under `bus`, and `van` under `tram`.",
      answer: "2 * 1 + 6 * 2 + 5 * 2 + 1 * 3 + 3 * 3 = 36. The best tree has 33.",
    },
    {
      task: "Three matrices: 2 by 50, 50 by 2, 2 by 50. Which bracket is better?",
      answer: "(AB)C costs 200 + 200 = 400. A(BC) costs 5,000 + 5,000 = 10,000.",
    },
    {
      task: "What does `pack` give for a room of 8?",
      answer: "A mug and a lamp fill it exactly, value 12. A single vase brings only 11.",
    },
    {
      task: "Is it a good idea to use this packing for files on a disk, with sizes in bytes?",
      answer: "Not directly, the row would be far too long. Count in units of, for example, 100 megabytes and round the sizes up. The answer is then almost the best, and it always fits.",
    },
  ],
  "round-trips-and-hard-questions": [
    {
      task: "How many round trips are there for 5 towns if the start is fixed and the direction does not matter?",
      answer: "4! = 24 orders, and each tour is counted in both directions, so 12.",
    },
    {
      task: "Four towns are the corners of a square with side 1. How long is the cheapest net, how long is the best tour?",
      answer: "The net has three sides, so 3. The tour has four, so 4. The bound is right, and not far away.",
    },
    {
      task: "The best tour so far has length 50. A started tour has length 30 and the net for the rest is 19. Do we go on?",
      answer: "Yes, 49 is below 50, so there may be a better tour. With a net of 20 we would stop.",
    },
    {
      task: "A colleague says: \"I found a program that solves every tour exactly in a blink, tested with 12 towns.\" What do you ask?",
      answer: "How does the time grow for 20, 40 and 80 towns, and with badly chosen points? With 12 towns, almost every method is fast.",
    },
  ],
};
