import { code, heading, list, note, text } from "../blocks";
import type { Track } from "../types";

export const algorithms: Track = {
  id: "algorithms",
  title: "Coding interview revision",
  description: "A quick revision before an interview: four patterns that cover a large share of coding questions. New to this? Begin with DSA 1.",
  lessons: [
    {
      slug: "two-pointers-and-windows",
      title: "Two pointers and sliding windows",
      summary: "Replace nested loops with two moving positions, and recognise the problems where that trick works.",
      level: "beginner",
      minutes: 9,
      body: [
        text("Many array and string problems have an obvious answer with two nested loops. That checks every pair and takes time proportional to n squared. Often one pass is enough, if you keep two positions and move them with a purpose."),
        heading("Two pointers on sorted data"),
        text("Find two numbers in a sorted array that add up to a target. Start at both ends. If the sum is too small, only moving the left position can increase it. If it is too large, move the right one."),
        code("PairSum.java", `
static int[] pairWithSum(int[] sorted, int target) {
    int left = 0, right = sorted.length - 1;
    while (left < right) {
        int sum = sorted[left] + sorted[right];
        if (sum == target) return new int[] { left, right };
        if (sum < target) left++;
        else right--;
    }
    return new int[0];
}`),
        text("Each step rules out one number for good, so there are at most n steps."),
        heading("A sliding window"),
        text("Find the longest stretch of a string with no repeated character. Keep a window that is always valid. Extend it on the right. When a repeat appears, move the left edge just past the earlier copy."),
        code("LongestUnique.java", `
static int longestUnique(String s) {
    Map<Character, Integer> lastSeen = new HashMap<>();
    int start = 0, best = 0;
    for (int end = 0; end < s.length(); end++) {
        Integer previous = lastSeen.put(s.charAt(end), end);
        if (previous != null) start = Math.max(start, previous + 1);
        best = Math.max(best, end - start + 1);
    }
    return best;
}`),
        text("`Math.max` matters: an old copy may lie before the window, and the left edge must never move backwards. Try `abba` by hand to see why."),
        heading("When to reach for it"),
        list(
          "The input is sorted, or you can sort it, and you need a pair or a triple: two pointers.",
          "You need the longest, shortest or best run of neighbours: a sliding window.",
        ),
        note("A window works when growing it can only break the rule and shrinking it can only repair it. For sums with negative numbers that is not true, so use running totals in a hash map."),
      ],
      check: {
        question: "In the sorted pair problem, the current sum is too large. What do you do?",
        options: ["Move the left position right", "Move the right position left", "Start again", "Move both"],
        answer: 1,
        why: "The array is sorted, so moving the right position left is the only step that lowers the sum.",
      },
    },
    {
      slug: "hash-maps-and-heaps",
      title: "Hash maps and heaps",
      summary: "Use a hash map to remember what you have seen and a heap to keep the best few items, with two worked problems.",
      level: "beginner",
      minutes: 8,
      body: [
        text("If your slow solution keeps searching for something, ask whether you could have remembered it. A hash map answers \"have I seen this?\" in roughly constant time."),
        code("TwoSum.java", `
static int[] twoSum(int[] numbers, int target) {
    Map<Integer, Integer> indexOf = new HashMap<>();
    for (int i = 0; i < numbers.length; i++) {
        Integer other = indexOf.get(target - numbers[i]);
        if (other != null) return new int[] { other, i };
        indexOf.put(numbers[i], i);
    }
    return new int[0];
}`),
        text("Look up first and store afterwards. The other way round, a number could be paired with itself."),
        heading("The best k of many"),
        text("To find the k most frequent words, you could sort all of them. A heap avoids that. Keep only k items, with the weakest on top. When a better one arrives, the weakest leaves."),
        code("TopWords.java", `
static List<String> topWords(List<String> words, int k) {
    Map<String, Integer> counts = new HashMap<>();
    for (String word : words) counts.merge(word, 1, Integer::sum);

    var weakestFirst = Comparator
        .comparingInt((Map.Entry<String, Integer> e) -> e.getValue())
        .thenComparing(Map.Entry::getKey, Comparator.reverseOrder());
    var heap = new PriorityQueue<Map.Entry<String, Integer>>(weakestFirst);

    for (var entry : counts.entrySet()) {
        heap.add(entry);
        if (heap.size() > k) heap.poll();
    }
    var result = new ArrayList<String>();
    while (!heap.isEmpty()) result.add(heap.poll().getKey());
    return result.reversed();
}`),
        text("The heap never holds more than k + 1 items, so each step costs log k instead of log n. It also works on a stream that is too large for memory, as long as the counts fit. Ties go to the word that comes first alphabetically."),
        note("For the k largest items, use a heap with the smallest on top. It sounds backwards, but the item you need to reach quickly is the one to throw away."),
      ],
      check: {
        question: "You want the 10 largest of a billion numbers. What do you keep in memory?",
        options: ["All of them, sorted", "A heap of 10 with the smallest on top", "A heap of 10 with the largest on top", "A hash map of every number"],
        answer: 1,
        why: "With the smallest on top, you can compare each new number with it and replace it in log 10 steps.",
      },
    },
    {
      slug: "trees-and-graphs",
      title: "Trees and graphs",
      summary: "Choose between depth-first and breadth-first search, and avoid the mistake that makes graph code run forever.",
      level: "intermediate",
      minutes: 9,
      body: [
        text("A tree or a graph is a set of nodes with links between them. Nearly every question about them begins with visiting the nodes in some order. There are two orders to know."),
        heading("Depth first"),
        text("Follow one path to its end, then step back and try the next. Recursion does the stepping back for you. For a tree, ask what each child should report, and combine the answers."),
        code("Depth.java", `
record Node(int value, Node left, Node right) { }

static int depth(Node node) {
    if (node == null) return 0;
    return 1 + Math.max(depth(node.left()), depth(node.right()));
}`),
        heading("Breadth first"),
        text("Visit everything one step away, then everything two steps away, and so on. A queue keeps the order. The first time you reach a node, you have found a path with the fewest steps."),
        code("FewestSteps.java", `
static int fewestSteps(Map<String, List<String>> links, String from, String to) {
    var distance = new HashMap<String, Integer>(Map.of(from, 0));
    var queue = new ArrayDeque<String>(List.of(from));
    while (!queue.isEmpty()) {
        String current = queue.remove();
        if (current.equals(to)) return distance.get(current);
        for (String next : links.getOrDefault(current, List.of())) {
            if (distance.putIfAbsent(next, distance.get(current) + 1) == null) {
                queue.add(next);
            }
        }
    }
    return -1;
}`),
        text("Graphs can contain loops, so you must remember where you have been. Here `distance` does that job. Mark a node when it joins the queue, not when it leaves, or the same node can be queued many times."),
        heading("Choosing"),
        list(
          "Fewest steps, or nearest match: breadth first.",
          "Any path, all paths, or a value that depends on the children: depth first.",
          "Links with different costs: neither. Use Dijkstra's algorithm, which replaces the queue with a heap.",
        ),
        note("A grid is a graph in disguise. Each cell is a node, and its neighbours are the cells next to it. Many island and maze questions become a search you already know."),
      ],
      check: {
        question: "You need the smallest number of flights between two cities. Which search fits?",
        options: ["Depth first", "Breadth first", "Binary search", "Either gives the same answer"],
        answer: 1,
        why: "Breadth first explores by number of steps, so the first arrival uses the fewest flights. Depth first may find a longer route first.",
      },
    },
    {
      slug: "dynamic-programming-step-by-step",
      title: "Dynamic programming, step by step",
      summary: "Turn a slow recursive solution into a fast one by remembering answers, using the coin change problem.",
      level: "advanced",
      minutes: 9,
      body: [
        text("Dynamic programming has an intimidating name for a simple idea: do not solve the same small problem twice. You rarely need to invent it. Start with plain recursion and improve that."),
        heading("Step one: describe the choice"),
        text("You have coins of certain values and want to make an amount with as few as possible. Whatever the best answer is, it uses some last coin. Try each coin as the last one, and solve what remains."),
        code("Correct but slow", `
static int fewest(int[] coins, int amount) {
    if (amount == 0) return 0;
    int best = Integer.MAX_VALUE;
    for (int coin : coins) {
        if (coin > amount) continue;
        int rest = fewest(coins, amount - coin);
        if (rest != Integer.MAX_VALUE) best = Math.min(best, rest + 1);
    }
    return best;
}`),
        heading("Step two: notice the repetition"),
        text("With coins 1 and 2, the amount 8 can be reached from 10 by taking two 1s or one 2. The recursion solves 8 again each time. There are only `amount` different questions, yet the number of calls grows exponentially."),
        heading("Step three: remember the answers"),
        text("Fill an array from small amounts to large. Each answer needs only smaller ones, which are already there."),
        code("CoinChange.java", `
static int fewestCoins(int[] coins, int amount) {
    int[] best = new int[amount + 1];
    Arrays.fill(best, amount + 1);   // larger than any real answer
    best[0] = 0;
    for (int total = 1; total <= amount; total++) {
        for (int coin : coins) {
            if (coin <= total) best[total] = Math.min(best[total], best[total - coin] + 1);
        }
    }
    return best[amount] > amount ? -1 : best[amount];
}`),
        text("The time is now `amount` multiplied by the number of coins. Always taking the largest coin first looks tempting, but it fails: with coins 1, 3 and 4, it makes 6 from three coins (4, 1, 1) when two will do (3, 3)."),
        heading("Recognising it"),
        list(
          "The question asks for the best value, or for the number of ways.",
          "You make a series of choices, and each leaves a smaller version of the same problem.",
          "Different choices lead to the same smaller problem.",
        ),
        note("In an interview, write the recursion first and say that it repeats work. That is most of the solution, and it is much easier to explain than a finished table."),
      ],
      check: {
        question: "Which sign suggests dynamic programming?",
        options: ["The input is sorted", "The same smaller problem is solved many times", "The data does not fit in memory", "Every element must be printed"],
        answer: 1,
        why: "Remembering answers only helps if you would otherwise compute them again.",
      },
    },
  ],
  questions: [
    { id: "algo-1", question: "How should you work through a coding question in an interview?", answer: ["Repeat the problem in your own words, ask about edge cases, and work one small example by hand. Describe a simple solution and its cost before looking for a better one.", "Then write the code while explaining it, and test it with your example and an edge case. A clear, working simple solution beats a clever unfinished one."], followUp: "What do you do when you are completely stuck?" },
    { id: "algo-2", question: "What does O(n log n) mean, and where does it come from?", answer: ["The time grows slightly faster than the size of the input. Doubling the input a little more than doubles the work.", "Good sorting algorithms reach it by halving the data about log n times and doing n work at each level. Sorting first is often an acceptable price for a simple solution."], followUp: "Why can a sort based on comparing elements not be faster than this?" },
    { id: "algo-3", question: "How do you detect a cycle in a linked list?", answer: ["Move one pointer a step at a time and another two steps at a time. If there is a loop, the fast one catches the slow one. If not, it reaches the end.", "This needs no extra memory. A set of visited nodes also works and is easier to explain, but its size grows with the list."], followUp: "How would you find the node where the loop begins?" },
    { id: "algo-4", question: "How do you write a binary search without off-by-one mistakes?", answer: ["Decide what `low` and `high` mean and keep that true. With both ends included, loop while `low <= high`, and move to `mid + 1` or `mid - 1`.", "Calculate the middle as `low + (high - low) / 2`, because `low + high` can overflow. Test with zero, one and two elements."], followUp: "How would you find the first position of a repeated value?" },
    { id: "algo-5", question: "How do you check whether brackets are balanced?", answer: ["Go through the text with a stack. Push each opening bracket. For each closing one, the top of the stack must be its partner, or the text is not balanced.", "At the end the stack must be empty. The two cases people forget are a closing bracket when the stack is empty and an opening one left over."], followUp: "How would you report the position of the first mistake?" },
    { id: "algo-6", question: "How would you build a cache that evicts the least recently used item?", answer: ["Combine a hash map with a doubly linked list. The map finds an item at once. The list keeps the order of use, so moving an item to the front or dropping the last one is quick.", "In Java, `LinkedHashMap` with access order switched on and `removeEldestEntry` overridden does the same in a few lines. It is not safe for several threads by itself."], followUp: "How would you make it safe for several threads?" },
    { id: "algo-7", question: "How do you merge overlapping time ranges?", answer: ["Sort them by start time. Go through them, and if the next range starts before the current one ends, extend the current one. Otherwise store it and begin a new one.", "Sorting takes most of the time. Use the larger of the two end times when extending, because one range can lie completely inside another."], followUp: "How would you find the greatest number of overlapping meetings?" },
    { id: "algo-8", question: "When is recursion a bad idea in Java?", answer: ["When it can go very deep. Each call uses stack space, and Java does not turn tail calls into loops, so a list of a hundred thousand nodes can cause a `StackOverflowError`.", "Use a loop, or keep your own stack in an `ArrayDeque`. For balanced trees, whose depth stays small, recursion is fine and usually clearer."], followUp: "How would you turn a recursive tree walk into a loop?" },
  ],
};
