import type { ExerciseSet } from "../types";

export const codingWorkshop: ExerciseSet = {
  "how-hiring-works": [
    {
      task: "Rewrite this line for a CV: \"Worked on the nightly export.\"",
      answer: "For example: \"Rewrote the nightly export so that it continues after a fault instead of starting again. Failed nights fell from five a month to none.\" Result, size, and your action.",
    },
    {
      task: "Your friend lists fourteen programming languages without a comment. What do you advise?",
      answer: "Keep the ones they could write in tomorrow, and add a level to each. An interviewer may pick any of them, and one that you cannot use casts doubt on the others.",
    },
    {
      task: "Write the mail that you send after eight days without an answer.",
      answer: "Short and friendly: \"Hello Ms Rao, thank you again for the talks on 3 March. Is there any news, or can I still give you something that helps? I remain very interested. Kind regards, ...\" No reproach, no long text.",
    },
  ],
  "stories-you-can-tell": [
    {
      task: "Fill the story table for two projects of your own. University or hobby projects count.",
      answer: "You are done when you can answer \"worst bug\", \"argument\" and \"I learned\" for each within three seconds. If a field stays empty, ask a colleague what they remember.",
    },
    {
      task: "Change this answer: \"My weakness is that I am a perfectionist.\"",
      answer: "Name something real with a remedy, for example: \"I say yes too quickly. I have begun to look at my list first and to answer the next morning.\"",
    },
    {
      task: "Tell one of your stories to a friend and stop the time. Then ask what they remember.",
      answer: "Aim for about two minutes. If your friend does not remember the result, the beginning was too long. Shorten the situation, not the action.",
    },
  ],
  "from-question-to-code": [
    {
      task: "Which angle do the hands form at 9:45, and which at 12:59?",
      answer: "9:45: |270 - 247.5| = 22.5 degrees. 12:59: use 0 for 12, so |0 - 324.5| = 324.5, which is more than 180, so 35.5 degrees.",
    },
    {
      task: "\"Remove double entries from a file.\" Write five questions that you would ask.",
      answer: "For example: What is an entry, a line? How large is the file, and does it fit into memory? Must the order stay the same? Are \"Anna\" and \"anna\" the same? Which of the copies should stay, and where does the result go?",
    },
    {
      task: "Use \"start tiny\" for this task: how many ways are there to climb n steps if you take one or two at a time?",
      answer: "One step: 1. Two steps: 2. For three, the last move was one step (from 2, so 2 ways) or two steps (from 1, so 1 way), together 3. So `ways(n) = ways(n - 1) + ways(n - 2)`. Fibonacci in a costume.",
    },
  ],
  "workshop-text-and-grids": [
    {
      task: "Two texts are \"almost equal\" if one change is enough: put in, take out or replace one letter. Write the idea.",
      answer: "If the lengths differ by more than one, no. Walk through both until the first difference. If the lengths are equal, the rest behind it must be equal. If one is longer, skip one letter there, and then the rest must be equal. O(n), no extra memory.",
    },
    {
      task: "Shorten \"aaabccdddd\" to \"a3b1c2d4\", but only if the result is shorter.",
      answer: "Walk through and count until the letter changes, then append the letter and the number to a `StringBuilder`. At the end compare the lengths. For \"abc\", the result would be \"a1b1c1\", so return \"abc\".",
    },
    {
      task: "Turn a picture to the left instead of to the right. Which of the two moves changes?",
      answer: "Mirror at the same diagonal, then swap the rows from top to bottom instead of turning each row around.",
    },
  ],
  "workshop-lists": [
    {
      task: "Turn a list around. Which three pointers do you need?",
      answer: "`before`, `now` and `next`. In a loop: remember `next = now.next`, set `now.next = before`, move `before` to `now` and `now` to `next`. At the end, `before` is the new head.",
    },
    {
      task: "Is a list the same from both sides, such as 2 -> 5 -> 5 -> 2? Use no array.",
      answer: "Find the middle with a slow and a fast pointer, turn the second half around, and compare the halves. Turn it back afterwards, so that the caller gets the list as it was.",
    },
    {
      task: "Two lists share the same end. Find the first common node.",
      answer: "Measure both lengths. Move ahead in the longer one by the difference, then walk in both together until the nodes are the same object. Compare with `==`, not the values.",
    },
    {
      task: "Move all nodes smaller than x to the front and keep the order otherwise.",
      answer: "Build two lists, one for the smaller and one for the others, each with an unused first node. At the end, join them, and do not forget to set the `next` of the very last node to `null`, or you create a circle.",
    },
  ],
  "workshop-stacks": [
    {
      task: "How many moves do 10 disks need, and what is the last move of the smallest disk good for?",
      answer: "2¹⁰ - 1 = 1,023. In the last move, the smallest disk comes onto the finished tower. It moves in every second step, starting with the first.",
    },
    {
      task: "Two stacks should share one array and use all of its space. How?",
      answer: "One grows from the left, the other from the right. The array is full when the two tops meet. For two stacks, no chain is needed.",
    },
    {
      task: "An animal home gives out the oldest animal, or on wish the oldest dog or the oldest cat. Which structure?",
      answer: "Two queues, one for dogs and one for cats, and a number that counts up for each arrival. For \"any\", compare the numbers at the front of both. Each operation is O(1).",
    },
  ],
  "workshop-trees-and-ways": [
    {
      task: "Test whether a tree is a binary search tree. Why is it not enough to compare each node with its children?",
      answer: "A value deep on the left could be larger than the root although it fits its parent. Pass limits down: on the left everything must be below the node, on the right everything above it. Or walk in order and check that the values rise.",
    },
    {
      task: "Choose a random node from a tree so that all have the same chance.",
      answer: "Keep the number of nodes below each node. Choose a number from 0 to size - 1. If it is smaller than the size of the left side, go left. If it is equal, take this node. Otherwise subtract and go right. O(height).",
    },
    {
      task: "You must install programs that need each other. In which order?",
      answer: "Draw an arrow from each program to those that need it. Begin with those that need nothing, take them away with their arrows, and repeat. If some are left, they form a circle, and no order exists.",
    },
  ],
  "workshop-bits": [
    {
      task: "What does `(n & (n - 1)) == 0` test, and for which value would you add another condition?",
      answer: "Whether n is a power of two. It is also true for 0, and for `Integer.MIN_VALUE`. So write `n > 0 && (n & (n - 1)) == 0`.",
    },
    {
      task: "Every number occurs twice except one. Find it without memory.",
      answer: "XOR all of them. Equal ones cancel out, and the single one remains.",
    },
    {
      task: "Calculate by hand: `1101 & 0110`, `1101 ^ 0110`, `0b1010 << 2`, `0xFF - 1`.",
      answer: "`0100`, `1011`, `101000`, and 254, which is `11111110`.",
    },
    {
      task: "You have 1,000 bottles, one is spoiled, and ten test strips that show it after a day. How do you find it in one day?",
      answer: "Number the bottles in binary, 0 to 999, which needs ten bits. Strip i gets a drop of each bottle whose bit i is 1. The strips that react spell the number of the bottle.",
    },
  ],
  "workshop-puzzles": [
    {
      task: "The house has 36 floors. How many drops do you need with two eggs, and from which floor is the first one dropped?",
      answer: "x(x + 1) / 2 must be at least 36. With x = 8 it is exactly 36. So at most 8 drops, and the first from floor 8, then 15, 21, 26, 30, 33, 35, 36.",
    },
    {
      task: "Nine balls look the same, one is heavier. You have a scale with two sides. How many weighings?",
      answer: "Two. Three against three: the heavier side, or the three that stayed out. Then one against one of these three. Each weighing has three results, so n weighings can tell 3ⁿ balls apart.",
    },
    {
      task: "Four people must cross a bridge at night with one lamp. They need 1, 2, 5 and 10 minutes, at most two at once, and the pair is as slow as its slower one. How fast?",
      answer: "17 minutes. 1 and 2 go (2), 1 comes back (1), 5 and 10 go (10), 2 comes back (2), 1 and 2 go (2). The two slow ones must go together, and neither should come back.",
    },
  ],
  "workshop-recursion": [
    {
      task: "A child climbs stairs with 1, 2 or 3 steps at a time. In how many ways can it climb 5?",
      answer: "ways(n) = ways(n-1) + ways(n-2) + ways(n-3), with 1, 1, 2, 4 for 0 to 3. So ways(4) = 7 and ways(5) = 13.",
    },
    {
      task: "How many correct ways are there for 4 pairs of brackets?",
      answer: "14. The numbers 1, 2, 5, 14, 42 are called Catalan numbers.",
    },
    {
      task: "Is there an index with `a[i] == i` in a sorted array of different whole numbers? In O(log n).",
      answer: "Yes, search it like binary search. If `a[mid] < mid`, everything on the left is too small as well, because the values rise by at least one. So go right, otherwise left. With repeated values this conclusion is wrong.",
    },
  ],
  "workshop-order-and-search": [
    {
      task: "Where does a value stand first and last in a sorted list with repeats, for example 4 in `[1, 4, 4, 4, 9]`?",
      answer: "Two binary searches. The first keeps searching on the left after a hit, the second on the right. The result is 1 and 3. Counting outwards from one hit would be O(n).",
    },
    {
      task: "A list is so long that you do not know its length, and reading behind the end gives -1. Find a value.",
      answer: "Look at places 1, 2, 4, 8 ... until the number is too large or -1. Then do a binary search between the last two places. O(log n).",
    },
    {
      task: "Numbers arrive one by one. At each moment you are asked how many are smaller than x. Which structure?",
      answer: "A search tree in which each node knows the size of its left side, or a Fenwick tree if the numbers lie in a known range. A sorted list answers quickly but inserts slowly.",
    },
  ],
  "workshop-numbers": [
    {
      task: "Make a fair coin from an unfair one that shows heads in 70 of 100 throws.",
      answer: "Throw twice. Heads-tails counts as 0, tails-heads as 1, everything else is thrown again. Both have the chance 0.7 * 0.3.",
    },
    {
      task: "What are the greatest common divisor and the smallest common multiple of 84 and 30?",
      answer: "gcd: 84 % 30 = 24, 30 % 24 = 6, 24 % 6 = 0, so 6. The multiple is 84 / 6 * 30 = 420. Divide first, so that nothing overflows.",
    },
    {
      task: "Draw a circle of radius r into a table of characters. How do you avoid `double`?",
      answer: "Mark the cells for which x * x + y * y is close to r * r, for example between r * r - r and r * r + r. Whole numbers are enough.",
    },
  ],
  "workshop-mixed": [
    {
      task: "A list has more than n/2 times the same number. Find it with constant memory.",
      answer: "Keep a candidate and a counter. The same number adds 1, another one takes 1 away, at 0 the next number becomes the candidate. In the end, count once more if it is not certain that such a number exists.",
    },
    {
      task: "You get a list of births and deaths by year. In which year were most people alive?",
      answer: "+1 for each birth year, -1 for the year after each death, then add up along the years and remember the largest value. O(people + years).",
    },
    {
      task: "The best stretch: also return where it begins and ends.",
      answer: "When you begin new at i, note i as a possible beginning. When `best` improves, store this beginning and the current i as the end.",
    },
  ],
  "workshop-hard": [
    {
      task: "A street has posts of different height. How much rain water stays between them?",
      answer: "At each post, the water stands as high as the smaller of \"highest on the left\" and \"highest on the right\", minus its own height. Two pointers from both ends do it in O(n) without extra arrays.",
    },
    {
      task: "A text without spaces must be cut into words so that as few letters as possible stay unknown.",
      answer: "Dynamic programming from the end: best(i) is the smaller of \"letter i is unknown\" (1 + best(i+1)) and, for each word that begins at i, best(i + length). A tree of letters finds these words.",
    },
    {
      task: "Why is the way found by `ladder` the shortest, and what would change if letters had different prices?",
      answer: "A wide search reaches all words with one step before those with two. With different prices, use Dijkstra with a heap.",
    },
  ],
  "workshop-objects": [
    {
      task: "Name the classes of a car park with several floors, places for bikes, cars and buses, and a price by time.",
      answer: "`CarPark`, `Floor`, `Place` with a size, `Vehicle` with a size, `Ticket` with place and time of arrival, and `Price` as an interface. Course: arrive, find a place, ticket, leave, price, set the place free.",
    },
    {
      task: "In the help line, everybody at level one is busy for hours, and simple calls wait. What do you change?",
      answer: "Let the next level take a call after a certain time of waiting, or offer to call back. Put this decision into a class of its own, because it will change often.",
    },
    {
      task: "Why is `class Square extends Rectangle` with `setWidth` and `setHeight` a trap?",
      answer: "Whoever has a rectangle expects that a change of the width leaves the height alone. A square cannot promise that. Make both immutable, or let them share only an interface `Shape` with `area()`.",
    },
  ],
  "workshop-testing": [
    {
      task: "Test a lift with six cases, at most two of them about normal use.",
      answer: "For example: up and down with one person, a stop on the way, too heavy, power failure between two floors, somebody presses all buttons, the door meets a dog's lead.",
    },
    {
      task: "A method sorts an array. Which facts can you test for random input without knowing the result?",
      answer: "Each element is not larger than the next, the result contains the same elements with the same counts, sorting again changes nothing, and the result is equal to that of the library.",
    },
    {
      task: "The condition is `left >= 0` with an unsigned `left`. Which help would have shown the mistake at once?",
      answer: "The warnings of the compiler. With `gcc -Wextra`, a message says that the comparison is always true. Treat warnings as errors in your build.",
    },
  ],
  "workshop-scale": [
    {
      task: "How many machines do you need to keep 20 billion addresses of 80 bytes each in memory, with 64 GB for each machine?",
      answer: "20 * 10⁹ * 80 = 1.6 TB. Divided by 64 GB, that is 25. With room for the table itself, for growth and for one failure, plan about 50.",
    },
    {
      task: "Two files with 50 GB of addresses each. Find those that are in both, with 4 GB of memory.",
      answer: "Split both by `hash(address) % 100` into 100 small files. Equal addresses land in files with the same number. Then load each small file of the first into a set and walk through its partner. Sorting both and walking in parallel also works.",
    },
    {
      task: "In the evening file, the partner sends a corrected version the next morning. What happens in your design?",
      answer: "Because each row has company and day as the key, and writing twice does no harm, you read it like the first. Keep the original files, so that you can show later what was visible when.",
    },
  ],
  "workshop-c-and-cpp": [
    {
      task: "Why can `Base b = child;` lose data, although it compiles?",
      answer: "Only the part that belongs to `Base` is copied. This is called slicing. For different kinds of objects, use a pointer or a reference.",
    },
    {
      task: "What is the difference between `new`/`delete` and `malloc`/`free`?",
      answer: "`new` also calls the constructor and knows the type, `delete` calls the destructor. `malloc` only gives bytes. Never mix them, and use `delete[]` for what came from `new[]`.",
    },
    {
      task: "How would you make copying a class impossible?",
      answer: "`Thing(const Thing&) = delete; Thing& operator=(const Thing&) = delete;`. Then the compiler reports every attempt.",
    },
  ],
  "workshop-java-and-data": [
    {
      task: "What does `final int[] a = {1, 2}; a[0] = 5;` do?",
      answer: "It compiles, and the array then begins with 5. Only `a = other` is forbidden.",
    },
    {
      task: "Find departments without any person, in two ways.",
      answer: "`left join person p on ... where p.id is null`, or `where not exists (select 1 from person p where p.department_id = d.id)`. `not in` is dangerous if the list can contain an empty value, because then nothing comes out.",
    },
    {
      task: "Why does the counting map extend `AbstractMap` and not `HashMap`?",
      answer: "Then it does not depend on how `HashMap` calls its own methods, and it can wrap any map, also a `TreeMap`. It only relies on what `AbstractMap` promises.",
    },
  ],
  "workshop-machine-and-network": [
    {
      task: "Can 10.4.18.200 and 10.4.31.5 talk directly with the mask `/20`?",
      answer: "Yes. The mask keeps the upper four bits of the third number: 18 is 00010010 and 31 is 00011111, both give 16. The network is 10.4.16.0/20, up to 10.4.31.255.",
    },
    {
      task: "A page opens slowly only at the first visit of the day. Name three suspects.",
      answer: "The name lookup, opening TCP and TLS, and empty caches in the browser, the CDN or the server. The network tab of the browser shows the times one by one.",
    },
    {
      task: "Why does `getline` into a fixed array of 50 characters need the size as an argument?",
      answer: "So that it stops in time. Functions without a limit, such as the old `gets`, write as long as input comes. `gets` was removed from C for this reason.",
    },
  ],
  "workshop-threads": [
    {
      task: "Philosophers sit around a table with one chopstick between each two. Each needs two to eat. How do they avoid starving?",
      answer: "Number the chopsticks, and take always the smaller number first. The last one then begins on the other side than the rest, and no circle can arise. Or allow at most n - 1 of them at the table.",
    },
    {
      task: "`count++` runs in two threads, a million times each. Why does it not end at 2,000,000, and what helps?",
      answer: "It is three steps: read, add, write. Two threads can read the same value, and one step is lost. `AtomicInteger`, `LongAdder` or a lock helps. `volatile` does not.",
    },
    {
      task: "Print the numbers to 100. One thread takes those that 3 divides, another the rest, in the right order.",
      answer: "A shared number and a lock with `wait` and `notifyAll`: each thread waits in a loop until the next number is one of its own, prints, raises it and wakes the others. Both must stop when the number is above 100.",
    },
  ],
  "answers-that-look-right": [
    {
      task: "Find the fault: `boolean isSorted(int[] a) { for (int i = 0; i < a.length; i++) if (a[i] > a[i + 1]) return false; return true; }`",
      answer: "At the last i, `a[i + 1]` lies outside. Write `i + 1 < a.length`. With the empty array the corrected version returns true, which is sensible.",
    },
    {
      task: "Find the fault: a balanced tree is tested by `maxDepth(root) - minDepth(root) <= 1`, where the depth of an empty side is 0. Which definition is this?",
      answer: "It asks that all empty places lie at nearly the same depth. This is stricter than \"at each node the two heights differ by at most one\". A tree can be balanced in the usual sense and fail here. So agree on the definition first.",
    },
    {
      task: "A colleague says: \"The random test passed 10,000 times, so the sorting is right.\" What do you ask?",
      answer: "What was compared? \"Is in order\" alone also accepts a method that returns only zeros. It must also have the same elements. And did the inputs contain repeats, negative numbers and the empty array?",
    },
  ],
};
