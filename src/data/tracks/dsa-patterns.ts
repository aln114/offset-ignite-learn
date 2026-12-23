import { animation, code, easy, hard, heading, list, medium, note, steps, text } from "../blocks";
import type { Track } from "../types";

export const dsaPatterns: Track = {
  id: "dsa-patterns",
  title: "DSA 2: Core patterns",
  description: "The ideas that solve most problems with lists, text and numbers. Learn to recognise the pattern, and the code nearly writes itself.",
  lessons: [
    {
      slug: "prefix-sums-and-best-stretch",
      title: "Running totals and the best stretch",
      summary: "Answer many sum questions at once with a running total, and find the best stretch of days in one walk.",
      level: "beginner",
      minutes: 9,
      body: [
        text("You save pocket money and write down the total every evening. How much did you save from Wednesday to Friday? You do not add three numbers. You take Friday's total and subtract Tuesday's. That is a prefix sum."),
        code("Running totals", `
day       Mon  Tue  Wed  Thu  Fri
saved      3    1    4    2    5
total  0   3    4    8    10   15

Wed to Fri = 15 - 4 = 11`),
        code("RangeSum.java", `
static int[] totals(int[] numbers) {
    int[] total = new int[numbers.length + 1];           // starts with 0
    for (int i = 0; i < numbers.length; i++) {
        total[i + 1] = total[i] + numbers[i];
    }
    return total;
}

static int sum(int[] total, int from, int to) {          // both ends included
    return total[to + 1] - total[from];
}`),
        text("Preparing takes one walk. After that, each question takes one step, even if there are a million questions."),
        heading("Stretches with a given sum"),
        text("How many stretches of days add up to exactly k? Look at today's total, for example 10, with k = 6. A stretch ending today adds up to 6 if an earlier total was 4. So remember all earlier totals in a hash map, and ask how often you saw 4."),
        code("SubarraySum.java", `
static int countWithSum(int[] numbers, int k) {
    Map<Integer, Integer> seen = new HashMap<>(Map.of(0, 1));   // the total before day one
    int total = 0, count = 0;
    for (int number : numbers) {
        total += number;
        count += seen.getOrDefault(total - k, 0);
        seen.merge(total, 1, Integer::sum);
    }
    return count;
}`),
        text("The 0 at the start is easy to forget. Without it, you miss all stretches that begin on the first day."),
        heading("The best stretch"),
        text("Some days you win points in a game, on others you lose some. Which stretch of days gives the most? Walk through the days and carry a bag with your points. If the bag falls below zero, it only pulls you down. Drop it and start again with the next day. This is called Kadane's algorithm."),
        animation("best-stretch"),
        code("BestStretch.java", `
static int best(int[] points) {
    int bag = 0, best = Integer.MIN_VALUE;
    for (int point : points) {
        bag += point;
        best = Math.max(best, bag);
        if (bag < 0) bag = 0;
    }
    return best;
}`),
        code("With 4 -5 3 -1 2", `
day     4   -5   3   -1   2
bag     4   -1   3    2   4      after -1 the bag is dropped
best    4    4   4    4   4`),
        note("Update `best` before you drop the bag. If all numbers are negative, the answer is the largest of them, not zero."),
      ],
      check: {
        question: "The running totals are 0, 2, 7, 8, 12. What is the sum of the second to the fourth number?",
        options: ["10", "12", "5", "17"],
        answer: 0,
        why: "Take the total after the fourth number, 12, and subtract the total after the first, 2. That makes 10.",
      },
      practice: [...easy(["find-pivot-index", "Find Pivot Index"], ["best-time-to-buy-and-sell-stock", "Best Time to Buy and Sell Stock"]), ...medium(["maximum-subarray", "Maximum Subarray"], ["subarray-sum-equals-k", "Subarray Sum Equals K"], ["product-of-array-except-self", "Product of Array Except Self"], ["contiguous-array", "Contiguous Array"], ["maximum-product-subarray", "Maximum Product Subarray"])],
    },
    {
      slug: "two-pointers",
      title: "Two pointers",
      summary: "Walk from both ends towards the middle, and solve problems with pairs, triples and water between walls.",
      level: "beginner",
      minutes: 9,
      body: [
        text("Children stand in a line, sorted by weight. Two of them must weigh exactly 70 kilos together to balance the big seesaw. Take the lightest and the heaviest. Too heavy? Then the heaviest is too heavy for everybody, so send them away. Too light? Send the lightest away. Go on until it fits."),
        animation("two-pointers"),
        text("You never go back, so n children need at most n steps. Trying all pairs would take n times n."),
        code("PairSum.java", `
static boolean hasPair(int[] sorted, int target) {
    int left = 0, right = sorted.length - 1;
    while (left < right) {
        int sum = sorted[left] + sorted[right];
        if (sum == target) return true;
        if (sum < target) left++; else right--;
    }
    return false;
}`),
        heading("Three numbers"),
        text("Find all triples that add up to zero. Sort first. Then hold one number fixed and look for a pair in the rest. Skip equal numbers, or you find the same triple again and again."),
        code("ThreeSum.java", `
static List<List<Integer>> threeSum(int[] a) {
    Arrays.sort(a);
    List<List<Integer>> result = new ArrayList<>();
    for (int i = 0; i < a.length - 2 && a[i] <= 0; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;             // same first number
        int left = i + 1, right = a.length - 1;
        while (left < right) {
            int sum = a[i] + a[left] + a[right];
            if (sum < 0) left++;
            else if (sum > 0) right--;
            else {
                result.add(List.of(a[i], a[left], a[right]));
                do left++; while (left < right && a[left] == a[left - 1]);
                right--;
            }
        }
    }
    return result;
}`),
        heading("Rain between walls"),
        text("Walls of different heights stand in a row, and it rains. How much water stays? Above one place, the water rises to the lower of two heights: the highest wall on the left and the highest on the right."),
        text("Walk from both ends. Always move on the side whose highest wall so far is lower. On that side you already know the water level, because the other side is at least as high."),
        code("RainWater.java", `
static int water(int[] walls) {
    int left = 0, right = walls.length - 1, highLeft = 0, highRight = 0, water = 0;
    while (left < right) {
        highLeft = Math.max(highLeft, walls[left]);
        highRight = Math.max(highRight, walls[right]);
        if (highLeft <= highRight) water += highLeft - walls[left++];
        else water += highRight - walls[right--];
    }
    return water;
}`),
        heading("How to recognise it"),
        list(
          "The list is sorted, or you may sort it, and you look for a pair or a triple.",
          "You compare something from outside to inside, such as a palindrome.",
          "With each step, you can say for sure that one end is no longer needed.",
        ),
        note("The last point is the proof. Before you write code, say out loud why the thing you throw away can never be part of the answer."),
      ],
      check: {
        question: "The list is sorted, and the sum of both ends is too small. Why may you drop the left number?",
        options: ["It is negative", "Even with the largest partner it is too small, so it fits with nobody", "It was already used", "The right number is always better"],
        answer: 1,
        why: "The right end is the largest partner available. If that is not enough, no other partner is.",
      },
      practice: [...easy(["valid-palindrome", "Valid Palindrome"]), ...medium(["two-sum-ii-input-array-is-sorted", "Two Sum II"], ["3sum", "3Sum"], ["container-with-most-water", "Container With Most Water"], ["4sum", "4Sum"], ["next-permutation", "Next Permutation"]), ...hard(["trapping-rain-water", "Trapping Rain Water"])],
    },
    {
      slug: "sliding-window",
      title: "Sliding window",
      summary: "Look at a row through a window that grows on the right and shrinks on the left, and never count anything twice.",
      level: "beginner",
      minutes: 9,
      body: [
        text("You sit in a train and see part of the landscape through the window. When the train moves, a little appears on the right and a little disappears on the left. You do not look at everything again."),
        heading("A window with a fixed size"),
        text("Which three days in a row had the most visitors? Add the new day, subtract the day that left."),
        code("BestDays.java", `
static int bestSum(int[] visitors, int size) {
    int sum = 0, best = 0;
    for (int day = 0; day < visitors.length; day++) {
        sum += visitors[day];
        if (day >= size) sum -= visitors[day - size];
        if (day >= size - 1) best = Math.max(best, sum);
    }
    return best;
}`),
        heading("A window that breathes"),
        text("You walk along a row of fruit trees with two baskets, and each basket may hold only one kind of fruit. What is the longest stretch you can pick without a break? Open the window on the right. As soon as there are three kinds, close it on the left until there are two again."),
        animation("sliding-window"),
        code("TwoBaskets.java", `
static int longest(int[] trees, int baskets) {
    Map<Integer, Integer> inside = new HashMap<>();
    int left = 0, best = 0;
    for (int right = 0; right < trees.length; right++) {
        inside.merge(trees[right], 1, Integer::sum);
        while (inside.size() > baskets) {                      // the rule is broken
            inside.computeIfPresent(trees[left], (kind, n) -> n == 1 ? null : n - 1);
            left++;
        }
        best = Math.max(best, right - left + 1);               // the rule is fine again
    }
    return best;
}`),
        text("A `while` inside a `for` looks like O(n²). But each tree enters the window once and leaves it once. That is 2n steps, so O(n)."),
        heading("The shortest window"),
        text("Sometimes you want the smallest window that has everything, for example all letters of a word. Then turn it round: grow until everything is inside, and shrink as long as it stays inside. Write down the length while you shrink."),
        code("ShortestWindow.java", `
static String shortest(String text, String needed) {
    int[] missing = new int[128];
    for (char c : needed.toCharArray()) missing[c]++;
    int left = 0, open = needed.length(), start = 0, best = Integer.MAX_VALUE;
    for (int right = 0; right < text.length(); right++) {
        if (missing[text.charAt(right)]-- > 0) open--;         // a letter we needed
        while (open == 0) {                                    // everything is inside
            if (right - left + 1 < best) { best = right - left + 1; start = left; }
            if (++missing[text.charAt(left++)] > 0) open++;    // now one is missing
        }
    }
    return best == Integer.MAX_VALUE ? "" : text.substring(start, start + best);
}`),
        heading("Exactly k"),
        text("\"How many windows have exactly 3 different numbers?\" is hard, but \"at most 3\" is easy. So count at most 3, and subtract at most 2. What remains is exactly 3."),
        note("A window only works if growing makes things worse and shrinking makes them better, or the other way round. If you add up numbers and some are negative, this is not true. Then use running totals with a hash map."),
      ],
      check: {
        question: "Why is a sliding window with an inner while loop still O(n)?",
        options: ["The inner loop runs only once in total", "Each element enters the window once and leaves it at most once", "The list is sorted", "Java makes it faster"],
        answer: 1,
        why: "Both edges only move to the right. Together they take at most 2n steps.",
      },
      practice: [...medium(["longest-substring-without-repeating-characters", "Longest Substring Without Repeating Characters"], ["longest-repeating-character-replacement", "Longest Repeating Character Replacement"], ["permutation-in-string", "Permutation in String"], ["max-consecutive-ones-iii", "Max Consecutive Ones III"], ["fruit-into-baskets", "Fruit Into Baskets"]), ...hard(["minimum-window-substring", "Minimum Window Substring"], ["subarrays-with-k-different-integers", "Subarrays with K Different Integers"])],
    },
    {
      slug: "binary-search",
      title: "Binary search",
      summary: "Halve what is left in each step, and find borders without the famous off-by-one mistakes.",
      level: "beginner",
      minutes: 9,
      body: [
        text("I think of a number between 1 and 100, and I only say \"higher\" or \"lower\". You ask 50. Lower. You ask 25. Higher. After at most seven questions, you have it. That is binary search. It needs one thing: order."),
        animation("binary-search"),
        code("Search.java", `
static int find(int[] sorted, int target) {
    int low = 0, high = sorted.length - 1;       // the target can only be from low to high
    while (low <= high) {
        int middle = low + (high - low) / 2;     // low + high could become too large
        if (sorted[middle] == target) return middle;
        if (sorted[middle] < target) low = middle + 1;
        else high = middle - 1;
    }
    return -1;
}`),
        heading("Looking for a border"),
        text("More often you do not look for one number but for a border. Imagine a row of lamps: first all are off, then all are on. Where is the first one that is on?"),
        code("Off and on", `
off off off off ON ON ON
                ^ the first one`),
        code("FirstTrue.java", `
static int firstAtLeast(int[] sorted, int target) {
    int low = 0, high = sorted.length;           // length means: there is none
    while (low < high) {
        int middle = low + (high - low) / 2;
        if (sorted[middle] >= target) high = middle;   // on: this one or one before it
        else low = middle + 1;                         // off: it must be after it
    }
    return low;
}`),
        text("If you remember only one version, take this one. \"Is it on?\" can be any question whose answer changes exactly once. How often does 7 appear? Take the first number that is at least 8 and subtract the first that is at least 7."),
        heading("A turned list"),
        text("The list 4 5 6 7 1 2 3 was sorted, and then somebody cut it and swapped the parts. Can you still halve it? Yes. One of the two halves is always in order. Check whether your number is inside that half. If not, go to the other one."),
        code("Rotated.java", `
static int findRotated(int[] a, int target) {
    int low = 0, high = a.length - 1;
    while (low <= high) {
        int middle = low + (high - low) / 2;
        if (a[middle] == target) return middle;
        if (a[low] <= a[middle]) {                                    // left half in order
            if (a[low] <= target && target < a[middle]) high = middle - 1;
            else low = middle + 1;
        } else {                                                      // right half in order
            if (a[middle] < target && target <= a[high]) low = middle + 1;
            else high = middle - 1;
        }
    }
    return -1;
}`),
        note("If your search never ends, look at the case with two numbers left. Does the range really get smaller in both branches? `low = middle` together with rounding down stands still."),
      ],
      check: {
        question: "How many questions do you need at most for a number between 1 and 1,000?",
        options: ["10", "32", "100", "500"],
        answer: 0,
        why: "Each question halves what is left, and 2 times itself 10 times is 1,024, which is more than 1,000.",
      },
      practice: [...easy(["binary-search", "Binary Search"], ["search-insert-position", "Search Insert Position"]), ...medium(["find-first-and-last-position-of-element-in-sorted-array", "Find First and Last Position"], ["search-in-rotated-sorted-array", "Search in Rotated Sorted Array"], ["find-minimum-in-rotated-sorted-array", "Find Minimum in Rotated Sorted Array"], ["find-peak-element", "Find Peak Element"], ["search-a-2d-matrix", "Search a 2D Matrix"], ["time-based-key-value-store", "Time Based Key-Value Store"])],
    },
    {
      slug: "binary-search-on-the-answer",
      title: "Guess the answer, then check it",
      summary: "Use binary search where no list is sorted: guess a speed, a size or a number of days, and test whether it is enough.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("A monkey has piles of bananas: 3, 6, 7 and 11. The keeper comes back in 8 hours. The monkey chooses a speed, for example 4 bananas an hour, and eats from only one pile in each hour. What is the slowest speed that is still fast enough?"),
        text("Nothing is sorted here. Or is it? Write down the speeds and whether they are enough."),
        code("Is this speed enough?", `
speed    1    2    3    4    5    6   ...
enough   no   no   no   yes  yes  yes
                        ^ the answer`),
        text("First only no, then only yes. It is the row of lamps from the last lesson. So we can search for the first yes by halving. For each guess, we check by simply counting the hours."),
        code("Bananas.java", `
static int slowestSpeed(int[] piles, int hours) {
    int low = 1, high = Arrays.stream(piles).max().getAsInt();
    while (low < high) {
        int speed = low + (high - low) / 2;
        if (enough(piles, hours, speed)) high = speed;     // maybe an even slower one
        else low = speed + 1;
    }
    return low;
}

static boolean enough(int[] piles, int hours, int speed) {
    long needed = 0;
    for (int pile : piles) needed += (pile + speed - 1) / speed;   // rounded up
    return needed <= hours;
}`),
        text("If the largest pile has a billion bananas, you need only 30 guesses."),
        heading("Dividing something fairly"),
        text("Books lie in a row, with 12, 34, 67 and 90 pages. Two pupils share them, and each gets books that lie next to each other. The one with more pages should have as few as possible. Guess the largest number of pages, and give books to the first pupil until the limit is reached. Then the next one. Are two pupils enough?"),
        code("Books.java", `
static int fewestPages(int[] books, int pupils) {
    int low = Arrays.stream(books).max().getAsInt(), high = Arrays.stream(books).sum();
    while (low < high) {
        int limit = low + (high - low) / 2;
        int used = 1, pages = 0;
        for (int book : books) {
            if (pages + book > limit) { used++; pages = 0; }
            pages += book;
        }
        if (used <= pupils) high = limit; else low = limit + 1;
    }
    return low;                                            // 113 for the example
}`),
        heading("How to recognise it"),
        steps(
          "The question asks for the smallest that is enough, or the largest that still works.",
          "If a value works, all larger ones, or all smaller ones, work too.",
          "It is easy to check one guess, although finding the best is hard.",
        ),
        note("Think about the first and the last possible answer. In the example with the books, the limit can never be smaller than the thickest book, because nobody tears a book apart."),
      ],
      check: {
        question: "What must be true before you may guess the answer by halving?",
        options: ["The input is sorted", "If one value is enough, every larger one is enough too", "The answer is an even number", "There are fewer than 1,000 values"],
        answer: 1,
        why: "Then the answers to \"is it enough?\" change only once, from no to yes, and you can search for that border.",
      },
      practice: [...medium(["koko-eating-bananas", "Koko Eating Bananas"], ["capacity-to-ship-packages-within-d-days", "Capacity To Ship Packages Within D Days"], ["minimum-number-of-days-to-make-m-bouquets", "Minimum Number of Days to Make m Bouquets"]), ...hard(["split-array-largest-sum", "Split Array Largest Sum"], ["median-of-two-sorted-arrays", "Median of Two Sorted Arrays"])],
    },
    {
      slug: "tables-and-grids",
      title: "Tables: rows and columns",
      summary: "Walk through a table in a spiral, turn a picture, and search a sorted table from the right corner.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("A table is an array of arrays, like the seats in a cinema: row 2, seat 5. In code that is `grid[2][5]`. First the row, then the column. Many mistakes come from swapping the two."),
        heading("Turning a picture"),
        text("Your phone turns a photo by 90 degrees. With a square photo, you can do it without a second one. First mirror it along the diagonal, so that rows become columns. Then reverse each row."),
        code("Turn.java", `
static void turnRight(int[][] picture) {
    int n = picture.length;
    for (int row = 0; row < n; row++) {
        for (int column = row + 1; column < n; column++) {      // only above the diagonal
            int help = picture[row][column];
            picture[row][column] = picture[column][row];
            picture[column][row] = help;
        }
    }
    for (int[] row : picture) {
        for (int left = 0, right = n - 1; left < right; left++, right--) {
            int help = row[left]; row[left] = row[right]; row[right] = help;
        }
    }
}`),
        code("In pictures", `
1 2 3      1 4 7      7 4 1
4 5 6  ->  2 5 8  ->  8 5 2
7 8 9      3 6 9      9 6 3`),
        heading("Walking in a spiral"),
        text("Peel the table like an onion. Keep four walls: top, bottom, left and right. Walk along one wall, then move that wall one step inside."),
        code("Spiral.java", `
static List<Integer> spiral(int[][] grid) {
    List<Integer> result = new ArrayList<>();
    int top = 0, bottom = grid.length - 1, left = 0, right = grid[0].length - 1;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) result.add(grid[top][c]);
        top++;
        for (int r = top; r <= bottom; r++) result.add(grid[r][right]);
        right--;
        if (top <= bottom) for (int c = right; c >= left; c--) result.add(grid[bottom][c]);
        bottom--;
        if (left <= right) for (int r = bottom; r >= top; r--) result.add(grid[r][left]);
        left++;
    }
    return result;
}`),
        text("The two questions with `if` matter when only one row or one column is left. Without them, you would walk back over the same seats."),
        heading("Searching from the right corner"),
        text("In this table, every row grows to the right and every column grows downwards. Start at the top right. If the number is too large, go left. If it is too small, go down. Each step removes a whole row or column."),
        code("CornerSearch.java", `
static boolean contains(int[][] grid, int target) {
    int row = 0, column = grid[0].length - 1;
    while (row < grid.length && column >= 0) {
        if (grid[row][column] == target) return true;
        if (grid[row][column] > target) column--; else row++;
    }
    return false;
}`),
        note("Why not start at the top left? There, both directions make the number larger, so you would not know where to go. A good start is a place where the two directions mean different things."),
      ],
      check: {
        question: "You are at the top right of a table sorted by rows and columns. The number is too large. Where do you go?",
        options: ["Down", "Left", "Diagonally", "Back to the start"],
        answer: 1,
        why: "Everything below is even larger. Only going left makes the number smaller.",
      },
      practice: [...medium(["set-matrix-zeroes", "Set Matrix Zeroes"], ["rotate-image", "Rotate Image"], ["spiral-matrix", "Spiral Matrix"], ["search-a-2d-matrix-ii", "Search a 2D Matrix II"]), ...easy(["pascals-triangle", "Pascal's Triangle"])],
    },
    {
      slug: "linked-lists",
      title: "Linked lists",
      summary: "Follow a treasure hunt from note to note, turn the direction round, and use a helper at the front.",
      level: "beginner",
      minutes: 10,
      body: [
        text("On a treasure hunt, each note tells you where the next one is. You cannot jump to note five. You must follow the trail. But adding a new note is easy: only one other note has to change."),
        code("A list with three notes", `
head -> [ 3 | next ] -> [ 7 | next ] -> [ 9 | null ]`),
        code("Node.java", `
class Node {
    int value;
    Node next;

    Node(int value, Node next) {
        this.value = value;
        this.next = next;
    }
}`),
        list(
          "Adding or removing at a place where you already stand: O(1).",
          "Finding the fifth: O(n), because you walk.",
        ),
        heading("Turning the direction round"),
        text("Children stand in a line, and each has a hand on the shoulder of the next one. Now everybody should touch the one before them. Go from child to child. Before a child lets go, remember who comes next, or the rest of the line is lost."),
        animation("reverse-list"),
        code("Reverse.java", `
static Node reverse(Node head) {
    Node before = null, current = head;
    while (current != null) {
        Node after = current.next;     // remember the rest
        current.next = before;         // turn round
        before = current;
        current = after;
    }
    return before;                     // the last one is the new first
}`),
        text("Learn this one by heart. It is part of many harder problems."),
        heading("The helper at the front"),
        text("Removing a note means that the one before it points past it. But what if you remove the first one? There is nobody before it. Put an extra node in front, a dummy. Then every real node has somebody before it, and the special case disappears."),
        code("Remove.java", `
static Node removeAll(Node head, int value) {
    Node dummy = new Node(0, head);
    Node before = dummy;
    while (before.next != null) {
        if (before.next.value == value) before.next = before.next.next;
        else before = before.next;
    }
    return dummy.next;
}

static Node merge(Node a, Node b) {                 // two sorted lists into one
    Node dummy = new Node(0, null), last = dummy;
    while (a != null && b != null) {
        if (a.value <= b.value) { last.next = a; a = a.next; }
        else { last.next = b; b = b.next; }
        last = last.next;
    }
    last.next = a != null ? a : b;                  // the rest is already sorted
    return dummy.next;
}`),
        heading("Two directions"),
        text("In a doubly linked list, each node also knows the one before it. It can leave the list by itself in one step. Together with a hash map, that makes a cache which throws out what was not used for the longest time."),
        note("Draw it. Three boxes and three arrows on paper show at once which arrow you may bend first. Nearly every mistake here is an arrow that was changed too early."),
      ],
      check: {
        question: "While reversing a list, why do you first save `current.next`?",
        options: ["To count the nodes", "After changing the arrow you could no longer reach the rest of the list", "Java requires it", "To sort the list"],
        answer: 1,
        why: "The arrow is the only way to the rest. If you bend it without saving it, the rest is lost.",
      },
      practice: [...easy(["reverse-linked-list", "Reverse Linked List"], ["merge-two-sorted-lists", "Merge Two Sorted Lists"], ["remove-linked-list-elements", "Remove Linked List Elements"]), ...medium(["add-two-numbers", "Add Two Numbers"], ["copy-list-with-random-pointer", "Copy List with Random Pointer"], ["odd-even-linked-list", "Odd Even Linked List"], ["lru-cache", "LRU Cache"]), ...hard(["reverse-nodes-in-k-group", "Reverse Nodes in k-Group"])],
    },
    {
      slug: "slow-and-fast",
      title: "The tortoise and the hare",
      summary: "Send two runners with different speeds through a list to find its middle, a circle, or the place from the end.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("A tortoise and a hare start together. The tortoise takes one step at a time, the hare takes two. This simple race answers surprising questions."),
        heading("Where is the middle?"),
        text("When the hare reaches the end, the tortoise has gone half the way. It stands in the middle. You did not have to count."),
        code("Middle.java", `
static Node middle(Node head) {
    Node slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    return slow;                    // with an even number, the second of the two
}`),
        heading("Is there a circle?"),
        text("Somebody made a mistake, and the last note of the treasure hunt points back to an earlier one. You would walk forever. Send both runners. On a straight road, the hare simply reaches the end. In a circle, it comes from behind, and the distance shrinks by one with each step. So they must meet."),
        animation("slow-and-fast"),
        code("Circle.java", `
static Node startOfCircle(Node head) {
    Node slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) {                 // there is a circle
            slow = head;                    // one runner goes back to the start
            while (slow != fast) {          // now both take single steps
                slow = slow.next;
                fast = fast.next;
            }
            return slow;
        }
    }
    return null;
}`),
        text("Why do they meet exactly at the entrance? When they first meet, the hare has walked twice as far as the tortoise. The extra distance is a number of whole rounds. So if you now walk from the start to the entrance, and from the meeting place just as far, you arrive at the same point."),
        heading("The third from the end"),
        text("Let one runner go three steps ahead. Then both walk at the same speed. When the first one falls off the end, the second one stands on the third from the end."),
        code("FromEnd.java", `
static Node fromEnd(Node head, int k) {
    Node ahead = head;
    for (int i = 0; i < k; i++) ahead = ahead.next;
    Node behind = head;
    while (ahead != null) {
        ahead = ahead.next;
        behind = behind.next;
    }
    return behind;
}`),
        heading("Putting ideas together"),
        text("Is a list a palindrome? Find the middle with two runners, turn the second half round, and compare both halves. Three small tools, one medium problem. Many problems are like that."),
        note("The trick also works without a list. If each number in an array says where to go next, the array is a treasure hunt too. That is how you find a duplicate number without extra memory."),
      ],
      check: {
        question: "Why must the hare catch the tortoise in a circle?",
        options: ["The hare waits", "Each step makes the distance between them one smaller", "The circle has an even length", "The tortoise turns round"],
        answer: 1,
        why: "The hare gains one place with each step. A distance that shrinks by one always reaches zero and never jumps over it.",
      },
      practice: [...easy(["middle-of-the-linked-list", "Middle of the Linked List"], ["linked-list-cycle", "Linked List Cycle"], ["palindrome-linked-list", "Palindrome Linked List"], ["intersection-of-two-linked-lists", "Intersection of Two Linked Lists"], ["happy-number", "Happy Number"]), ...medium(["linked-list-cycle-ii", "Linked List Cycle II"], ["remove-nth-node-from-end-of-list", "Remove Nth Node From End of List"], ["reorder-list", "Reorder List"], ["find-the-duplicate-number", "Find the Duplicate Number"], ["sort-list", "Sort List"])],
    },
    {
      slug: "stacks-and-queues",
      title: "Stacks and queues",
      summary: "Use a pile of plates for things that wait inside each other, and a line of people for things that wait their turn.",
      level: "beginner",
      minutes: 8,
      body: [
        text("A pile of plates: you put one on top, and you take one from the top. Last in, first out. That is a stack. The line at a bakery: the first one is served first. That is a queue."),
        text("In Java, use an `ArrayDeque` for both. It is faster than the old class `Stack`."),
        code("Both.java", `
static void show() {
    Deque<String> plates = new ArrayDeque<>();
    plates.push("red");
    plates.push("blue");
    System.out.println(plates.pop());       // blue

    Queue<String> line = new ArrayDeque<>();
    line.add("Mira");
    line.add("Jonas");
    System.out.println(line.remove());      // Mira
}`),
        heading("Brackets that fit"),
        text("In `{ [ ( ) ] }` every bracket is closed in the right order. The one opened last must be closed first. That is exactly a stack. For each opening bracket, put the closing one that you now expect on the pile."),
        animation("brackets"),
        code("Brackets.java", `
static boolean fits(String text) {
    Deque<Character> expected = new ArrayDeque<>();
    for (char c : text.toCharArray()) {
        switch (c) {
            case '(' -> expected.push(')');
            case '[' -> expected.push(']');
            case '{' -> expected.push('}');
            default -> {
                if (expected.isEmpty() || expected.pop() != c) return false;
            }
        }
    }
    return expected.isEmpty();              // nothing may be left open
}`),
        heading("The smallest plate"),
        text("Can you always say at once which number on the pile is the smallest? Write on each plate not only its number but also the smallest number up to there. When you remove a plate, the note on the next one is still right."),
        code("MinStack.java", `
record Plate(int value, int smallest) { }

static final Deque<Plate> pile = new ArrayDeque<>();

static void push(int value) {
    int smallest = pile.isEmpty() ? value : Math.min(value, pile.peek().smallest());
    pile.push(new Plate(value, smallest));
}

static int smallest() {
    return pile.peek().smallest();
}`),
        heading("A queue made of two stacks"),
        text("Put new things on pile A. When somebody wants the oldest one and pile B is empty, turn pile A over onto pile B. Now the oldest is on top. Each thing is moved only once, so on average it stays O(1)."),
        heading("Where you meet them"),
        list(
          "Stack: undo in an editor, the back button of a browser, brackets, and the calls of a recursive function.",
          "Queue: jobs that wait for a worker, and searching a map in circles around you, which comes in part 3.",
        ),
        note("Before each `pop`, ask whether the pile is empty. The text `)` alone is the test that finds most mistakes."),
      ],
      check: {
        question: "You want an undo function. Which structure fits?",
        options: ["A queue", "A stack", "A sorted array", "A hash set"],
        answer: 1,
        why: "Undo takes back the last action first. Last in, first out is what a stack does.",
      },
      practice: [...easy(["valid-parentheses", "Valid Parentheses"], ["implement-queue-using-stacks", "Implement Queue using Stacks"], ["implement-stack-using-queues", "Implement Stack using Queues"]), ...medium(["min-stack", "Min Stack"], ["evaluate-reverse-polish-notation", "Evaluate Reverse Polish Notation"], ["decode-string", "Decode String"])],
    },
    {
      slug: "monotonic-stack",
      title: "Who is the next taller one?",
      summary: "Keep a stack in order to find the next larger value for everybody in one walk, and use it for temperatures and rectangles.",
      level: "advanced",
      minutes: 9,
      body: [
        text("Children stand in a line and look to the right. Each one asks, \"Who is the first one taller than me?\" You could check for each child separately, but that is O(n²)."),
        animation("next-taller"),
        text("Think of it differently. All children who are still waiting for an answer sit on a bench. Now a new child comes. For every waiting child who is smaller, this is the answer. They get up and leave. Then the new child sits down and waits too."),
        text("On the bench, the children always sit from tall to small. Therefore only the last ones have to be checked. This is called a monotonic stack, which means that it is always in order."),
        code("NextTaller.java", `
static int[] nextTaller(int[] heights) {
    int[] answer = new int[heights.length];
    Arrays.fill(answer, -1);                           // nobody taller
    Deque<Integer> bench = new ArrayDeque<>();         // places, not heights
    for (int i = 0; i < heights.length; i++) {
        while (!bench.isEmpty() && heights[bench.peek()] < heights[i]) {
            answer[bench.pop()] = heights[i];
        }
        bench.push(i);
    }
    return answer;
}`),
        code("With 4 2 3 5", `
4 comes    bench: 4
2 comes    bench: 4 2
3 comes    2 leaves, answer 3     bench: 4 3
5 comes    3 and 4 leave, answer 5
5          nobody comes, answer -1`),
        text("Each child sits down once and gets up at most once. So it is O(n)."),
        text("Put places on the bench rather than heights. Then you can also say how far away the answer is, for example, \"In how many days will it be warmer?\""),
        heading("The largest rectangle"),
        text("Buildings of width 1 stand side by side. What is the largest rectangle you can paint on them? For each building, use its full height and go left and right until a lower one stops you. So you need the next lower one on both sides. The bench gives you both."),
        code("Rectangle.java", `
static int largest(int[] heights) {
    Deque<Integer> bench = new ArrayDeque<>();
    int best = 0;
    for (int i = 0; i <= heights.length; i++) {
        int now = i == heights.length ? 0 : heights[i];       // a 0 at the end clears the bench
        while (!bench.isEmpty() && heights[bench.peek()] >= now) {
            int height = heights[bench.pop()];
            int left = bench.isEmpty() ? -1 : bench.peek();   // next lower one on the left
            best = Math.max(best, height * (i - left - 1));
        }
        bench.push(i);
    }
    return best;
}`),
        heading("The largest number in each window"),
        text("The same idea with a line that is open at both ends: people in the window wait from large to small. New ones push out all smaller ones at the back. Whoever leaves the window goes at the front. The first in line is always the largest."),
        code("WindowMax.java", `
static int[] largestInWindows(int[] a, int size) {
    int[] result = new int[a.length - size + 1];
    Deque<Integer> line = new ArrayDeque<>();
    for (int i = 0; i < a.length; i++) {
        while (!line.isEmpty() && a[line.peekLast()] <= a[i]) line.removeLast();
        line.addLast(i);
        if (line.peekFirst() <= i - size) line.removeFirst();      // left the window
        if (i >= size - 1) result[i - size + 1] = a[line.peekFirst()];
    }
    return result;
}`),
        note("The words \"next larger\", \"next smaller\", \"how long until\" and \"as far as\" are the signal for this pattern."),
      ],
      check: {
        question: "Why does nobody on the bench have to be checked twice for nothing?",
        options: ["The bench is short", "The bench is in order, so if the last one is not smaller, none of the others is", "The heights are all different", "Everybody leaves after one round"],
        answer: 1,
        why: "They sit from tall to small. As soon as one is taller than the newcomer, all before it are as well.",
      },
      practice: [...easy(["next-greater-element-i", "Next Greater Element I"]), ...medium(["daily-temperatures", "Daily Temperatures"], ["next-greater-element-ii", "Next Greater Element II"], ["car-fleet", "Car Fleet"], ["asteroid-collision", "Asteroid Collision"], ["remove-k-digits", "Remove K Digits"], ["sum-of-subarray-minimums", "Sum of Subarray Minimums"]), ...hard(["largest-rectangle-in-histogram", "Largest Rectangle in Histogram"], ["sliding-window-maximum", "Sliding Window Maximum"], ["maximal-rectangle", "Maximal Rectangle"])],
    },
    {
      slug: "greedy-and-intervals",
      title: "Greedy choices and time slots",
      summary: "Take the best next step without looking back, know when that is allowed, and plan meetings that do not overlap.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("You want to watch as many films as possible in one day at a festival. Which one do you take first? The shortest? The one that begins first? Neither. Take the one that ends first. Then most of the day is left for the others."),
        text("Such a method is called greedy. It takes what looks best now and never changes its mind. That makes it short and fast. But it must be proven that it works."),
        code("Films.java", `
record Slot(int start, int end) { }

static int mostFilms(List<Slot> films) {
    int count = 0, free = Integer.MIN_VALUE;
    for (Slot film : films.stream().sorted(Comparator.comparingInt(Slot::end)).toList()) {
        if (film.start() >= free) {
            count++;
            free = film.end();
        }
    }
    return count;
}`),
        text("Why is it right? Suppose somebody has a perfect plan with another first film. Swap it for the one that ends first. The plan still works, because the new one is over earlier. So our choice is never worse. This is called an exchange argument."),
        heading("Joining time slots"),
        text("Mira is busy from 1 to 4 and from 3 to 6. That is one block from 1 to 6. Sort by start. If the next one begins before the current one ends, make it longer. Otherwise a new block begins."),
        code("MergeSlots.java", `
static List<int[]> merge(int[][] slots) {
    Arrays.sort(slots, Comparator.comparingInt((int[] slot) -> slot[0]));
    List<int[]> result = new ArrayList<>();
    for (int[] slot : slots) {
        if (!result.isEmpty() && slot[0] <= result.getLast()[1]) {
            result.getLast()[1] = Math.max(result.getLast()[1], slot[1]);
        } else {
            result.add(slot.clone());
        }
    }
    return result;
}`),
        heading("How many rooms do you need?"),
        text("Write down all starts and all ends, each sorted. Walk through them in time. A start needs a room, an end frees one. The highest number at one moment is the answer."),
        code("Rooms.java", `
static int rooms(int[][] meetings) {
    int[] starts = Arrays.stream(meetings).mapToInt(m -> m[0]).sorted().toArray();
    int[] ends = Arrays.stream(meetings).mapToInt(m -> m[1]).sorted().toArray();
    int rooms = 0, freed = 0;
    for (int start : starts) {
        if (start >= ends[freed]) freed++;     // somebody left, take that room
        else rooms++;
    }
    return rooms;
}`),
        heading("How far can you jump?"),
        text("Each stone in a river has a number that says how far you can jump at most. Can you reach the other side? You do not have to try all ways. Just remember the farthest stone you can reach so far."),
        code("Jump.java", `
static boolean canCross(int[] stones) {
    int farthest = 0;
    for (int i = 0; i <= farthest; i++) {
        farthest = Math.max(farthest, i + stones[i]);
        if (farthest >= stones.length - 1) return true;
    }
    return false;
}`),
        note("Greedy is tempting and often wrong. With coins of 1, 3 and 4, always taking the largest gives 4 + 1 + 1 for the amount 6, but 3 + 3 is better. Look for a small example that breaks your rule before you trust it."),
      ],
      check: {
        question: "You want to attend as many events as possible. Which one do you choose first?",
        options: ["The shortest", "The one that starts first", "The one that ends first", "The most expensive"],
        answer: 2,
        why: "It leaves the most time for the rest. An event that starts first could last all day.",
      },
      practice: [...easy(["assign-cookies", "Assign Cookies"], ["lemonade-change", "Lemonade Change"]), ...medium(["merge-intervals", "Merge Intervals"], ["insert-interval", "Insert Interval"], ["non-overlapping-intervals", "Non-overlapping Intervals"], ["jump-game", "Jump Game"], ["jump-game-ii", "Jump Game II"], ["gas-station", "Gas Station"], ["partition-labels", "Partition Labels"], ["meeting-rooms-ii", "Meeting Rooms II"], ["hand-of-straights", "Hand of Straights"]), ...hard(["candy", "Candy"])],
    },
    {
      slug: "backtracking",
      title: "Backtracking: try, and step back",
      summary: "Try every possibility in a tidy way, like finding the way out of a maze, and turn round early when a path is hopeless.",
      level: "intermediate",
      minutes: 10,
      body: [
        text("You are in a maze. At each crossing you choose a way. If it ends at a wall, you walk back to the last crossing and take the next one. That is backtracking: choose, go on, take it back."),
        heading("Every selection"),
        text("You have an apple, a banana and a cherry. Which selections are possible? For each fruit there is one question: take it or leave it? Two answers for three fruits make 2 x 2 x 2 = 8 selections."),
        code("Subsets.java", `
static List<List<String>> subsets(List<String> fruits) {
    List<List<String>> result = new ArrayList<>();
    choose(fruits, 0, new ArrayList<>(), result);
    return result;
}

static void choose(List<String> fruits, int i, List<String> bag, List<List<String>> result) {
    if (i == fruits.size()) {
        result.add(new ArrayList<>(bag));      // a copy, because the bag still changes
        return;
    }
    bag.add(fruits.get(i));                    // choose
    choose(fruits, i + 1, bag, result);        // go on
    bag.removeLast();                          // take it back
    choose(fruits, i + 1, bag, result);        // go on without it
}`),
        heading("Every order"),
        text("In how many orders can three children stand? For the first place there are 3 choices, then 2, then 1. That is 6. Remember who is already standing."),
        code("Permutations.java", `
static void orders(int[] children, boolean[] used, List<Integer> line, List<List<Integer>> result) {
    if (line.size() == children.length) {
        result.add(new ArrayList<>(line));
        return;
    }
    for (int i = 0; i < children.length; i++) {
        if (used[i]) continue;
        used[i] = true;
        line.add(children[i]);
        orders(children, used, line, result);
        line.removeLast();
        used[i] = false;
    }
}`),
        heading("Turn round early"),
        text("Put 8 queens on a chess board so that none can attack another. Trying all places would take billions of tries. But if the second queen already attacks the first, you do not need to place the other six. Turning round early is called pruning, and it makes the difference."),
        code("Queens.java", `
static int queens(int n, int row, Set<Integer> columns, Set<Integer> down, Set<Integer> up) {
    if (row == n) return 1;                    // all queens are placed
    int ways = 0;
    for (int c = 0; c < n; c++) {
        if (columns.contains(c) || down.contains(row - c) || up.contains(row + c)) continue;
        columns.add(c); down.add(row - c); up.add(row + c);
        ways += queens(n, row + 1, columns, down, up);
        columns.remove(c); down.remove(row - c); up.remove(row + c);
    }
    return ways;                               // 92 for n = 8
}`),
        text("On one diagonal, row minus column is always the same. On the other, row plus column. Therefore a set is enough, and you do not have to look at the board."),
        heading("Two equal things"),
        text("With 1, 2, 2, some selections appear twice. Sort first. If you skip a 2, also skip all equal ones that follow. Then each selection appears once."),
        heading("How slow is it?"),
        text("Very slow, and often that cannot be helped, because there are so many answers. Selections grow like 2ⁿ, orders like n!. Such problems have small inputs, usually n up to 20 for selections and up to about 10 for orders."),
        note("The two most common mistakes: forgetting to take the choice back, and saving the bag itself instead of a copy. In the second case, all your answers are empty at the end."),
      ],
      check: {
        question: "Why do you save a copy of the list and not the list itself?",
        options: ["A copy is faster", "The same list goes on changing while you try other ways", "Java does not allow lists in lists", "To save memory"],
        answer: 1,
        why: "There is only one bag. If you save it directly, all results point to the same bag, which is empty at the end.",
      },
      practice: [...medium(["subsets", "Subsets"], ["subsets-ii", "Subsets II"], ["permutations", "Permutations"], ["combination-sum", "Combination Sum"], ["combination-sum-ii", "Combination Sum II"], ["letter-combinations-of-a-phone-number", "Letter Combinations of a Phone Number"], ["generate-parentheses", "Generate Parentheses"], ["palindrome-partitioning", "Palindrome Partitioning"], ["word-search", "Word Search"]), ...hard(["n-queens", "N-Queens"], ["sudoku-solver", "Sudoku Solver"])],
    },
    {
      slug: "bits",
      title: "Bits: a row of light switches",
      summary: "See numbers as switches that are on or off, and use XOR, masks and shifts for small wonders.",
      level: "intermediate",
      minutes: 8,
      body: [
        text("Inside the computer, a number is a row of light switches. Each switch is worth twice as much as the one to its right."),
        code("The number 13", `
worth    8   4   2   1
switch   1   1   0   1      8 + 4 + 1 = 13`),
        heading("The tools"),
        code("What each sign does, with 12 (1100) and 10 (1010)", `
12 & 10   = 1000 = 8     on only if both are on
12 | 10   = 1110 = 14    on if at least one is on
12 ^ 10   = 0110 = 6     on if they are different, called XOR
1 << 3    = 1000 = 8     move left: times 2 for each place
12 >> 2   = 0011 = 3     move right: divided by 2 for each place`),
        code("Switches.java", `
static boolean isOn(int number, int place)  { return (number >> place & 1) == 1; }
static int switchOn(int number, int place)  { return number | 1 << place; }
static int switchOff(int number, int place) { return number & ~(1 << place); }`),
        heading("The lonely sock"),
        text("In a drawer, every number appears twice, only one is alone. Find it without extra memory. XOR has a lovely property: a number XOR itself is 0, and the order does not matter. So put everything together with XOR. All pairs disappear, and the lonely one remains."),
        code("Lonely.java", `
static int lonely(int[] numbers) {
    int rest = 0;
    for (int number : numbers) rest ^= number;     // 4 ^ 1 ^ 4 = 1
    return rest;
}`),
        heading("The last switch"),
        text("`n & (n - 1)` turns off the last switch that is on. Why? Subtracting one turns off exactly this switch and turns on all those to its right. With `&`, only what was on in both is left."),
        code("CountOnes.java", `
static int countOnes(int number) {
    int count = 0;
    while (number != 0) {
        number &= number - 1;      // 1100 -> 1000 -> 0000
        count++;
    }
    return count;
}

static boolean isPowerOfTwo(int number) {
    return number > 0 && (number & number - 1) == 0;    // only one switch is on
}`),
        heading("A number as a set"),
        text("Three children, three switches: 5 is 101, so the first and the third child are in the team. All numbers from 0 to 7 are all possible teams. With this trick, a simple loop visits every selection."),
        code("Teams.java", `
static List<List<String>> teams(List<String> children) {
    List<List<String>> result = new ArrayList<>();
    for (int mask = 0; mask < 1 << children.size(); mask++) {
        List<String> team = new ArrayList<>();
        for (int i = 0; i < children.size(); i++) {
            if ((mask >> i & 1) == 1) team.add(children.get(i));
        }
        result.add(team);
    }
    return result;
}`),
        note("In Java, `&` is weaker than `==`. So `number & 1 == 1` is not even accepted by the compiler. Write brackets: `(number & 1) == 1`. And for negative numbers, `>>>` fills with zeros, while `>>` keeps the sign."),
      ],
      check: {
        question: "What is 7 ^ 3 ^ 7?",
        options: ["0", "3", "7", "17"],
        answer: 1,
        why: "The two sevens cancel each other out, because a number XOR itself is 0. The 3 remains.",
      },
      practice: [...easy(["single-number", "Single Number"], ["number-of-1-bits", "Number of 1 Bits"], ["counting-bits", "Counting Bits"], ["reverse-bits", "Reverse Bits"], ["missing-number", "Missing Number"]), ...medium(["sum-of-two-integers", "Sum of Two Integers"], ["single-number-ii", "Single Number II"], ["single-number-iii", "Single Number III"], ["divide-two-integers", "Divide Two Integers"])],
    },
  ],
  questions: [
    { id: "dsap-1", question: "How do you decide between a sliding window, two pointers and prefix sums?", answer: ["A window is for the longest, shortest or best run of neighbours, when growing only breaks the rule and shrinking only repairs it. Two pointers from both ends are for pairs in sorted data.", "Prefix sums are for many questions about sums, and for runs with a given sum when negative numbers are allowed, together with a hash map."], followUp: "Why does a window fail when numbers can be negative?" },
    { id: "dsap-2", question: "When can you use binary search although nothing is sorted?", answer: ["When you can guess the answer and check the guess, and the results change only once from no to yes. For example, the smallest speed that is fast enough.", "Then search over the possible answers. The time is the cost of one check multiplied by the logarithm of the range."], followUp: "How do you choose the lower and upper end of the range?" },
    { id: "dsap-3", question: "How do you know that a greedy solution is right?", answer: ["Show that a best solution can be changed so that it starts with the greedy choice, without becoming worse. Then repeat the argument for the rest.", "If you cannot show that, look for a small example that breaks it. If you find one, dynamic programming is often the next idea."], followUp: "Give an example of coins where taking the largest first fails." },
    { id: "dsap-4", question: "What is a monotonic stack good for?", answer: ["It finds, for every element, the next larger or smaller one in a single walk. Elements that still wait for an answer stay on the stack, in order.", "A new element answers all smaller ones at the top and removes them. Each element is added and removed at most once, so the total is O(n)."], followUp: "How do you use it to find the largest rectangle under a row of bars?" },
    { id: "dsap-5", question: "How do you make backtracking faster?", answer: ["Turn round as early as possible: check the rule before you go deeper, not at the end. Sort the input so that you can stop when a sum gets too large, and skip equal values.", "Try the choice with the fewest options first, as in Sudoku. And if the same situation returns, remember its result."], followUp: "How many leaves does the tree have for subsets, and how many for permutations?" },
    { id: "dsap-6", question: "Why does the fast pointer always meet the slow one in a loop?", answer: ["Inside the loop, the fast one gains one step on the slow one each time. The distance shrinks by one, so it reaches zero and cannot skip over it.", "To find the entrance, send one pointer back to the start and let both move one step at a time. They meet at the entrance."], followUp: "Would it still work if the fast pointer took three steps?" },
  ],
};
